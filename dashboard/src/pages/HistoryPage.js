import React, { useState, useEffect } from 'react';
import { Card, Table, Alert, Form, Select, Button } from 'antd';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { Link } from 'react-router-dom';

const { Option } = Select;
const BASE_URL = process.env.REACT_APP_BASE_URL + '/videos/';

function HistoryPage() {
  const { authTokens } = useAuth();
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  useEffect(() => {
    const fetchVideos = async () => {
      if (!authTokens) {
        setLoading(false);
        setError('You must be logged in to view history.');
        return;
      }
      try {
        const response = await axios.get(`${BASE_URL}`,
         {
          headers: {
            Authorization: `Bearer ${authTokens.access}`,
          },
          params: {
            status: filterStatus,
          }
        });
        if (response.status === 200) {
          setVideos(response.data.results);
        }
      } catch (err) {
        console.error('Error fetching videos:', err.response?.data || err.message);
        setError('Failed to fetch video history.');
      } finally {
        setLoading(false);
      }
    };

    fetchVideos();
  }, [authTokens, filterStatus]);

  const columns = [
    { title: '#', dataIndex: 'id', key: 'id' },
    { title: 'Title', dataIndex: 'title', key: 'title' },
    { title: 'Status', dataIndex: 'status', key: 'status' },
    { title: 'Uploaded At', dataIndex: 'created_at', key: 'created_at', render: (text) => new Date(text).toLocaleString() },
    {
      title: 'Actions',
      key: 'actions',
      render: (text, record) => (
        <Link to={`/analysis/${record.id}`}><Button type="primary" size="small">View Details</Button></Link>
      ),
    },
  ];

  return (
    <Card title="My Analyses History">
      <Form layout="inline" style={{ marginBottom: 24 }}>
        <Form.Item label="Filter by Status">
          <Select value={filterStatus} onChange={(value) => setFilterStatus(value)} style={{ width: 120 }}>
            <Option value="">All</Option>
            <Option value="uploaded">Uploaded</Option>
            <Option value="processing">Processing</Option>
            <Option value="processed">Processed</Option>
            <Option value="done">Done</Option>
            <Option value="failed">Failed</Option>
          </Select>
        </Form.Item>
      </Form>
      {error && <Alert message={error} type="error" showIcon />}
      <Table dataSource={videos} columns={columns} rowKey="id" loading={loading} />
    </Card>
  );
}

export default HistoryPage;
