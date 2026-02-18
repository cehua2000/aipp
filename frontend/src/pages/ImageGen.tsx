import { useState } from 'react';
import { Card, Input, Button, Select, Row, Col, Image, Spin, message, Empty } from 'antd';
import { PictureOutlined, SendOutlined } from '@ant-design/icons';

const { TextArea } = Input;

const styles = [{ label: '写实', value: 'realistic' }, { label: '动漫', value: 'anime' }, { label: '油画', value: 'oil' }, { label: '素描', value: 'sketch' }];

export default function ImageGen() {
  const [prompt, setPrompt] = useState('');
  const [style, setStyle] = useState('realistic');
  const [loading, setLoading] = useState(false);
  const [images, setImages] = useState<any[]>([]);

  const handleGenerate = () => {
    if (!prompt.trim()) { message.warning('请输入描述'); return; }
    setLoading(true);
    setTimeout(() => {
      setImages(prev => [{ id: Date.now().toString(), prompt, style, url: `https://picsum.photos/seed/${Date.now()}/300/300` }, ...prev]);
      setLoading(false);
      message.success('生成成功！');
    }, 1500);
  };

  return (
    <div>
      <h3 style={{ marginBottom: 16 }}><PictureOutlined /> AI生图</h3>
      <Card style={{ marginBottom: 16 }}>
        <TextArea value={prompt} onChange={e => setPrompt(e.target.value)} placeholder="描述你想生成的图片..." rows={3} style={{ marginBottom: 12 }} />
        <Row gutter={12}>
          <Col span={12}><Select value={style} onChange={setStyle} options={styles} style={{ width: '100%' }} /></Col>
          <Col span={12}><Button type="primary" icon={<SendOutlined />} loading={loading} onClick={handleGenerate} block>生成图片</Button></Col>
        </Row>
      </Card>
      {loading && <div style={{ textAlign: 'center', padding: 40 }}><Spin /></div>}
      {images.length === 0 && !loading ? <Empty description="暂无图片" /> :
        <Row gutter={[12, 12]}>
          {images.map(img => (
            <Col span={6} key={img.id}>
              <Card hoverable cover={<Image src={img.url} style={{ height: 150, objectFit: 'cover' }} />} size="small" />
            </Col>
          ))}
        </Row>}
    </div>
  );
}
