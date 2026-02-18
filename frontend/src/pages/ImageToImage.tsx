import { useState } from 'react';
import { Card, Input, Button, Select, Row, Col, Image, Spin, message, Empty, Tag, Upload, Typography } from 'antd';
import { EditOutlined, SendOutlined, DownloadOutlined, PlusOutlined } from '@ant-design/icons';

const { TextArea } = Input;
const { Text, Paragraph } = Typography;

const imageModels = [
  { id: '1', name: 'DALL-E 3', desc: 'OpenAI图像编辑，效果精细', cost: 15, features: ['高画质', '细节丰富'] },
  { id: '2', name: 'Stable Diffusion', desc: '开源模型，风格多样', cost: 5, features: ['免费', '风格多'] },
  { id: '3', name: 'ControlNet', desc: '精确控制，适合专业用户', cost: 20, features: ['精确控制', '专业级'] },
];

const styles = [
  { label: '写实转动漫', value: 'realistic-to-anime' },
  { label: '照片转油画', value: 'photo-to-oil' },
  { label: '照片转素描', value: 'photo-to-sketch' },
  { label: '风格迁移', value: 'style-transfer' },
  { label: '超分辨率', value: 'upscale' },
  { label: '背景替换', value: 'bg-replace' },
];

export default function ImageToImage() {
  const [prompt, setPrompt] = useState('');
  const [style, setStyle] = useState('realistic-to-anime');
  const [model, setModel] = useState('DALL-E 3');
  const [loading, setLoading] = useState(false);
  const [images, setImages] = useState<any[]>([]);
  const [sourceImage, setSourceImage] = useState<string | null>(null);

  const currentModel = imageModels.find(m => m.name === model) || imageModels[0];

  const handleUpload = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => { setSourceImage(e.target?.result as string); };
    reader.readAsDataURL(file);
    return false;
  };

  const handleGenerate = () => {
    if (!sourceImage) { message.warning('请先上传图片'); return; }
    setLoading(true);
    setTimeout(() => {
      setImages(prev => [{ id: Date.now().toString(), prompt, style, source: sourceImage, model, url: `https://picsum.photos/seed/${Date.now()}/512/512` }, ...prev]);
      setLoading(false);
      message.success(`生成成功！消耗${currentModel.cost}积分`);
    }, 2500);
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
        <Card size="small" title={<span><EditOutlined /> 图生图 <Tag color="gold">付费</Tag></span>} style={{ marginBottom: 12 }}>
          <div style={{ marginBottom: 12 }}>
            <Text strong>选择模型</Text>
            <Select value={model} onChange={setModel} style={{ width: '100%', marginTop: 8 }}>
              {imageModels.map(m => (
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

        <Card size="small" title="上传原图" style={{ marginBottom: 12 }}>
          <Upload beforeUpload={handleUpload} showUploadList={false} accept="image/*">
            {sourceImage ? (
              <div style={{ width: '100%', height: 150, border: '1px dashed #d9d9d9', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                <img src={sourceImage} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
              </div>
            ) : (
              <div style={{ width: '100%', height: 150, border: '1px dashed #d9d9d9', borderRadius: 8, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                <PlusOutlined style={{ fontSize: 32, color: '#999' }} />
                <p style={{ marginTop: 8, color: '#999' }}>点击上传图片</p>
              </div>
            )}
          </Upload>
        </Card>

        <Card size="small" title="转换设置">
          <div style={{ marginBottom: 12 }}>
            <Text strong>转换类型</Text>
            <Select value={style} onChange={setStyle} style={{ width: '100%', marginTop: 8 }} options={styles} />
          </div>
          <TextArea value={prompt} onChange={e => setPrompt(e.target.value)} placeholder="描述转换效果（可选）" rows={2} style={{ marginBottom: 12 }} />
          <Button type="primary" icon={<SendOutlined />} loading={loading} onClick={handleGenerate} block>生成图片</Button>
        </Card>
      </div>

      <div style={{ flex: 1, overflow: 'auto' }}>
        {loading && <Card style={{ textAlign: 'center', padding: 60, marginBottom: 16 }}><Spin size="large" /><p style={{ marginTop: 16, color: '#666' }}>{model} 正在转换图片...</p></Card>}
        {images.length === 0 && !loading ? (
          <Card style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Empty description={<div><p>上传图片开始创作</p><Text type="secondary">支持JPG、PNG格式</Text></div>} />
          </Card>
        ) : (
          <Row gutter={[16, 16]}>
            {images.map(img => (
              <Col span={8} key={img.id}>
                <Card hoverable cover={<Image src={img.url} style={{ height: 180, objectFit: 'cover' }} />} actions={[<DownloadOutlined key="download" onClick={() => handleDownload(img.url)} />]} size="small">
                  <Card.Meta description={<div><Tag color="purple">{styles.find(s => s.value === img.style)?.label}</Tag><Tag color="blue">{img.model}</Tag></div>} />
                </Card>
              </Col>
            ))}
          </Row>
        )}
      </div>
    </div>
  );
}
