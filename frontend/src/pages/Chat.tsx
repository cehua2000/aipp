import { useState, useRef, useEffect } from 'react';
import { Card, Input, Button, Select, Space, Spin, Empty, message, Avatar, Tag, Typography } from 'antd';
import { SendOutlined, PlusOutlined, RobotOutlined, UserOutlined, CopyOutlined, InfoCircleOutlined } from '@ant-design/icons';
import ReactMarkdown from 'react-markdown';
import { useChatStore } from '../stores/chatStore';
import { chatApi, modelsApi } from '../services/api';

const { TextArea } = Input;
const { Text, Paragraph } = Typography;

const modelInfo: Record<string, { desc: string; maxTokens: number; features: string[] }> = {
  'GPT-4': { desc: '最强大的AI模型，适合复杂任务', maxTokens: 8192, features: ['复杂推理', '创意写作', '代码生成'] },
  'GPT-3.5': { desc: '快速响应，适合日常对话', maxTokens: 4096, features: ['快速响应', '日常对话', '简单任务'] },
  'Claude-3': { desc: '擅长长文本分析和创意写作', maxTokens: 100000, features: ['长文本分析', '创意写作', '安全可靠'] },
  '文心一言': { desc: '百度AI，中文理解能力强', maxTokens: 4096, features: ['中文优化', '知识问答', '文本创作'] },
  '通义千问': { desc: '阿里AI，多场景适用', maxTokens: 8192, features: ['多场景', '中文优化', '代码能力'] },
};

