import React, { useEffect, useRef, useState } from 'react';
import { Message,ProcessResponse } from '../types';
import Header from '../components/Header';
import Hero from '../components/Hero';
import ChatList from '../components/ChatList';
import InputArea from '../components/InputArea';
import { apiSlice } from '../store/apiSlice';
// Giả sử ảnh 1-1.jpg là một phong cảnh đẹp
import NgheAnImg from '../assets/1-1.jpg' 
import MienTayImg from '../assets/2-hoc-tieng-mien-tay.png'
import Footer from '../components/Footer';

const Homepage: React.FC = () => {
    // --- STATE ---
    const [messages, setMessages] = useState<Message[]>([]);
    const [inputText, setInputText] = useState<string>("");
    const [isRecording, setIsRecording] = useState<boolean>(false);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const audioChunksRef = useRef<Blob[]>([]);
    // Config
    const [sttModel, setSttModel] = useState<string>("phowhisper_base");
    const [tttModel, setTttModel] = useState<string>("bartpho_syllable_NA");
    const [regionName, setRegionName] = useState<string>("Quảng Nam")
    
    const [translateText] = apiSlice.useTranslateTextMutation();
    const [transcribeAudio] = apiSlice.useTranscribeAudioMutation();

    const [testConnectApi] = apiSlice.useLazyTestConnectApiQuery();
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    
    const showError = (msg: string) => {
        setErrorMessage(msg);
        setTimeout(() => setErrorMessage(null), 4000);
    };

    useEffect(() => {
        const testApi = async () => {
            const result = await testConnectApi();
            if (!result) return;
            console.log(result);
        };
        testApi();
    }, []);

    // Computed
    const hasStarted = messages.length > 0;

    // --- HANDLERS ---
    const handleSendText = async () => {
        if (!inputText.trim() && !selectedFile) return;
        setIsLoading(true);  

        const userMsg: Message = { 
            id: Date.now(), 
            sender: 'user', 
            type: 'text', 
            content: inputText,
            fileUrl: selectedFile ? URL.createObjectURL(selectedFile) : undefined,
            fileType: selectedFile?.type.startsWith('video') ? 'video' : 'audio',
            fileName: selectedFile?.name
        };

        setMessages(prev => [...prev, userMsg]);
        
        setInputText("");
        setSelectedFile(null);
        setIsLoading(true);

        try {
            let resultData;
            if (selectedFile) {
                const formData = new FormData();
                formData.append('file', selectedFile);
                formData.append('tttModel', tttModel);
                resultData = await transcribeAudio({formData, sttModel}).unwrap();
            } else if (inputText.trim()) {
                resultData = await translateText({
                    text: inputText,
                    model: tttModel,
                    region: regionName
                }).unwrap();
            }

            if (resultData) {
                const botMsg: Message = { 
                    id: Date.now() + 1, 
                    sender: 'bot', 
                    type: 'result', 
                    content: {
                        original_text: resultData.original_text,
                        fixed_text: resultData.fixed_text,
                        generated_text: resultData.generated_text,
                        audio_base64: resultData.audio_base64 ?? null
                    },
                };
                setMessages(prev => [...prev, botMsg]);
            }
        } catch (error: any) {
            console.error("Lỗi gọi API:", error);
            const msg = error?.data?.detail || error?.message || "Đã xảy ra lỗi. Vui lòng thử lại.";
            showError(msg);
        }
        finally {
            setIsLoading(false);
            setInputText("");
            setSelectedFile(null);
        }
    };

    const toggleRecording = async () => {
        if (!isRecording) {
            try {
                const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
                let mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus') ? 'audio/webm;codecs=opus' : 'audio/webm';
                const options = mimeType ? { mimeType } : {};
                const recorder = new MediaRecorder(stream, options);
                mediaRecorderRef.current = recorder;
                audioChunksRef.current = [];
                recorder.ondataavailable = (event) => { if (event.data.size > 0) audioChunksRef.current.push(event.data); };
                recorder.start();
                setIsRecording(true);
            } catch (error: any) { showError(error?.data?.detail || error?.message || "Lỗi thiết bị."); }
        } else {
            if (mediaRecorderRef.current) {
                mediaRecorderRef.current.stop();
                setIsRecording(false);
                setIsLoading(true);
                mediaRecorderRef.current.onstop = async () => {
                    const audioBlob = new Blob(audioChunksRef.current, { type: mediaRecorderRef.current?.mimeType || 'audio/webm' });
                    setMessages(prev => [...prev, { id: Date.now(), sender: 'user', type: 'text', content: "🎤 [Đoạn ghi âm]", fileUrl: URL.createObjectURL(audioBlob), fileType: 'audio', fileName: "voice_record.webm" }]);
                    try {
                        const formData = new FormData();
                        formData.append('file', audioBlob, 'recording.webm'); 
                        formData.append('tttModel', tttModel);
                        const resultData = await transcribeAudio({formData, sttModel}).unwrap();
                        if (resultData) {
                            setMessages(prev => [...prev, { id: Date.now() + 1, sender: 'bot', type: 'result', content: { original_text: resultData.original_text, fixed_text: resultData.fixed_text, generated_text: resultData.generated_text, audio_base64: resultData.audio_base64 ?? null } }]);
                        }
                    } catch (error) { showError("Server không nhận diện được."); }
                    finally { setIsLoading(false); mediaRecorderRef.current?.stream.getTracks().forEach(track => track.stop()); }
                };
            }
        }
    };

    return (
        <div className="h-[100dvh] max-h-[100dvh] bg-gradient-to-br from-indigo-50 via-white to-blue-50 font-sans text-gray-800 relative overflow-hidden flex flex-col">
            
        {/* BACKGROUND BLOB DECORATION */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
            <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-blue-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob"></div>
            <div className="absolute top-[-10%] right-[-10%] w-96 h-96 bg-purple-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-2000"></div>
            <div className="absolute -bottom-8 left-20 w-72 h-72 bg-pink-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-4000"></div>
        </div>

        {/* --- KHU VỰC TRANG TRÍ HAI BÊN --- */}
        <div className={`hidden xl:block pointer-events-none select-none transition-all duration-1000 ease-in-out ${hasStarted ? 'opacity-100 visible' : 'opacity-0 invisible'}`}>
            
            {/* --- PHẦN BÊN TRÁI ĐÃ SỬA: CHIẾM FULL VÙNG BÊN TRÁI --- */}
            <div className="absolute inset-y-0 left-0 w-[calc(50%-28rem)] overflow-hidden transition-opacity duration-700 group/left">
                {/* Ảnh cover toàn bộ vùng này */}
                <img 
                    src={NgheAnImg}
                    alt="Dialect Background Left"
                    className="w-full h-full object-cover transition-opacity duration-500 group-hover/left:opacity-30"
                />
                {/* Text floating ở phía dưới vùng này, nhạt và tinh tế */}
                <div className="absolute bottom-16 left-1/2 -translate-x-1/2 text-center w-full px-4">
                    <p className="text-blue-950 font-black text-[10px] tracking-[0.5em] uppercase opacity-70 bg-white/30 px-3 py-1 rounded-full backdrop-blur-sm inline-block">Dialect Preservation</p>
                </div>
            </div>

            <div className="absolute inset-y-0 right-0 w-[calc(50%-28rem)] overflow-hidden transition-opacity duration-700 group/right">
                <img 
                    src={MienTayImg} 
                    alt="AI Background Right"
                    className="w-full h-full object-cover object-[75%_center] transition-opacity duration-500 group-hover/right:opacity-30"
                />
                <div className="absolute bottom-16 left-1/2 -translate-x-1/2 text-center w-full px-4">
                    <p className="text-indigo-950 font-black text-[10px] tracking-[0.5em] uppercase opacity-70 bg-white/30 px-3 py-1 rounded-full backdrop-blur-sm inline-block">Transformer Logic</p>
                </div>
            </div>
        </div>

            <Header  
                sttModel={sttModel} setSttModel={setSttModel}
                tttModel={tttModel} setTttModel={setTttModel}
                regionName={regionName} setRegionName={setRegionName}
            />
            
            <div className="flex-1 w-full flex justify-center relative overflow-hidden">
                
                {/* Lớp nền mờ ảo hai bên để "ép" mắt người dùng vào giữa */}
                <div className="absolute inset-y-0 left-0 w-[calc(50%-28rem)] bg-gradient-to-r from-indigo-50/50 to-transparent hidden xl:block" />
                <div className="absolute inset-y-0 right-0 w-[calc(50%-28rem)] bg-gradient-to-l from-blue-50/50 to-transparent hidden xl:block" />

                <main className={`w-full max-w-4xl flex flex-col relative z-10 transition-all duration-500 ease-in-out
                    ${hasStarted 
                        ? 'bg-white/80 backdrop-blur-sm border-x border-white/80 shadow-[0_0_1px_rgba(0,0,0,0.1),0_4px_20px_rgba(0,0,0,0.05)]' 
                        : 'bg-transparent border-transparent shadow-none'
                    }
                `}>
                    <div className="flex-1 flex flex-col overflow-hidden">
                        {!hasStarted ? <Hero /> : <ChatList messages={messages} isLoading={isLoading} />}
                    </div>
                </main>
            </div>

            <InputArea 
                inputText={inputText}
                setInputText={setInputText}
                handleSend={handleSendText}
                isRecording={isRecording}
                toggleRecording={toggleRecording}
                hasStarted={hasStarted}
                selectedFile={selectedFile}
                setSelectedFile={setSelectedFile}
            />
            
        {errorMessage && (
            <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 bg-red-50 border border-red-200 text-red-700 px-5 py-3 rounded-xl shadow-lg text-sm font-medium animate-fade-in">
                <span>⚠️</span>
                <span>{errorMessage}</span>
                <button onClick={() => setErrorMessage(null)} className="ml-2 text-red-400 hover:text-red-600 font-bold">✕</button>
            </div>
        )}
        </div>
    );
};

export default Homepage;