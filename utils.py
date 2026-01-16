from sklearn.decomposition import PCA
from sklearn.metrics import confusion_matrix
import torch

def get_viz_data(embedding, n_components=3):
    pca = PCA(n_components=n_components)
    return pca.fit_transform(embedding.detach().cpu().numpy())

def calculate_metrics(out, y, mask):
    pred = out[mask].argmax(dim=1)
    acc = int((pred == y[mask]).sum()) / int(mask.sum())
    return acc, confusion_matrix(y[mask].cpu(), pred.cpu()).tolist()