import React from 'react';

const Footer: React.FC = () => {
    return (
        /* - fixed bottom-0: Luôn nằm dưới cùng màn hình
           - h-14: Chiều cao khi thu gọn
           - hover:h-[320px]: Chiều cao khi bung ra (điều chỉnh số này tùy nội dung)
           - transition-all duration-500: Hiệu ứng bung lên mượt mà
        */
        <footer className="fixed bottom-0 left-0 w-full z-50 
                           bg-[#0b1120]/90 backdrop-blur-lg text-gray-400 
                           border-t border-white/10 overflow-hidden 
                           h-12 hover:h-[300px] 
                           transition-all duration-500 ease-in-out group/footer">
            
            {/* Lớp phủ sáng nhẹ khi hover để báo hiệu */}
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-blue-500/50 to-transparent opacity-50 group-hover/footer:opacity-100 transition-opacity" />

            <div className="max-w-7xl mx-auto px-6 h-full flex flex-col justify-between">
                
                {/* 1. THANH HIỂN THỊ MẶC ĐỊNH (Khi chưa hover) */}
                <div className="flex justify-between items-center h-12 shrink-0 cursor-pointer">
                    <div className="flex items-center gap-2">
                        <div className="w-5 h-5 bg-blue-600 rounded flex items-center justify-center text-white font-bold text-[10px]">
                            V
                        </div>
                        <span className="text-[10px] font-bold text-white uppercase tracking-widest">
                            VietMorlex Project Info
                        </span>
                    </div>
                    <div>Thân Quốc Tuấn</div>
                    <div className="text-[9px] font-medium text-gray-500 uppercase tracking-tighter">
                        Rê chuột để xem chi tiết • ĐH Cần Thơ © 2026
                    </div>
                </div>

                {/* 2. NỘI DUNG CHI TIẾT (Sẽ hiện lên khi hover) */}
                <div className="opacity-0 group-hover/footer:opacity-100 transition-opacity duration-500 py-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                        
                        {/* Cột 1: Thông tin dự án */}
                        <div className="space-y-3">
                            <p className="text-[11px] leading-relaxed text-gray-400 italic">
                                "Hệ thống AI chuyển đổi phương ngữ Miền Trung sang Miền Tây, ứng dụng kiến trúc Transformer bảo tồn ngôn ngữ bản địa."
                            </p>
                        </div>

                        {/* Cột 2: Sinh viên */}
                        <div className="border-l border-white/10 pl-6">
                            <h4 className="text-white font-bold mb-2 text-[9px] uppercase tracking-[0.2em] text-blue-500">
                                Sinh viên thực hiện
                            </h4>
                            <p className="text-sm text-gray-200 font-medium">Thân Quốc Tuấn</p>
                            <p className="text-[11px]">MSSV: <span className="text-blue-400 font-mono">B2207574</span></p>
                        </div>

                        {/* Cột 3: Giảng viên */}
                        <div className="border-l border-white/10 pl-6">
                            <h4 className="text-white font-bold mb-2 text-[9px] uppercase tracking-[0.2em] text-indigo-400">
                                Giảng viên hướng dẫn
                            </h4>
                            <p className="text-sm text-gray-200 font-medium uppercase text-indigo-100">TS. Mã Trường Thành</p>
                            <div className="inline-block mt-2 px-2 py-0.5 bg-indigo-500/10 text-indigo-400 text-[8px] rounded border border-indigo-500/20 uppercase font-bold">
                                Project Advisor
                            </div>
                        </div>
                    </div>

                    {/* Bottom Bar bên trong nội dung bung */}
                    <div className="mt-10 pt-4 border-t border-white/5 flex justify-between items-center text-[9px] font-medium tracking-[0.15em] text-gray-600 uppercase">
                        <p>Trường Công nghệ Thông tin & Truyền thông - CTU</p>
                        <div className="flex gap-6">
                            <a href="#" className="hover:text-white transition-colors">Github</a>
                            <a href="#" className="hover:text-white transition-colors">Technical Report</a>
                        </div>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;