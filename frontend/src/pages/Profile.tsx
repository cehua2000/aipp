import { useState } from 'react';
import { Card, Row, Col, Statistic, Button, Table, Tag, Tabs, Typography, Modal, InputNumber, message, Progress, Avatar } from 'antd';
import { CrownOutlined, HistoryOutlined, WalletOutlined, GiftOutlined, ShoppingCartOutlined, UserOutlined } from '@ant-design/icons';
import { useAuthStore } from '../stores/authStore';

const { Title, Text } = Typography;

const rechargeOptions = [
  { credits: 100, price: 10, bonus: 0 },
  { credits: 500, price: 50, bonus: 50 },
  { credits: 1000, price: 100, bonus: 150 },
  { credits: 5000, price: 500, bonus: 1000 },
  { credits: 10000, price: 1000, bonus: 2500 },
];

const mockUsageHistory = [
  { key: '1', type: 'AI对话', model: 'GPT-4', cost: 10, createdAt: '2024-01-15 10:30', status: 'success' },
  { key: '2', type: '文生图', model: 'DALL-E 3', cost: 15, createdAt: '2024-01-15 10:25', status: 'success' },
  { key: '3', type: '文生视频', model: 'Sora', cost: 50, createdAt: '2024-01-15 10:20', status: 'success' },
  { key: '4', type: '图生图', model: 'Midjourney', cost: 15, createdAt: '2024-01-14 15:30', status: 'success' },
];

const mockRechargeHistory = [
  { key: '1', amount: 100, price: 10, method: '微信支付', createdAt: '2024-01-15 09:00', status: 'success' },
  { key: '2', amount: 500, price: 50, method: '支付宝', createdAt: '2024-01-10 14:20', status: 'success' },
];

