import { useState, useEffect } from 'react';
import { Card, Table, Button, Space, Tag, Modal, Form, Input, Select, InputNumber, message, Popconfirm, Typography } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { usersApi } from '../../services/api';

const { Title } = Typography;

export default function Users() {
  const [loading, setLoading] = useState(false);
  const [users, setUsers] = useState<any[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingUser, setEditingUser] = useState<any>(null);
  const [form] = Form.useForm();

  useEffect(() => { loadUsers(); }, []);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const response = await usersApi.getAll({});
      setUsers(response.data.data || []);
    } catch (error) { message.error('加载失败'); }
    finally { setLoading(false); }
  };

  const handleCreate = () => { setEditingUser(null); form.resetFields(); setModalVisible(true); };
  const handleEdit = (record: any) => { setEditingUser(record); form.setFieldsValue(record); setModalVisible(true); };
  const handleDelete = async (id: string) => { try { await usersApi.delete(id); message.success('删除成功'); loadUsers(); } catch { message.error('删除失败'); } };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      if (editingUser) { await usersApi.update(editingUser.id, values); message.success('更新成功'); }
      else { await usersApi.create(values); message.success('创建成功'); }
      setModalVisible(false); loadUsers();
    } catch (error: any) { message.error(error.response?.data?.message || '操作失败'); }
  };

  const columns = [
    { title: '用户名', dataIndex: 'username', key: 'username' },
    { title: '邮箱', dataIndex: 'email', key: 'email' },
    { title: '积分', dataIndex: 'credits', key: 'credits', render: (v: number) => <Tag color="gold">{v || 0}</Tag> },
    { title: '角色', dataIndex: 'roles', key: 'roles', render: (roles: string[]) => roles?.map((r: string) => <Tag key={r} color={r === 'admin' ? 'red' : 'blue'}>{r}</Tag>) },
    { title: '状态', dataIndex: 'status', key: 'status', render: (s: string) => <Tag color={s === 'ACTIVE' ? 'green' : 'red'}>{s === 'ACTIVE' ? '正常' : '禁用'}</Tag> },
    { title: '注册时间', dataIndex: 'createdAt', key: 'createdAt', render: (d: string) => new Date(d).toLocaleDateString() },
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
        <Title level={4} style={{ margin: 0 }}>用户管理</Title>
        <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>添加用户</Button>
      </div>
      <Card>
        <Table columns={columns} dataSource={users} rowKey="id" loading={loading} pagination={{ pageSize: 10 }} />
      </Card>
      <Modal title={editingUser ? '编辑用户' : '添加用户'} open={modalVisible} onOk={handleSubmit} onCancel={() => setModalVisible(false)}>
        <Form form={form} layout="vertical">
          <Form.Item name="username" label="用户名" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="email" label="邮箱" rules={[{ required: true, type: 'email' }]}><Input /></Form.Item>
          <Form.Item name="password" label="密码" rules={[{ required: !editingUser }]}><Input.Password /></Form.Item>
          <Form.Item name="credits" label="积分"><InputNumber min={0} style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="status" label="状态"><Select options={[{ label: '正常', value: 'ACTIVE' }, { label: '禁用', value: 'INACTIVE' }]} /></Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
