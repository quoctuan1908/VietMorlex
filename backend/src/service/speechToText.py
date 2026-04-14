import os
import librosa
import tempfile
import numpy as np
import torch
from fastapi import UploadFile
from src.core.config import CHUNK_DURATION_SECONDS,SAMPLING_RATE,DEVICE
from src.core.model_loader import model_manager


async def load_and_resample(file: UploadFile) -> np.ndarray:
    filename = file.filename or "temp.tmp"
    suffix = os.path.splitext(filename)[1] 
    if not suffix: suffix = ".tmp"

    with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as tmp_file:
        await file.seek(0)
        content = await file.read()
        tmp_file.write(content)
        tmp_path = tmp_file.name

    try:
        audio_array, _ = librosa.load(tmp_path, sr=16000, mono=True)
    except Exception as e:
        # Nếu lỗi ở đây -> 100% là server chưa cài FFmpeg hoặc chưa nhận PATH
        print(f"Error loading audio: {e}")
        raise ValueError("Server lỗi: Thiếu FFmpeg hoặc file hỏng.")
    finally:
        # 4. Dọn dẹp file tạm
        if os.path.exists(tmp_path):
            os.remove(tmp_path)
            
    return audio_array

def chunk_audio(audio_array: np.ndarray):
    """Cắt audio dài thành các đoạn nhỏ (chunk) dựa trên config"""
    chunk_length = int(CHUNK_DURATION_SECONDS * SAMPLING_RATE)
    total_length = len(audio_array)
    
    chunks = []
    for start in range(0, total_length, chunk_length):
        end = min(start + chunk_length, total_length)
        chunk = audio_array[start:end]
        
        if len(chunk) > (0.1 * SAMPLING_RATE):
            chunks.append(chunk)
    return chunks


def _infer_whisper(model, processor, audio_chunk):
    """Hàm nội bộ xử lý cho Whisper"""
    input_features = processor(audio_chunk, sampling_rate=SAMPLING_RATE, return_tensors="pt").input_features
    input_features = input_features.to(DEVICE)
    
    with torch.no_grad():
        predicted_ids = model.generate(input_features, language="vi", task="transcribe")
    
    transcription = processor.batch_decode(predicted_ids, skip_special_tokens=True)[0]
    return transcription

def _infer_wav2vec(model, processor, audio_chunk):
    """Hàm nội bộ xử lý cho Wav2Vec"""
    inputs = processor(audio_chunk, sampling_rate=SAMPLING_RATE, return_tensors="pt", padding=True)
    input_values = inputs.input_values.to(DEVICE)
    
    with torch.no_grad():
        logits = model(input_values).logits
    
    predicted_ids = torch.argmax(logits, dim=-1)
    transcription = processor.batch_decode(predicted_ids)[0]
    return transcription


# async def transcribe_audio(model_key: str, file: UploadFile) -> str:
#     # 1. Lấy model từ loader (Singleton)
#     bundle = model_manager.get_model(model_key)
#     if not bundle:
#         raise ValueError(f"Model '{model_key}' chưa được load hoặc không tồn tại.")

#     # 2. Xử lý file đầu vào
#     full_audio = await load_and_resample(file)
#     chunks = chunk_audio(full_audio)
    
#     results = []
#     model = bundle["model"]
#     processor = bundle["processor"]
#     model_type = bundle["type"]

#     # 3. Chạy vòng lặp qua từng chunk
#     for chunk in chunks:
#         if model_type == "whisper":
#             text = _infer_whisper(model, processor, chunk)
#         elif model_type == "wav2vec":
#             text = _infer_wav2vec(model, processor, chunk)
#         else:
#             text = ""
            
#         if text:
#             results.append(text)

#     # 4. Gộp kết quả
#     # Wav2Vec thường trả về chữ thường không dấu câu, Whisper có thể có dấu.
#     final_text = " ".join(results)
    
#     # Xử lý khoảng trắng thừa
#     return " ".join(final_text.split())

import io
import soundfile as sf
import torch

from pydub import AudioSegment

async def load_and_resample_v2(file):
    import inspect

    # Kiểm tra xem hàm .read() có phải là async không
    read_func = file.read
    if inspect.iscoroutinefunction(read_func):
        content = await file.read()
    else:
        # Nếu là file open() bình thường, nó sẽ chạy đồng bộ
        content = file.read()
    
    # 1. Dùng pydub đọc dữ liệu nén từ BytesIO
    # pydub tự nhận diện định dạng (webm, mp4, mp3...)
    audio = AudioSegment.from_file(io.BytesIO(content))
    
    # 2. Chuẩn hóa về 16000Hz và Mono
    audio = audio.set_frame_rate(16000).set_channels(1)
    
    # 3. Xuất ngược ra BytesIO dưới dạng WAV thô
    wav_io = io.BytesIO()
    audio.export(wav_io, format="wav")
    wav_io.seek(0)
    
    # 4. Lúc này soundfile mới đọc được!
    audio_array, samplerate = sf.read(wav_io)
    
    return audio_array.astype(np.float32)

async def transcribe_audio(model_key: str, file: UploadFile) -> str:
    bundle = model_manager.get_model(model_key)
    full_audio = await load_and_resample_v2(file)
    chunks = chunk_audio(full_audio)
    
    model = bundle["model"]
    processor = bundle["processor"]
    
    # Chuyển model sang FP16 để tăng tốc (nếu dùng GPU)
    if DEVICE == "cuda":
        model.half()

    # BATCH INFERENCE: Thay vì loop, ta gom tất cả chunk lại
    # Lưu ý: Whisper cần padding đồng nhất nếu gom batch
    inputs = processor(chunks, sampling_rate=16000, return_tensors="pt", padding=True)
    inputs = {k: v.to(DEVICE) for k, v in inputs.items()}
    
    # Ép kiểu dữ liệu đầu vào theo model (float16 nếu dùng GPU)
    if DEVICE == "cuda":
        if "input_features" in inputs: inputs["input_features"] = inputs["input_features"].half()
        if "input_values" in inputs: inputs["input_values"] = inputs["input_values"].half()

    with torch.no_grad():
        if bundle["type"] == "whisper":
            predicted_ids = model.generate(inputs["input_features"], language="vi")
        else:
            logits = model(inputs["input_values"]).logits
            predicted_ids = torch.argmax(logits, dim=-1)

    transcriptions = processor.batch_decode(predicted_ids, skip_special_tokens=True)
    return " ".join([t.strip() for t in transcriptions if t.strip()])