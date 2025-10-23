import React, { useState, useEffect } from 'react';
import { Form, Input, Button, Card, Alert } from 'antd';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

const BASE_URL = process.env.REACT_APP_BASE_URL + '/users/';

function PasswordResetConfirmPage() {
  const { uid, token } = useParams();
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (!uid || !token) {
      setError('Invalid password reset link.');
    }
  }, [uid, token]);

  const onFinish = async (values) => {
    setError('');
    setSuccess('');

    try {
      const response = await axios.post(`${BASE_URL}password-reset-confirm/`, {
        uid,
        token,
        new_password: values.new_password,
        re_new_password: values.confirm,
      });
      if (response.status === 200) {
        setSuccess(response.data.detail);
        setTimeout(() => {
          navigate('/login');
        }, 3000);
      }
    } catch (err) {
      console.error('Password reset confirm error:', err.response?.data || err.message);
      setError(err.response?.data?.detail || 'Failed to reset password. Please try again.');
    }
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
      <Card title="Set New Password" style={{ width: 400 }}>
        {error && <Alert message={error} type="error" showIcon style={{ marginBottom: 24 }} />}
        {success && <Alert message={success} type="success" showIcon />}
        {(!uid || !token) && !error ? (
          <Alert message="Loading..." type="warning" showIcon />
        ) : (
          <Form form={form} onFinish={onFinish} layout="vertical">
            <Form.Item
              name="new_password"
              label="New Password"
              rules={[{ required: true, message: 'Please input your new password!' }]}
              hasFeedback>
              <Input.Password />
            </Form.Item>
            <Form.Item
              name="confirm"
              label="Confirm New Password"
              dependencies={['new_password']}
              hasFeedback
              rules={[
                { required: true, message: 'Please confirm your new password!' },
                ({ getFieldValue }) => ({
                  validator(_, value) {
                    if (!value || getFieldValue('new_password') === value) {
                      return Promise.resolve();
                    }
                    return Promise.reject(new Error('The two passwords that you entered do not match!'));
                  },
                }),
              ]}>
              <Input.Password />
            </Form.Item>
            <Form.Item>
              <Button type="primary" htmlType="submit" style={{ width: '100%' }}>
                Reset Password
              </Button>
            </Form.Item>
          </Form>
        )}
      </Card>
    </div>
  );
}

export default PasswordResetConfirmPage;
