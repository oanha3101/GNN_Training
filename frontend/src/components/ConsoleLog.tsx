import React, { useRef, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { useAppStore } from '@/lib/store';
import { Terminal, X, Trash2 } from 'lucide-react';
import { Button } from './ui/button';

export function ConsoleLog() {
    const { consoleLogs, clearConsoleLogs } = useAppStore();
    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [consoleLogs]);

    const getLogColor = (type?: string) => {
        switch (type) {
            case 'success': return 'text-green-400';
            case 'error': return 'text-red-400';
            case 'warning': return 'text-yellow-400';
            default: return 'text-gray-300';
        }
    };

    const formatTime = (timestamp: number) => {
        const date = new Date(timestamp);
        return date.toLocaleTimeString();
    };

    return (
        <Card className="border-purple-500/20 hover:border-purple-500/40 transition-all duration-300">
            <CardHeader className="pb-2 flex flex-row items-center justify-between">
                <CardTitle className="flex items-center gap-2 text-sm">
                    <Terminal className="h-4 w-4 text-purple-400" />
                    Nhật ký Console
                </CardTitle>
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={clearConsoleLogs}
                    className="h-7 w-7 p-0 text-gray-400 hover:text-white"
                >
                    <Trash2 className="h-4 w-4" />
                </Button>
            </CardHeader>
            <CardContent className="p-0">
                <div 
                    ref={scrollRef}
                    className="h-[200px] overflow-y-auto bg-slate-950/50 p-4 font-mono text-xs space-y-1"
                    style={{ scrollbarWidth: 'thin' }}
                >
                    {consoleLogs.length === 0 ? (
                        <div className="text-gray-500 text-center py-8">Chưa có nhật ký...</div>
                    ) : (
                        consoleLogs.map((log, idx) => (
                            <div key={idx} className="flex gap-2">
                                <span className="text-gray-500 flex-shrink-0">
                                    [{formatTime(log.timestamp)}]
                                </span>
                                <span className={getLogColor(log.type)}>
                                    {log.message}
                                </span>
                            </div>
                        ))
                    )}
                </div>
            </CardContent>
        </Card>
    );
}
