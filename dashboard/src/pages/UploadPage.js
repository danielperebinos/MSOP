import React, { useState, useEffect } from 'react';
import { Upload, Button, Progress, Card, Alert, message, Row, Col, Statistic } from 'antd';
import { InboxOutlined } from '@ant-design/icons';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const { Dragger } = Upload;
const BASE_URL = process.env.REACT_APP_BASE_URL;

function UploadPage() {
  const { authTokens } = useAuth();
  const [file, setFile] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [videoSrc, setVideoSrc] = useState(null);
  const [videoDuration, setVideoDuration] = useState(0);
  const [requiredCredits, setRequiredCredits] = useState(0);
  const [creditBalance, setCreditBalance] = useState(0);
  const [videoId, setVideoId] = useState(null);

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

  const props = {
    name: 'file',
    multiple: false,
    accept: 'video/mp4,video/quicktime',
    beforeUpload: async (file) => {
      setFile(file);
      const url = URL.createObjectURL(file);
      setVideoSrc(url);

      const videoElement = document.createElement('video');
      videoElement.src = url;
      videoElement.onloadedmetadata = () => {
        const duration = videoElement.duration;
        setVideoDuration(duration);
        const credits = Math.ceil(duration / 10);
        setRequiredCredits(credits);
        URL.revokeObjectURL(url);
      };
      return false;
    },
    onRemove: () => {
      setFile(null);
      setVideoSrc(null);
      setVideoDuration(0);
      setRequiredCredits(0);
      setVideoId(null);
    },
  };

  const handleUpload = async () => {
    if (!file) {
      message.error('Please select a file to upload.');
      return;
    }
    if (!authTokens) {
      message.error('You must be logged in to upload files.');
      return;
    }

    setUploading(true);
    setError('');
    setSuccess('');
    setUploadProgress(0);

    try {
      const presignedResponse = await axios.post(`${BASE_URL}/videos/create-signed-url/`, {
        title: file.name,
      }, {
        headers: {
          Authorization: `Bearer ${authTokens.access}`,
        },
      });

      const { upload_url, id } = presignedResponse.data;
      setVideoId(id);

      await axios.put(upload_url, file, {
        headers: {
          'Content-Type': file.type,
        },
        onUploadProgress: (progressEvent) => {
          const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          setUploadProgress(percentCompleted);
        },
      });

      setSuccess('File uploaded successfully! You can now process the video.');
    } catch (err) {
      console.error('Upload error:', err.response?.data || err.message);
      setError(err.response?.data?.detail || 'File upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const handleProcess = async () => {
    try {
      await axios.post(`${BASE_URL}/videos/${videoId}/process/`, {}, {
        headers: { Authorization: `Bearer ${authTokens.access}` },
      });
      message.success('Video processing started!');
    } catch (error) {
      console.error('Error processing video:', error);
      message.error('Error processing video.');
    }
  };

  return (
    <Row gutter={16}>
      <Col span={12}>
        <Card title="Upload Video for Analysis">
          {error && <Alert message={error} type="error" showIcon style={{ marginBottom: 24 }} />}
          {success && <Alert message={success} type="success" showIcon />}
          <Dragger {...props}>
            <p className="ant-upload-drag-icon">
              <InboxOutlined />
            </p>
            <p className="ant-upload-text">Click or drag file to this area to upload</p>
            <p className="ant-upload-hint">
              Support for a single upload. Strictly prohibit from uploading company data or other
              band files
            </p>
          </Dragger>
          {uploading && <Progress percent={uploadProgress} />}
          <Button
            type="primary"
            onClick={handleUpload}
            disabled={!file || uploading}
            style={{ marginTop: 16 }}>
            {uploading ? 'Uploading' : 'Upload Video'}
          </Button>
        </Card>
      </Col>
      <Col span={12}>
        <Card title="Video Preview">
          {videoSrc ? (
            <video controls width="100%" src={videoSrc}></video>
          ) : (
            <p>No video selected</p>
          )}
          {videoDuration > 0 && (
            <div style={{ marginTop: 16 }}>
              <Statistic title="Video Duration" value={videoDuration.toFixed(2)} suffix="s" />
              <Statistic title="Required Credits" value={requiredCredits} />
              <Statistic title="Your Credit Balance" value={creditBalance} />
              <Button
                type="primary"
                onClick={handleProcess}
                disabled={!videoId || creditBalance < requiredCredits}
                style={{ marginTop: 16 }}>
                Process Video
              </Button>
            </div>
          )}
        </Card>
      </Col>
    </Row>
  );
}

export default UploadPage;
