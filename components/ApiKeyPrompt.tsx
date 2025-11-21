
import React from 'react';

const ApiKeyPrompt: React.FC = () => {
    return (
        <div className="flex flex-col items-center justify-center h-full">
            <div className="p-8 bg-white rounded-lg shadow-md border border-gray-200 text-center max-w-md">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mx-auto text-yellow-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                <h3 className="text-2xl font-bold text-yellow-600 mt-4">Vui lòng nhập API Key</h3>
                <p className="mt-2 text-gray-600">
                    Bạn cần cung cấp API Key của Google AI Studio để sử dụng các tính năng của ứng dụng.
                    <br/>
                    Vui lòng vào tab <strong className="font-semibold text-gray-800">"Quản lý API Key"</strong> ở menu bên trái để thiết lập.
                </p>
            </div>
        </div>
    );
};

export default ApiKeyPrompt;
