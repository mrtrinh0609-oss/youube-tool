import React from 'react';
import { type Tab } from '../types';

interface SidebarProps {
  activeTab: Tab;
  setActiveTab: (tab: Tab) => void;
}

const YoutubeIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 mr-3 text-red-600" viewBox="0 0 24 24" fill="currentColor">
        <path d="M21.582,6.186c-0.23-0.86-0.908-1.538-1.768-1.768C18.267,4,12,4,12,4S5.733,4,4.186,4.418 c-0.86,0.23-1.538,0.908-1.768,1.768C2,7.733,2,12,2,12s0,4.267,0.418,5.814c0.23,0.86,0.908,1.538,1.768,1.768 C5.733,20,12,20,12,20s6.267,0,7.814-0.418c0.861-0.23,1.538-0.908,1.768-1.768C22,16.267,22,12,22,12S22,7.733,21.582,6.186z M10,15.464V8.536L16,12L10,15.464z" />
    </svg>
);


export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab }) => {
  const tabs: { id: Tab; label: string }[] = [
    { id: 'create-channel', label: 'Tạo kênh YouTube' },
    { id: 'suggest-content', label: 'Gợi ý nội dung video' },
    { id: 'create-script', label: 'Tạo kịch bản' },
    { id: 'analyze-video', label: 'Phân tích video YouTube' },
  ];

  return (
    <aside className="w-64 bg-white border-r border-gray-200 p-4 flex flex-col shadow-sm">
      <div className="flex items-center mb-8">
          <YoutubeIcon />
          <h1 className="text-xl font-bold text-gray-900">YouTube Assistant</h1>
      </div>
      <nav className="flex flex-col space-y-2">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-3 text-left rounded-lg transition-all duration-200 ease-in-out font-semibold ${
              activeTab === tab.id
                ? 'bg-red-600 text-white shadow-md'
                : 'text-gray-600 hover:bg-red-50 hover:text-red-600 hover:scale-105 transform'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </nav>
    </aside>
  );
};