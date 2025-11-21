
import React, { useState, useEffect } from 'react';
import { useApiKey } from '../context/ApiKeyContext';

const EyeIcon: React.FC = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
  </svg>
);

const EyeOffIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a10.05 10.05 0 013.558-5.175L2 2l20 20-3.125-3.175z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15a3 3 0 01-3-3m0 0l-1.5-1.5M16.5 10.5l-1.5-1.5" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21.543 12c-1.274 4.057-5.064 7-9.543 7a10.05 10.05 0 01-1.875-.175" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.457 12c1.274-4.057 5.064-7 9.543-7a10.05 10.05 0 015.657 1.825" />
    </svg>
);

const TabApiKey: React.FC = () => {
  const { apiKey, setApiKey } = useApiKey();
  const [inputValue, setInputValue] = useState('');
  const [isRevealed, setIsRevealed] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'success'>('idle');

  useEffect(() => {
    setInputValue(apiKey);
  }, [apiKey]);

  const handleSave = () => {
    setApiKey(inputValue);
    setSaveStatus('success');
    setTimeout(() => setSaveStatus('idle'), 2000);
  };

  const getDisplayKey = () => {
      if (!apiKey) return "Chưa có API key.";
      return `...${apiKey.slice(-6)}`;
  }

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold text-red-600">Quản lý API Key</h2>
      
      <div className="p-6 bg-white rounded-lg shadow-md border border-gray-200 space-y-4">
          <div className="p-4 bg-yellow-50 border border-yellow-200 text-yellow-800 rounded-lg">
              <h4 className="font-bold">Cảnh báo bảo mật</h4>
              <p className="text-sm mt-1">
                  API key của bạn sẽ được lưu trong <code className="bg-white border border-gray-300 px-1 rounded text-gray-800">sessionStorage</code> của trình duyệt. Nó chỉ tồn tại trong phiên làm việc này và sẽ bị xóa khi bạn đóng tab. KHÔNG chia sẻ API key của bạn hoặc lưu nó vào mã nguồn công khai.
              </p>
          </div>

        <div>
            <label htmlFor="api-key-input" className="block mb-2 font-semibold text-gray-700">
                Google AI Studio API Key:
            </label>
            <div className="relative">
                <input
                    id="api-key-input"
                    type={isRevealed ? 'text' : 'password'}
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    placeholder="Dán API Key của bạn vào đây"
                    className="w-full p-3 pr-12 bg-gray-50 rounded-md border border-gray-300 focus:ring-2 focus:ring-purple-500 text-gray-900"
                />
                <button 
                    type="button" 
                    onClick={() => setIsRevealed(!isRevealed)}
                    className="absolute inset-y-0 right-0 px-3 flex items-center text-gray-400 hover:text-gray-600"
                    aria-label={isRevealed ? 'Hide API Key' : 'Show API Key'}
                >
                    {isRevealed ? <EyeOffIcon /> : <EyeIcon />}
                </button>
            </div>
        </div>

        <button
          onClick={handleSave}
          className="w-full bg-purple-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-purple-700 disabled:bg-gray-400 transform hover:scale-105 transition-transform duration-200"
        >
          {saveStatus === 'success' ? 'Đã lưu!' : 'Lưu API Key'}
        </button>
        <div className="text-center text-gray-500 pt-2">
            Trạng thái hiện tại: <span className="font-semibold text-purple-600">{getDisplayKey()}</span>
        </div>
      </div>
    </div>
  );
};

export default TabApiKey;
