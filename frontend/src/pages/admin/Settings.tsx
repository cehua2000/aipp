import { Card, Form, Input, Button, InputNumber, Switch, Divider, Typography, Row, Col, Statistic, message, Table, Tag } from 'antd';
import { SaveOutlined, DollarOutlined, SettingOutlined, CrownOutlined } from '@ant-design/icons';

const { Title } = Typography;

const pricingData = [
  { key: '1', type: 'AI对话', model: 'GPT-4', costPerToken: 0.03, costPerUse: 10, status: 'ACTIVE' },
  { key: '2', type: 'AI对话', model: 'GPT-3.5', costPerToken: 0.002, costPerUse: 0, status: 'ACTIVE' },
  { key: '3', type: 'AI对话', model: 'Claude-3', costPerToken: 0.015, costPerUse: 8, status: 'ACTIVE' },
  { key: '4', type: '文生图', model: 'DALL-E 3', costPerToken: 0, costPerUse: 10, status: 'ACTIVE' },
  { key: '5', type: '文生图', model: 'Midjourney', costPerToken: 0, costPerUse: 15, status: 'ACTIVE' },
  { key: '6', type: '图生图', model: 'DALL-E 3', costPerToken: 0, costPerUse: 15, status: 'ACTIVE' },
  { key: '7', type: '文生视频', model: 'Sora', costPerToken: 0, costPerUse: 50, status: 'ACTIVE' },
  { key: '8', type: '图生视频', model: 'Sora', costPerToken: 0, costPerUse: 40, status: 'ACTIVE' },
];

export default function Settings() {
  const [form] = Form.useForm();

  const handleSave = () => { message.success('设置已保存'); };
  const handlePricingSave = () => { message.success('定价设置已保存'); };

  const columns = [
    { title: '类型', dataIndex: 'type', render: (t: string) => <Tag color={t === 'AI对话' ? 'blue' : t.includes('图') ? 'purple' : 'cyan'}>{t}</Tag> },
    { title: '模型', dataIndex: 'model' },
    { title: 'Token成本(元/千)', dataIndex: 'costPerToken', render: (v: number) => v ? `¥${v}` : '-' },
    { title: '每次积分', dataIndex: 'costPerUse', render: (v: number) => v ? <Tag color="gold">{v}</Tag> : <Tag color="green">免费</Tag> },
    { title: '状态', dataIndex: 'status', render: (s: string) => <Tag color={s === 'ACTIVE' ? 'green' : 'red'}>{s === 'ACTIVE' ? '启用' : '禁用'}</Tag> },
  ];

  return (
    <div>
      <Title level={4} style={{ marginBottom: 24 }}>系统设置</Title>
      
      <Card title={<span><CrownOutlined /> 积分充值设置</span>} style={{ marginBottom: 16 }}>
        <Row gutter={16} style={{ marginBottom: 24 }}>
          <Col span={6}>
            <Statistic title="1元兑换积分" value={10} suffix="积分" />
          </Col>
          <Col span={6}>
            <Statistic title="新用户赠送" value={100} suffix="积分" />
          </Col>
          <Col span={6}>
            <Statistic title="VIP折扣" value={80} suffix="%" />
          </Col>
          <Col span={6}>
            <Statistic title="最低充值" value={10} prefix="¥" />
          </Col>
        </Row>
        <Form form={form} layout="inline" onFinish={handleSave}>
          <Form.Item label="积分汇率(1元=多少积分)" name="exchangeRate" initialValue={10}>
            <InputNumber min={1} max={100} style={{ width: 100 }} />
          </Form.Item>
          <Form.Item label="新用户赠送积分" name="newUserCredits" initialValue={100}>
            <InputNumber min={0} max={1000} style={{ width: 100 }} />
          </Form.Item>
          <Form.Item label="VIP折扣(%)" name="vipDiscount" initialValue={80}>
            <InputNumber min={50} max={100} style={{ width: 100 }} />
          </Form.Item>
          <Form.Item label="最低充值(元)" name="minRecharge" initialValue={10}>
            <InputNumber min={1} max={100} style={{ width: 100 }} />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" icon={<SaveOutlined />}>保存设置</Button>
          </Form.Item>
        </Form>
      </Card>

      <Card title={<span><DollarOutlined /> 充值套餐设置</span>} style={{ marginBottom: 16 }}>
        <Row gutter={16}>
          {[
            { credits: 100, price: 10, bonus: 0 },
            { credits: 500, price: 50, bonus: 50 },
            { credits: 1000, price: 100, bonus: 150 },
            { credits: 5000, price: 500, bonus: 1000 },
            { credits: 10000, price: 1000, bonus: 2500 },
          ].map((pkg, idx) => (
            <Col span={4} key={idx}>
              <Card size="small" style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 20, fontWeight: 'bold', color: '#1890ff' }}>{pkg.credits}</div>
                <div style={{ fontSize: 12, color: '#666' }}>积分</div>
                <div style={{ fontSize: 16, fontWeight: 'bold', marginTop: 8 }}>¥{pkg.price}</div>
                {pkg.bonus > 0 && <Tag color="red" style={{ marginTop: 4 }}>送{pkg.bonus}</Tag>}
              </Card>
            </Col>
          ))}
        </Row>
        <Divider />
        <Form layout="inline" onFinish={handlePricingSave}>
          <Form.Item label="套餐1">
            <InputNumber min={1} defaultValue={100} style={{ width: 80 }} addonAfter="积分" />
            <InputNumber min={1} defaultValue={10} style={{ width: 80, marginLeft: 8 }} addonBefore="¥" />
          </Form.Item>
          <Form.Item label="赠送">
            <InputNumber min={0} defaultValue={0} style={{ width: 80 }} />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit">更新套餐</Button>
          </Form.Item>
        </Form>
      </Card>

      <Card title={<span><SettingOutlined /> 模型定价管理</span>} style={{ marginBottom: 16 }}>
        <Table columns={columns} dataSource={pricingData} pagination={false} size="small" />
        <Divider />
        <Button type="primary" icon={<SaveOutlined />}>保存定价设置</Button>
      </Card>

      <Card title="基础设置">
        <Form layout="vertical" onFinish={handleSave}>
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item label="网站名称" name="siteName" initialValue="AI创作平台">
                <Input />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="客服邮箱" name="supportEmail" initialValue="support@example.com">
                <Input />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="开放注册" name="registerEnabled" valuePropName="checked" initialValue={true}>
                <Switch checkedChildren="开启" unCheckedChildren="关闭" />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item label="公告内容" name="announcement">
            <Input.TextArea rows={3} placeholder="输入公告内容，将显示在用户首页" />
          </Form.Item>
          <Button type="primary" htmlType="submit" icon={<SaveOutlined />}>保存设置</Button>
        </Form>
      </Card>
    </div>
  );
}
