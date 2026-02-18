import { useState, useEffect } from 'react';
import { Card, Table, Button, message, Empty } from 'antd';
import { DeleteOutlined, MessageOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import { conversationsApi } from '../services/api';

export default function History() {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<any[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    setLoading(true);
    conversationsApi.getAll({}).then(res => { setData(res.data.data || []); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  const handleDelete = async (id: string) => {
    try { await conversationsApi.delete(id); message.success('删除成功'); setData(data.filter(d => d.id !== id)); } catch { message.error('删除失败'); }
  };

  const columns = [
    { title: '标题', dataIndex: 'title', render: (t: string) => t || '未命名对话' },
    { title: '日期', dataIndex: 'updatedAt', render: (d: string) => dayjs(d).format('MM-DD HH:mm') },
    { title: '操作', render: (_: any, r: any) => (
      <span>
        <Button type="link" size="small" icon={<MessageOutlined />} onClick={() => navigate(`/chat/${r.id}`)}>打开</Button>
        <Button type="link" size="small" danger icon={<DeleteOutlined />} onClick={() => handleDelete(r.id)}>删除</Button>
      </span>
    )},
  ];

  return (
    <div>
      <h3 style={{ marginBottom: 16 }}>历史记录</h3>
      <Card>
        {data.length === 0 && !loading ? <Empty description="暂无历史记录" /> :
          <Table dataSource={data} columns={columns} rowKey="id" loading={loading} pagination={{ pageSize: 10 }} />}
      </Card>
    </div>
  );
}
