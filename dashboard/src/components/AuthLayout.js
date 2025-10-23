import React from 'react';
import { Layout } from 'antd';
import PublicHeader from './PublicHeader';

const { Content } = Layout;

function AuthLayout({ children }) {
  return (
    <Layout style={{ minHeight: '100vh' }}>
      <PublicHeader />
      <Content style={{ padding: '0 50px', marginTop: 64 }}>
        {children}
      </Content>
    </Layout>
  );
}

export default AuthLayout;
