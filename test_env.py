import torch
from torch_geometric.data import Data

print("--- KIỂM TRA MÔI TRƯỜNG ---")
print(f"Phiên bản PyTorch: {torch.__version__}")

# Thử tạo một đồ thị đơn giản
edge_index = torch.tensor([[0, 1, 1, 2],
                           [1, 0, 2, 1]], dtype=torch.long)
x = torch.tensor([[-1], [0], [1]], dtype=torch.float)
data = Data(x=x, edge_index=edge_index)

print("Tạo đồ thị mẫu thành công!")
print(data)