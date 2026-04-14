import React, { useEffect, useRef, useState } from 'react';
import { Message } from '../types';
import MessageBubble from './MessageBubble';
import { apiSlice } from '../store/apiSlice';

// --- COMPONENT CON: NÚT NGHE (Để quản lý state riêng cho từng tin nhắn) ---
interface TTSButtonProps {
    text: string;
}

const TTSButton: React.FC<TTSButtonProps> = ({ text }) => {
    const [speak, { isLoading }] = apiSlice.useTextToSpeechMutation();
    const [audioUrl, setAudioUrl] = useState<string | null>(null);
    const [isPlaying, setIsPlaying] = useState(false);

    // Xử lý khi bấm nút
    const handlePlay = async () => {
        // Nếu đã có audio (đã tải rồi) -> chỉ cần play lại
        if (audioUrl) {
            const audio = new Audio(audioUrl);
            audio.play();
            setIsPlaying(true);
            audio.onended = () => setIsPlaying(false);
            return;
        }

        try {
            // Gọi API để lấy Blob URL
            const url = await speak(text).unwrap();
            setAudioUrl(url);

            // Phát âm thanh
            const audio = new Audio(url);
            audio.play();
            setIsPlaying(true);
            audio.onended = () => setIsPlaying(false);
        } catch (error) {
            console.error("Lỗi TTS:", error);
        }
    };

    // Cleanup memory khi component bị hủy
    useEffect(() => {
        return () => {
            if (audioUrl) URL.revokeObjectURL(audioUrl);
        };
    }, [audioUrl]);

    return (
        <button 
            onClick={handlePlay} 
            disabled={isLoading || isPlaying}
            className={`mt-2 flex items-center gap-1.5 text-xs font-semibold transition-colors
                ${isLoading ? 'text-gray-400 cursor-wait' : 'text-blue-500 hover:text-blue-700'}
                ${isPlaying ? 'text-green-600' : ''}
            `}
        >
            {isLoading ? (
                <>
                    <svg className="animate-spin h-3 w-3" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Đang tạo giọng...
                </>
            ) : (
                <>
                   {isPlaying ? (
                       // Icon Sóng âm (Đang phát)
                       <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4 animate-pulse">
                           <path d="M13.5 4.06c0-1.336-1.616-2.005-2.56-1.06l-4.5 4.5H4.508c-1.141 0-2.318.664-2.66 1.905A9.76 9.76 0 001.5 12c0 .898.121 1.768.35 2.595.341 1.24 1.518 1.905 2.659 1.905h1.93l4.5 4.5c.945.945 2.561.276 2.561-1.06V4.06zM18.584 5.106a.75.75 0 011.06 0c3.808 3.807 3.808 9.98 0 13.788a.75.75 0 01-1.06-1.06 8.25 8.25 0 000-11.668.75.75 0 010-1.06z" />
                           <path d="M15.932 7.757a.75.75 0 011.061 0 6 6 0 010 8.486.75.75 0 01-1.06-1.061 4.5 4.5 0 000-6.364.75.75 0 010-1.06z" />
                       </svg>
                   ) : (
                       // Icon Loa tĩnh (Bấm để nghe)
                       <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4">
                           <path strokeLinecap="round" strokeLinejoin="round" d="M19.114 5.636a9 9 0 010 12.728M16.463 8.288a5.25 5.25 0 010 7.424M6.75 8.25l4.72-4.72a.75.75 0 011.28.53v15.88a.75.75 0 01-1.28.53l-4.72-4.72H4.51c-.88 0-1.704-.507-1.938-1.354A9.01 9.01 0 012.25 12c0-.83.112-1.633.322-2.396C2.806 8.756 3.63 8.25 4.51 8.25H6.75z" />
                       </svg>
                   )}
                   {isPlaying ? "Đang đọc" : "Nghe"}
                </>
            )}
        </button>
    );
};


// --- COMPONENT CHÍNH ---
interface ChatListProps {
    messages: Message[];
    isLoading: boolean;
}

const ChatList: React.FC<ChatListProps> = ({ messages, isLoading }) => {
    const messagesEndRef = useRef<HTMLDivElement | null>(null);

    // Auto scroll khi có tin nhắn mới
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages, isLoading]);

    return (
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-8 scroll-smooth pb-32">
            {messages.map((msg) => (
                <div key={msg.id} className={`flex gap-4 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                    
                    {/* 1. Avatar Bot */}
                    {msg.sender === 'bot' && (
                        <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-500 to-purple-500 flex-shrink-0 flex items-center justify-center text-white text-xs font-bold shadow-md">
                            AI
                        </div>
                    )}
                    
                    {/* 2. Message Content Area */}
                    <div className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'} max-w-[85%] md:max-w-[70%]`}>
                        
                        {/* Bong bóng tin nhắn */}
                        <div className={`${msg.sender === 'user' ? 'bg-blue-600 text-white shadow-lg rounded-2xl rounded-tr-sm px-5 py-3' : 'bg-white shadow-sm border border-gray-100 rounded-2xl rounded-tl-sm px-5 py-3'}`}>
                            <MessageBubble msg={msg} />
                        </div>

                        {/* --- NÚT TTS (CHỈ HIỆN VỚI BOT) --- */}
                        {msg.sender === 'bot' && msg.type === 'result' && (
                            <TTSButton 
                                // Ưu tiên đọc text đã dịch, nếu không có thì đọc text gốc
                                text={typeof msg.content === 'object' ? (msg.content.generated_text || "") : (msg.content || "")} 
                            />
                        )}

                    </div>

                    {/* 3. Avatar User */}
                    {msg.sender === 'user' && (
                        <div className="w-8 h-8 rounded-full bg-gray-300 flex-shrink-0 flex items-center justify-center text-gray-600 text-xs font-bold">
                            You
                        </div>
                    )}
                </div>
            ))}
            
            {/* Loading Indicator */}
            {isLoading && (
                <div className="flex gap-4">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-500 to-purple-500 flex-shrink-0 flex items-center justify-center text-white text-xs font-bold">AI</div>
                    <div className="bg-white border border-gray-100 px-5 py-4 rounded-2xl rounded-tl-sm shadow-sm flex items-center gap-2">
                        <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"></div>
                        <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce delay-75"></div>
                        <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce delay-150"></div>
                    </div>
                </div>
            )}
            <div ref={messagesEndRef} className="h-4" />
        </div>
    );
};

export default ChatList;