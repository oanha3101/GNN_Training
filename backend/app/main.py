import asyncio
import json
import random
import math
from typing import List, Dict, Any
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.schemas.protocol import (
    ClientMessage, ServerMessage, TrainingStartRequest, TrainingStopRequest,
    TrainingStep, SystemStatus, VisualNode, Connection, Point3D
)

app = FastAPI(
    title=settings.PROJECT_NAME,
    openapi_url=f"{settings.API_V1_STR}/openapi.json"
)

# Set all CORS enabled origins
if settings.BACKEND_CORS_ORIGINS:
    app.add_middleware(
        CORSMiddleware,
        allow_origins=[str(origin) for origin in settings.BACKEND_CORS_ORIGINS],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

@app.get("/")
async def root():
    return {"message": "GNN Visualizer API is running", "status": "ok"}

# --- Dummy Data Generator ---

def generate_dummy_nodes(count: int = 50) -> List[Dict[str, Any]]:
    nodes = []
    for i in range(count):
        # Assign to one of 3 clusters
        cluster = i % 3
        # Initial random position
        nodes.append({
            "id": str(i),
            "cluster": cluster,
            "pos": {
                "x": random.uniform(-10, 10),
                "y": random.uniform(-10, 10),
                "z": random.uniform(-10, 10)
            }
        })
    return nodes

def generate_dummy_edges(nodes: List[Dict[str, Any]], density: float = 0.1) -> List[Dict[str, Any]]:
    edges = []
    ids = [n["id"] for n in nodes]
    for i in ids:
        for j in ids:
            if i != j and random.random() < density:
                edges.append({"source": i, "target": j, "weight": random.random()})
    return edges

# --- Training Simulation ---

class TrainingSession:
    def __init__(self, config):
        self.config = config
        self.epoch = 0
        self.max_epochs = config.epochs
        self.nodes = generate_dummy_nodes(50) if config.use_dummy_data else [] # Handle real data later
        self.edges = generate_dummy_edges(self.nodes) if config.use_dummy_data else []
        self.accuracy = 0.1
        self.loss = 2.5
        self.is_running = False

    def step(self):
        self.epoch += 1
        
        # Simulate convergence
        progress = self.epoch / self.max_epochs
        self.loss = max(0.1, 2.5 * (1 - progress) + random.uniform(-0.1, 0.1))
        self.accuracy = min(0.95, 0.1 + 0.8 * progress + random.uniform(-0.05, 0.05))

        # Simulate embedding updates (clustering)
        # Move nodes towards their cluster centers
        centers = {
            0: {"x": -5, "y": -5, "z": 0},
            1: {"x": 5, "y": 0, "z": 5},
            2: {"x": 0, "y": 5, "z": -5}
        }

        visual_nodes = []
        for n in self.nodes:
            center = centers[n["cluster"]]
            # Move slightly towards center
            dx = center["x"] - n["pos"]["x"]
            dy = center["y"] - n["pos"]["y"]
            dz = center["z"] - n["pos"]["z"]
            
            rate = 0.05
            n["pos"]["x"] += dx * rate + random.uniform(-0.1, 0.1)
            n["pos"]["y"] += dy * rate + random.uniform(-0.1, 0.1)
            n["pos"]["z"] += dz * rate + random.uniform(-0.1, 0.1)

            visual_nodes.append(VisualNode(
                id=n["id"],
                pos=Point3D(x=n["pos"]["x"], y=n["pos"]["y"], z=n["pos"]["z"]),
                color=["#ff0000", "#00ff00", "#0000ff"][n["cluster"]],
                size=1.0
            ))

        # Simulate dynamic attention (highlight some edges)
        visual_links = []
        for e in self.edges[:20]: # Only send a subset to avoid clutter
            visual_links.append(Connection(
                source=e["source"],
                target=e["target"],
                attention=random.random()
            ))

        return TrainingStep(
            epoch=self.epoch,
            loss=self.loss,
            accuracy=self.accuracy,
            nodes=visual_nodes,
            links=visual_links
        )

# --- WebSocket Handler ---

@app.websocket("/ws/train")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    session = None
    
    try:
        while True:
            # If training is running, we need to send updates AND listen for stop commands
            if session and session.is_running:
                # 1. Send Training Step
                if session.epoch < session.max_epochs:
                    step_data = session.step()
                    await websocket.send_json(step_data.dict())
                    # Throttle simulation speed
                    await asyncio.sleep(0.1) 
                else:
                    await websocket.send_json(SystemStatus(state="completed", message="Training Completed").dict())
                    session.is_running = False

                # 2. Check for incoming messages (Non-blocking)
                try:
                    # Wait for a message with a very short timeout
                    data = await asyncio.wait_for(websocket.receive_json(), timeout=0.01)
                    
                    # Process message (safe get)
                    if data.get("type", "") == "stop_training":
                        session.is_running = False
                        await websocket.send_json(SystemStatus(state="idle", message="Training Stopped").dict())
                except asyncio.TimeoutError:
                    # No message received, continue training loop
                    pass 
                except Exception as e:
                    print(f"Error processing message: {e}")
                    break

            else:
                # Idle state: Block and wait for start command
                data = await websocket.receive_json()
                
                # Parse
                msg_type = data.get("type")
                if msg_type == "start_training":
                    # Robust parsing using .get() defaults
                    config_dict = data.get("config", {})

                    from app.schemas.protocol import TrainingConfig
                    try:
                        # Handle optional fields safely
                        if "use_dummy_data" not in config_dict:
                             config_dict["use_dummy_data"] = False
                        
                        config = TrainingConfig(**config_dict)
                        
                        if config.use_dummy_data:
                            session = TrainingSession(config)
                            session.is_running = True
                            await websocket.send_json(SystemStatus(state="training", message="Training Started (Virtual Data)").dict())
                        else:
                            # Implement real training start logic here later
                            await websocket.send_json(SystemStatus(state="error", message="Real data training not implemented yet").dict())
                    except Exception as e:
                        print(f"Config validation error: {e}")
                        await websocket.send_json(SystemStatus(state="error", message=f"Config Error: {str(e)}").dict())

                elif msg_type == "stop_training":
                    if session:
                        session.is_running = False
                        await websocket.send_json(SystemStatus(state="idle", message="Training Stopped").dict())

    except WebSocketDisconnect:
        print("Client disconnected")
