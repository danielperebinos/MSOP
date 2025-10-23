import React from 'react';
import { Card, Row, Col, Typography, Button } from 'antd';
import { Link } from 'react-router-dom';

const { Title, Paragraph } = Typography;

function HomePage() {
  return (
    <div>
      <div style={{ textAlign: 'center', padding: '50px 0' }}>
        <Title>Welcome to SlowFast Video Analysis</Title>
        <Paragraph>
          Analyze your videos with state-of-the-art action recognition models.
        </Paragraph>
        <Link to="/register">
          <Button type="primary" size="large">Get Started</Button>
        </Link>
      </div>
      <Row gutter={16}>
        <Col span={8}>
          <Card
            hoverable
            cover={<img alt="example" src="https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80" />}
          >
            <Card.Meta title="Accurate Analysis" description="Get detailed insights into your video content." />
          </Card>
        </Col>
        <Col span={8}>
          <Card
            hoverable
            cover={<img alt="example" src="https://images.unsplash.com/photo-1518770660439-4636190af475?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80" />}
          >
            <Card.Meta title="Fast Processing" description="Our optimized pipeline ensures quick results." />
          </Card>
        </Col>
        <Col span={8}>
          <Card
            hoverable
            cover={<img alt="example" src="https://images.unsplash.com/photo-1555949963-ff9fe0c870eb?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80" />}
          >
            <Card.Meta title="Easy to Use" description="A simple and intuitive interface for everyone." />
          </Card>
        </Col>
      </Row>
    </div>
  );
}

export default HomePage;
