import pandas as pd
import torch
from torch_geometric.data import Data
from torch_geometric.datasets import Planetoid
import torch_geometric.transforms as T

def load_data_flexible(config):
    # 1. Nếu dùng bộ dữ liệu chuẩn
    if config['dataset_type'] == 'standard':
        dataset = Planetoid(root='E:/PBL5/data', name=config['dataset_name'])
        data = dataset[0]
        # Tự động chia lại mask nếu người dùng yêu cầu tỷ lệ riêng
        return data, dataset.num_node_features, dataset.num_classes

    # 2. Nếu upload từ Excel/CSV
    else:
        nodes_df = pd.read_excel(config['node_file'])
        edges_df = pd.read_excel(config['edge_file'])
        
        x = torch.tensor(nodes_df.drop(columns=[config['label_col'], 'id']).values, dtype=torch.float)
        y = torch.tensor(nodes_df[config['label_col']].values, dtype=torch.long)
        edge_index = torch.tensor(edges_df.values.T, dtype=torch.long)
        
        data = Data(x=x, edge_index=edge_index, y=y)
        # Tạo mask ngẫu nhiên dựa trên tỷ lệ train/val/test
        num_nodes = data.num_nodes
        r = config['split_ratio'] # [0.7, 0.1, 0.2]
        indices = torch.randperm(num_nodes)
        data.train_mask = torch.zeros(num_nodes, dtype=torch.bool).scatter_(0, indices[:int(r[0]*num_nodes)], True)
        data.val_mask = torch.zeros(num_nodes, dtype=torch.bool).scatter_(0, indices[int(r[0]*num_nodes):int((r[0]+r[1])*num_nodes)], True)
        data.test_mask = torch.zeros(num_nodes, dtype=torch.bool).scatter_(0, indices[int((r[0]+r[1])*num_nodes):], True)
        
        return data, x.size(1), int(y.max() + 1)