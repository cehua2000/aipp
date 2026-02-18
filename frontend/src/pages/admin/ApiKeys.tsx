import { useState, useEffect } from 'react';
import { Card, Table, Button, Tag, Modal, Form, Input, DatePicker, message, Popconfirm, Typography } from 'antd';
import { PlusOutlined, DeleteOutlined } from '@ant-design/icons';
import { apiKeysApi } from '../../services/api';

const { Title, Text, Paragraph } = Typography;

export default function ApiKeys() {
  const [loading, setLoading] = useState(false);
  const [apiKeys, setApiKeys] = useState<any[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [newKey, setNewKey] = useState<string>('');
  const [form] = Form.useForm();

  useEffect(() => { loadApiKeys(); }, []);

  const loadApiKeys = async () => {
    setLoading(true);
    try {
      const response = await apiKeysApi.getAll({});
      setApiKeys(response.data.data || []);
    } catch (error) { message.error('加载失败'); }
    finally { setLoading(false); }
  };

  const handleCreate = () => { form.resetFields(); setNewKey(''); setModalVisible(true); };
  const handleDelete = async (id: string) => { try { await apiKeysApi.delete(id); message.success('删除成功'); loadApiKeys(); } catch { message.error('删除失败'); } };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      const response = await apiKeysApi.create({ ...values, expiresAt: values.expiresAt?.toISOString() });
      setNewKey(response.data.key);
      message.success('创建成功');
      loadApiKeys();
    } catch (error: any) { message.error(error.response?.data?.message || '创建失败'); }
  };

  const columns = [
    { title: '名称', dataIndex: 'name', key: 'name' },
    { title: '密钥', dataIndex: 'key', key: 'key', render: (key: string) => <Text code copyable={{ text: key, onCopy: () => message.success('已复制') }}>{key.substring(0, 20)}...</Text> },
    { title: '状态', dataIndex: 'status', key: 'status', render: (s: string) => <Tag color={s === 'ACTIVE' ? 'green' : s === 'EXPIRED' ? 'orange' : 'red'}>{s === 'ACTIVE' ? '正常' : s === 'EXPIRED' ? '已过期' : '禁用'}</Tag> },
    { title: '最后使用', dataIndex: 'lastUsedAt', key: 'lastUsedAt', render: (d: string) => d ? new Date(d).toLocaleString() : '从未使用' },
    { title: '创建时间', dataIndex: 'createdAt', key: 'createdAt', render: (d: string) => new Date(d).toLocaleDateString() },
    { title: '操作', key: 'action', render: (_: any, record: any) => (
      <Popconfirm title="确定删除？" onConfirm={() => handleDelete(record.id)}><Button type="text" danger icon={<DeleteOutlined />} /></Popconfirm>
    )},
  ];

  return (
    <div>
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between' }}>
        <Title level={4} style={{ margin: 0 }}>API密钥管理</Title>
        <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>创建密钥</Button>
      </div>
      <Card>
        <Table columns={columns} dataSource={apiKeys} rowKey="id" loading={loading} pagination={{ pageSize: 10 }} />
      </Card>
      <Modal title="创建API密钥" open={modalVisible} onOk={handleSubmit} onCancel={() => setModalVisible(false)}>
        {newKey ? (
          <div>
            <Text type="warning">请保存您的API密钥，它只会显示一次：</Text>
            <Paragraph copyable={{ text: newKey, onCopy: () => message.success('已复制') }} style={{ marginTop: 16, padding: 16, background: '#f5f5f5', borderRadius: 4, wordBreak: 'break-all' }}>{newKey}</Paragraph>
          </div>
        ) : (
          <Form form={form} layout="vertical">
            <Form.Item name="name" label="名称" rules={[{ required: true }]}><Input placeholder="如: 开发环境密钥" /></Form.Item>
            <Form.Item name="expiresAt" label="过期时间"><DatePicker showTime style={{ width: '100%' }} /></Form.Item>
          </Form>
        )}
      </Modal>
    </div>
  );
}
