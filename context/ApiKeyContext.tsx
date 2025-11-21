import React, { createContext, useState, useContext, ReactNode, useEffect } from 'react';

interface ApiKeyContextType {
  apiKey: string;
  setApiKey: (key: string) => void;
}

const ApiKeyContext = createContext<ApiKeyContextType | undefined>(undefined);

export const ApiKeyProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // Initialize state from sessionStorage, if available
  const [apiKey, setApiKeyState] = useState<string>(() => sessionStorage.getItem('gemini-api-key') || '');

  const setApiKey = (key: string) => {
    setApiKeyState(key);
    // Use sessionStorage to persist the key for the session only
    sessionStorage.setItem('gemini-api-key', key);
  };

  return (
    <ApiKeyContext.Provider value={{ apiKey, setApiKey }}>
      {children}
    </ApiKeyContext.Provider>
  );
};

export const useApiKey = (): ApiKeyContextType => {
  const context = useContext(ApiKeyContext);
  if (context === undefined) {
    throw new Error('useApiKey must be used within an ApiKeyProvider');
  }
  return context;
};
