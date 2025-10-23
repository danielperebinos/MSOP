import React, { useContext } from 'react';
import { Layout, Button, Space } from 'antd';
import { Link } from 'react-router-dom';
import ThemeSwitcher from './ThemeSwitcher';
import { ThemeContext } from '../context/ThemeContext';

const { Header } = Layout;

function PublicHeader() {
  const { currentTheme } = useContext(ThemeContext);

  return (
    <Header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: currentTheme === 'dark' ? '#001529' : '#fff' }}>
      <div>
        <Link to="/">
          <Button type="text" style={{ color: currentTheme === 'dark' ? 'white' : 'black' }}>Home</Button>
        </Link>
      </div>
      <Space>
        <ThemeSwitcher />
        <Button style={{ marginRight: '10px' }}><Link to="/login">Login</Link></Button>
        <Button type="primary"><Link to="/register">Register</Link></Button>
      </Space>
    </Header>
  );
}

export default PublicHeader;
