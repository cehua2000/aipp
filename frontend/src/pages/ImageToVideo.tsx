import { useState } from 'react';
import { Card, Input, Button, Select, Row, Col, Spin, message, Empty, Tag, Upload, Progress, Typography } from 'antd';
import { VideoCameraOutlined, SendOutlined, DownloadOutlined, PlayCircleOutlined, PlusOutlined } from '@ant-design/icons';

const { TextArea } = Input;
const { Text, Paragraph } = Typography;

const videoModels = [
  { id: '1', name: 'Sora', desc: 'OpenAI图生视频，效果最佳', cost: 40, features: ['高画质', '流畅自然'] },
  { id: '2', name: 'Runway', desc: '专业图生视频，可控性强', cost: 25, features: ['可控性强', '专业级'] },
  { id: '3', name: 'Pika', desc: '快速生成，性价比高', cost: 15, features: ['速度快', '性价比'] },
  { id: '4', name: '可灵', desc: '快手AI，中文理解好', cost: 10, features: ['中文优化', '性价比'] },
];

const durations = [{ label: '5秒', value: '5' }, { label: '10秒', value: '10' }, { label: '15秒', value: '15' }];
const motions = [{ label: '向右移动', value: 'right' }, { label: '向左移动', value: 'left' }, { label: '放大', value: 'zoom-in' }, { label: '缩小', value: 'zoom-out' }, { label: '旋转', value: 'rotate' }, { label: '动态效果', value: 'dynamic' }];

export default function ImageToVideo() {
  const [prompt, setPrompt] = useState('');
  const [duration, setDuration] = useState('5');
  const [motion, setMotion] = useState('right');
  const [model, setModel] = useState('Sora');
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [videos, setVideos] = useState<any[]>([]);
  const [sourceImage, setSourceImage] = useState<string | null>(null);

  const currentModel = videoModels.find(m => m.name === model) || videoModels[0];

  const handleUpload = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => { setSourceImage(e.target?.result as string); };
    reader.readAsDataURL(file);
    return false;
  };

  const handleGenerate = () => {
    if (!sourceImage) { message.warning('请先上传图片'); return; }
    setLoading(true); setProgress(0);
    const interval = setInterval(() => setProgress(p => { if (p >= 90) { clearInterval(interval); return p; } return p + 5; }), 500);
    setTimeout(() => {
      clearInterval(interval); setProgress(100);
      setVideos(prev => [{ id: Date.now().toString(), prompt, duration, motion, source: sourceImage, model, thumbnail: `https://picsum.photos/seed/${Date.now()}/400/225` }, ...prev]);
      setLoading(false); setProgress(0);
      message.success(`生成成功！消耗${currentModel.cost}积分`);
    }, 6000);
  };

  return (
    <div style={{ display: 'flex', gap: 16, height: 'calc(100vh - 130px)' }}>
      <div style={{ width: 320, flexShrink: 0, overflow: 'auto' }}>
        <Card size="small" title={<span><VideoCameraOutlined /> 图生视频 <Tag color="gold">付费</Tag></span>} style={{ marginBottom: 12 }}>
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

        <Card size="small" title="上传图片" style={{ marginBottom: 12 }}>
          <Upload beforeUpload={handleUpload} showUploadList={false} accept="image/*">
            {sourceImage ? (
              <div style={{ width: '100%', height: 120, border: '1px dashed #d9d9d9', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                <img src={sourceImage} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
              </div>
            ) : (
              <div style={{ width: '100%', height: 120, border: '1px dashed #d9d9d9', borderRadius: 8, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                <PlusOutlined style={{ fontSize: 28, color: '#999' }} />
                <p style={{ marginTop: 8, color: '#999' }}>点击上传图片</p>
              </div>
            )}
          </Upload>
        </Card>

        <Card size="small" title="生成设置">
          <div style={{ marginBottom: 12 }}>
            <Text strong>时长</Text>
            <Select value={duration} onChange={setDuration} style={{ width: '100%', marginTop: 8 }} options={durations} />
          </div>
          <div style={{ marginBottom: 12 }}>
            <Text strong>运动效果</Text>
            <Select value={motion} onChange={setMotion} style={{ width: '100%', marginTop: 8 }} options={motions} />
          </div>
          <TextArea value={prompt} onChange={e => setPrompt(e.target.value)} placeholder="描述动画效果（可选）" rows={2} style={{ marginBottom: 12 }} />
          <Button type="primary" icon={<SendOutlined />} loading={loading} onClick={handleGenerate} block>生成视频</Button>
        </Card>
      </div>

      <div style={{ flex: 1, overflow: 'auto' }}>
        {loading && <Card style={{ textAlign: 'center', padding: 60, marginBottom: 16 }}><Spin size="large" /><p style={{ marginTop: 16, color: '#666' }}>{model} 正在生成视频...</p><Progress percent={progress} style={{ maxWidth: 300, margin: '16px auto 0' }} /></Card>}
        {videos.length === 0 && !loading ? (
          <Card style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Empty description={<div><p>上传图片开始创作</p><Text type="secondary">支持JPG、PNG格式</Text></div>} />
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
                  <Card.Meta description={<div><Tag color="cyan">{v.duration}秒</Tag><Tag>{motions.find(m => m.value === v.motion)?.label}</Tag><Tag color="blue">{v.model}</Tag></div>} />
                </Card>
              </Col>
            ))}
          </Row>
        )}
      </div>
    </div>
  );
}
