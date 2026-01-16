import { MainLayout } from "@/components/layout/MainLayout";
import { FileUpload } from "@/components/FileUpload";
import { TrainingControl } from "@/components/TrainingControl";
import { TrainingVisualizer } from "@/components/TrainingVisualizer";
import { StatusPanel } from "@/components/StatusPanel";
import { TrainingMetricsChart } from "@/components/TrainingMetricsChart";
import { ConsoleLog } from "@/components/ConsoleLog";
import { UseCases } from "@/components/UseCases";
import { useAppStore } from "@/lib/store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

function App() {
    const { activeTab } = useAppStore();
    return (
        <MainLayout>
            <div className="flex flex-col gap-6">
                {activeTab === 'dashboard' && (
                    <div className="space-y-6">
                        <StatusPanel />
                        <Tabs defaultValue="visualize" className="w-full">
                            <TabsList className="grid w-full max-w-md grid-cols-2 mb-6">
                                <TabsTrigger value="visualize">Huấn luyện & Trực quan</TabsTrigger>
                                <TabsTrigger value="upload">Tải lên Dữ liệu</TabsTrigger>
                            </TabsList>
                            <TabsContent value="visualize" className="space-y-6">
                                <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                                    <div className="lg:col-span-1 space-y-6">
                                        <TrainingControl />
                                        <ConsoleLog />
                                    </div>
                                    <div className="lg:col-span-3 space-y-6">
                                        <TrainingVisualizer />
                                        <TrainingMetricsChart />
                                    </div>
                                </div>
                            </TabsContent>
                            <TabsContent value="upload">
                                <div className="max-w-2xl">
                                    <FileUpload />
                                </div>
                            </TabsContent>
                        </Tabs>
                    </div>
                )}

                {activeTab === 'use-cases' && (
                    <UseCases />
                )}
            </div>
        </MainLayout>
    );
}

export default App
