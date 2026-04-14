from fastapi import FastAPI
import os
from datetime import datetime
from fastapi.middleware.cors import CORSMiddleware
from src.routes import api_router
from src.core.model_loader import model_manager
from contextlib import asynccontextmanager
from motor.motor_asyncio import AsyncIOMotorClient
from beanie import init_beanie
from src.database.schemas import Message
import pandas as pd
from src.service.textToText import generate_text,fixing_misspelled_ai
from src.service.speechToText import transcribe_audio
import asyncio
import time

BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
MODELS_DIR = os.path.join(BASE_DIR, "backend\models")


def setup_cors(app):
    app.add_middleware(
        CORSMiddleware,
        allow_origins=["*"],  # hoặc đọc từ .env
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

@asynccontextmanager
async def lifespan(app: FastAPI):
    
    # client = AsyncIOMotorClient(MONGO_URL)
    
    # # 2. Khởi tạo ODM
    # await init_beanie(
    #     database=client[DB_NAME],
    #     document_models=[
    #         Message 
    #     ]
    # )
    # print("Đã kết nối MongoDB (Mongoose Style)")
    # yield
    # client.close()
    
    # --- START: Load 4 models ---
    model_manager.load_all()
    
    VIDEO_QN_DIR = os.path.join(MODELS_DIR, "Test_ASR_QN")
    VIDEO_NA_DIR = os.path.join(MODELS_DIR, "Test_ASR_NA")

    my_tasks = [
        # --- NHÓM QUẢNG NAM ---
        {
            "label": "QUẢNG NAM",
            "model_key": "bartpho_syllable_QN_full",
            "file": os.path.join(MODELS_DIR, "test_doc_quangnam.csv"), 
            "video_dir": VIDEO_QN_DIR                                  
        },
        # --- NHÓM NGHỆ AN ---
        {
            "label": "NGHỆ AN",
            "model_key": "bartpho_syllable_NA_full",
            "file": os.path.join(MODELS_DIR, "test_doc_nghean.csv"),   # Nguồn Text
            "video_dir": VIDEO_NA_DIR                                 # Nguồn Video
        }
    ]
    
    asyncio.create_task(model_manager.run_benchmark(my_tasks, transcribe_audio ,fixing_misspelled_ai, generate_text))
    
    yield
    # --- SHUTDOWN ---
    model_manager.models.clear()
    print("Cleaned up models.")

app = FastAPI(lifespan=lifespan)

setup_cors(app)

@app.get("/")
def read_root():
    return {"message": "Chào mừng bạn đến với FastAPI!"}

@app.post("/test_api")
def test_api(message):
    return {"message": message}
    

app.include_router(api_router)

