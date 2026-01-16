import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Button } from './ui/button';
import { uploadFile } from '@/lib/api';
import { UploadCloud, CheckCircle, AlertCircle } from 'lucide-react';
import { useAppStore } from '@/lib/store';

export function FileUpload() {
    const [file, setFile] = useState<File | null>(null);
    const [isUploading, setIsUploading] = useState(false);
    const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);
    const setGraphData = useAppStore(state => state.setGraphData);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0]);
            setMessage(null);
        }
    };

    const handleUpload = async () => {
        if (!file) return;

        setIsUploading(true);
        setMessage(null);

        try {
            const data = await uploadFile(file);
            setGraphData(data); // Assuming backend returns GraphData format
            setMessage({ type: 'success', text: 'Tải lên và phân tích tệp tin thành công!' });
        } catch (error) {
            console.error(error);
            setMessage({ type: 'error', text: 'Tải lên tệp tin thất bại.' });
        } finally {
            setIsUploading(false);
        }
    };

    return (
        <Card className="border-purple-500/20 hover:border-purple-500/40 transition-all duration-300 group max-w-2xl mx-auto">
            <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-blue-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none rounded-lg"></div>
            <CardHeader className="relative z-10">
                <CardTitle className="flex items-center gap-2">
                    <UploadCloud className="h-5 w-5 text-purple-400" />
                    <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">Tải lên Dữ liệu</span>
                </CardTitle>
                <CardDescription>Tải lên Dữ liệu Đồ thị của bạn (Excel/CSV)</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 relative z-10">
                <div className="grid w-full max-w-sm items-center gap-1.5">
                    <Label htmlFor="file">Tệp tin</Label>
                    <Input id="file" type="file" accept=".xlsx,.csv" onChange={handleFileChange} />
                </div>

                {file && (
                    <Button
                        onClick={handleUpload}
                        disabled={isUploading}
                        className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white shadow-lg hover:shadow-purple-500/50 transition-all duration-300 disabled:opacity-50"
                    >
                        {isUploading ? (
                            <><div className="animate-spin mr-2 h-4 w-4 border-2 border-white border-t-transparent rounded-full"></div> Đang tải lên...</>
                        ) : (
                            <><UploadCloud className="mr-2 h-4 w-4" /> Tải lên Tệp tin</>
                        )}
                    </Button>
                )}

                {message && (
                    <div className={`flex items-center text-sm ${message.type === 'success' ? 'text-green-500' : 'text-red-500'}`}>
                        {message.type === 'success' ? <CheckCircle className="mr-2 h-4 w-4" /> : <AlertCircle className="mr-2 h-4 w-4" />}
                        {message.text}
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
