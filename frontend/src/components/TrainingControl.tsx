import React, { useEffect, useRef } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Button } from './ui/button';
import { useAppStore } from '@/lib/store';
import { Play, Square } from 'lucide-react';
import { ModelConfig } from '@/types/protocol';

export function TrainingControl() {
    const {
        trainingConfig,
        setTrainingConfig,
        startTraining,
        stopTraining,
        isConnected,
        connectSocket,
        disconnectSocket,
        trainingState
    } = useAppStore();

    // Auto-connect on mount
    useEffect(() => {
        connectSocket();
        
        return () => {
            // Cleanup: disconnect socket khi component unmount
            // Logic trong disconnect() đã xử lý việc không close khi đang CONNECTING
            disconnectSocket();
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;

        if (name === 'learning_rate' || name === 'epochs' || name === 'weight_decay') {
            setTrainingConfig({ ...trainingConfig, [name]: parseFloat(value) });
        } else if (name === 'model_type' || name === 'hidden_channels' || name === 'num_layers' || name === 'dropout') {
            const newModel: ModelConfig = { ...trainingConfig.model, [name]: name === 'model_type' ? value : parseFloat(value) };
            setTrainingConfig({ ...trainingConfig, model: newModel });
        }
    };

    return (
        <Card className="border-purple-500/20 hover:border-purple-500/40 transition-all duration-300 group">
            <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-pink-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none rounded-lg"></div>
            <CardHeader className="relative z-10">
                <CardTitle className="flex justify-between items-center">
                    <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">Điều khiển Huấn luyện</span>
                    <div className="flex items-center gap-2">
                        <div className={`h-3 w-3 rounded-full transition-all duration-300 ${isConnected ? 'bg-green-500 animate-pulse-glow glow-green' : 'bg-red-500'}`} title={isConnected ? "Đã kết nối" : "Chưa kết nối"} />
                        <span className="text-xs text-gray-500">{isConnected ? 'Trực tuyến' : 'Ngoại tuyến'}</span>
                    </div>
                </CardTitle>
                <CardDescription>Cấu hình và điều khiển quá trình huấn luyện GNN.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 relative z-10">
                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <Label>Loại Mô hình</Label>
                        <select
                            name="model_type"
                            className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                            value={trainingConfig.model.model_type}
                            onChange={handleChange}
                        >
                            <option value="GCN">GCN</option>
                            <option value="GAT">GAT</option>
                            <option value="SAGE">GraphSAGE</option>
                        </select>
                    </div>
                    <div className="space-y-2">
                        <Label>Hàm Kích hoạt</Label>
                        <select
                            name="activation"
                            className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                            value={trainingConfig.model.activation || "ReLU"}
                            onChange={(e) => {
                                const newModel: ModelConfig = { ...trainingConfig.model, activation: e.target.value as any };
                                setTrainingConfig({ ...trainingConfig, model: newModel });
                            }}
                        >
                            <option value="ReLU">ReLU</option>
                            <option value="ELU">ELU</option>
                            <option value="LeakyReLU">LeakyReLU</option>
                            <option value="Tanh">Tanh</option>
                            <option value="Sigmoid">Sigmoid</option>
                        </select>
                    </div>
                </div>

                <div className="space-y-3">
                    <div className="space-y-2">
                        <div className="flex justify-between items-center">
                            <Label htmlFor="learning_rate">Tốc độ Học</Label>
                            <span className="text-xs text-gray-400">{trainingConfig.learning_rate.toFixed(4)}</span>
                        </div>
                        <input
                            id="learning_rate"
                            type="range"
                            min="0.0001"
                            max="0.1"
                            step="0.0001"
                            value={trainingConfig.learning_rate}
                            onChange={(e) => setTrainingConfig({ ...trainingConfig, learning_rate: parseFloat(e.target.value) })}
                            className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-purple-500"
                        />
                        <div className="flex justify-between text-xs text-gray-500">
                            <span>0.0001</span>
                            <span>0.1</span>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <div className="flex justify-between items-center">
                            <Label htmlFor="epochs">Số Epoch</Label>
                            <span className="text-xs text-gray-400">{trainingConfig.epochs}</span>
                        </div>
                        <input
                            id="epochs"
                            type="range"
                            min="10"
                            max="500"
                            step="10"
                            value={trainingConfig.epochs}
                            onChange={(e) => setTrainingConfig({ ...trainingConfig, epochs: parseInt(e.target.value) })}
                            className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-purple-500"
                        />
                        <div className="flex justify-between text-xs text-gray-500">
                            <span>10</span>
                            <span>500</span>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <div className="flex justify-between items-center">
                            <Label htmlFor="num_layers">Số Lớp</Label>
                            <span className="text-xs text-gray-400">{trainingConfig.model.num_layers}</span>
                        </div>
                        <input
                            id="num_layers"
                            type="range"
                            min="1"
                            max="5"
                            step="1"
                            value={trainingConfig.model.num_layers}
                            onChange={(e) => {
                                const newModel: ModelConfig = { ...trainingConfig.model, num_layers: parseInt(e.target.value) };
                                setTrainingConfig({ ...trainingConfig, model: newModel });
                            }}
                            className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-purple-500"
                        />
                        <div className="flex justify-between text-xs text-gray-500">
                            <span>1</span>
                            <span>5</span>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <div className="flex justify-between items-center">
                            <Label htmlFor="hidden_channels">Kênh Ẩn</Label>
                            <span className="text-xs text-gray-400">{trainingConfig.model.hidden_channels}</span>
                        </div>
                        <input
                            id="hidden_channels"
                            type="range"
                            min="8"
                            max="128"
                            step="8"
                            value={trainingConfig.model.hidden_channels}
                            onChange={(e) => {
                                const newModel: ModelConfig = { ...trainingConfig.model, hidden_channels: parseInt(e.target.value) };
                                setTrainingConfig({ ...trainingConfig, model: newModel });
                            }}
                            className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-purple-500"
                        />
                        <div className="flex justify-between text-xs text-gray-500">
                            <span>8</span>
                            <span>128</span>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <div className="flex justify-between items-center">
                            <Label htmlFor="dropout">Tỷ lệ Dropout</Label>
                            <span className="text-xs text-gray-400">{(trainingConfig.model.dropout * 100).toFixed(0)}%</span>
                        </div>
                        <input
                            id="dropout"
                            type="range"
                            min="0"
                            max="0.9"
                            step="0.1"
                            value={trainingConfig.model.dropout}
                            onChange={(e) => {
                                const newModel: ModelConfig = { ...trainingConfig.model, dropout: parseFloat(e.target.value) };
                                setTrainingConfig({ ...trainingConfig, model: newModel });
                            }}
                            className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-purple-500"
                        />
                        <div className="flex justify-between text-xs text-gray-500">
                            <span>0%</span>
                            <span>90%</span>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <div className="flex justify-between items-center">
                            <Label htmlFor="weight_decay">Giảm Trọng số (L2)</Label>
                            <span className="text-xs text-gray-400">{trainingConfig.weight_decay.toExponential(1)}</span>
                        </div>
                        <input
                            id="weight_decay"
                            type="range"
                            min="0"
                            max="0.01"
                            step="0.0001"
                            value={trainingConfig.weight_decay}
                            onChange={(e) => setTrainingConfig({ ...trainingConfig, weight_decay: parseFloat(e.target.value) })}
                            className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-purple-500"
                        />
                        <div className="flex justify-between text-xs text-gray-500">
                            <span>0</span>
                            <span>0.01</span>
                        </div>
                    </div>
                </div>

                <div className="flex items-center space-x-2 pt-2">
                    <input
                        type="checkbox"
                        id="use_dummy_data"
                        name="use_dummy_data"
                        className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                        checked={trainingConfig.use_dummy_data || false}
                        onChange={(e) => setTrainingConfig({ ...trainingConfig, use_dummy_data: e.target.checked })}
                    />
                    <label
                        htmlFor="use_dummy_data"
                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                    >
                        Sử dụng Dữ liệu Ảo/Mẫu (Không cần Upload)
                    </label>
                </div>

                <div className="flex gap-2 pt-2">
                    <Button
                        className="flex-1 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white shadow-lg hover:shadow-green-500/50 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                        variant={trainingState.isTraining ? "secondary" : "default"}
                        onClick={startTraining}
                        disabled={!isConnected || trainingState.isTraining}
                    >
                        <Play className="mr-2 h-4 w-4" /> Bắt đầu Huấn luyện
                    </Button>
                    <Button
                        className="flex-1 bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600 text-white shadow-lg hover:shadow-red-500/50 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                        variant="destructive"
                        onClick={stopTraining}
                        disabled={!isConnected || !trainingState.isTraining}
                    >
                        <Square className="mr-2 h-4 w-4" /> Dừng
                    </Button>
                </div>

                <div className="text-xs text-muted-foreground text-center">
                    Status: {trainingState.status}
                </div>
            </CardContent>
        </Card>
    );
}
