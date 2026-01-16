from typing import List, Dict, Optional, Union, Any
from pydantic import BaseModel, Field

# --- configuration ---

class ModelConfig(BaseModel):
    model_type: str = "GCN" # GCN, GAT, SAGE
    hidden_channels: int = 16
    num_layers: int = 2
    dropout: float = 0.5
    heads: int = 1 # For GAT

class TrainingConfig(BaseModel):
    learning_rate: float = 0.01
    weight_decay: float = 5e-4
    epochs: int = 200
    use_dummy_data: bool = False
    model: ModelConfig

# --- Data Structures ---

class Point3D(BaseModel):
    x: float
    y: float
    z: float

class NodeInfo(BaseModel):
    id: str
    label: Optional[str] = None
    original_features: Optional[List[float]] = None # Raw features if needed
    
class EdgeInfo(BaseModel):
    source: str
    target: str
    weight: float = 1.0

class GraphData(BaseModel):
    nodes: List[NodeInfo]
    edges: List[EdgeInfo]
    num_features: int
    num_classes: int

# --- WebSocket Messages (Server -> Client) ---

class VisualNode(BaseModel):
    id: str
    pos: Point3D # The embedding projection (3D)
    color: str # Class or heatmap color
    size: float = 1.0

class Connection(BaseModel):
    source: str
    target: str
    attention: float = 0.0 # For visualization of edge importance

class TrainingStep(BaseModel):
    type: str = "training_step"
    epoch: int
    loss: float
    accuracy: float
    nodes: List[VisualNode]
    links: List[Connection] # Only send significant links or attention weights

class SystemStatus(BaseModel):
    type: str = "status"
    state: str # "idle", "training", "completed", "error"
    message: str
    progress: Optional[float] = None

# --- WebSocket Messages (Client -> Server) ---

class TrainingStartRequest(BaseModel):
    type: str = "start_training"
    config: TrainingConfig

class TrainingStopRequest(BaseModel):
    type: str = "stop_training"

# Union for parsing
ClientMessage = Union[TrainingStartRequest, TrainingStopRequest]
ServerMessage = Union[TrainingStep, SystemStatus]
