import React, { useState, useEffect, useContext } from 'react';
import { Layout, Button, Space } from 'antd';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import ThemeSwitcher from './ThemeSwitcher';
import { ThemeContext } from '../context/ThemeContext';

const { Header } = Layout;
const BASE_URL = process.env.REACT_APP_BASE_URL;

function AppHeader() {
  const { user, logoutUser, authTokens } = useAuth();
  const { currentTheme } = useContext(ThemeContext);
  const [creditBalance, setCreditBalance] = useState(0);

  useEffect(() => {
    if (authTokens) {
      fetchCreditBalance();
    }
  }, [authTokens]);

  const fetchCreditBalance = async () => {
    try {
      const response = await axios.get(`${BASE_URL}/credits/balance/`, {
        headers: { Authorization: `Bearer ${authTokens.access}` },
      });
      setCreditBalance(response.data[0].credits);
    } catch (error) {
      console.error('Error fetching credit balance:', error);
    }
  };

  return (
    <Header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: currentTheme === 'dark' ? '#001529' : '#fff' }}>
      <div></div>
      <Space>
        <ThemeSwitcher />
        {user ? (
          <>
            <span style={{ color: currentTheme === 'dark' ? 'white' : 'black', marginRight: '15px' }}>
              {user.username} ({creditBalance} credits)
            </span>
            <Button type="primary" onClick={logoutUser}>Logout</Button>
          </>
        ) : (
          <>
            <Button style={{ marginRight: '10px' }}><Link to="/login">Login</Link></Button>
            <Button type="primary"><Link to="/register">Register</Link></Button>
          </>
        )}
      </Space>
    </Header>
  );
}

export default AppHeader;
