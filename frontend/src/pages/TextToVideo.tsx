import { useState } from 'react';
import { Card, Input, Button, Select, Row, Col, Spin, message, Empty, Tag, Progress, Typography } from 'antd';
import { VideoCameraOutlined, SendOutlined, DownloadOutlined, PlayCircleOutlined } from '@ant-design/icons';

const { TextArea } = Input;
const { Text, Paragraph } = Typography;

const videoModels = [
  { id: '1', name: 'Sora', desc: 'OpenAI最新视频生成模型，效果惊艳', cost: 50, features: ['高画质', '长视频', '物理真实'] },
  { id: '2', name: 'Runway Gen-3', desc: '专业视频生成，风格多样', cost: 30, features: ['风格多样', '专业级', '可控性强'] },
  { id: '3', name: 'Pika', desc: '快速生成，性价比高', cost: 20, features: ['速度快', '性价比', '易用'] },
  { id: '4', name: '可灵', desc: '快手AI，中文理解好', cost: 15, features: ['中文优化', '性价比', '快速'] },
];

const durations = [{ label: '5秒', value: '5' }, { label: '10秒', value: '10' }, { label: '15秒', value: '15' }, { label: '30秒', value: '30' }];
const ratios = [{ label: '16:9 横版', value: '16:9' }, { label: '9:16 竖版', value: '9:16' }, { label: '1:1 方形', value: '1:1' }];

export default function TextToVideo() {
  const [prompt, setPrompt] = useState('');
  const [duration, setDuration] = useState('5');
  const [ratio, setRatio] = useState('16:9');
  const [model, setModel] = useState('Sora');
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [videos, setVideos] = useState<any[]>([]);

  const currentModel = videoModels.find(m => m.name === model) || videoModels[0];

  const handleGenerate = () => {
    if (!prompt.trim()) { message.warning('请输入描述'); return; }
    setLoading(true); setProgress(0);
    const interval = setInterval(() => setProgress(p => { if (p >= 90) { clearInterval(interval); return p; } return p + 5; }), 500);
    setTimeout(() => {
      clearInterval(interval); setProgress(100);
      setVideos(prev => [{ id: Date.now().toString(), prompt, duration, ratio, model, thumbnail: `https://picsum.photos/seed/${Date.now()}/400/225` }, ...prev]);
      setLoading(false); setProgress(0);
      message.success(`生成成功！消耗${currentModel.cost}积分`);
    }, 8000);
  };

  return (
    <div style={{ display: 'flex', gap: 16, height: 'calc(100vh - 130px)' }}>
      <div style={{ width: 320, flexShrink: 0, overflow: 'auto' }}>
        <Card size="small" title={<span><VideoCameraOutlined /> 文生视频 <Tag color="gold">付费</Tag></span>} style={{ marginBottom: 12 }}>
          <div style={{ marginBottom: 12 }}>
            <Text strong>选择模型</Text>
            <Select value={model} onChange={setModel} style={{ width: '100%', marginTop: 8 }}>
              {videoModels.map(m => (
                <Select.Option key={m.id} value={m.name}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>{m.name}</span>
                    <Tag color="gold">{m.cost}积分</Tag>
                  </div>
                </Select.Option>
              ))}
            </Select>
          </div>
          <div style={{ padding: 12, background: '#f5f5f5', borderRadius: 8 }}>
            <Text strong>{currentModel.name}</Text>
            <Paragraph style={{ margin: '8px 0', fontSize: 12, color: '#666' }}>{currentModel.desc}</Paragraph>
            <div>{currentModel.features.map(f => <Tag key={f} style={{ marginBottom: 4 }}>{f}</Tag>)}</div>
          </div>
        </Card>

        <Card size="small" title="生成设置" style={{ marginBottom: 12 }}>
          <div style={{ marginBottom: 12 }}>
            <Text strong>时长</Text>
            <Select value={duration} onChange={setDuration} style={{ width: '100%', marginTop: 8 }} options={durations} />
          </div>
          <div style={{ marginBottom: 12 }}>
            <Text strong>比例</Text>
            <Select value={ratio} onChange={setRatio} style={{ width: '100%', marginTop: 8 }} options={ratios} />
          </div>
        </Card>

        <Card size="small" title="提示词">
          <TextArea value={prompt} onChange={e => setPrompt(e.target.value)} placeholder="描述你想生成的视频..." rows={4} style={{ marginBottom: 12 }} />
          <Button type="primary" icon={<SendOutlined />} loading={loading} onClick={handleGenerate} block>生成视频</Button>
        </Card>
      </div>

      <div style={{ flex: 1, overflow: 'auto' }}>
        {loading && <Card style={{ textAlign: 'center', padding: 60, marginBottom: 16 }}><Spin size="large" /><p style={{ marginTop: 16, color: '#666' }}>{model} 正在生成视频...</p><Progress percent={progress} style={{ maxWidth: 300, margin: '16px auto 0' }} /></Card>}
        {videos.length === 0 && !loading ? (
          <Card style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Empty description={<div><p>开始创作视频</p><Text type="secondary">输入描述，选择模型和时长</Text></div>} />
          </Card>
        ) : (
          <Row gutter={[16, 16]}>
            {videos.map(v => (
              <Col span={8} key={v.id}>
                <Card hoverable cover={
                  <div style={{ position: 'relative' }}>
                    <img src={v.thumbnail} style={{ width: '100%', height: 150, objectFit: 'cover' }} />
                    <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width: 50, height: 50, borderRadius: '50%', background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                      <PlayCircleOutlined style={{ fontSize: 28, color: '#fff' }} />
                    </div>
                  </div>
                } actions={[<PlayCircleOutlined key="play" />, <DownloadOutlined key="download" />]} size="small">
                  <Card.Meta description={<div><Tag color="cyan">{v.duration}秒</Tag><Tag>{v.ratio}</Tag><Tag color="blue">{v.model}</Tag></div>} />
                </Card>
              </Col>
            ))}
          </Row>
        )}
      </div>
    </div>
  );
}
