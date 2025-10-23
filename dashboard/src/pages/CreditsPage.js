import React, { useState, useEffect } from 'react';
import { Tabs, Card, Button, Table, List, message } from 'antd';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';

const { TabPane } = Tabs;
const BASE_URL = process.env.REACT_APP_BASE_URL;

function CreditsPage() {
  const { authTokens } = useAuth();
  const [creditBalance, setCreditBalance] = useState(0);
  const [creditHistory, setCreditHistory] = useState([]);
  const [subscription, setSubscription] = useState(null);
  const [plans, setPlans] = useState([]);
  const [creditPackages, setCreditPackages] = useState([]);

  useEffect(() => {
    if (authTokens) {
      fetchCreditBalance();
      fetchCreditHistory();
      fetchSubscription();
      fetchPlans();
      fetchCreditPackages();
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

  const fetchCreditHistory = async () => {
    try {
      const response = await axios.get(`${BASE_URL}/credits/transactions/`, {
        headers: { Authorization: `Bearer ${authTokens.access}` },
      });
      setCreditHistory(response.data.results);
    } catch (error) {
      console.error('Error fetching credit history:', error);
    }
  };

  const fetchSubscription = async () => {
    try {
      const response = await axios.get(`${BASE_URL}/subscriptions/status/`, {
        headers: { Authorization: `Bearer ${authTokens.access}` },
      });
      setSubscription(response.data[0]);
    } catch (error) {
      console.error('Error fetching subscription:', error);
    }
  };

  const fetchPlans = async () => {
    try {
      const response = await axios.get(`${BASE_URL}/subscriptions/plans/`, {
        headers: { Authorization: `Bearer ${authTokens.access}` },
      });
      setPlans(response.data.results);
    } catch (error) {
      console.error('Error fetching plans:', error);
    }
  };

  const fetchCreditPackages = async () => {
    try {
      const response = await axios.get(`${BASE_URL}/credit-packages/`, {
        headers: { Authorization: `Bearer ${authTokens.access}` },
      });
      setCreditPackages(response.data.results);
    } catch (error) {
      console.error('Error fetching credit packages:', error);
    }
  };

  const handlePurchase = async (priceId) => {
    try {
      const response = await axios.post(`${BASE_URL}/stripe/create-checkout-session/`, { price_id: priceId }, {
        headers: { Authorization: `Bearer ${authTokens.access}` },
      });
      const { sessionId } = response.data;
      const stripe = window.Stripe(process.env.REACT_APP_STRIPE_PUBLISHABLE_KEY);
      await stripe.redirectToCheckout({ sessionId });
    } catch (error) {
      console.error('Error creating checkout session:', error);
      message.error('Error creating checkout session.');
    }
  };

  const handleSubscribe = async (planId) => {
    try {
      const response = await axios.post(`${BASE_URL}/subscriptions/subscribe/`, { plan_id: planId }, {
        headers: { Authorization: `Bearer ${authTokens.access}` },
      });
      const { sessionId } = response.data;
      const stripe = window.Stripe(process.env.REACT_APP_STRIPE_PUBLISHABLE_KEY);
      await stripe.redirectToCheckout({ sessionId });
    } catch (error) {
      console.error('Error creating subscription session:', error);
      message.error('Error creating subscription session.');
    }
  };

  const historyColumns = [
    { title: 'Amount', dataIndex: 'amount', key: 'amount' },
    { title: 'Type', dataIndex: 'type', key: 'type' },
    { title: 'Date', dataIndex: 'timestamp', key: 'timestamp', render: (text) => new Date(text).toLocaleString() },
  ];

  return (
    <div style={{ padding: '20px' }}>
      <Tabs defaultActiveKey="1">
        <TabPane tab="Credit Balance" key="1">
          <Card title="Your Credit Balance">
            <h1>{creditBalance}</h1>
            <List
              header={<div>Purchase More Credits</div>}
              bordered
              dataSource={creditPackages}
              renderItem={(item) => (
                <List.Item>
                  <List.Item.Meta title={item.name} description={`${item.credits} credits`} />
                  <Button onClick={() => handlePurchase(item.prices[0].id)}>{item.prices[0].price / 100} {item.prices[0].currency.toUpperCase()}</Button>
                </List.Item>
              )}
            />
          </Card>
        </TabPane>
        <TabPane tab="Credit History" key="2">
          <Table dataSource={creditHistory} columns={historyColumns} rowKey="timestamp" />
        </TabPane>
        <TabPane tab="Subscriptions" key="3">
          {subscription && (
            <Card title="Your Subscription">
              <p>Plan: {subscription.plan.name}</p>
              <p>Status: {subscription.status}</p>
              <p>End Date: {new Date(subscription.end_date).toLocaleDateString()}</p>
            </Card>
          )}
          <List
            header={<div>Available Plans</div>}
            bordered
            dataSource={plans}
            renderItem={(plan) => (
              <List.Item>
                <List.Item.Meta title={plan.name} description={`${plan.credit_allowance} credits / ${plan.renewal_interval}`} />
                <Button onClick={() => handleSubscribe(plan.id)}>{plan.price / 100} {plan.currency.toUpperCase()}</Button>
              </List.Item>
            )}
          />
        </TabPane>
      </Tabs>
    </div>
  );
}

export default CreditsPage;