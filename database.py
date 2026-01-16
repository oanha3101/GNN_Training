from sqlalchemy import create_engine, Column, Integer, Float, String, ForeignKey, DateTime
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from datetime import datetime

# Đảm bảo đã tạo database 'gnn_visualizer' trong MySQL
DATABASE_URL = "mysql+pymysql://root:@localhost/gnn_visualizer"

engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

class TrainingSession(Base):
    __tablename__ = "training_sessions"
    id = Column(Integer, primary_key=True, index=True)
    model_name = Column(String(50))     # GCN, GAT, SAGE
    task_type = Column(String(50))      # Node_Classification, Link_Prediction
    dataset_name = Column(String(100))
    learning_rate = Column(Float)
    epochs_total = Column(Integer)
    created_at = Column(DateTime, default=datetime.utcnow)

class EpochLog(Base):
    __tablename__ = "epoch_logs"
    id = Column(Integer, primary_key=True, index=True)
    session_id = Column(Integer, ForeignKey("training_sessions.id"))
    epoch_num = Column(Integer)
    loss = Column(Float)
    accuracy = Column(Float)

Base.metadata.create_all(bind=engine)