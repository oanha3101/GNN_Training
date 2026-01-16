import React, { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Line, Text, Html } from '@react-three/drei';
import { useAppStore } from '@/lib/store';
import * as THREE from 'three';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';

// Individual Node Component
const Node = ({ 
    position, 
    color, 
    label, 
    id, 
    isSelected, 
    onSelect 
}: { 
    position: [number, number, number], 
    color: string, 
    label: string,
    id: string,
    isSelected: boolean,
    onSelect: () => void
}) => {
    const meshRef = useRef<THREE.Mesh>(null);
    const [hovered, setHovered] = React.useState(false);

    useFrame(() => {
        if (meshRef.current) {
            meshRef.current.scale.lerp(new THREE.Vector3(hovered || isSelected ? 1.3 : 1, hovered || isSelected ? 1.3 : 1, hovered || isSelected ? 1.3 : 1), 0.1);
        }
    });

    return (
        <mesh 
            ref={meshRef}
            position={position}
            onClick={(e) => {
                e.stopPropagation();
                onSelect();
            }}
            onPointerOver={() => setHovered(true)}
            onPointerOut={() => setHovered(false)}
        >
            <sphereGeometry args={[0.5, 32, 32]} />
            <meshStandardMaterial 
                color={isSelected ? "#fbbf24" : (hovered ? "#60a5fa" : color)} 
                emissive={isSelected ? "#fbbf24" : "#000000"}
                emissiveIntensity={isSelected ? 0.3 : 0}
            />
            {(hovered || isSelected) && (
                <Html distanceFactor={10} position={[0, 1, 0]} center>
                    <div className="bg-black/80 text-white text-xs px-2 py-1 rounded border border-purple-400 pointer-events-none whitespace-nowrap">
                        Node {id}
                    </div>
                </Html>
            )}
        </mesh>
    );
};

// Edges Component (Attention) with dynamic colors based on attention weights
const Connections = ({ nodes, links }: { nodes: any[], links: any[] }) => {
    // Map node IDs to positions
    const nodeMap = useMemo(() => {
        const map = new Map();
        nodes.forEach(n => map.set(n.id, n.pos));
        return map;
    }, [nodes]);

    // Get attention range for normalization
    const attentionRange = useMemo(() => {
        if (links.length === 0) return { min: 0, max: 1 };
        const attentions = links.map(l => l.attention || 0).filter(a => a > 0);
        if (attentions.length === 0) return { min: 0, max: 1 };
        return {
            min: Math.min(...attentions),
            max: Math.max(...attentions)
        };
    }, [links]);

    const getAttentionColor = (attention: number) => {
        if (!attention || attentionRange.max === attentionRange.min) return "#ffffff";
        const normalized = (attention - attentionRange.min) / (attentionRange.max - attentionRange.min);
        // Gradient from cyan (low) to purple (high)
        if (normalized < 0.5) {
            const t = normalized * 2;
            return `rgb(${Math.round(34 + t * 221)}, ${Math.round(197 + t * 58)}, ${Math.round(94 + t * 161)})`;
        } else {
            const t = (normalized - 0.5) * 2;
            return `rgb(${Math.round(168 - t * 134)}, ${Math.round(85 + t * 170)}, ${Math.round(247)})`;
        }
    };

    return (
        <>
            {links.map((link, i) => {
                const start = nodeMap.get(link.source);
                const end = nodeMap.get(link.target);

                if (!start || !end) return null;

                const startPos = new THREE.Vector3(start.x, start.y, start.z);
                const endPos = new THREE.Vector3(end.x, end.y, end.z);

                // Normalize attention weight for opacity and width
                const attention = link.attention || 0;
                const opacity = Math.min(Math.max((attention - attentionRange.min) / (attentionRange.max - attentionRange.min || 1), 0.1), 1);
                const color = getAttentionColor(attention);

                return (
                    <Line
                        key={i}
                        points={[startPos, endPos]}
                        color={color}
                        transparent
                        opacity={opacity}
                        lineWidth={Math.max(opacity * 3, 0.5)}
                    />
                );
            })}
        </>
    );
};

// Main Scene Component
const Scene = () => {
    const { visualNodes, visualLinks, selectedNode, setSelectedNode } = useAppStore();

    return (
        <>
            <ambientLight intensity={0.6} />
            <pointLight position={[10, 10, 10]} intensity={1.5} color="#a855f7" />
            <pointLight position={[-10, -10, -10]} intensity={0.8} color="#3b82f6" />
            <directionalLight position={[0, 10, 5]} intensity={0.5} />
            <OrbitControls 
                enableDamping={true} 
                dampingFactor={0.05}
                autoRotate={false}
                autoRotateSpeed={0.5}
                minDistance={5}
                maxDistance={50}
                enablePan={true}
            />

            {visualNodes.map(node => (
                <Node
                    key={node.id}
                    position={[node.pos.x, node.pos.y, node.pos.z]}
                    color={node.color}
                    label={node.id}
                    id={node.id}
                    isSelected={selectedNode?.id === node.id}
                    onSelect={() => setSelectedNode(node)}
                />
            ))}

            <Connections nodes={visualNodes} links={visualLinks} />
        </>
    );
};

export function TrainingVisualizer() {
    const { selectedNode, setSelectedNode } = useAppStore();

    return (
        <Card className="h-[600px] flex flex-col border-purple-500/20 hover:border-purple-500/40 transition-all duration-300 overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-blue-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"></div>
            <CardHeader className="pb-2 relative z-10 bg-gradient-to-r from-purple-500/10 to-blue-500/10 border-b border-purple-500/20 flex justify-between items-center">
                <CardTitle className="flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-purple-400 animate-pulse-glow"></div>
                    Trực quan hóa 3D
                </CardTitle>
                <div className="text-xs text-gray-400">
                    Click vào nodes để xem chi tiết • Chuột: Xoay • Scroll: Zoom • Kéo: Pan
                </div>
            </CardHeader>
            <CardContent className="flex-1 p-0 relative overflow-hidden rounded-b-xl">
                <div className="absolute inset-0 bg-gradient-to-br from-slate-950 via-purple-950/30 to-slate-950">
                    <Canvas camera={{ position: [0, 0, 20], fov: 60 }}>
                        <Scene />
                    </Canvas>
                </div>
                {selectedNode && (
                    <div className="absolute top-4 right-4 bg-black/80 backdrop-blur-sm border border-purple-500/50 rounded-lg p-4 text-white text-sm z-20 max-w-xs">
                        <div className="flex justify-between items-center mb-2">
                            <h4 className="font-semibold text-purple-300">Chi tiết Node</h4>
                            <button 
                                onClick={() => setSelectedNode(null)}
                                className="text-gray-400 hover:text-white"
                            >
                                ×
                            </button>
                        </div>
                        <div className="space-y-1">
                            <div><span className="text-gray-400">ID:</span> {selectedNode.id}</div>
                            <div><span className="text-gray-400">Vị trí:</span> ({selectedNode.pos.x.toFixed(2)}, {selectedNode.pos.y.toFixed(2)}, {selectedNode.pos.z.toFixed(2)})</div>
                            <div><span className="text-gray-400">Màu:</span> <span className="inline-block w-4 h-4 rounded-full align-middle ml-1" style={{ backgroundColor: selectedNode.color }}></span></div>
                        </div>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
