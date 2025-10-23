import React, { useContext } from 'react';
import { Switch } from 'antd';
import { ThemeContext } from '../context/ThemeContext';

const ThemeSwitcher = () => {
  const { currentTheme, toggleTheme } = useContext(ThemeContext);

  return (
    <Switch
      checked={currentTheme === 'dark'}
      onChange={toggleTheme}
      checkedChildren="Dark"
      unCheckedChildren="Light"
    />
  );
};

export default ThemeSwitcher;
