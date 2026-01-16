import torch
from data_loader import load_cora  # Dùng hàm bạn đã viết lúc nãy
from models import GNNModel
from utils import reduce_dimensions
import torch.nn.functional as F

# 1. Chuẩn bị dữ liệu
dataset, data = load_cora()

# 2. Khởi tạo mô hình (Thử thay 'GCN' bằng 'GAT' hoặc 'SAGE')
model = GNNModel(dataset.num_node_features, 16, dataset.num_classes, model_type='GCN')
optimizer = torch.optim.Adam(model.parameters(), lr=0.01, weight_decay=5e-4)

def train_one_epoch():
    model.train()
    optimizer.zero_grad()
    out, embedding = model(data.x, data.edge_index)
    loss = F.nll_loss(out[data.train_mask], data.y[data.train_mask])
    loss.backward()
    optimizer.step()
    
    # Tính Accuracy
    pred = out.argmax(dim=1)
    correct = (pred[data.test_mask] == data.y[data.test_mask]).sum()
    acc = int(correct) / int(data.test_mask.sum())
    
    return loss.item(), acc, embedding

# 3. Chạy thử 20 Epoch
print("Bắt đầu huấn luyện...")
for epoch in range(1, 21):
    loss, acc, embedding = train_one_epoch()
    
    # Giảm chiều để chuẩn bị gửi cho Frontend
    coords = reduce_dimensions(embedding, method='PCA')
    
    print(f"Epoch {epoch:03d} | Loss: {loss:.4f} | Acc: {acc:.4f} | Tọa độ node 0: {coords[0]}")

print("Huấn luyện thử nghiệm hoàn tất!")