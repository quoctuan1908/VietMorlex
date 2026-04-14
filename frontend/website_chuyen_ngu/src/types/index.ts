export interface PipelineResult {
    original_text: string;
    converted_text: string;
    audio_base64: string | null;
    stt_model?: string;
    ttt_model?: string;
}

export interface Message {
    id: number;
    sender: 'user' | 'bot';
    type: 'text' | 'result';
    content: string | ProcessResponse;
    fileUrl?: string; 
    fileType?: 'audio' | 'video';
    fileName?: string;
}

export type ApiResponse<T> = {
    status: number,
    message?: string,
    data: T
}

export interface RefreshResponse {
  token: string;
}

export interface ProcessResponse {
    original_text: string;
    fixed_text: string,
    generated_text: string;
    audio_base64?: string | null;
    stt_id?: string;
    ttt_id?: string;
}

export interface TextRequest {
    text: string;
    model: string;
    region: string;
}

export interface FeedbackRequest {
    entryId: string;
    type: 'stt' | 'ttt';
    correction: string;
}