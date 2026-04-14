from fastapi import APIRouter, UploadFile, File, HTTPException, Form
from typing import List
from src.service.speechToText import transcribe_audio
from src.core.config import MODEL_REGISTRY
from src.service.textToText import generate_text,fixing_misspelled_ai
from src.service.pineline import speech_to_text_conversion

stt_router = APIRouter()

@stt_router.get("/models")
def get_list_models():
    """Trả về danh sách các model đang hỗ trợ"""
    return list(MODEL_REGISTRY.keys())

@stt_router.post("/transcribe/{model_name}")
async def transcribe_audioo(model_name: str, file: UploadFile = File(...), tttModel: str = Form(...)):
    """
    Endpoint chung cho tất cả model.
    """
    try:
        text = await transcribe_audio(model_name, file)
        print(file)
        print(model_name)
        print(tttModel)
        fixed_text = await fixing_misspelled_ai(tttModel, text)
        result_text = await generate_text(tttModel, text)
        
        return {
            "model": model_name,
            "original_text": text,
            "fixed_text": fixed_text,
            "generated_text":result_text
        }
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Internal Error: {str(e)}")
    
    
MODEL_CONFIG = {
    "nghe_an": {
        "stt": "wav2vec_v1",  # Tên model STT
        "ttt": "viT5_NgheAn"         # Tên model TTT
    },
    "quangnam": {
        "stt": "wav2vec2-hue",
        "ttt": "viT5_Hue"
    },
    "default": {
        "stt": "wav2vec2-general",
        "ttt": "viT5_General"
    }
}

@stt_router.post("/pipeline/{region}")
async def run_pipeline(region: str, file: UploadFile = File(...)):
    """
    Endpoint chạy full pipeline: Audio -> STT -> TTT -> TTS
    Dựa trên vùng miền (region) để chọn model.
    """
    try:
        # 1. Lấy cấu hình model dựa trên region
        config = MODEL_CONFIG.get(region, MODEL_CONFIG["default"])
        
        print(f"Processing pipeline for region: {region} with models: {config}")

        # 2. Gọi hàm logic pipeline (đã viết ở trên)
        result = await speech_to_text_conversion(
            audio_file=file, 
            stt_model_key=config["stt"], 
            ttt_model_key=config["ttt"]
        )

        # 3. Trả về kết quả (đã được format dict trong hàm service)
        return result

    except ValueError as e:
        # Lỗi do input hoặc logic validate
        raise HTTPException(status_code=400, detail=str(e))
        
    except Exception as e:
        # Lỗi hệ thống
        print(f"Pipeline Error: {e}")
        raise HTTPException(status_code=500, detail=f"Internal Error: {str(e)}")