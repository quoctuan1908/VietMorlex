from typing import Optional
from beanie import Document
from pydantic import BaseModel, Field
from datetime import datetime

class PipelineResult(BaseModel):
    original_text: str
    converted_text: str
    audio_base64: Optional[str] = None

# Main Schema
class Message(Document):
    sender: str  
    type: str          
    content: str | PipelineResult
    
    # Field optional cho file upload
    file_url: Optional[str] = Field(default=None, alias="fileUrl")
    file_type: Optional[str] = Field(default=None, alias="fileType")
    file_name: Optional[str] = Field(default=None, alias="fileName")
    
    created_at: datetime = Field(default_factory=datetime.now)

    class Settings:
        name = "messages"