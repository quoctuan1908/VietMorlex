import torch
import os

BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
MODELS_DIR = os.path.join(BASE_DIR, "models")

DEVICE = "cuda" if torch.cuda.is_available() else "cpu"

#STT

CHUNK_DURATION_SECONDS = 30

SAMPLING_RATE = 16000

# TTT

MAX_LENGTH_GEN = 256

MODEL_REGISTRY = {
    # --- Nhóm Wav2Vec ---
    "wav2vec_nghean": {
        "path": "models\Wav2Vec2_NgheAn", 
        "type": "wav2vec"
    },
    "wav2vec_bartpho": {
        "path": "models\Wav2Vec2_NgheAn", 
        "type": "wav2vec"
    },
    
    # --- Nhóm PhoWhisper ---
    "stt_nghean": {
        "path": "models\PhoWhisper_NgheAn", 
        "type": "whisper"
    },
    "phowhisper_base": {
        "path": "models\PhoWhisper_QuangNam", 
        "type": "whisper"
    },
    
    # ===== PEFT Models =====
    "viT5_NgheAn": {
        "path": os.path.join(MODELS_DIR, "ViT5_NgheAn"),
        "type": "t5",
        "use_peft": True
    },
    "viT5_QuangNam": {
        "path": os.path.join(MODELS_DIR, "ViT5_QuangNam"),
        "type": "t5",
        "use_peft": True
    },
    "bartpho_syllable_QN": {
        "path": os.path.join(MODELS_DIR, "BARTpho_QuangNam_syllable"),
        "type": "bartpho_syllable",
        "use_peft": True
    },
    "bartpho_word_QN": {
        "path": os.path.join(MODELS_DIR, "BARTpho_QuangNam_word"),
        "type": "bartpho_word",
        "use_peft": True
    },
    "bartpho_syllable_NA": {
        "path": os.path.join(MODELS_DIR, "BARTpho_NgheAn_syllable"),
        "type": "bartpho_syllable",
        "use_peft": True
    },
    "bartpho_word_NA": {
        "path": os.path.join(MODELS_DIR, "BARTpho_NgheAn_word"),
        "type": "bartpho_word",
        "use_peft": True
    },

    # ===== Non-PEFT Models (full fine-tune) =====
    "bartpho_syllable_QN_full": {
        "path": os.path.join(MODELS_DIR, "BARTpho_QuangNam_no_peft"),
        "type": "bartpho_word",
        "use_peft": False
    },
    "bartpho_syllable_NA_full": {
        "path": os.path.join(MODELS_DIR, "BARTpho_NgheAn_no_peft"),
        "type": "bartpho_syllable",
        "use_peft": False
    },
}