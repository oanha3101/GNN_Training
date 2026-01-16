import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { LayoutDashboard, Sparkles, Brain, Target } from "lucide-react";
import { useAppStore } from "@/lib/store";

interface SidebarProps extends React.HTMLAttributes<HTMLDivElement> { }

export function Sidebar({ className }: SidebarProps) {
    const { activeTab, setActiveTab } = useAppStore();

    const menuItems = [
        { id: "dashboard", label: "Phòng Lab GNN", icon: LayoutDashboard, color: "from-blue-500 to-cyan-500", desc: "Huấn luyện & Trực quan hóa" },
        { id: "use-cases", label: "Ứng dụng Thực tế", icon: Brain, color: "from-purple-500 to-pink-500", desc: "Khám phá Use Cases" },
    ];

    return (
        <div className={cn("pb-12 w-64 border-r border-purple-500/20 bg-gradient-to-b from-slate-950/95 to-slate-900/95 backdrop-blur-sm h-screen fixed left-0 top-0 z-30 shadow-2xl", className)}>
            <div className="space-y-4 py-4">
                <div className="px-3 py-2">
                    <div className="mb-6 px-4 flex items-center gap-2">
                        <Sparkles className="h-6 w-6 text-purple-400 animate-pulse-glow" />
                        <h2 className="text-2xl font-bold tracking-tight bg-gradient-to-r from-purple-400 via-pink-400 to-purple-400 bg-clip-text text-transparent bg-[length:200%_auto] animate-[shimmer_3s_linear_infinite]">
                            GNN Lab
                        </h2>
                    </div>
                    <div className="space-y-2">
                        {menuItems.map((item) => {
                            const isActive = activeTab === item.id;
                            return (
                                <Button
                                    key={item.id}
                                    variant="ghost"
                                    className={cn(
                                        "w-full justify-start transition-all duration-300 group relative overflow-hidden h-auto py-3 px-3",
                                        isActive 
                                            ? "bg-gradient-to-r from-purple-500/20 to-pink-500/20 text-white border-l-2 border-purple-400 shadow-lg glow-purple" 
                                            : "text-gray-400 hover:text-white hover:bg-slate-800/50"
                                    )}
                                    onClick={() => setActiveTab(item.id)}
                                >
                                    <div className={cn(
                                        "absolute inset-0 bg-gradient-to-r opacity-0 group-hover:opacity-100 transition-opacity duration-300",
                                        item.color
                                    )} style={{ mixBlendMode: 'overlay' }}></div>
                                    <div className="flex items-center gap-3 relative z-10 w-full">
                                        <item.icon className={cn(
                                            "h-5 w-5 transition-transform duration-300 flex-shrink-0",
                                            isActive && "scale-110"
                                        )} />
                                        <div className="flex flex-col items-start flex-1 min-w-0">
                                            <span className="font-semibold text-sm">{item.label}</span>
                                            <span className="text-xs opacity-70 truncate w-full">{item.desc}</span>
                                        </div>
                                    </div>
                                </Button>
                            );
                        })}
                    </div>
                    
                    <div className="mt-8 px-4 pt-4 border-t border-purple-500/20">
                        <div className="text-xs text-gray-500 space-y-1">
                            <div className="flex items-center gap-2 text-purple-400 mb-2">
                                <Target className="h-3 w-3" />
                                <span className="font-medium">Lĩnh vực</span>
                            </div>
                            <div>• Gian lận Tài chính</div>
                            <div>• Mạng lưới Tội phạm</div>
                            <div>• Sinh học Phân tử</div>
                            <div>• Khám phá Thuốc</div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
