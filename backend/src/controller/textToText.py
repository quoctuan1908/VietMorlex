from fastapi import APIRouter, HTTPException, Body
from pydantic import BaseModel
from typing import List
from src.service.textToText import generate_text,fixing_misspelled_ai
from src.core.config import MODEL_REGISTRY

ttt_router = APIRouter()

class TextRequest(BaseModel):
    text: str

@ttt_router.get("/models")
def get_list_text_models():
    """Trả về danh sách các model Text-to-Text (viT5/T5) đang hỗ trợ"""
    return [
        name for name, config in MODEL_REGISTRY.items() 
        if config["type"] in ["vit5", "t5"]
    ]

@ttt_router.post("/generate/{model_name}")
async def generate_text_endpoint(model_name: str, payload: TextRequest):
    """
    Endpoint chung cho tất cả model Text-to-Text (viT5).
    Input: Path param (tên model) + JSON Body {"text": "..."}
    """
    print("It's working")
    try:
        fixed_text = await fixing_misspelled_ai(model_name,payload.text)
        result_text = await generate_text(model_name, fixed_text)
        print(model_name)
        print(result_text)
        return {
            "model": model_name,
            "original_text": payload.text,
            "fixed_text": fixed_text,
            "generated_text": result_text
        }
        
    except ValueError as e:
        print(e)
        raise HTTPException(status_code=404, detail=str(e))
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Internal Error: {str(e)}")