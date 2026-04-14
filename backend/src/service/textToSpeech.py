import torch
import scipy.io.wavfile
import io
import numpy as np
from transformers import VitsModel, AutoTokenizer

# Cấu hình model
TTS_MODEL_PATH = "facebook/mms-tts-vie"
DEVICE = "cuda" if torch.cuda.is_available() else "cpu"

class TextToSpeechService:
    def __init__(self):
        print(f"Loading TTS Model [{TTS_MODEL_PATH}]...")
        self.tokenizer = AutoTokenizer.from_pretrained(TTS_MODEL_PATH)
        self.model = VitsModel.from_pretrained(TTS_MODEL_PATH).to(DEVICE)
        print("TTS Model Loaded.")

    def synthesize(self, text: str):
        """
        Chuyển Text -> Audio (Waveform)
        """
        inputs = self.tokenizer(text, return_tensors="pt").to(DEVICE)

        with torch.no_grad():
            output = self.model(**inputs).waveform

        audio_data = output.cpu().numpy().squeeze()
        
        return audio_data, self.model.config.sampling_rate

tts_service = TextToSpeechService()

def text_to_speech(text: str):
    return tts_service.synthesize(text)

def text_to_speech_bytes(text: str) -> bytes:
    return tts_service.synthesize_to_bytes(text)