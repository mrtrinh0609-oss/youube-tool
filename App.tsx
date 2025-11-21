import React, { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import TabCreateChannel from './components/TabCreateChannel';
import TabSuggestContent from './components/TabSuggestContent';
import TabAnalyzeVideo from './components/TabAnalyzeVideo';
import TabCreateScript from './components/TabCreateScript';
import { type Tab } from './types';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>('create-channel');

  const tabComponents = [
    { id: 'create-channel', component: <TabCreateChannel /> },
    { id: 'suggest-content', component: <TabSuggestContent /> },
    { id: 'create-script', component: <TabCreateScript /> },
    { id: 'analyze-video', component: <TabAnalyzeVideo /> },
  ];

  return (
    <div className="flex h-screen bg-gray-100 text-gray-900 font-sans">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
        {tabComponents.map(({ id, component }) => (
          <div key={id} className={activeTab === id ? 'block' : 'hidden'}>
            {component}
          </div>
        ))}
      </main>
    </div>
  );
};

export default App;