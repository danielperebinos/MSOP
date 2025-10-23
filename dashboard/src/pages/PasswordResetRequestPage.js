import React, { useState } from 'react';
import { Form, Input, Button, Card, Alert } from 'antd';
import { Link } from 'react-router-dom';
import axios from 'axios';

const BASE_URL = process.env.REACT_APP_BASE_URL + '/users/';

function PasswordResetRequestPage() {
  const [form] = Form.useForm();
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const onFinish = async (values) => {
    setError('');
    setSuccess('');

    try {
      const response = await axios.post(`${BASE_URL}password-reset/`, values);
      if (response.status === 200) {
        setSuccess(response.data.detail);
      }
    } catch (err) {
      console.error('Password reset request error:', err.response?.data || err.message);
      setError(err.response?.data?.detail || 'Failed to send password reset link.');
    }
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
      <Card title="Reset Password" style={{ width: 400 }}>
        {error && <Alert message={error} type="error" showIcon style={{ marginBottom: 24 }} />}
        {success && <Alert message={success} type="success" showIcon />}
        <Form form={form} onFinish={onFinish} layout="vertical">
          <Form.Item
            name="email"
            label="Email"
            rules={[{ required: true, type: 'email', message: 'The input is not valid E-mail!' }]}>
            <Input />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" style={{ width: '100%' }}>
              Send Reset Link
            </Button>
          </Form.Item>
        </Form>
        <div style={{ textAlign: 'center' }}>
          Remember your password? <Link to="/login">Login</Link>
        </div>
      </Card>
    </div>
  );
}

export default PasswordResetRequestPage;
