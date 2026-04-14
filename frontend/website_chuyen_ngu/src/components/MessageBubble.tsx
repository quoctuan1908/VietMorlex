import React, { useState, useMemo } from 'react';
import { Message, ProcessResponse } from '../types';
import * as Diff from 'diff';

interface MessageBubbleProps {
    msg: Message;
}

const MessageBubble: React.FC<MessageBubbleProps> = ({ msg }) => {
    const [showFixDetail, setShowFixDetail] = useState(false);

    // 1. Render tin nhắn User (Text thông thường)
    if (msg.type === 'text') {
        return (
            <div className="flex flex-col gap-3 max-w-[85%] self-end">
                {msg.fileUrl && msg.fileType === 'audio' && (
                    <div className="bg-indigo-50 p-2 rounded-lg border border-indigo-100 shadow-sm">
                        <audio className="w-64 h-8" controls src={msg.fileUrl} />
                    </div>
                )}
                <div className="bg-indigo-600 text-white px-5 py-3 rounded-2xl rounded-tr-none shadow-md">
                    <p className="text-base leading-relaxed font-medium">
                        {msg.content as string}
                    </p>
                </div>
            </div>
        );
    }

    // 2. Render kết quả xử lý từ AI
    const data = msg.content as ProcessResponse;
    
    // Tính toán Diff dựa trên văn bản gốc và văn bản đã sửa
    const diffResult = useMemo(() => {
        const text1 = data.original_text || "";
        const text2 = data.fixed_text || "";
        return Diff.diffWords(text1, text2);
    }, [data.original_text, data.fixed_text]);

    // Kiểm tra thực tế có sự thay đổi nào không để hiển thị thông báo trong modal
    const isDifferent = data.fixed_text?.trim() !== data.original_text?.trim();

    return (
        <>
            {/* --- MESSAGE BUBBLE CHÍNH --- */}
            <div className="flex flex-col gap-6 bg-white p-6 rounded-2xl shadow-md border border-gray-100 w-full max-w-3xl animate-fade-in">
                
                {/* Phần Input: Tiếng Miền Trung */}
                <div className="flex items-start gap-4">
                    <div className="mt-1 p-2.5 bg-gray-100 rounded-xl text-gray-600 shadow-sm">
                        <span className="text-2xl">🗣️</span>
                    </div>
                    <div className="flex-1 space-y-2">
                        <div className="flex items-center justify-between flex-wrap gap-3">
                            <p className="text-sm text-gray-500 font-black uppercase tracking-[0.1em]">Tiếng Miền Trung</p>
                            
                            {/* Nút này bây giờ LUÔN HIỂN THỊ */}
                            <button 
                                onClick={() => setShowFixDetail(true)}
                                className="group flex items-center gap-2 px-4 py-1.5 bg-slate-50 hover:bg-amber-50 border border-slate-200 hover:border-amber-200 rounded-full transition-all duration-200 shadow-sm"
                            >
                                <span className="text-xs font-bold text-slate-600 group-hover:text-amber-700">So sánh chi tiết ASR</span>
                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4 text-slate-400 group-hover:text-amber-600 group-hover:translate-x-0.5 transition-transform">
                                    <path fillRule="evenodd" d="M3 10a.75.75 0 01.75-.75h10.638L10.23 5.29a.75.75 0 111.04-1.08l5.5 5.25a.75.75 0 010 1.08l-5.5 5.25a.75.75 0 11-1.04-1.08l4.158-3.96H3.75A.75.75 0 013 10z" clipRule="evenodd" />
                                </svg>
                            </button>
                        </div>
                        <p className="text-indigo-950 font-medium text-xl italic opacity-80 leading-relaxed">
                            "{data.original_text}"
                        </p>
                    </div>
                </div>
                
                <div className="h-px bg-gradient-to-r from-transparent via-gray-200 to-transparent w-full" />
                
                {/* Phần Output: Tiếng Miền Tây */}
                <div className="flex items-start gap-4">
                    <div className="mt-1 p-2.5 bg-blue-600 rounded-xl text-white shadow-lg shadow-blue-100">
                        <span className="text-2xl">✨</span>
                    </div>
                    <div className="flex-1 space-y-2">
                        <p className="text-sm text-blue-800 font-black uppercase tracking-[0.1em]">Tiếng Miền Tây (Kết quả dịch)</p>
                        <p className="text-gray-900 font-bold text-2xl leading-tight tracking-tight">
                            {data.generated_text}
                        </p>
                    </div>
                </div>

                {data.audio_base64 && (
                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 shadow-inner">
                        <audio className="w-full h-10" controls autoPlay src={`data:audio/wav;base64,${data.audio_base64}`} />
                    </div>
                )}
            </div>

            {/* --- MODAL CHI TIẾT SO SÁNH --- */}
            {showFixDetail && (
                <div 
                    className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md"
                    onClick={() => setShowFixDetail(false)}
                >
                    <div 
                        className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col animate-scale-in"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Header */}
                        <div className="px-8 py-6 border-b border-gray-100 flex justify-between items-center">
                            <div>
                                <h3 className="font-black text-slate-900 text-2xl">Đối soát dữ liệu ASR</h3>
                                <p className="text-sm text-slate-500 mt-1">So sánh giữa âm thanh gốc và văn bản đã chuẩn hóa</p>
                            </div>
                            <button onClick={() => setShowFixDetail(false)} className="p-2 hover:bg-slate-100 rounded-full text-slate-400">
                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-7 h-7"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
                            </button>
                        </div>

                        {/* Body */}
                        <div className="p-8 overflow-y-auto space-y-8">
                            
                            {/* Thông báo trạng thái */}
                            {!isDifferent ? (
                                <div className="bg-green-50 border border-green-200 p-4 rounded-xl flex items-center gap-3 text-green-800 font-medium">
                                    <span>✅</span> Không cần sửa lỗi
                                </div>
                            ) : (
                                <div className="bg-amber-50 border border-amber-200 p-4 rounded-xl flex items-center gap-3 text-amber-800 font-medium">
                                    <span>💡</span> AI đã phát hiện và tự động sửa một số lỗi chính tả/ngữ cảnh.
                                </div>
                            )}

                            <div className="grid md:grid-cols-2 gap-8">
                                {/* Cột Trái */}
                                <div className="space-y-4">
                                    <div className="flex items-center gap-2 text-slate-400">
                                        <span className="text-xs font-black uppercase">Văn bản gốc (Raw)</span>
                                    </div>
                                    <div className="p-6 bg-slate-50 rounded-2xl border border-slate-200 text-slate-700 min-h-[180px] text-lg leading-relaxed shadow-inner">
                                        {diffResult.map((part, index) => {
                                            if (part.added) return null;
                                            return (
                                                <span key={index} className={part.removed ? "bg-red-100 text-red-800 px-1 rounded line-through opacity-60" : ""}>
                                                    {part.value}
                                                </span>
                                            );
                                        })}
                                    </div>
                                </div>

                                {/* Cột Phải */}
                                <div className="space-y-4">
                                    <div className="flex items-center gap-2 text-blue-700">
                                        <span className="text-xs font-black uppercase">Văn bản đã chuẩn hóa</span>
                                    </div>
                                    <div className="p-6 bg-blue-50/30 rounded-2xl border-2 border-blue-100 text-slate-900 min-h-[180px] text-lg leading-relaxed shadow-inner">
                                        {diffResult.map((part, index) => {
                                            if (part.removed) return null;
                                            return (
                                                <span key={index} className={part.added ? "bg-blue-200 text-blue-900 px-1.5 py-0.5 rounded font-black border-b-2 border-blue-500" : ""}>
                                                    {part.value}
                                                </span>
                                            );
                                        })}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Footer */}
                        <div className="bg-slate-50 px-8 py-5 text-right border-t border-gray-100">
                            <button 
                                onClick={() => setShowFixDetail(false)} 
                                className="px-8 py-2.5 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition-colors shadow-lg"
                            >
                                Đã hiểu
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default MessageBubble;