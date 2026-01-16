import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Building2, ShieldAlert, Dna, FlaskConical, Network, TrendingUp, Users, Microscope } from 'lucide-react';
import { Button } from './ui/button';

interface UseCase {
    id: string;
    title: string;
    icon: React.ReactNode;
    description: string;
    applications: string[];
    example: {
        scenario: string;
        nodes: string;
        edges: string;
        insight: string;
    };
    color: string;
    gradient: string;
}

const useCases: UseCase[] = [
    {
        id: 'banking',
        title: 'Ngân hàng & Tài chính',
        icon: <Building2 className="h-6 w-6" />,
        description: 'Phát hiện giao dịch gian lận, phân tích mạng lưới khách hàng và dự đoán rủi ro tín dụng bằng mạng neural đồ thị.',
        applications: [
            'Phát hiện Gian lận: Nhận diện mẫu giao dịch đáng ngờ',
            'Rủi ro Tín dụng: Phân tích mạng lưới quan hệ khách hàng',
            'Chống Rửa tiền: Phát hiện mẫu luồng tiền phức tạp',
            'Phân khúc Khách hàng: Nhóm người dùng theo hành vi giao dịch'
        ],
        example: {
            scenario: 'Phát hiện mạng lưới giao dịch gian lận',
            nodes: 'Tài khoản, Giao dịch, Người bán',
            edges: 'Luồng tiền, Quan hệ',
            insight: 'GNN xác định các cụm đáng ngờ nơi nhiều tài khoản kết nối qua các mẫu bất thường'
        },
        color: 'text-blue-400',
        gradient: 'from-blue-500/20 to-cyan-500/20'
    },
    {
        id: 'crime',
        title: 'Phân tích Mạng Tội phạm',
        icon: <ShieldAlert className="h-6 w-6" />,
        description: 'Khám phá tổ chức tội phạm, phát hiện các mối liên hệ ẩn và dự đoán điểm nóng tội phạm thông qua phân tích mạng.',
        applications: [
            'Tội phạm Có tổ chức: Lập bản đồ cấu trúc mạng tội phạm',
            'Tội phạm Mạng: Phát hiện botnet và nhóm hacker',
            'Khủng bố: Xác định kết nối tế bào khủng bố',
            'Hoạt động Cảnh sát: Tối ưu phân bổ tài nguyên'
        ],
        example: {
            scenario: 'Lập bản đồ mạng lưới tội phạm có tổ chức',
            nodes: 'Nghi phạm, Địa điểm, Sự kiện',
            edges: 'Giao tiếp, Liên kết',
            insight: 'GNN tiết lộ các nhân vật ảnh hưởng chính và đường dẫn quan trọng trong mạng tội phạm'
        },
        color: 'text-red-400',
        gradient: 'from-red-500/20 to-orange-500/20'
    },
    {
        id: 'biology',
        title: 'Sinh học Phân tử',
        icon: <Dna className="h-6 w-6" />,
        description: 'Hiểu tương tác protein, dự đoán chức năng gen và phân tích mạng sinh học để khám phá thuốc.',
        applications: [
            'Tương tác Protein-Protein: Dự đoán vị trí liên kết',
            'Dự đoán Chức năng Gen: Phân loại vai trò gen',
            'Mạng Bệnh: Hiểu đường dẫn bệnh',
            'Nghiên cứu Tiến hóa: Phân tích cây phát sinh loài'
        ],
        example: {
            scenario: 'Dự đoán tương tác protein-protein',
            nodes: 'Protein, Gen, Hợp chất',
            edges: 'Tương tác, Đường dẫn',
            insight: 'GNN dự đoán các tương tác protein mới dựa trên sự tương đồng cấu trúc và chức năng'
        },
        color: 'text-green-400',
        gradient: 'from-green-500/20 to-emerald-500/20'
    },
    {
        id: 'chemistry',
        title: 'Khám phá Thuốc',
        icon: <FlaskConical className="h-6 w-6" />,
        description: 'Thiết kế phân tử mới, dự đoán tính chất thuốc và khám phá ứng viên thuốc tiềm năng bằng đồ thị phân tử.',
        applications: [
            'Dự đoán Tính chất Phân tử: Ước tính hiệu quả thuốc',
            'Tương tác Thuốc-Đích: Tìm ứng viên thuốc',
            'Dự đoán Phản ứng Hóa học: Tối ưu tổng hợp',
            'Dự đoán Độc tính: Sàng lọc hợp chất an toàn'
        ],
        example: {
            scenario: 'Dự đoán tương tác thuốc-đích',
            nodes: 'Phân tử, Protein, Tác dụng phụ',
            edges: 'Liên kết, Phản ứng',
            insight: 'GNN học mẫu phân tử để đề xuất ứng viên thuốc mới với các tính chất mong muốn'
        },
        color: 'text-purple-400',
        gradient: 'from-purple-500/20 to-pink-500/20'
    },
    {
        id: 'social',
        title: 'Phân tích Mạng Xã hội',
        icon: <Users className="h-6 w-6" />,
        description: 'Phân tích kết nối xã hội, dự đoán hành vi người dùng và hiểu cách lan truyền thông tin trong mạng xã hội.',
        applications: [
            'Hệ thống Gợi ý: Đề xuất bạn bè/nội dung',
            'Marketing Viral: Xác định người có ảnh hưởng',
            'Phát hiện Cộng đồng: Tìm cụm người dùng',
            'Lan truyền Thông tin: Dự đoán lan truyền xu hướng'
        ],
        example: {
            scenario: 'Xác định người ảnh hưởng và gợi ý nội dung',
            nodes: 'Người dùng, Bài đăng, Chủ đề',
            edges: 'Theo dõi, Thích, Chia sẻ',
            insight: 'GNN xác định các người ảnh hưởng chính và dự đoán nội dung nào sẽ lan truyền'
        },
        color: 'text-yellow-400',
        gradient: 'from-yellow-500/20 to-orange-500/20'
    },
    {
        id: 'supply',
        title: 'Tối ưu Chuỗi Cung ứng',
        icon: <Network className="h-6 w-6" />,
        description: 'Tối ưu hóa logistics, dự đoán gián đoạn và tăng cường khả năng phục hồi chuỗi cung ứng thông qua phân tích mạng.',
        applications: [
            'Tối ưu Tuyến đường: Tìm đường giao hàng hiệu quả',
            'Quản lý Rủi ro: Dự đoán gián đoạn cung ứng',
            'Lựa chọn Nhà cung cấp: Chọn đối tác đáng tin cậy',
            'Dự báo Nhu cầu: Dự đoán nhu cầu vật liệu'
        ],
        example: {
            scenario: 'Tối ưu hóa mạng lưới chuỗi cung ứng',
            nodes: 'Nhà cung cấp, Kho, Nhà bán lẻ',
            edges: 'Tuyến vận chuyển, Đơn hàng',
            insight: 'GNN tối ưu hóa tuyến đường và dự đoán điểm nghẽn trong mạng cung ứng phức tạp'
        },
        color: 'text-indigo-400',
        gradient: 'from-indigo-500/20 to-purple-500/20'
    }
];

