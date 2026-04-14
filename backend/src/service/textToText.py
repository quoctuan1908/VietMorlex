import torch
from src.core.config import DEVICE,MAX_LENGTH_GEN
from src.core.model_loader import model_manager
from langchain_experimental.text_splitter import SemanticChunker
from langchain_huggingface import HuggingFaceEmbeddings
import pandas as pd
from flashtext import KeywordProcessor

import os
from openai import AsyncOpenAI
from dotenv import load_dotenv

BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
MODELS_DIR = os.path.join(BASE_DIR, "models")


embeddings = HuggingFaceEmbeddings(
    model_name="sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2",
    model_kwargs={'device': 'cpu'} 
)

text_splitter = SemanticChunker(
    embeddings,
    breakpoint_threshold_type="percentile",
    breakpoint_threshold_amount=50
)

vocab_df = pd.read_csv(os.path.join(MODELS_DIR, "tokenized_words_list.csv"))
# Chuyển thành list
CUSTOM_VOCAB = vocab_df['token'].dropna().tolist()

keyword_processor = KeywordProcessor()

for token in CUSTOM_VOCAB:
    search_str = token.replace("_", " ")
    keyword_processor.add_keyword(search_str, token)

async def generate_text(model_key: str, input_text: str) -> str:
    # 1. Tiền xử lý nhanh
    if model_key == "bartpho_word_QN":
        input_text = keyword_processor.replace_keywords(input_text)
    input_text = input_text.lower()

    # 2. Lấy model & tokenizer
    bundle = model_manager.get_model(model_key)
    if not bundle:
        raise ValueError(f"Model '{model_key}' chưa được load.")
    
    model = bundle["model"]
    tokenizer = bundle["processor"]
    
    # 3. Phân đoạn ngữ nghĩa
    chunks = text_splitter.create_documents([input_text])
    if not chunks:
        return ""

    prompt = "Dịch tiếng Việt từ miền Trung sang miền Tây: "
    batch_texts = [f"{prompt}{chunk.page_content}" for chunk in chunks]
    
    inputs = tokenizer(
        batch_texts, 
        return_tensors="pt", 
        padding=True, 
        truncation=True, 
        max_length=256,
        return_token_type_ids=False
    ).to(DEVICE)

    with torch.no_grad():
        outputs = model.generate(
            **inputs,
            max_length=256,
            do_sample=True,     
            top_k=50,               
            top_p=0.92,        
            temperature=0.85,           
            no_repeat_ngram_size=3, 
            length_penalty=1.2,         
            repetition_penalty=1.1     
        )
    
    decoded_outputs = tokenizer.batch_decode(outputs, skip_special_tokens=True)
    
    final_text = " ".join(decoded_outputs).replace("_", " ")
    
    return final_text

load_dotenv()

client = AsyncOpenAI(api_key=os.getenv("OPENAI_API_KEY"))  

async def fixing_misspelled_ai(tttModel, text):
    if not text or not text.strip():
        return ""

    prompts = {
        "_QN": {
            "name": "Quảng Nam",
            "instruction": "Phát hiện lỗi ASR giọng Quảng Nam: 'gà' thành 'gồ', 'về' thành 'vì', 'sửa' thành 'số 3'. Hãy đưa chúng về chữ viết phổ thông nhưng GIỮ NGUYÊN từ bản ngữ."
        },
        "_NA": {
            "name": "Nghệ An",
            "instruction": "Phát hiện lỗi ASR giọng Nghệ An: sai dấu hỏi/ngã/nặng (ví dụ 'con cá' nghe nhầm thành 'con cả'). Hãy sửa dấu cho đúng nhưng GIỮ NGUYÊN từ bản ngữ."
        }
    }

    region_info = "Miền Trung"
    specific_instruction = ""
    for key, value in prompts.items():
        if key in tttModel:
            region_info = value["name"]
            specific_instruction = value["instruction"]
            break

    try:
        # TẠO PROMPT CỰC KỲ KHẮT KHE
        system_content = (
            f"Bạn là AI chuyên sửa lỗi chính tả cho hệ thống nhận dạng giọng nói (ASR) vùng {region_info}. "
            f"Nhiệm vụ: Chỉ sửa các từ bị máy nghe nhầm thành từ vô nghĩa hoặc sai dấu. "
            "\nQUY TẮC TỐI THƯỢNG - KHÔNG ĐƯỢC VI PHẠM: "
            "\n1. CẤM TUYỆT ĐỐI việc dịch từ địa phương sang tiếng phổ thông. "
            "\n2. GIỮ NGUYÊN các từ sau: 'mô', 'tê', 'răng', 'rứa', 'chi', 'mi', 'ta', 'nỏ', 'hắn', 'ni', 'nớ', 'chừ', 'hỉ', 'nê', 'nờ', 'mần', 'ri'. "
            "\n3. Nếu câu đã đúng giọng địa phương và không có lỗi chính tả vô nghĩa, hãy trả về nguyên văn. "
            f"\n\nHƯỚNG DẪN RIÊNG: {specific_instruction}"
            "\n\nVÍ DỤ:"
            "\n- Input: 'Đi đâu rứa?' -> Output: 'Đi mô rứa?' (Vì máy nghe nhầm 'mô' thành 'đâu')"
            "\n- Input: 'Con cả trắm' -> Output: 'Con cá trắm' (Sửa lỗi dấu)"
            "\n- Input: 'Răng mà lạ rứa' -> Output: 'Răng mà lạ rứa' (Giữ nguyên vì câu đã đúng)"
        )

        response = await client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[
                {"role": "system", "content": system_content},
                {"role": "user", "content": f"Văn bản cần sửa: {text}"}
            ],
            temperature=0.0,
            max_tokens=1000
        )

        return response.choices[0].message.content.strip()

    except Exception as e:
        print(f"Lỗi: {e}")
        return text
    
print("Hello mấy con gà")