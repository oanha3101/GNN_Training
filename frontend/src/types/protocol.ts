// --- Configuration ---

export interface ModelConfig {
    model_type: "GCN" | "GAT" | "SAGE";
    hidden_channels: number;
    num_layers: number;
    dropout: number;
    heads?: number; // For GAT
    activation?: "ReLU" | "ELU" | "LeakyReLU" | "Tanh" | "Sigmoid";
}

export interface TrainingConfig {
    learning_rate: number;
    weight_decay: number;
    epochs: number;
    use_dummy_data?: boolean;
    model: ModelConfig;
}

// --- Data Structures ---

export interface Point3D {
    x: number;
    y: number;
    z: number;
}

export interface NodeInfo {
    id: string;
    label?: string;
    original_features?: number[];
}

export interface EdgeInfo {
    source: string;
    target: string;
    weight?: number;
}

export interface GraphData {
    nodes: NodeInfo[];
    edges: EdgeInfo[];
    num_features: number;
    num_classes: number;
}

// --- WebSocket Messages (Server -> Client) ---

export interface VisualNode {
    id: string;
    pos: Point3D;
    color: string;
    size?: number;
}

export interface Connection {
    source: string;
    target: string;
    attention: number;
}

export interface TrainingStep {
    type: "training_step";
    epoch: number;
    loss: number;
    accuracy: number;
    nodes: VisualNode[];
    links: Connection[];
}

export interface SystemStatus {
    type: "status";
    state: "idle" | "training" | "completed" | "error";
    message: string;
    progress?: number;
}

export type ServerMessage = TrainingStep | SystemStatus;

// --- WebSocket Messages (Client -> Server) ---

export interface TrainingStartRequest {
    type: "start_training";
    config: TrainingConfig;
}

export interface TrainingStopRequest {
    type: "stop_training";
}

export type ClientMessage = TrainingStartRequest | TrainingStopRequest;
