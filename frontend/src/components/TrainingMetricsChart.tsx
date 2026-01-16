import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { useAppStore } from '@/lib/store';

export function TrainingMetricsChart() {
    const { trainingHistory, trainingRuns } = useAppStore();

    // Prepare data for current run
    const chartData = trainingHistory.map(entry => ({
        epoch: entry.epoch,
        loss: entry.loss,
        accuracy: entry.accuracy * 100, // Convert to percentage
        valLoss: entry.valLoss,
        valAccuracy: entry.valAccuracy ? entry.valAccuracy * 100 : undefined
    }));

    return (
        <Card className="border-purple-500/20 hover:border-purple-500/40 transition-all duration-300">
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-purple-400 animate-pulse-glow"></div>
                    Chỉ số Huấn luyện
                </CardTitle>
            </CardHeader>
            <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={chartData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                        <XAxis 
                            dataKey="epoch" 
                            stroke="#9ca3af"
                            label={{ value: 'Epoch', position: 'insideBottom', offset: -5, fill: '#9ca3af' }}
                        />
                        <YAxis 
                            yAxisId="left"
                            stroke="#ef4444"
                            label={{ value: 'Mất mát', angle: -90, position: 'insideLeft', fill: '#ef4444' }}
                        />
                        <YAxis 
                            yAxisId="right"
                            orientation="right"
                            stroke="#22c55e"
                            label={{ value: 'Độ chính xác (%)', angle: 90, position: 'insideRight', fill: '#22c55e' }}
                        />
                        <Tooltip 
                            contentStyle={{ 
                                backgroundColor: '#1f2937', 
                                border: '1px solid #4b5563',
                                borderRadius: '8px'
                            }}
                            labelStyle={{ color: '#e5e7eb' }}
                        />
                        <Legend wrapperStyle={{ paddingTop: '20px' }} />
                        <Line 
                            yAxisId="left"
                            type="monotone" 
                            dataKey="loss" 
                            stroke="#ef4444" 
                            strokeWidth={2}
                            dot={false}
                            name="Mất mát"
                            animationDuration={300}
                        />
                        <Line 
                            yAxisId="right"
                            type="monotone" 
                            dataKey="accuracy" 
                            stroke="#22c55e" 
                            strokeWidth={2}
                            dot={false}
                            name="Độ chính xác (%)"
                            animationDuration={300}
                        />
                        {chartData[0]?.valLoss !== undefined && (
                            <Line 
                                yAxisId="left"
                                type="monotone" 
                                dataKey="valLoss" 
                                stroke="#f97316" 
                                strokeWidth={2}
                                strokeDasharray="5 5"
                                dot={false}
                                name="Mất mát Validation"
                                animationDuration={300}
                            />
                        )}
                        {chartData[0]?.valAccuracy !== undefined && (
                            <Line 
                                yAxisId="right"
                                type="monotone" 
                                dataKey="valAccuracy" 
                                stroke="#3b82f6" 
                                strokeWidth={2}
                                strokeDasharray="5 5"
                                dot={false}
                                name="Độ chính xác Validation (%)"
                                animationDuration={300}
                            />
                        )}
                    </LineChart>
                </ResponsiveContainer>
                {chartData.length === 0 && (
                    <div className="h-[300px] flex items-center justify-center text-gray-500">
                        Chưa có dữ liệu huấn luyện. Bắt đầu huấn luyện để xem chỉ số.
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
