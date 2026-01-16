import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { useAppStore } from '@/lib/store';
import { Target, TrendingDown, TrendingUp, Activity } from 'lucide-react';

export function StatusPanel() {
    const { trainingState } = useAppStore();

    return (
        <div className="grid gap-4 md:grid-cols-3">
            <Card className="relative overflow-hidden border-blue-500/20 hover:border-blue-500/40 transition-all duration-300 hover:shadow-lg hover:shadow-blue-500/20 group">
                <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 relative z-10">
                    <CardTitle className="text-sm font-medium text-gray-400">
                        Epoch Hiện tại
                    </CardTitle>
                    <Activity className="h-4 w-4 text-blue-400 animate-pulse-glow" />
                </CardHeader>
                <CardContent className="relative z-10">
                    <div className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent transition-all duration-300 group-hover:scale-110 inline-block">
                        {trainingState.epoch}
                    </div>
                    <p className="text-xs text-gray-500 mt-1">Tiến trình huấn luyện</p>
                </CardContent>
            </Card>
            
            <Card className="relative overflow-hidden border-red-500/20 hover:border-red-500/40 transition-all duration-300 hover:shadow-lg hover:shadow-red-500/20 group">
                <div className="absolute inset-0 bg-gradient-to-br from-red-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 relative z-10">
                    <CardTitle className="text-sm font-medium text-gray-400">
                        Mất mát (Loss)
                    </CardTitle>
                    <TrendingDown className="h-4 w-4 text-red-400" />
                </CardHeader>
                <CardContent className="relative z-10">
                    <div className="text-3xl font-bold bg-gradient-to-r from-red-400 to-orange-400 bg-clip-text text-transparent transition-all duration-300 group-hover:scale-110 inline-block">
                        {trainingState.loss.toFixed(4)}
                    </div>
                    <p className="text-xs text-gray-500 mt-1">Thấp hơn = Tốt hơn</p>
                </CardContent>
            </Card>
            
            <Card className="relative overflow-hidden border-green-500/20 hover:border-green-500/40 transition-all duration-300 hover:shadow-lg hover:shadow-green-500/20 group">
                <div className="absolute inset-0 bg-gradient-to-br from-green-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 relative z-10">
                    <CardTitle className="text-sm font-medium text-gray-400">
                        Độ chính xác
                    </CardTitle>
                    <TrendingUp className="h-4 w-4 text-green-400" />
                </CardHeader>
                <CardContent className="relative z-10">
                    <div className="text-3xl font-bold bg-gradient-to-r from-green-400 to-emerald-400 bg-clip-text text-transparent transition-all duration-300 group-hover:scale-110 inline-block">
                        {(trainingState.accuracy * 100).toFixed(2)}%
                    </div>
                    <p className="text-xs text-gray-500 mt-1">Cao hơn = Tốt hơn</p>
                </CardContent>
            </Card>
        </div>
    );
}
