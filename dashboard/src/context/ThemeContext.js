import React, { createContext, useState, useMemo } from 'react';
import { ConfigProvider, theme } from 'antd';

export const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  const [currentTheme, setCurrentTheme] = useState('dark');

  const toggleTheme = () => {
    setCurrentTheme(currentTheme === 'light' ? 'dark' : 'light');
  };

  const themeConfig = useMemo(() => ({
    algorithm: currentTheme === 'light' ? theme.defaultAlgorithm : theme.darkAlgorithm,
  }), [currentTheme]);

  return (
    <ThemeContext.Provider value={{ currentTheme, toggleTheme }}>
      <ConfigProvider theme={themeConfig}>
        {children}
      </ConfigProvider>
    </ThemeContext.Provider>
  );
};