export default function Profile() {
  const { user } = useAuthStore();
  const [rechargeModal, setRechargeModal] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<number | null>(null);
  const [customAmount, setCustomAmount] = useState(100);

  const handleRecharge = () => {
    if (selectedPlan !== null) {
      message.success(`正在支付 ${rechargeOptions[selectedPlan].price} 元，购买 ${rechargeOptions[selectedPlan].credits + rechargeOptions[selectedPlan].bonus} 积分`);
      setRechargeModal(false);
    } else {
      message.success(`正在支付 ${customAmount} 元，购买 ${customAmount} 积分`);
      setRechargeModal(false);
    }
  };

  const usageColumns = [
    { title: '类型', dataIndex: 'type', render: (t: string) => <Tag color={t === 'AI对话' ? 'blue' : t.includes('图') ? 'purple' : 'cyan'}>{t}</Tag> },
    { title: '模型', dataIndex: 'model' },
    { title: '消耗积分', dataIndex: 'cost', render: (v: number) => <span style={{ color: '#ff4d4f' }}>-{v}</span> },
    { title: '时间', dataIndex: 'createdAt' },
  ];

  const rechargeColumns = [
    { title: '积分', dataIndex: 'amount', render: (v: number) => <span style={{ color: '#52c41a' }}>+{v}</span> },
    { title: '金额', dataIndex: 'price', render: (v: number) => `¥${v}` },
    { title: '支付方式', dataIndex: 'method' },
    { title: '时间', dataIndex: 'createdAt' },
  ];

  const tabItems = [
    { key: 'usage', label: <span><HistoryOutlined /> 使用记录</span>, children: <Table columns={usageColumns} dataSource={mockUsageHistory} pagination={{ pageSize: 10 }} /> },
    { key: 'recharge', label: <span><WalletOutlined /> 充值记录</span>, children: <Table columns={rechargeColumns} dataSource={mockRechargeHistory} pagination={{ pageSize: 10 }} /> },
  ];

  return (
    <div style={{ maxWidth: 1000, margin: '0 auto' }}>
      <Card style={{ marginBottom: 16 }}>
        <Row gutter={24} align="middle">
          <Col>
            <Avatar size={64} icon={<UserOutlined />} style={{ background: '#1890ff' }} />
          </Col>
          <Col flex={1}>
            <Title level={4} style={{ marginBottom: 4 }}>{user?.username}</Title>
            <Text type="secondary">{user?.email}</Text>
          </Col>
          <Col>
            <Button type="primary" icon={<CrownOutlined />} style={{ background: '#faad14', border: 'none' }}>VIP会员</Button>
          </Col>
        </Row>
      </Card>

      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={8}>
          <Card>
            <Statistic title="当前积分" value={850} prefix={<CrownOutlined style={{ color: '#faad14' }} />} valueStyle={{ color: '#faad14' }} />
            <Progress percent={85} showInfo={false} strokeColor="#faad14" style={{ marginTop: 8 }} />
            <Text type="secondary" style={{ fontSize: 12 }}>预计可使用约85次对话</Text>
          </Card>
        </Col>
        <Col span={8}>
          <Card>
            <Statistic title="累计消费积分" value={150} prefix={<ShoppingCartOutlined />} valueStyle={{ color: '#ff4d4f' }} />
            <Text type="secondary" style={{ fontSize: 12 }}>本月消费 150 积分</Text>
          </Card>
        </Col>
        <Col span={8}>
          <Card>
            <Statistic title="累计获得积分" value={1000} prefix={<GiftOutlined />} valueStyle={{ color: '#52c41a' }} />
            <Text type="secondary" style={{ fontSize: 12 }}>包含赠送 150 积分</Text>
          </Card>
        </Col>
      </Row>

      <Card style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <Title level={5} style={{ margin: 0 }}>充值积分</Title>
          <Text type="secondary">充值越多，赠送越多</Text>
        </div>
        <Row gutter={[12, 12]}>
          {rechargeOptions.map((opt, idx) => (
            <Col span={4} key={idx}>
              <Card hoverable style={{ textAlign: 'center', border: selectedPlan === idx ? '2px solid #1890ff' : undefined }} onClick={() => { setSelectedPlan(idx); setRechargeModal(true); }}>
                <div style={{ fontSize: 24, fontWeight: 'bold', color: '#1890ff' }}>{opt.credits}</div>
                <div style={{ fontSize: 12, color: '#666' }}>积分</div>
                <div style={{ fontSize: 18, fontWeight: 'bold', marginTop: 8 }}>¥{opt.price}</div>
                {opt.bonus > 0 && <Tag color="red" style={{ marginTop: 4 }}>送{opt.bonus}</Tag>}
              </Card>
            </Col>
          ))}
          <Col span={4}>
            <Card hoverable style={{ textAlign: 'center', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }} onClick={() => { setSelectedPlan(null); setRechargeModal(true); }}>
              <div>
                <div style={{ fontSize: 16, color: '#666' }}>自定义</div>
                <div style={{ fontSize: 12, color: '#999' }}>任意金额</div>
              </div>
            </Card>
          </Col>
        </Row>
      </Card>

      <Card>
        <Tabs items={tabItems} />
      </Card>

      <Modal title="充值积分" open={rechargeModal} onOk={handleRecharge} onCancel={() => setRechargeModal(false)} okText="立即支付" cancelText="取消">
        {selectedPlan !== null ? (
          <div style={{ textAlign: 'center', padding: 20 }}>
            <div style={{ fontSize: 48, fontWeight: 'bold', color: '#1890ff' }}>{rechargeOptions[selectedPlan].credits + rechargeOptions[selectedPlan].bonus}</div>
            <div style={{ fontSize: 16, color: '#666', marginBottom: 16 }}>积分</div>
            <Row gutter={16}>
              <Col span={8}><Text type="secondary">基础积分</Text><br /><b>{rechargeOptions[selectedPlan].credits}</b></Col>
              <Col span={8}><Text type="secondary">赠送积分</Text><br /><b style={{ color: '#52c41a' }}>+{rechargeOptions[selectedPlan].bonus}</b></Col>
              <Col span={8}><Text type="secondary">支付金额</Text><br /><b style={{ color: '#ff4d4f' }}>¥{rechargeOptions[selectedPlan].price}</b></Col>
            </Row>
          </div>
        ) : (
          <div style={{ padding: 20 }}>
            <Text>输入充值金额（1元=10积分）</Text>
            <InputNumber min={1} max={10000} value={customAmount} onChange={v => setCustomAmount(v || 1)} style={{ width: '100%', marginTop: 12 }} addonBefore="¥" addonAfter={`= ${customAmount * 10} 积分`} />
          </div>
        )}
        <div style={{ marginTop: 16, padding: 12, background: '#f5f5f5', borderRadius: 8 }}>
          <Text type="secondary" style={{ fontSize: 12 }}>支持微信支付、支付宝、银行卡等多种支付方式</Text>
        </div>
      </Modal>
    </div>
  );
}
