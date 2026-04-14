import React from 'react';

const Hero: React.FC = () => {
    return (
        <div className="flex-1 flex flex-col items-center justify-center text-center px-4 -mt-20">
            <h1 className="text-4xl md:text-6xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600 mb-6 drop-shadow-sm">
                Trợ Lý Tiếng Miền Trung
            </h1>
            <p className="text-gray-500 text-lg md:text-xl max-w-2xl mb-10">
                Công cụ chuyển đổi giọng nói và phương ngữ miền Trung sang phương ngữ miền Tây Nam Bộ.
            </p>
        </div>
    );
};

export default Hero;