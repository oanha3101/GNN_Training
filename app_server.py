from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
import uvicorn
import asyncio
import torch
import torch.nn.functional as F
from torch_geometric.utils import negative_sampling
from torch_geometric.explain import Explainer, GNNExplainer
# Import các module nội bộ
from models import GNNStack
from data_loader import load_data_flexible
from utils import get_viz_data, calculate_metrics
from database import SessionLocal, TrainingSession, EpochLog

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"]
)

@app.get("/")
async def root():
    return {"message": "GNN Insight API is Online", "port": 8000}

@app.websocket("/ws/train")
async def train_engine(websocket: WebSocket):
    await websocket.accept()
    db = SessionLocal()
    print("🚀 Client đã kết nối")
    
    try:
        # 1. Nhận cấu hình từ Client
        raw_config = await websocket.receive_json()
        
        # Thiết lập giá trị mặc định để tránh lỗi KeyError
        config = {
            "dataset_type": raw_config.get("dataset_type", "standard"),
            "dataset_name": raw_config.get("dataset_name", "Cora"),
            "model": raw_config.get("model", "GCN"),
            "task": raw_config.get("task", "Node_Classification"),
            "lr": raw_config.get("lr", 0.01),
            "epochs": raw_config.get("epochs", 50),
            "split_ratio": raw_config.get("split_ratio", [0.7, 0.1, 0.2])
        }

        # 2. Load Data (Dữ liệu chuẩn hoặc Excel)
        data, in_channels, out_channels = load_data_flexible(config)
        
        # 3. Khởi tạo Session trong Database
        new_session = TrainingSession(
            model_name=config['model'],
            task_type=config['task'],
            dataset_name=config['dataset_name'],
            learning_rate=config['lr'],
            epochs_total=config['epochs']
        )
        db.add(new_session)
        db.commit()
        db.refresh(new_session)

        # 4. Khởi tạo AI
        model = GNNStack(in_channels, 16, out_channels, model_type=config['model'])
        optimizer = torch.optim.Adam(model.parameters(), lr=config['lr'])

        # Gửi cấu hình đồ thị ban đầu
        await websocket.send_json({
            "type": "graph_structure",
            "edges": data.edge_index.t().tolist()
        })

        # 5. Vòng lặp Training
        for epoch in range(1, config['epochs'] + 1):
            model.train()
            optimizer.zero_grad()
            
            logits, embedding, att_data = model(data.x, data.edge_index)
            
            # Xử lý theo Nhiệm vụ (Task)
            if config['task'] == "Node_Classification":
                loss = F.nll_loss(logits[data.train_mask], data.y[data.train_mask])
                acc, _ = calculate_metrics(logits, data.y, data.val_mask)
            else: # Link Prediction
                pos_edge_index = data.edge_index
                neg_edge_index = negative_sampling(edge_index=pos_edge_index, num_nodes=data.num_nodes)
                pos_pred = model.decode_links(embedding, pos_edge_index)
                neg_pred = model.decode_links(embedding, neg_edge_index)
                loss = -torch.log(torch.sigmoid(pos_pred) + 1e-15).mean() - \
                       torch.log(1 - torch.sigmoid(neg_pred) + 1e-15).mean()
                acc = 0 # Placeholder cho AUC

            loss.backward()
            optimizer.step()

            # Chuẩn bị dữ liệu trực quan
            pca_coords = get_viz_data(embedding)
            
            # Lưu Database
            db_log = EpochLog(session_id=new_session.id, epoch_num=epoch, loss=float(loss), accuracy=float(acc))
            db.add(db_log)
            db.commit()

            # Gửi WebSocket payload
            payload = {
                "type": "training_step",
                "epoch": epoch,
                "loss": round(float(loss), 4),
                "accuracy": round(acc, 4),
               "nodes": [
    {
        "id": i, 
        "x": float(pca_coords[i][0]), 
        "y": float(pca_coords[i][1]), 
        "z": float(pca_coords[i][2]), # THÊM DÒNG NÀY
        "label": int(data.y[i])
    }
    for i in range(data.num_nodes)
],
                "attention": att_data
            }
            await websocket.send_json(payload)
            await asyncio.sleep(0.05)

        print(f"✅ Đã xong Session {new_session.id}")

    except Exception as e:
        print(f"⚠️ Lỗi Server: {e}")
    finally:
        db.close()

@app.get("/explain/{node_id}")
async def explain_node(node_id: int):
    # Khởi tạo thuật toán giải thích
    explainer = Explainer(
        model=model, # Sử dụng model bạn đang train
        algorithm=GNNExplainer(epochs=200),
        explanation_type='model',
        node_mask_type='attributes',
        edge_mask_type='object',
        model_config=dict(
            mode='multiclass_classification',
            task_level='node',
            return_type='log_probs',
        ),
    )
    
    # Tạo lời giải thích cho 1 node cụ thể
    explanation = explainer(data.x, data.edge_index, index=node_id)
    
    # Trả về các node lân cận quan trọng nhất (subgraph)
    return {
        "target_node": node_id,
        "important_edges": explanation.edge_mask.tolist(),
        "important_features": explanation.node_mask.tolist()
    }

if __name__ == "__main__":
    uvicorn.run(app, host="127.0.0.1", port=8001)