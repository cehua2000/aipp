import { useState } from 'react';
import { Card, Input, Button, Select, Row, Col, Spin, message, Empty, Progress } from 'antd';
import { VideoCameraOutlined, SendOutlined } from '@ant-design/icons';

const { TextArea } = Input;
const durations = [{ label: '5秒', value: '5' }, { label: '10秒', value: '10' }, { label: '15秒', value: '15' }];

export default function VideoGen() {
  const [prompt, setPrompt] = useState('');
  const [duration, setDuration] = useState('5');
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [videos, setVideos] = useState<any[]>([]);

  const handleGenerate = () => {
    if (!prompt.trim()) { message.warning('请输入描述'); return; }
    setLoading(true); setProgress(0);
    const interval = setInterval(() => setProgress(p => { if (p >= 90) { clearInterval(interval); return p; } return p + 10; }), 300);
    setTimeout(() => {
      clearInterval(interval); setProgress(100);
      setVideos(prev => [{ id: Date.now().toString(), prompt, duration, thumbnail: `https://picsum.photos/seed/${Date.now()}/300/170` }, ...prev]);
      setLoading(false); setProgress(0); message.success('生成成功！');
    }, 3000);
  };

  return (
    <div>
      <h3 style={{ marginBottom: 16 }}><VideoCameraOutlined /> AI生视频</h3>
      <Card style={{ marginBottom: 16 }}>
        <TextArea value={prompt} onChange={e => setPrompt(e.target.value)} placeholder="描述你想生成的视频..." rows={3} style={{ marginBottom: 12 }} />
        <Row gutter={12}>
          <Col span={12}><Select value={duration} onChange={setDuration} options={durations} style={{ width: '100%' }} /></Col>
          <Col span={12}><Button type="primary" icon={<SendOutlined />} loading={loading} onClick={handleGenerate} block>生成视频</Button></Col>
        </Row>
      </Card>
      {loading && <div style={{ textAlign: 'center', padding: 20 }}><Spin /><Progress percent={progress} style={{ maxWidth: 200, margin: '12px auto' }} /></div>}
      {videos.length === 0 && !loading ? <Empty description="暂无视频" /> :
        <Row gutter={[12, 12]}>
          {videos.map(v => (
            <Col span={8} key={v.id}>
              <Card hoverable cover={<img src={v.thumbnail} style={{ height: 120, objectFit: 'cover' }} />} size="small" />
            </Col>
          ))}
        </Row>}
    </div>
  );
}
