import { create } from 'zustand';
import { GNNWebSocket } from './socket';
import { ClientMessage, GraphData, ServerMessage, TrainingConfig, VisualNode, Connection } from '@/types/protocol';

interface TrainingState {
    epoch: number;
    loss: number;
    accuracy: number;
    valLoss?: number;
    valAccuracy?: number;
    isTraining: boolean;
    status: string;
}

interface TrainingHistoryEntry {
    epoch: number;
    loss: number;
    accuracy: number;
    valLoss?: number;
    valAccuracy?: number;
    timestamp: number;
}

interface TrainingRun {
    id: string;
    config: TrainingConfig;
    history: TrainingHistoryEntry[];
    createdAt: number;
    finalMetrics: {
        loss: number;
        accuracy: number;
    };
}

interface AppState {
    // Data
    graphData: GraphData | null;
    setGraphData: (data: GraphData) => void;

    // Visuals
    visualNodes: VisualNode[];
    visualLinks: Connection[];
    selectedNode: VisualNode | null;
    setSelectedNode: (node: VisualNode | null) => void;

    // Training State
    trainingState: TrainingState;
    updateTrainingState: (step: Partial<TrainingState>) => void;
    
    // Training History (current run)
    trainingHistory: TrainingHistoryEntry[];
    addTrainingHistoryEntry: (entry: Omit<TrainingHistoryEntry, 'timestamp'>) => void;
    clearTrainingHistory: () => void;

    // Training Runs (saved runs for comparison)
    trainingRuns: TrainingRun[];
    saveCurrentRun: () => void;
    clearTrainingRuns: () => void;

    // Console Logs
    consoleLogs: Array<{ timestamp: number; message: string; type?: 'info' | 'success' | 'error' | 'warning' }>;
    addConsoleLog: (message: string, type?: 'info' | 'success' | 'error' | 'warning') => void;
    clearConsoleLogs: () => void;

    // Config
    trainingConfig: TrainingConfig;
    setTrainingConfig: (config: TrainingConfig) => void;

    // Socket
    socket: GNNWebSocket | null;
    isConnected: boolean;

    // Navigation
    activeTab: string;
    setActiveTab: (tab: string) => void;

    // Actions
    connectSocket: () => void;
    disconnectSocket: () => void;
    startTraining: () => void;
    stopTraining: () => void;
    reset: () => void;
}

const DEFAULT_CONFIG: TrainingConfig = {
    learning_rate: 0.01,
    weight_decay: 5e-4,
    epochs: 200,
    use_dummy_data: false,
    model: {
        model_type: "GCN",
        hidden_channels: 16,
        num_layers: 2,
        dropout: 0.5,
        activation: "ReLU"
    }
};

export const useAppStore = create<AppState>((set, get) => ({
    // Navigation
    activeTab: "dashboard",
    setActiveTab: (tab) => set({ activeTab: tab }),

    graphData: null,
    setGraphData: (data) => set({ graphData: data }),

    visualNodes: [],
    visualLinks: [], // Dynamic attention links
    selectedNode: null,
    setSelectedNode: (node) => set({ selectedNode: node }),

    trainingState: {
        epoch: 0,
        loss: 0,
        accuracy: 0,
        isTraining: false,
        status: "Idle"
    },

    updateTrainingState: (updates) => set((state) => ({
        trainingState: { ...state.trainingState, ...updates }
    })),

    trainingHistory: [],
    addTrainingHistoryEntry: (entry) => set((state) => ({
        trainingHistory: [...state.trainingHistory, { ...entry, timestamp: Date.now() }]
    })),
    clearTrainingHistory: () => set({ trainingHistory: [] }),

    trainingRuns: [],
    saveCurrentRun: () => {
        const state = get();
        if (state.trainingHistory.length > 0) {
            const lastEntry = state.trainingHistory[state.trainingHistory.length - 1];
            const run: TrainingRun = {
                id: `run-${Date.now()}`,
                config: state.trainingConfig,
                history: [...state.trainingHistory],
                createdAt: Date.now(),
                finalMetrics: {
                    loss: lastEntry.loss,
                    accuracy: lastEntry.accuracy
                }
            };
            set((s) => ({
                trainingRuns: [...s.trainingRuns, run]
            }));
        }
    },
    clearTrainingRuns: () => set({ trainingRuns: [] }),

    consoleLogs: [],
    addConsoleLog: (message, type = 'info') => set((state) => ({
        consoleLogs: [...state.consoleLogs.slice(-99), { timestamp: Date.now(), message, type }]
    })),
    clearConsoleLogs: () => set({ consoleLogs: [] }),

    trainingConfig: DEFAULT_CONFIG,
    setTrainingConfig: (config) => set({ trainingConfig: config }),

    socket: null,
    isConnected: false,

    connectSocket: () => {
        const socket = new GNNWebSocket('ws://localhost:8000/ws/train', {
            onOpen: () => {
                set({ isConnected: true });
                get().addConsoleLog('WebSocket connected', 'success');
            },
            onClose: () => {
                set({ isConnected: false, socket: null });
                get().addConsoleLog('WebSocket disconnected', 'warning');
            },
            onMessage: (msg: ServerMessage) => {
                const state = get();
                if (msg.type === 'status') {
                    state.updateTrainingState({
                        status: msg.message,
                        isTraining: msg.state === 'training'
                    });
                    state.addConsoleLog(`Status: ${msg.message}`, msg.state === 'error' ? 'error' : 'info');
                    
                    if (msg.state === 'completed') {
                        state.saveCurrentRun();
                    }
                } else if (msg.type === 'training_step') {
                    // Add to history
                    state.addTrainingHistoryEntry({
                        epoch: msg.epoch,
                        loss: msg.loss,
                        accuracy: msg.accuracy
                    });
                    
                    // Update state
                    set({
                        visualNodes: msg.nodes,
                        visualLinks: msg.links, // Dynamic attention
                        trainingState: {
                            epoch: msg.epoch,
                            loss: msg.loss,
                            accuracy: msg.accuracy,
                            isTraining: state.trainingState.isTraining,
                            status: "Training..."
                        }
                    });
                    
                    // Console log every 10 epochs
                    if (msg.epoch % 10 === 0) {
                        state.addConsoleLog(`Epoch ${msg.epoch}: Loss=${msg.loss.toFixed(4)}, Acc=${(msg.accuracy * 100).toFixed(2)}%`, 'info');
                    }
                }
            }
        });
        socket.connect();
        set({ socket });
    },

    disconnectSocket: () => {
        const { socket } = get();
        socket?.disconnect();
        set({ socket: null, isConnected: false });
    },

    startTraining: () => {
        const { socket, trainingConfig, clearTrainingHistory, addConsoleLog } = get();
        if (socket) {
            clearTrainingHistory();
            addConsoleLog('Starting training...', 'info');
            addConsoleLog(`Config: ${trainingConfig.model.model_type}, LR=${trainingConfig.learning_rate}, Epochs=${trainingConfig.epochs}`, 'info');
            const msg: ClientMessage = {
                type: "start_training",
                config: trainingConfig
            };
            socket.send(msg);
        }
    },

    stopTraining: () => {
        const { socket } = get();
        if (socket) {
            const msg: ClientMessage = { type: "stop_training" };
            socket.send(msg);
        }
    },

    reset: () => {
        set({
            visualNodes: [],
            visualLinks: [],
            selectedNode: null,
            trainingState: {
                epoch: 0,
                loss: 0,
                accuracy: 0,
                isTraining: false,
                status: "Idle"
            },
            trainingHistory: []
        });
    }
}));
