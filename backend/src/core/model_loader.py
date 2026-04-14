from transformers import (
    Wav2Vec2Processor, Wav2Vec2ForCTC,
    WhisperProcessor, WhisperForConditionalGeneration,
    AutoTokenizer, AutoModelForSeq2SeqLM,
    T5Tokenizer
)
from .config import MODEL_REGISTRY, DEVICE
from peft import PeftModel, PeftConfig
import torch
import pandas as pd
import os

BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
MODELS_DIR = os.path.join(BASE_DIR, "models")

base_model_name = "VietAI/vit5-base"
base_model_bartpho_syllable_name = "vinai/bartpho-syllable-base"
base_model_bartpho_word_name = "vinai/bartpho-word"
print("Hello")



class ModelManager:
    def __init__(self):
        self.models = {}

    # async def run_benchmark(self, tasks: list, asr_func, fixing_misspelled_ai_func, generate_text_func):
    #     import time
    #     import os
    #     import pandas as pd
        
    #     print(f"\n{'='*60}\n{'BẮT ĐẦU BENCHMARK TỔNG LỰC':^60}\n{'='*60}")

    #     for task in tasks:
    #         model_key = task["model_key"]
    #         label = task["label"]

    #         # --- PHẦN VIDEO/AUDIO ---
    #         if "video_dir" in task and os.path.exists(task["video_dir"]):
    #             video_files = [f for f in os.listdir(task["video_dir"]) if f.endswith(('.mp4', '.wav', '.m4a'))]
    #             video_files.sort()

    #             for index, filename in enumerate(video_files):
    #                 v_path = os.path.join(task["video_dir"], filename)
    #                 start = time.time()
                    
    #                 with open(v_path, "rb") as f:
    #                     file_content = f.read()

    #                 # Giả lập UploadFile chuẩn chỉnh
    #                 class MockUploadFile:
    #                     def __init__(self, content, name):
    #                         self.content = content
    #                         self.filename = name
    #                     async def read(self):
    #                         return self.content
    #                     # Thêm hàm này để đề phòng librosa/soundfile cần reset
    #                     async def seek(self, offset):
    #                         pass

    #                 mock_file = MockUploadFile(file_content, filename)

    #                 try:
    #                     # CHÚ Ý: Nếu hàm transcribe_audio vẫn lỗi ValueError, 
    #                     # đó là do transformers bắt buộc phải có từ khóa audio=
    #                     asr_text = await asr_func(model_key, mock_file)
                        
    #                     fixed = await fixing_misspelled_ai_func(model_key, asr_text)
    #                     # Theo Router của bạn: truyền text gốc vào generate
    #                     final = await generate_text_func(model_key, asr_text) 
                        
    #                     print(f"[V-{index+1}] {filename} -> ASR: {asr_text} ({time.time()-start:.2f}s)")
    #                 except Exception as e:
    #                     print(f"[V-{index+1}] Lỗi: {str(e)}")
        
    def load_all(self):
        print(f"Đang load {len(MODEL_REGISTRY)} models lên {DEVICE}...")
        
        for name, config in MODEL_REGISTRY.items():
            print(f" Loading [{name}]...")
            try:
                use_peft = config.get("use_peft", True)
                if config["type"] == "wav2vec":
                    processor = Wav2Vec2Processor.from_pretrained(config["path"])
                    model = Wav2Vec2ForCTC.from_pretrained(config["path"]).to(DEVICE)
                
                elif config["type"] == "whisper":
                    processor = WhisperProcessor.from_pretrained(config["path"])
                    model = WhisperForConditionalGeneration.from_pretrained(config["path"]).to(DEVICE)
                
                elif config["type"] == "t5":
                    # viT5 dùng T5Tokenizer
                    processor = AutoTokenizer.from_pretrained(config["path"], use_fast=False)
                    base_model = AutoModelForSeq2SeqLM.from_pretrained(base_model_name,dtype=torch.bfloat16).to(DEVICE)
                    base_model.resize_token_embeddings(len(processor))
                    model = PeftModel.from_pretrained(base_model, config["path"])

                elif config["type"] == "bartpho_syllable":
                    if use_peft:
                        # --- PEFT (cũ) ---
                        processor = AutoTokenizer.from_pretrained(base_model_bartpho_syllable_name)
                        base_model = AutoModelForSeq2SeqLM.from_pretrained(
                            base_model_bartpho_syllable_name
                        ).to(DEVICE)
                        base_model.resize_token_embeddings(len(processor))
                        model = PeftModel.from_pretrained(base_model, config["path"])
                    else:
                        # --- Không PEFT: load thẳng full model ---
                        processor = AutoTokenizer.from_pretrained(config["path"])
                        model = AutoModelForSeq2SeqLM.from_pretrained(config["path"]).to(DEVICE)
     
                      
                elif config["type"] == "bartpho_word":
                    if use_peft:
                        # --- PEFT (cũ) ---
                        processor = AutoTokenizer.from_pretrained(base_model_bartpho_word_name)
                        base_model = AutoModelForSeq2SeqLM.from_pretrained(
                            base_model_bartpho_word_name
                        ).to(DEVICE)
                        base_model.resize_token_embeddings(len(processor))
                        model = PeftModel.from_pretrained(base_model, config["path"])
                    else:
                        # --- Không PEFT: load thẳng full model ---
                        processor = AutoTokenizer.from_pretrained(config["path"])
                        model = AutoModelForSeq2SeqLM.from_pretrained(config["path"]).to(DEVICE)  
                              
                # Lưu vào kho
                self.models[name] = {
                    "model": model, 
                    "processor": processor,     
                    "type": config["type"]
                }
                print(f" [{name}] Sẵn sàng.")
            except Exception as e:
                import traceback
                print(f"Lỗi load [{name}]: {e}")
                traceback.print_exc()

    def get_model(self, name: str):
        return self.models.get(name)

model_manager = ModelManager()