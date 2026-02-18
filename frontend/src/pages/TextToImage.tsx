import { useState } from 'react';
import { Card, Input, Button, Select, Row, Col, Image, Spin, message, Empty, Tag, Typography } from 'antd';
import { PictureOutlined, SendOutlined, DownloadOutlined } from '@ant-design/icons';

const { TextArea } = Input;
const { Text, Paragraph } = Typography;

const imageModels = [
  { id: '1', name: 'DALL-E 3', desc: 'OpenAI最新图像生成模型，画质精细', cost: 10, features: ['高画质', '创意性强', '细节丰富'] },
  { id: '2', name: 'Midjourney', desc: '艺术风格独特，适合创意设计', cost: 15, features: ['艺术风格', '设计感强', '风格多样'] },
  { id: '3', name: 'Stable Diffusion', desc: '开源免费，速度快', cost: 0, features: ['免费', '速度快', '可定制'] },
  { id: '4', name: '文心一格', desc: '百度AI，中文理解好', cost: 5, features: ['中文优化', '国风特色', '性价比高'] },
];

const styles = [
  { label: '写实', value: 'realistic' },
  { label: '动漫', value: 'anime' },
  { label: '油画', value: 'oil' },
  { label: '素描', value: 'sketch' },
  { label: '水彩', value: 'watercolor' },
  { label: '3D渲染', value: '3d' },
  { label: '赛博朋克', value: 'cyberpunk' },
  { label: '国风', value: 'chinese' },
];

const sizes = [
  { label: '1:1 方形 (1024x1024)', value: '1024x1024' },
  { label: '16:9 横版 (1920x1080)', value: '1920x1080' },
  { label: '9:16 竖版 (1080x1920)', value: '1080x1920' },
  { label: '4:3 标准 (1024x768)', value: '1024x768' },
];

export default function TextToImage() {
  const [prompt, setPrompt] = useState('');
  const [negativePrompt, setNegativePrompt] = useState('');
  const [style, setStyle] = useState('realistic');
  const [size, setSize] = useState('1024x1024');
  const [model, setModel] = useState('DALL-E 3');
  const [loading, setLoading] = useState(false);
  const [images, setImages] = useState<any[]>([]);

  const currentModel = imageModels.find(m => m.name === model) || imageModels[0];

  const handleGenerate = () => {
    if (!prompt.trim()) { message.warning('请输入描述'); return; }
    setLoading(true);
    setTimeout(() => {
      setImages(prev => [{ id: Date.now().toString(), prompt, style, size, model, url: `https://picsum.photos/seed/${Date.now()}/512/512` }, ...prev]);
      setLoading(false);
      message.success(`生成成功！使用 ${model}`);
    }, 2000);
  };

  const handleDownload = (url: string) => {
    const link = document.createElement('a');
    link.href = url;
    link.download = `ai-image-${Date.now()}.png`;
    link.click();
  };

  return (
    <div style={{ display: 'flex', gap: 16, height: 'calc(100vh - 130px)' }}>
      <div style={{ width: 320, flexShrink: 0, overflow: 'auto' }}>
        <Card size="small" title={<span><PictureOutlined /> 文生图 <Tag color="green">免费</Tag></span>} style={{ marginBottom: 12 }}>
          <div style={{ marginBottom: 12 }}>
            <Text strong>选择模型</Text>
            <Select value={model} onChange={setModel} style={{ width: '100%', marginTop: 8 }} optionLabelProp="label">
              {imageModels.map(m => (
                <Select.Option key={m.id} value={m.name} label={m.name}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>{m.name}</span>
                    {m.cost === 0 ? <Tag color="green">免费</Tag> : <Tag color="gold">{m.cost}积分</Tag>}
                  </div>
                </Select.Option>
              ))}
            </Select>
          </div>
          <div style={{ padding: 12, background: '#f5f5f5', borderRadius: 8, marginBottom: 12 }}>
            <Text strong>{currentModel.name}</Text>
            <Paragraph style={{ margin: '8px 0', fontSize: 12, color: '#666' }}>{currentModel.desc}</Paragraph>
            <div>{currentModel.features.map(f => <Tag key={f} style={{ marginBottom: 4 }}>{f}</Tag>)}</div>
          </div>
        </Card>

        <Card size="small" title="生成设置" style={{ marginBottom: 12 }}>
          <div style={{ marginBottom: 12 }}>
            <Text strong>风格</Text>
            <Select value={style} onChange={setStyle} style={{ width: '100%', marginTop: 8 }} options={styles} />
          </div>
          <div style={{ marginBottom: 12 }}>
            <Text strong>尺寸</Text>
            <Select value={size} onChange={setSize} style={{ width: '100%', marginTop: 8 }} options={sizes} />
          </div>
        </Card>

        <Card size="small" title="提示词">
          <TextArea value={prompt} onChange={e => setPrompt(e.target.value)} placeholder="描述你想生成的图片..." rows={4} style={{ marginBottom: 12 }} />
          <TextArea value={negativePrompt} onChange={e => setNegativePrompt(e.target.value)} placeholder="不想出现的内容（可选）" rows={2} style={{ marginBottom: 12 }} />
          <Button type="primary" icon={<SendOutlined />} loading={loading} onClick={handleGenerate} block>生成图片</Button>
        </Card>
      </div>

      <div style={{ flex: 1, overflow: 'auto' }}>
        {loading && <Card style={{ textAlign: 'center', padding: 60, marginBottom: 16 }}><Spin size="large" /><p style={{ marginTop: 16, color: '#666' }}>{model} 正在生成图片...</p></Card>}
        {images.length === 0 && !loading ? (
          <Card style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Empty description={<div><p>开始创作</p><Text type="secondary">输入描述，选择模型和风格</Text></div>} />
          </Card>
        ) : (
          <Row gutter={[16, 16]}>
            {images.map(img => (
              <Col span={8} key={img.id}>
                <Card hoverable cover={<Image src={img.url} style={{ height: 200, objectFit: 'cover' }} />} actions={[<DownloadOutlined key="download" onClick={() => handleDownload(img.url)} />]} size="small">
                  <Card.Meta description={<div><Tag color="purple">{styles.find(s => s.value === img.style)?.label}</Tag><Tag>{img.size}</Tag><Tag color="blue">{img.model}</Tag></div>} />
                </Card>
              </Col>
            ))}
          </Row>
        )}
      </div>
    </div>
  );
}
