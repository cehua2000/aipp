import { useNavigate } from 'react-router-dom';
import { Card, Row, Col, Typography, Tag, Select, message } from 'antd';
import { MessageOutlined, PictureOutlined, VideoCameraOutlined, EditOutlined, CrownOutlined, GiftOutlined } from '@ant-design/icons';
import { useState, useEffect } from 'react';
import { modelsApi } from '../services/api';

const { Title, Text } = Typography;

const features = [
  { key: '/chat', icon: <MessageOutlined style={{ fontSize: 36, color: '#1890ff' }} />, title: 'AI对话', desc: '与AI智能对话交流', free: true },
  { key: '/text-to-image', icon: <PictureOutlined style={{ fontSize: 36, color: '#722ed1' }} />, title: '文生图', desc: '文字描述生成图片', free: true },
  { key: '/image-to-image', icon: <EditOutlined style={{ fontSize: 36, color: '#13c2c2' }} />, title: '图生图', desc: '图片风格转换', free: false },
  { key: '/text-to-video', icon: <VideoCameraOutlined style={{ fontSize: 36, color: '#eb2f96' }} />, title: '文生视频', desc: '文字生成视频', free: false },
  { key: '/image-to-video', icon: <VideoCameraOutlined style={{ fontSize: 36, color: '#fa8c16' }} />, title: '图生视频', desc: '图片生成视频', free: false },
];

export default function Home() {
  const navigate = useNavigate();
  const [models, setModels] = useState<any[]>([]);
  const [selectedModel, setSelectedModel] = useState<string>('');

  useEffect(() => {
    modelsApi.getActive().then(res => {
      setModels(res.data);
      if (res.data.length > 0) setSelectedModel(res.data[0].name);
    }).catch(() => {});
  }, []);

  const handleModelChange = (model: string) => {
    setSelectedModel(model);
    localStorage.setItem('selectedModel', model);
    message.success(`已切换到 ${model}`);
  };

  const handleNavigate = (key: string) => {
    localStorage.setItem('selectedModel', selectedModel);
    navigate(key);
  };

  const chatModels = models.filter(m => m.type === 'chat');
  const imageModels = models.filter(m => m.type === 'image');
  const videoModels = models.filter(m => m.type === 'video');

  return (
    <div>
      <div style={{ marginBottom: 24, textAlign: 'center' }}>
        <Title level={2}>AI创作平台</Title>
        <Text type="secondary">选择模型和功能开始创作</Text>
      </div>

      <Card style={{ marginBottom: 24 }}>
        <div style={{ marginBottom: 16 }}>
          <Text strong style={{ marginRight: 12 }}>选择AI模型：</Text>
        </div>
        <Row gutter={16}>
          <Col span={8}>
            <div style={{ marginBottom: 8 }}><Tag color="blue">对话模型</Tag></div>
            <Select value={selectedModel} onChange={handleModelChange} style={{ width: '100%' }} placeholder="选择对话模型">
              {chatModels.map(m => (
                <Select.Option key={m.id} value={m.name}>
                  {m.name} {m.isFree ? <Tag color="green" style={{ marginLeft: 4 }}>免费</Tag> : <Tag color="gold" style={{ marginLeft: 4 }}>{m.costPerUse}积分</Tag>}
                </Select.Option>
              ))}
            </Select>
          </Col>
          <Col span={8}>
            <div style={{ marginBottom: 8 }}><Tag color="purple">图片模型</Tag></div>
            <Select style={{ width: '100%' }} placeholder="选择图片模型" defaultValue="DALL-E">
              {imageModels.map(m => (
                <Select.Option key={m.id} value={m.name}>{m.name}</Select.Option>
              ))}
              {imageModels.length === 0 && <Select.Option value="DALL-E">DALL-E</Select.Option>}
              {imageModels.length === 0 && <Select.Option value="Midjourney">Midjourney</Select.Option>}
              {imageModels.length === 0 && <Select.Option value="Stable-Diffusion">Stable Diffusion</Select.Option>}
            </Select>
          </Col>
          <Col span={8}>
            <div style={{ marginBottom: 8 }}><Tag color="cyan">视频模型</Tag></div>
            <Select style={{ width: '100%' }} placeholder="选择视频模型" defaultValue="Sora">
              {videoModels.map(m => (
                <Select.Option key={m.id} value={m.name}>{m.name}</Select.Option>
              ))}
              {videoModels.length === 0 && <Select.Option value="Sora">Sora</Select.Option>}
              {videoModels.length === 0 && <Select.Option value="Runway">Runway</Select.Option>}
              {videoModels.length === 0 && <Select.Option value="Pika">Pika</Select.Option>}
            </Select>
          </Col>
        </Row>
      </Card>

      <Row gutter={[20, 20]}>
        {features.map(f => (
          <Col span={8} key={f.key}>
            <Card hoverable style={{ textAlign: 'center', padding: 24, position: 'relative' }} onClick={() => handleNavigate(f.key)}>
              <Tag color={f.free ? 'green' : 'gold'} style={{ position: 'absolute', top: 10, right: 10 }}>{f.free ? '免费' : '付费'}</Tag>
              {f.icon}
              <Title level={4} style={{ marginTop: 16, marginBottom: 8 }}>{f.title}</Title>
              <Text type="secondary">{f.desc}</Text>
            </Card>
          </Col>
        ))}
      </Row>

      <Card style={{ marginTop: 24, background: '#f6ffed', border: '1px solid #b7eb8f' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <GiftOutlined style={{ fontSize: 24, color: '#52c41a' }} />
          <div>
            <Text strong>免费功能</Text>
            <Text type="secondary" style={{ marginLeft: 8 }}>AI对话、文生图可免费使用基础模型</Text>
          </div>
        </div>
      </Card>
      <Card style={{ marginTop: 12, background: '#fffbe6', border: '1px solid #ffe58f' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <CrownOutlined style={{ fontSize: 24, color: '#faad14' }} />
          <div>
            <Text strong>付费功能</Text>
            <Text type="secondary" style={{ marginLeft: 8 }}>图生图、文生视频、图生视频需要消耗积分，高级模型效果更好</Text>
          </div>
        </div>
      </Card>
    </div>
  );
}
