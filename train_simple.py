from data_loader import load_cora
from models import GNNChain
import torch
from sklearn.decomposition import PCA

# 1. Load data
dataset, data = load_cora()

# 2. Khởi tạo model
model = GNNChain(dataset.num_node_features, 16, dataset.num_classes, model_type='GCN')
optimizer = torch.optim.Adam(model.parameters(), lr=0.01)

# 3. Vòng lặp training
def train():
    model.train()
    optimizer.zero_grad()
    out, embedding = model(data.x, data.edge_index) # Lấy cả output và embedding
    loss = F.nll_loss(out[data.train_mask], data.y[data.train_mask])
    loss.backward()
    optimizer.step()
    
    # GIẢM CHIỀU ĐỂ TRỰC QUAN HÓA (Mấu chốt của Sinh viên A)
    pca = PCA(n_components=2)
    viz_coords = pca.fit_transform(embedding.detach().numpy())
    
    return loss.item(), viz_coords

for epoch in range(1, 11):
    loss, coords = train()
    print(f"Epoch {epoch}: Loss {loss:.4f}, Tọa độ node 0: {coords[0]}")