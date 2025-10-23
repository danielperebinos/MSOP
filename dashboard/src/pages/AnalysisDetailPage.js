import React, { useState, useEffect } from 'react';
import { Card, Alert, Spin, Row, Col } from 'antd';
import { useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';

const BASE_URL = process.env.REACT_APP_BASE_URL + '/videos/';

function AnalysisDetailPage() {
  const { id } = useParams();
  const { authTokens } = useAuth();
  const [video, setVideo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchVideoDetails = async () => {
      if (!authTokens) {
        setLoading(false);
        setError('You must be logged in to view analysis details.');
        return;
      }
      try {
        const response = await axios.get(`${BASE_URL}${id}/`, {
          headers: {
            Authorization: `Bearer ${authTokens.access}`,
          },
        });
        if (response.status === 200) {
          setVideo(response.data);
        }
      } catch (err) {
        console.error('Error fetching video details:', err.response?.data || err.message);
        setError('Failed to fetch video details.');
      } finally {
        setLoading(false);
      }
    };

    fetchVideoDetails();
  }, [id, authTokens]);

  if (loading) {
    return (
      <div style={{ textAlign: 'center', marginTop: '50px' }}>
        <Spin size="large" />
        <p>Loading analysis details...</p>
      </div>
    );
  }

  if (error) {
    return <Alert message={error} type="error" showIcon />;
  }

  if (!video) {
    return <Alert message="Video not found." type="info" showIcon />;
  }

  return (
    <Card title={`Analysis Detail: ${video.title}`}>
      <Row gutter={16}>
        <Col span={16}>
          {video.file ? (
            <video controls width="100%" src={video.file}>
              Your browser does not support the video tag.
            </video>
          ) : (
            <Alert message="Video not yet transcoded or available." type="warning" showIcon />
          )}
        </Col>
        <Col span={8}>
          <h3>Video Information</h3>
          <p><strong>Status:</strong> {video.status}</p>
          <p><strong>Created At:</strong> {new Date(video.created_at).toLocaleString()}</p>
        </Col>
      </Row>
    </Card>
  );
}

export default AnalysisDetailPage;
