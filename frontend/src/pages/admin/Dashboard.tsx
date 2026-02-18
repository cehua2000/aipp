import { Card, Row, Col, Statistic, Typography, Table, Tag } from 'antd';
import { UserOutlined, ApiOutlined, CrownOutlined, MessageOutlined, PictureOutlined, VideoCameraOutlined } from '@ant-design/icons';

const { Title } = Typography;

const recentUsers = [
  { key: '1', username: 'user1', email: 'user1@example.com', createdAt: '2024-01-15', status: 'ACTIVE' },
  { key: '2', username: 'user2', email: 'user2@example.com', createdAt: '2024-01-14', status: 'ACTIVE' },
  { key: '3', username: 'user3', email: 'user3@example.com', createdAt: '2024-01-13', status: 'INACTIVE' },
];

const recentUsage = [
  { key: '1', user: 'user1', type: 'AI对话', model: 'GPT-4', tokens: 1500, cost: 0.03, createdAt: '2024-01-15 10:30' },
  { key: '2', user: 'user2', type: '文生图', model: 'DALL-E', tokens: 0, cost: 0.02, createdAt: '2024-01-15 10:25' },
  { key: '3', user: 'user1', type: '文生视频', model: 'Sora', tokens: 0, cost: 0.5, createdAt: '2024-01-15 10:20' },
];

export default function Dashboard() {
  return (
    <div>
      <Title level={4} style={{ marginBottom: 24 }}>仪表盘</Title>
      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col span={6}>
          <Card><Statistic title="用户总数" value={156} prefix={<UserOutlined />} /></Card>
        </Col>
        <Col span={6}>
          <Card><Statistic title="API调用次数" value={12580} prefix={<ApiOutlined />} /></Card>
        </Col>
        <Col span={6}>
          <Card><Statistic title="Token消耗" value={892340} prefix={<MessageOutlined />} /></Card>
        </Col>
        <Col span={6}>
          <Card><Statistic title="收入(元)" value={3580.50} prefix="¥" precision={2} /></Card>
        </Col>
      </Row>
      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col span={6}>
          <Card><Statistic title="对话次数" value={8500} prefix={<MessageOutlined />} valueStyle={{ color: '#1890ff' }} /></Card>
        </Col>
        <Col span={6}>
          <Card><Statistic title="图片生成" value={3200} prefix={<PictureOutlined />} valueStyle={{ color: '#722ed1' }} /></Card>
        </Col>
        <Col span={6}>
          <Card><Statistic title="视频生成" value={880} prefix={<VideoCameraOutlined />} valueStyle={{ color: '#eb2f96' }} /></Card>
        </Col>
        <Col span={6}>
          <Card><Statistic title="活跃用户" value={89} prefix={<CrownOutlined />} valueStyle={{ color: '#faad14' }} /></Card>
        </Col>
      </Row>
      <Row gutter={16}>
        <Col span={12}>
          <Card title="最近注册用户">
            <Table dataSource={recentUsers} columns={[
              { title: '用户名', dataIndex: 'username' },
              { title: '邮箱', dataIndex: 'email' },
              { title: '注册时间', dataIndex: 'createdAt' },
              { title: '状态', dataIndex: 'status', render: (s: string) => <Tag color={s === 'ACTIVE' ? 'green' : 'red'}>{s === 'ACTIVE' ? '正常' : '禁用'}</Tag> },
            ]} pagination={false} size="small" />
          </Card>
        </Col>
        <Col span={12}>
          <Card title="最近使用记录">
            <Table dataSource={recentUsage} columns={[
              { title: '用户', dataIndex: 'user' },
              { title: '类型', dataIndex: 'type' },
              { title: '模型', dataIndex: 'model' },
              { title: '费用', dataIndex: 'cost', render: (v: number) => `¥${v}` },
              { title: '时间', dataIndex: 'createdAt' },
            ]} pagination={false} size="small" />
          </Card>
        </Col>
      </Row>
    </div>
  );
}
