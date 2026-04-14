import base64
from fastapi import UploadFile
from src.service.speechToText import transcribe_audio
from src.service.textToText import generate_text,fixing_misspelled_ai
from src.service.textToSpeech import text_to_speech_bytes

async def speech_to_text_conversion(
    audio_file: UploadFile, 
    stt_model_key: str, 
    ttt_model_key: str
) -> dict:
    """
    Pipeline: Audio -> STT (Text gốc) -> TTT (Text chuẩn) -> TTS (Audio chuẩn)
    """
    
    # --- BƯỚC 1: STT (Speech to Text) ---
    original_text = await transcribe_audio(stt_model_key, audio_file)
    
    # Validate nhanh
    if not original_text or not original_text.strip():
        return {
            "original_text": "",
            "converted_text": "",
            "audio_base64": None,
            "stt_model": stt_model_key,
            "ttt_model": ttt_model_key
        }

    # --- BƯỚC 2: TTT (Text to Text / viT5) ---
    converted_text = generate_text(ttt_model_key, original_text)
    
    fixed_text = fixing_misspelled_ai(original_text)

    # --- BƯỚC 3: TTS (Text to Speech) ---
    audio_bytes = text_to_speech_bytes(converted_text)
    
    audio_base64_str = None
    if audio_bytes:
        # Encode file wav thành chuỗi base64 để gửi qua JSON
        audio_base64_str = base64.b64encode(audio_bytes).decode('utf-8')

    # --- BƯỚC 4: Trả về kết quả gộp ---
    return {
        "original_text": original_text,   # Text giọng địa phương
        "fixed_text": fixed_text,
        "converted_text": converted_text, # Text giọng phổ thông
        "audio_base64": audio_base64_str,
        "stt_model": stt_model_key,
        "ttt_model": ttt_model_key
    } 