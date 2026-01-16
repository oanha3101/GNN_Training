import torch
import torch.nn.functional as F
from torch_geometric.nn import GCNConv, GATConv, SAGEConv

class GNNStack(torch.nn.Module):
    def __init__(self, in_channels, hidden_channels, out_channels, model_type='GCN'):
        super(GNNStack, self).__init__()
        self.model_type = model_type
        
        if model_type == 'GCN':
            self.conv1 = GCNConv(in_channels, hidden_channels)
            self.conv2 = GCNConv(hidden_channels, out_channels)
        elif model_type == 'GAT':
            self.conv1 = GATConv(in_channels, hidden_channels, heads=8)
            self.conv2 = GATConv(hidden_channels * 8, out_channels, heads=1)
        elif model_type == 'SAGE':
            self.conv1 = SAGEConv(in_channels, hidden_channels)
            self.conv2 = SAGEConv(hidden_channels, out_channels)

    def forward(self, x, edge_index):
        # Layer 1
        x = self.conv1(x, edge_index)
        x = F.elu(x)
        x = F.dropout(x, p=0.5, training=self.training)
        
        # Layer 2
        att_weights = None
        if self.model_type == 'GAT':
            x, (edge_idx_att, att_val) = self.conv2(x, edge_index, return_attention_weights=True)
            att_weights = {"edge_index": edge_idx_att.tolist(), "weights": att_val.mean(dim=1).tolist()}
        else:
            x = self.conv2(x, edge_index)
            
        # Trả về: Logits (cho NC), Embedding (cho LP & Viz), Attention
        return F.log_softmax(x, dim=1), x, att_weights

    def decode_links(self, z, edge_label_index):
        # Nhiệm vụ Link Prediction: Tính tích vô hướng giữa các cặp node
        return (z[edge_label_index[0]] * z[edge_label_index[1]]).sum(dim=-1)