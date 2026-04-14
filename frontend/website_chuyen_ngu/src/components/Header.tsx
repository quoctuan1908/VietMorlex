import React, { useState, useEffect, useRef } from 'react';

interface HeaderProps {
    sttModel: string;
    setSttModel: (val: string) => void;
    tttModel: string;
    setTttModel: (val: string) => void;
    regionName: string;
    setRegionName: (val: string) => void;
}

const Header: React.FC<HeaderProps> = ({ sttModel, setSttModel, tttModel, setTttModel, regionName, setRegionName }) => {
    const [isNgaDropdownOpen, setIsNgaDropdownOpen] = useState(false);
    const [isQnaDropdownOpen, setIsQnaDropdownOpen] = useState(false);
    
    const ngaDropdownRef = useRef<HTMLDivElement>(null);
    const qnaDropdownRef = useRef<HTMLDivElement>(null);
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 20);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    // Đóng dropdown khi click ra ngoài
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (ngaDropdownRef.current && !ngaDropdownRef.current.contains(event.target as Node)) setIsNgaDropdownOpen(false);
            if (qnaDropdownRef.current && !qnaDropdownRef.current.contains(event.target as Node)) setIsQnaDropdownOpen(false);
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleRegionChange = (type: string) => {
        const config: Record<string, { stt: string, ttt: string, label: string }> = {
            // Config Nghệ An
            nghean_syllable: { stt: 'stt_nghean', ttt: 'bartpho_syllable_NA', label: "Nghệ An (Âm tiết)" },
            nghean_word: { stt: 'stt_nghean', ttt: 'bartpho_word_NA', label: "Nghệ An (Từ)" },
            nghean_vit5: { stt: 'stt_nghean', ttt: 'viT5_NgheAn', label: "Nghệ An (viT5)" },
            // Config Quảng Nam
            quangnam_syllable: { stt: 'phowhisper_base', ttt: 'bartpho_syllable_QN', label: "Quảng Nam (Âm tiết)" },
            quangnam_word: { stt: 'phowhisper_base', ttt: 'bartpho_word_QN', label: "Quảng Nam (Từ)" },
            quangnam_vit5: { stt: 'phowhisper_base', ttt: 'viT5_QuangNam', label: "Quảng Nam (viT5)" },
        };

        const selected = config[type];
        if (selected) {
            setSttModel(selected.stt);
            setTttModel(selected.ttt);
            setRegionName(selected.label);
        }
        setIsNgaDropdownOpen(false);
        setIsQnaDropdownOpen(false);
    };

    const isAnyNgheAnActive = ['bartpho_syllable_NA', 'bartpho_word_NA', 'viT5_NgheAn'].includes(tttModel);
    const isAnyQuangNamActive = ['bartpho_syllable_QN', 'bartpho_word_QN', 'viT5_QuangNam'].includes(tttModel);

    return (
        <header className="sticky top-0 w-full z-50 transition-all duration-300">
            <div className="absolute inset-0 bg-white/70 backdrop-blur-md border-b border-gray-200/50" />
            
            <div className="relative max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
                {/* Logo Section */}
                <div className="flex items-center gap-3 group cursor-pointer">
                    <div className="w-11 h-11 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-xl flex items-center justify-center text-white font-black text-2xl shadow-lg group-hover:scale-105 transition-transform">V</div>
                    <div className="flex flex-col">
                        <span className="text-xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-gray-900 to-gray-600 tracking-tight">VietMorlex</span>
                        <span className="text-[10px] font-bold text-blue-600 uppercase tracking-widest leading-none">AI Translator</span>
                    </div>
                </div>

                {/* Region Selection Tab System */}
                <nav className="flex items-center bg-gray-200/50 p-1.5 rounded-2xl border border-white/50 shadow-inner">
                    
                    {/* DROP DOWN NGHỆ AN */}
                    <div className="relative" ref={ngaDropdownRef}>
                        <button
                            onClick={() => { setIsNgaDropdownOpen(!isNgaDropdownOpen); setIsQnaDropdownOpen(false); }}
                            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-300 ${
                                isAnyNgheAnActive ? 'bg-white text-blue-600 shadow-md' : 'text-gray-600 hover:text-gray-900 hover:bg-white/40'
                            }`}
                        >
                            Nghệ An
                            <svg className={`w-4 h-4 transition-transform duration-300 ${isNgaDropdownOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" /></svg>
                        </button>
                        {isNgaDropdownOpen && (
                            <div className="absolute left-0 mt-3 w-56 origin-top-left bg-white/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-gray-100 p-1.5 animate-in fade-in zoom-in duration-200">
                                <p className="px-3 py-2 text-[10px] font-bold text-gray-400 uppercase tracking-wider">Chọn Model Nghệ An</p>
                                <div className="space-y-1">
                                    {[
                                        { id: 'nghean_syllable', label: 'BARTpho (Âm tiết)', active: tttModel === 'bartpho_syllable_NA' },
                                        { id: 'nghean_word', label: 'BARTpho (Từ)', active: tttModel === 'bartpho_word_NA' },
                                        { id: 'nghean_vit5', label: 'viT5 Model', active: tttModel === 'viT5_NgheAn' },
                                    ].map((item) => (
                                        <button key={item.id} onClick={() => handleRegionChange(item.id)} className={`w-full text-left px-4 py-3 text-sm rounded-xl transition-all duration-200 flex justify-between items-center ${item.active ? 'bg-blue-50 text-blue-600 font-bold' : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'}`}>
                                            {item.label}
                                            {item.active && <div className="w-2 h-2 rounded-full bg-blue-600 shadow-[0_0_8px_rgba(37,99,235,0.6)]" />}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="w-px h-6 bg-gray-300/60 mx-2" />

                    {/* DROP DOWN QUẢNG NAM */}
                    <div className="relative" ref={qnaDropdownRef}>
                        <button
                            onClick={() => { setIsQnaDropdownOpen(!isQnaDropdownOpen); setIsNgaDropdownOpen(false); }}
                            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-300 ${
                                isAnyQuangNamActive ? 'bg-white text-blue-600 shadow-md' : 'text-gray-600 hover:text-gray-900 hover:bg-white/40'
                            }`}
                        >
                            Quảng Nam
                            <svg className={`w-4 h-4 transition-transform duration-300 ${isQnaDropdownOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" /></svg>
                        </button>
                        {isQnaDropdownOpen && (
                            <div className="absolute right-0 mt-3 w-56 origin-top-right bg-white/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-gray-100 p-1.5 animate-in fade-in zoom-in duration-200">
                                <p className="px-3 py-2 text-[10px] font-bold text-gray-400 uppercase tracking-wider">Chọn Model Quảng Nam</p>
                                <div className="space-y-1">
                                    {[
                                        { id: 'quangnam_syllable', label: 'BARTpho (Âm tiết)', active: tttModel === 'bartpho_syllable_QN' },
                                        { id: 'quangnam_word', label: 'BARTpho (Từ)', active: tttModel === 'bartpho_word_QN' },
                                        { id: 'quangnam_vit5', label: 'viT5 Model', active: tttModel === 'viT5_QuangNam' },
                                    ].map((item) => (
                                        <button key={item.id} onClick={() => handleRegionChange(item.id)} className={`w-full text-left px-4 py-3 text-sm rounded-xl transition-all duration-200 flex justify-between items-center ${item.active ? 'bg-blue-50 text-blue-600 font-bold' : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'}`}>
                                            {item.label}
                                            {item.active && <div className="w-2 h-2 rounded-full bg-blue-600 shadow-[0_0_8px_rgba(37,99,235,0.6)]" />}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                </nav>
            </div>
        </header>
    );
};

export default Header;