export function UseCases() {
    const [selectedUseCase, setSelectedUseCase] = useState<UseCase | null>(useCases[0]);

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="text-center space-y-2">
                <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-400 via-pink-400 to-purple-400 bg-clip-text text-transparent">
                    Ứng dụng GNN trong Thực tế
                </h1>
                <p className="text-gray-400 max-w-2xl mx-auto">
                    Khám phá cách Mạng Neural Đồ thị giải quyết các vấn đề phức tạp trong nhiều ngành công nghiệp và lĩnh vực khác nhau
                </p>
            </div>

            {/* Use Cases Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {useCases.map((useCase) => (
                    <Card
                        key={useCase.id}
                        className={`
                            cursor-pointer transition-all duration-300 border-2
                            ${selectedUseCase?.id === useCase.id 
                                ? 'border-purple-500 shadow-lg shadow-purple-500/20' 
                                : 'border-transparent hover:border-purple-500/50'
                            }
                        `}
                        onClick={() => setSelectedUseCase(useCase)}
                    >
                        <CardHeader className="pb-3">
                            <div className="flex items-start justify-between">
                                <div className={`${useCase.color} p-2 rounded-lg bg-black/20`}>
                                    {useCase.icon}
                                </div>
                                {selectedUseCase?.id === useCase.id && (
                                    <div className="h-2 w-2 rounded-full bg-purple-400 animate-pulse-glow"></div>
                                )}
                            </div>
                            <CardTitle className="text-lg mt-2">{useCase.title}</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <CardDescription className="text-sm line-clamp-3">
                                {useCase.description}
                            </CardDescription>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* Detailed View */}
            {selectedUseCase && (
                <Card className={`border-2 border-purple-500/50 bg-gradient-to-br ${selectedUseCase.gradient}`}>
                    <CardHeader>
                        <div className="flex items-center gap-3">
                            <div className={`${selectedUseCase.color} p-3 rounded-lg bg-black/30`}>
                                {selectedUseCase.icon}
                            </div>
                            <div>
                                <CardTitle className="text-2xl">{selectedUseCase.title}</CardTitle>
                                <CardDescription className="mt-1">{selectedUseCase.description}</CardDescription>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        {/* Key Applications */}
                        <div>
                            <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                                <TrendingUp className="h-5 w-5 text-purple-400" />
                                Ứng dụng Chính
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                {selectedUseCase.applications.map((app, idx) => (
                                    <div key={idx} className="flex items-start gap-2 p-3 bg-black/30 rounded-lg border border-purple-500/20">
                                        <div className="h-1.5 w-1.5 rounded-full bg-purple-400 mt-2 flex-shrink-0"></div>
                                        <span className="text-sm text-gray-300">{app}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Example Scenario */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-4">
                                <h3 className="text-lg font-semibold flex items-center gap-2">
                                    <Microscope className="h-5 w-5 text-purple-400" />
                                    Ví dụ Tình huống
                                </h3>
                                <div className="space-y-3">
                                    <div className="p-4 bg-black/40 rounded-lg border border-purple-500/20">
                                        <div className="text-xs text-purple-400 mb-1">Tình huống</div>
                                        <div className="text-sm">{selectedUseCase.example.scenario}</div>
                                    </div>
                                    <div className="p-4 bg-black/40 rounded-lg border border-purple-500/20">
                                        <div className="text-xs text-purple-400 mb-1">Nút (Nodes)</div>
                                        <div className="text-sm">{selectedUseCase.example.nodes}</div>
                                    </div>
                                    <div className="p-4 bg-black/40 rounded-lg border border-purple-500/20">
                                        <div className="text-xs text-purple-400 mb-1">Cạnh (Edges)</div>
                                        <div className="text-sm">{selectedUseCase.example.edges}</div>
                                    </div>
                                </div>
                            </div>
                            <div className="space-y-4">
                                <h3 className="text-lg font-semibold flex items-center gap-2">
                                    <Network className="h-5 w-5 text-purple-400" />
                                    Giải pháp GNN
                                </h3>
                                <div className="p-6 bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-lg border border-purple-500/30 h-full flex items-center">
                                    <p className="text-sm leading-relaxed">{selectedUseCase.example.insight}</p>
                                </div>
                                <Button 
                                    className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white"
                                    onClick={() => {
                                        // TODO: Load demo data for this use case
                                        console.log(`Load demo for: ${selectedUseCase.id}`);
                                    }}
                                >
                                    Thử Use Case Này
                                </Button>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