export default function Chat() {
  const { messages, model, isLoading, setModel, addMessage, setLoading, clearMessages } = useChatStore();
  const [input, setInput] = useState('');
  const [models, setModels] = useState<any[]>([]);
  const [showModelInfo, setShowModelInfo] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const savedModel = localStorage.getItem('selectedModel');
    modelsApi.getActive().then(res => {
      const chatModels = res.data.filter((m: any) => m.type === 'chat');
      setModels(chatModels);
      if (savedModel) setModel(savedModel);
      else if (chatModels.length > 0) setModel(chatModels[0].name);
    }).catch(() => {
      const defaultModels = [
        { id: '1', name: 'GPT-4', isFree: false, costPerUse: 10, type: 'chat' },
        { id: '2', name: 'GPT-3.5', isFree: true, costPerUse: 0, type: 'chat' },
        { id: '3', name: 'Claude-3', isFree: false, costPerUse: 8, type: 'chat' },
        { id: '4', name: '文心一言', isFree: true, costPerUse: 0, type: 'chat' },
        { id: '5', name: '通义千问', isFree: true, costPerUse: 0, type: 'chat' },
      ];
      setModels(defaultModels);
      if (savedModel) setModel(savedModel);
      else setModel('GPT-3.5');
    });
  }, []);

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const currentModelInfo = modelInfo[model] || { desc: 'AI对话模型', maxTokens: 4096, features: ['智能对话'] };

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;
    const userMsg = { id: Date.now().toString(), role: 'user' as const, content: input.trim(), createdAt: new Date() };
    addMessage(userMsg);
    setInput('');
    setLoading(true);
    try {
      const res = await chatApi.send({ model, messages: [...messages, userMsg].map(m => ({ role: m.role, content: m.content })) });
      addMessage({ id: res.data.id, role: 'assistant', content: res.data.content, tokens: res.data.tokens, createdAt: new Date() });
    } catch (e: any) { message.error(e.response?.data?.message || '发送失败'); }
    finally { setLoading(false); }
  };

  const handleCopy = (text: string) => { navigator.clipboard.writeText(text); message.success('已复制'); };

  const handleModelChange = (newModel: string) => {
    setModel(newModel);
    localStorage.setItem('selectedModel', newModel);
    message.success(`已切换到 ${newModel}`);
  };

  return (
    <div style={{ height: 'calc(100vh - 130px)', display: 'flex', gap: 16 }}>
      <div style={{ width: 280, flexShrink: 0 }}>
        <Card size="small" style={{ marginBottom: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <Text strong>模型选择</Text>
            <Button type="text" size="small" icon={<InfoCircleOutlined />} onClick={() => setShowModelInfo(!showModelInfo)} />
          </div>
          <Select value={model} onChange={handleModelChange} style={{ width: '100%' }} optionLabelProp="label">
            {models.map(m => (
              <Select.Option key={m.id} value={m.name} label={m.name}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span>{m.name}</span>
                  {m.isFree ? <Tag color="green" style={{ marginLeft: 4 }}>免费</Tag> : <Tag color="gold">{m.costPerUse}积分</Tag>}
                </div>
              </Select.Option>
            ))}
          </Select>
          {showModelInfo && (
            <div style={{ marginTop: 12, padding: 12, background: '#f5f5f5', borderRadius: 8 }}>
              <Text strong>{model}</Text>
              <Paragraph style={{ margin: '8px 0', fontSize: 12, color: '#666' }}>{currentModelInfo.desc}</Paragraph>
              <Text type="secondary" style={{ fontSize: 12 }}>最大Token: {currentModelInfo.maxTokens.toLocaleString()}</Text>
              <div style={{ marginTop: 8 }}>
                {currentModelInfo.features.map(f => <Tag key={f} style={{ marginBottom: 4 }}>{f}</Tag>)}
              </div>
            </div>
          )}
        </Card>
        <Card size="small" style={{ marginBottom: 12 }}>
          <Button icon={<PlusOutlined />} onClick={() => clearMessages()} block>新对话</Button>
        </Card>
        <Card size="small" title="快捷提示">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {['帮我写一篇文章', '解释这个概念', '翻译成英文', '写一段代码'].map(p => (
              <Button key={p} size="small" onClick={() => setInput(p)} style={{ textAlign: 'left' }}>{p}</Button>
            ))}
          </div>
        </Card>
      </div>

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <Card style={{ flex: 1, overflow: 'auto', marginBottom: 12 }} styles={{ body: { padding: 16 } }}>
          {messages.length === 0 ? (
            <Empty description={<div><p>开始与 {model} 对话</p><Text type="secondary">{currentModelInfo.desc}</Text></div>} style={{ marginTop: 100 }} />
          ) : (
            messages.map(m => (
              <div key={m.id} style={{ marginBottom: 16, display: 'flex', gap: 12, flexDirection: m.role === 'user' ? 'row-reverse' : 'row' }}>
                <Avatar size="small" icon={m.role === 'user' ? <UserOutlined /> : <RobotOutlined />} style={{ background: m.role === 'user' ? '#1890ff' : '#722ed1', flexShrink: 0 }} />
                <div style={{ maxWidth: '70%' }}>
                  <div style={{ padding: '12px 16px', borderRadius: 12, background: m.role === 'user' ? '#1890ff' : '#f5f5f5', color: m.role === 'user' ? '#fff' : '#333' }}>
                    {m.role === 'assistant' ? <ReactMarkdown>{m.content}</ReactMarkdown> : m.content}
                  </div>
                  {m.role === 'assistant' && (
                    <div style={{ marginTop: 4, display: 'flex', gap: 8 }}>
                      <Button type="text" size="small" icon={<CopyOutlined />} onClick={() => handleCopy(m.content)}>复制</Button>
                      {m.tokens && <Text type="secondary" style={{ fontSize: 12, lineHeight: '32px' }}>{m.tokens} tokens</Text>}
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
          {isLoading && <div style={{ textAlign: 'center', padding: 20 }}><Spin /><Text type="secondary" style={{ display: 'block', marginTop: 8 }}>{model} 正在思考...</Text></div>}
          <div ref={messagesEndRef} />
        </Card>
        <Space.Compact style={{ width: '100%' }}>
          <TextArea value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); } }} placeholder={`向 ${model} 提问...`} autoSize={{ minRows: 1, maxRows: 4 }} style={{ borderRadius: '8px 0 0 8px' }} />
          <Button type="primary" icon={<SendOutlined />} onClick={handleSend} loading={isLoading} style={{ borderRadius: '0 8px 8px 0', height: 'auto' }} />
        </Space.Compact>
      </div>
    </div>
  );
}
