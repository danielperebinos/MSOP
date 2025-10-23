import React, { useState, useEffect } from 'react';
import { Card, Alert, Button, Input, Spin } from 'antd';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';

const BASE_URL = process.env.REACT_APP_BASE_URL + '/users/';

function VerifyEmailPage() {
  const { uidb64, token } = useParams();
  const [verificationStatus, setVerificationStatus] = useState('pending');
  const [message, setMessage] = useState('');
  const [emailToResend, setEmailToResend] = useState('');

  useEffect(() => {
    const verifyEmail = async () => {
      if (!uidb64 || !token) {
        setVerificationStatus('error');
        setMessage('Invalid verification link.');
        return;
      }

      try {
        const response = await axios.get(`${BASE_URL}email-verify/${uidb64}/${token}/`);
        if (response.status === 200) {
          setVerificationStatus('success');
          setMessage(response.data.detail);
        }
      } catch (err) {
        console.error('Email verification error:', err.response?.data || err.message);
        setVerificationStatus('error');
        setMessage(err.response?.data?.detail || 'Email verification failed.');
      }
    };

    verifyEmail();
  }, [uidb64, token]);

  const handleResendVerification = async () => {
    if (!emailToResend) {
      setMessage('Please enter your email to resend the verification link.');
      return;
    }
    try {
      const response = await axios.post(`${BASE_URL}email-verify/resend/`, { email: emailToResend });
      if (response.status === 200) {
        setMessage(response.data.detail);
        setVerificationStatus('pending');
      }
    } catch (err) {
      console.error('Resend verification error:', err.response?.data || err.message);
      setMessage(err.response?.data?.detail || 'Failed to resend verification link.');
    }
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
      <Card title="Email Verification" style={{ width: 400, textAlign: 'center' }}>
        {verificationStatus === 'pending' && (
          <>
            <Spin size="large" />
            <p style={{ marginTop: 20 }}>{message || 'Verifying your email...'}</p>
          </>
        )}
        {verificationStatus === 'success' && (
          <Alert
            message="Success"
            description={message}
            type="success"
            showIcon
            action={
              <Link to="/login">
                <Button size="small" type="primary">
                  Login Now
                </Button>
              </Link>
            }
          />
        )}
        {verificationStatus === 'error' && (
          <Alert
            message="Error"
            description={message}
            type="error"
            showIcon
            action={
              <div style={{ marginTop: 20 }}>
                <p>Didn't receive the email or link expired?</p>
                <Input
                  placeholder="Enter your email to resend"
                  value={emailToResend}
                  onChange={(e) => setEmailToResend(e.target.value)}
                  style={{ marginBottom: 10 }}
                />
                <Button type="primary" onClick={handleResendVerification}>
                  Resend Verification Link
                </Button>
              </div>
            }
          />
        )}
      </Card>
    </div>
  );
}

export default VerifyEmailPage;
