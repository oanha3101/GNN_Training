from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    PROJECT_NAME: str = "GNN Training Visualizer"
    API_V1_STR: str = "/api/v1"
    
    # CORS
    BACKEND_CORS_ORIGINS: list[str] = ["http://localhost:5173", "http://localhost:3000"]
    
    # Database (MySQL)
    # Defaulting to a local example, user should configure .env
    DATABASE_URL: str = "mysql+aiomysql://root:password@localhost/gnn_visualizer"

    class Config:
        env_file = ".env"

settings = Settings()
