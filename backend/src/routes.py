from fastapi import APIRouter

from src.controller.speechToText import stt_router
from src.controller.textToText import ttt_router
from src.controller.textToSpeech import tts_router

api_router = APIRouter()

api_router.include_router(stt_router)
api_router.include_router(ttt_router)
api_router.include_router(tts_router)
