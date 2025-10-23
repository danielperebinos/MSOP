import React from 'react';
import { Layout, Menu } from 'antd';
import { Link } from 'react-router-dom';
import { UploadOutlined, HistoryOutlined, CreditCardOutlined, HomeOutlined } from '@ant-design/icons';
import Logo from './Logo';
import { useAuth } from '../context/AuthContext';

const { Sider } = Layout;

function Sidebar() {
  const { user } = useAuth();

  return (
    <Sider collapsible>
      <div style={{ height: '32px', margin: '16px', textAlign: 'center' }}>
        <Logo />
      </div>
      <Menu theme="dark" mode="inline" defaultSelectedKeys={['1']}>
        <Menu.Item key="1" icon={<HomeOutlined />}>
          <Link to="/">Home</Link>
        </Menu.Item>
        {user && (
          <>
            <Menu.Item key="2" icon={<UploadOutlined />}>
              <Link to="/upload">Upload</Link>
            </Menu.Item>
            <Menu.Item key="3" icon={<HistoryOutlined />}>
              <Link to="/history">History</Link>
            </Menu.Item>
            <Menu.Item key="4" icon={<CreditCardOutlined />}>
              <Link to="/credits">Credits</Link>
            </Menu.Item>
          </>
        )}
      </Menu>
    </Sider>
  );
}

export default Sidebar;
