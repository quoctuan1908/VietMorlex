import React, { ChangeEvent, KeyboardEvent, useRef } from 'react';

interface InputAreaProps {
    inputText: string;
    setInputText: (text: string) => void;
    handleSend: () => void;
    isRecording: boolean;
    toggleRecording: () => void;
    hasStarted: boolean;
    selectedFile: File | null;
    setSelectedFile: (file: File | null) => void;
}

const InputArea: React.FC<InputAreaProps> = ({ 
    inputText, setInputText, handleSend, 
    isRecording, toggleRecording, hasStarted,
    selectedFile, setSelectedFile
}) => {
    const fileInputRef = useRef<HTMLInputElement>(null);

    const onFileChange = (e: ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setSelectedFile(e.target.files[0]);
        }
        e.target.value = '';
    };

    const handleAttachClick = () => {
        fileInputRef.current?.click();
    };

    const removeFile = () => {
        setSelectedFile(null);
        if (fileInputRef.current) fileInputRef.current.value = "";
    };

    // --- CHỈNH SỬA VỊ TRÍ ---
    // Thay bottom-6 bằng bottom-10 để nhích lên cao hơn một chút
    const containerClasses = hasStarted
        ? 'fixed bottom-10 left-1/2 transform -translate-x-1/2 w-[95%] md:w-[850px]'
        : 'absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 mt-16 md:mt-24 w-[90%] md:w-[700px]';

    return (
        <div className={`transition-all duration-500 ease-in-out px-4 z-20 ${containerClasses}`}>
            
            {/* FILE PREVIEW */}
            {selectedFile && (
                <div className="bg-white border-2 border-indigo-100 rounded-2xl p-3 mb-3 shadow-xl flex justify-between items-center animate-fade-in-up">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-200">
                            {selectedFile.type.startsWith('video') ? '🎬' : '🎵'}
                        </div>
                        <div>
                            <p className="text-sm font-bold text-gray-800 truncate max-w-[200px]">{selectedFile.name}</p>
                            <p className="text-[10px] font-bold text-indigo-500 uppercase tracking-wider">{(selectedFile.size / 1024 / 1024).toFixed(2)} MB</p>
                        </div>
                    </div>
                    <button onClick={removeFile} className="w-8 h-8 rounded-full bg-gray-100 text-gray-400 hover:bg-red-50 hover:text-red-500 transition-colors flex items-center justify-center font-bold">
                        ✕
                    </button>
                </div>
            )}

            {/* --- CHỈNH SỬA ĐỘ ĐẬM (Khung chính) ---
                - Thêm border-2 và màu border rõ hơn (gray-300 / blue-200)
                - Tăng độ shadow lên shadow-2xl
            */}
            <div className={`
                bg-white border-2 shadow-[0_20px_50px_rgba(0,0,0,0.15)] rounded-[2.5rem] p-2.5 flex items-center gap-2 transition-all duration-300
                ${isRecording 
                    ? 'border-red-400 ring-4 ring-red-50' 
                    : 'border-gray-200 focus-within:border-blue-500 focus-within:shadow-blue-200/50'}
            `}>
                
                {/* 1. Nút Attach File */}
                <button 
                    className="w-12 h-12 rounded-full flex items-center justify-center text-gray-500 hover:bg-gray-100 hover:text-blue-600 transition-all"
                    onClick={handleAttachClick}
                    title="Chọn file MP3/MP4"
                    disabled={isRecording}
                >
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M18.375 12.739l-7.693 7.693a4.5 4.5 0 01-6.364-6.364l10.94-10.94A3 3 0 1119.5 7.372L8.552 18.32m.009-.01l-.01.01m5.699-9.941l-7.81 7.81a1.5 1.5 0 002.112 2.13" />
                    </svg>
                </button>
                <input 
                    type="file" 
                    ref={fileInputRef} 
                    onChange={onFileChange} 
                    accept="audio/*,video/*" 
                    className="hidden" 
                />

                {/* 2. Nút Mic */}
                <button 
                    className={`
                        w-12 h-12 rounded-full flex items-center justify-center transition-all shadow-sm
                        ${isRecording ? 'bg-red-500 text-white animate-pulse shadow-red-200' : 'text-gray-500 hover:bg-gray-100'}
                    `}
                    onClick={toggleRecording}
                >
                    {isRecording ? <span className="text-xl">■</span> : (
                         <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6"><path strokeLinecap="round" strokeLinejoin="round" d="M12 18.75a6 6 0 006-6v-1.5m-6 7.5a6 6 0 01-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 01-3-3V4.5a3 3 0 116 0v8.25a3 3 0 01-3 3z" /></svg>
                    )}
                </button>

                {/* 3. Text Input (Làm chữ đậm hơn) */}
                <input 
                    type="text" 
                    className="flex-1 bg-transparent border-none outline-none text-gray-900 text-lg placeholder-gray-400 px-3 font-semibold h-12"
                    placeholder={isRecording ? "Đang lắng nghe..." : "Nhập hoặc tải lên file..."}
                    value={inputText}
                    onChange={(e: ChangeEvent<HTMLInputElement>) => setInputText(e.target.value)}
                    onKeyDown={(e: KeyboardEvent<HTMLInputElement>) => e.key === 'Enter' && handleSend()}
                    disabled={isRecording}
                />

                {/* 4. Send Button (Làm nút to và đậm màu hơn) */}
                <button 
                    className={`
                        px-8 h-12 rounded-full font-black text-white transition-all duration-300 flex items-center gap-2 transform active:scale-95
                        ${(!inputText.trim() && !selectedFile) 
                            ? 'bg-gray-200 text-gray-400 cursor-not-allowed' 
                            : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-xl shadow-blue-500/40'}
                    `}
                    onClick={handleSend}
                    disabled={!inputText.trim() && !selectedFile}
                >
                    <span className="hidden md:inline uppercase tracking-wider text-sm">Dịch</span>
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5"><path d="M3.478 2.405a.75.75 0 00-.926.94l2.432 7.905H13.5a.75.75 0 010 1.5H4.984l-2.432 7.905a.75.75 0 00.926.94 60.519 60.519 0 0018.445-8.986.75.75 0 000-1.218A60.517 60.517 0 003.478 2.405z" /></svg>
                </button>
            </div>
        </div>
    );
};

export default InputArea;