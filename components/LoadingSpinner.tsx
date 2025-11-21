
import React from 'react';

const LoadingSpinner: React.FC<{ message?: string }> = ({ message = 'Đang xử lý...' }) => {
  return (
    <div className="flex flex-col items-center justify-center p-8 bg-white rounded-lg shadow-sm border border-gray-200">
      <div className="w-12 h-12 border-4 border-purple-600 border-t-transparent border-solid rounded-full animate-spin"></div>
      <p className="mt-4 text-purple-700 font-semibold">{message}</p>
    </div>
  );
};

export default LoadingSpinner;
