from fastapi import APIRouter, Response, Query
from src.service.textToSpeech import text_to_speech
import io
import scipy.io.wavfile

tts_router = APIRouter()


@tts_router.post("/speak")
async def speak_text(text: str = Query(..., description="Văn bản cần đọc")):
    # 1. Gọi hàm sinh giọng nói (trả về numpy array và sample rate)
    audio_data, sampling_rate = text_to_speech(text)

    # 2. Lưu vào RAM (BytesIO)
    buffer = io.BytesIO()
    scipy.io.wavfile.write(buffer, rate=sampling_rate, data=audio_data)
    buffer.seek(0)

    # 3. Trả về Response
    # Thêm Content-Disposition để gợi ý tên file (tùy chọn)
    headers = {"Content-Disposition": "inline; filename=tts_output.wav"}
    
    return Response(
        content=buffer.read(), 
        media_type="audio/wav", 
        headers=headers
    )