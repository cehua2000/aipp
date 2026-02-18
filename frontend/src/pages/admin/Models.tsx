import { useState, useEffect } from 'react';
import { Card, Table, Button, Space, Tag, Modal, Form, Input, Select, Switch, InputNumber, message, Popconfirm, Typography } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { modelsApi } from '../../services/api';

const { Title } = Typography;

const providers = [{ label: 'OpenAI', value: 'OpenAI' }, { label: 'Anthropic', value: 'Anthropic' }, { label: '百度文心', value: 'Baidu' }, { label: '阿里通义', value: 'Alibaba' }, { label: '智谱AI', value: 'Zhipu' }, { label: '讯飞星火', value: 'iFlytek' }];

export default function Models() {
  const [loading, setLoading] = useState(false);
  const [models, setModels] = useState<any[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingModel, setEditingModel] = useState<any>(null);
  const [form] = Form.useForm();

  useEffect(() => { loadModels(); }, []);

  const loadModels = async () => {
    setLoading(true);
    try {
      const response = await modelsApi.getAll({});
      setModels(response.data.data || []);
    } catch (error) { message.error('加载失败'); }
    finally { setLoading(false); }
  };

  const handleCreate = () => { setEditingModel(null); form.resetFields(); setModalVisible(true); };
  const handleEdit = (record: any) => { setEditingModel(record); form.setFieldsValue(record); setModalVisible(true); };
  const handleDelete = async (id: string) => { try { await modelsApi.delete(id); message.success('删除成功'); loadModels(); } catch { message.error('删除失败'); } };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      if (editingModel) { await modelsApi.update(editingModel.id, values); message.success('更新成功'); }
      else { await modelsApi.create(values); message.success('创建成功'); }
      setModalVisible(false); loadModels();
    } catch (error: any) { message.error(error.response?.data?.message || '操作失败'); }
  };

  const columns = [
    { title: '模型名称', dataIndex: 'name', key: 'name' },
    { title: '供应商', dataIndex: 'provider', key: 'provider' },
    { title: '类型', dataIndex: 'type', key: 'type', render: (t: string) => <Tag color={t === 'chat' ? 'blue' : t === 'image' ? 'purple' : 'cyan'}>{t === 'chat' ? '对话' : t === 'image' ? '图片' : '视频'}</Tag> },
    { title: '免费', dataIndex: 'isFree', key: 'isFree', render: (v: boolean) => <Tag color={v ? 'green' : 'gold'}>{v ? '免费' : '付费'}</Tag> },
    { title: '积分/次', dataIndex: 'costPerUse', key: 'costPerUse', render: (v: number) => v || 0 },
    { title: '状态', dataIndex: 'status', key: 'status', render: (s: string) => <Tag color={s === 'ACTIVE' ? 'green' : 'red'}>{s === 'ACTIVE' ? '正常' : '禁用'}</Tag> },
    { title: '操作', key: 'action', render: (_: any, record: any) => (
      <Space>
        <Button type="text" icon={<EditOutlined />} onClick={() => handleEdit(record)} />
        <Popconfirm title="确定删除？" onConfirm={() => handleDelete(record.id)}><Button type="text" danger icon={<DeleteOutlined />} /></Popconfirm>
      </Space>
    )},
  ];

  return (
    <div>
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between' }}>
        <Title level={4} style={{ margin: 0 }}>模型管理</Title>
        <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>添加模型</Button>
      </div>
      <Card>
        <Table columns={columns} dataSource={models} rowKey="id" loading={loading} pagination={{ pageSize: 10 }} />
      </Card>
      <Modal title={editingModel ? '编辑模型' : '添加模型'} open={modalVisible} onOk={handleSubmit} onCancel={() => setModalVisible(false)} width={600}>
        <Form form={form} layout="vertical">
          <Form.Item name="name" label="模型名称" rules={[{ required: true }]}><Input placeholder="如: gpt-4" /></Form.Item>
          <Form.Item name="provider" label="供应商" rules={[{ required: true }]}><Select options={providers} /></Form.Item>
          <Form.Item name="type" label="类型" rules={[{ required: true }]}><Select options={[{ label: '对话', value: 'chat' }, { label: '图片', value: 'image' }, { label: '视频', value: 'video' }]} /></Form.Item>
          <Form.Item name="endpoint" label="API端点" rules={[{ required: true }]}><Input placeholder="如: https://api.openai.com/v1" /></Form.Item>
          <Form.Item name="apiKey" label="API密钥"><Input.Password placeholder="sk-..." /></Form.Item>
          <Form.Item name="isFree" label="免费模型" valuePropName="checked"><Switch checkedChildren="免费" unCheckedChildren="付费" /></Form.Item>
          <Form.Item name="costPerUse" label="每次消耗积分"><InputNumber min={0} style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="status" label="状态"><Select options={[{ label: '正常', value: 'ACTIVE' }, { label: '禁用', value: 'INACTIVE' }]} /></Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
