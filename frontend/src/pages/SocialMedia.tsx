import { useState } from 'react';
import { Card, Input, Button, Select, Row, Col, Spin, message, Empty } from 'antd';
import { FileTextOutlined, SendOutlined, CopyOutlined } from '@ant-design/icons';

const { TextArea } = Input;
const platforms = [{ label: '微信公众号', value: 'wechat' }, { label: '抖音', value: 'douyin' }, { label: '小红书', value: 'xiaohongshu' }];
const types = [{ label: '文章', value: 'article' }, { label: '视频脚本', value: 'script' }, { label: '产品种草', value: 'product' }];

export default function SocialMedia() {
  const [topic, setTopic] = useState('');
  const [platform, setPlatform] = useState('wechat');
  const [type, setType] = useState('article');
  const [loading, setLoading] = useState(false);
  const [content, setContent] = useState('');

  const handleGenerate = () => {
    if (!topic.trim()) { message.warning('请输入主题'); return; }
    setLoading(true);
    setTimeout(() => {
      setContent(`# ${topic}\n\n这是为${platforms.find(p => p.value === platform)?.label}生成的AI内容。\n\n## 要点\n- 要点一\n- 要点二\n- 要点三\n\n## 总结\n这是内容的结尾。`);
      setLoading(false);
      message.success('生成成功！');
    }, 1500);
  };

  return (
    <div>
      <h3 style={{ marginBottom: 16 }}><FileTextOutlined /> 自媒体内容</h3>
      <Row gutter={16}>
        <Col span={10}>
          <Card>
            <TextArea value={topic} onChange={e => setTopic(e.target.value)} placeholder="输入内容主题..." rows={3} style={{ marginBottom: 12 }} />
            <Row gutter={12} style={{ marginBottom: 12 }}>
              <Col span={12}><Select value={platform} onChange={setPlatform} options={platforms} style={{ width: '100%' }} /></Col>
              <Col span={12}><Select value={type} onChange={setType} options={types} style={{ width: '100%' }} /></Col>
            </Row>
            <Button type="primary" icon={<SendOutlined />} loading={loading} onClick={handleGenerate} block>生成内容</Button>
          </Card>
        </Col>
        <Col span={14}>
          <Card style={{ height: '100%' }}>
            {loading ? <div style={{ textAlign: 'center', padding: 40 }}><Spin /></div> :
              content ? (
                <div>
                  <div style={{ whiteSpace: 'pre-wrap', marginBottom: 12 }}>{content}</div>
                  <Button icon={<CopyOutlined />} onClick={() => { navigator.clipboard.writeText(content); message.success('已复制！'); }}>复制内容</Button>
                </div>
              ) : <Empty description="生成内容" />}
          </Card>
        </Col>
      </Row>
    </div>
  );
}
