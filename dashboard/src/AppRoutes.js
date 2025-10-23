import React from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { Layout } from 'antd';
import Sidebar from './components/Sidebar';
import AppHeader from './components/Header';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import VerifyEmailPage from './pages/VerifyEmailPage';
import PasswordResetRequestPage from './pages/PasswordResetRequestPage';
import PasswordResetConfirmPage from './pages/PasswordResetConfirmPage';
import CreditsPage from './pages/CreditsPage';
import UploadPage from './pages/UploadPage';
import HistoryPage from './pages/HistoryPage';
import AnalysisDetailPage from './pages/AnalysisDetailPage';
import HomePage from './pages/HomePage';
import AuthLayout from './components/AuthLayout';
import { useAuth } from './context/AuthContext';

const { Content } = Layout;

function AppRoutes() {
  const { user } = useAuth();
  const location = useLocation();

  const publicRoutes = ['/', '/login', '/register'];

  if (!user && !publicRoutes.includes(location.pathname)) {
    return (
      <AuthLayout>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="*" element={<LoginPage />} />
        </Routes>
      </AuthLayout>
    );
  }

  if (publicRoutes.includes(location.pathname) && !user) {
    return (
      <AuthLayout>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Routes>
      </AuthLayout>
    );
  }

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sidebar />
      <Layout>
        <AppHeader />
        <Content style={{ margin: '24px 16px 0', overflow: 'initial' }}>
          <div style={{ padding: 24, textAlign: 'center' }}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/upload" element={<UploadPage />} />
              <Route path="/history" element={<HistoryPage />} />
              <Route path="/analysis/:id" element={<AnalysisDetailPage />} />
              <Route path="/credits" element={<CreditsPage />} />
              <Route path="/verify-email/:uidb64/:token" element={<VerifyEmailPage />} />
              <Route path="/password-reset" element={<PasswordResetRequestPage />} />
              <Route path="/password-reset-confirm/:uid/:token" element={<PasswordResetConfirmPage />} />
            </Routes>
          </div>
        </Content>
      </Layout>
    </Layout>
  );
}

export default AppRoutes;
