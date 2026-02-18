import { useState } from 'react';
import { Card, Input, Button, Select, Row, Col, Image, Spin, message, Empty } from 'antd';
import { ShoppingOutlined, SendOutlined } from '@ant-design/icons';

const { TextArea } = Input;
const types = [{ label: '服装', value: 'clothing' }, { label: '电子产品', value: 'electronics' }, { label: '食品', value: 'food' }];

export default function Ecommerce() {
  const [product, setProduct] = useState('');
  const [type, setType] = useState('clothing');
  const [loading, setLoading] = useState(false);
  const [images, setImages] = useState<any[]>([]);

  const handleGenerate = () => {
    if (!product.trim()) { message.warning('请输入产品描述'); return; }
    setLoading(true);
    setTimeout(() => {
      setImages(prev => [{ id: Date.now().toString(), product, type, url: `https://picsum.photos/seed/${Date.now()}/300/300` }, ...prev]);
      setLoading(false);
      message.success('生成成功！');
    }, 1500);
  };

  return (
    <div>
      <h3 style={{ marginBottom: 16 }}><ShoppingOutlined /> 电商图生成</h3>
      <Card style={{ marginBottom: 16 }}>
        <TextArea value={product} onChange={e => setProduct(e.target.value)} placeholder="描述你的产品..." rows={3} style={{ marginBottom: 12 }} />
        <Row gutter={12}>
          <Col span={12}><Select value={type} onChange={setType} options={types} style={{ width: '100%' }} /></Col>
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
