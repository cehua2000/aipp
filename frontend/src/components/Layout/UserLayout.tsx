import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { Layout, Menu, Dropdown, Avatar } from 'antd';
import { MessageOutlined, PictureOutlined, VideoCameraOutlined, EditOutlined, HistoryOutlined, UserOutlined, LogoutOutlined, AppstoreOutlined, CrownOutlined, WalletOutlined } from '@ant-design/icons';
import { useAuthStore } from '../../stores/authStore';

const { Header, Sider, Content } = Layout;

const menuItems = [
  { key: '/', icon: <AppstoreOutlined />, label: '首页' },
  { key: '/chat', icon: <MessageOutlined />, label: 'AI对话' },
  { key: '/text-to-image', icon: <PictureOutlined />, label: '文生图' },
  { key: '/image-to-image', icon: <EditOutlined />, label: '图生图' },
  { key: '/text-to-video', icon: <VideoCameraOutlined />, label: '文生视频' },
  { key: '/image-to-video', icon: <VideoCameraOutlined />, label: '图生视频' },
  { key: '/history', icon: <HistoryOutlined />, label: '历史记录' },
];

export default function UserLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuthStore();

  const handleLogout = () => { logout(); navigate('/login'); };

  const userMenuItems = [
    { key: 'profile', icon: <UserOutlined />, label: '个人中心' },
    { key: 'recharge', icon: <WalletOutlined />, label: '充值积分' },
    { key: 'logout', icon: <LogoutOutlined />, label: '退出登录', danger: true },
  ];

  const handleUserMenuClick = ({ key }: { key: string }) => {
    if (key === 'logout') handleLogout();
    else if (key === 'profile') navigate('/profile');
    else if (key === 'recharge') navigate('/profile');
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider width={180} style={{ background: '#001529' }}>
        <div style={{ height: 64, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 16, fontWeight: 'bold' }}>AI创作平台</div>
        <Menu theme="dark" mode="inline" selectedKeys={[location.pathname]} items={menuItems} onClick={({ key }) => navigate(key)} />
      </Sider>
      <Layout>
        <Header style={{ padding: '0 20px', background: '#fff', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #f0f0f0' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }} onClick={() => navigate('/profile')}>
            <CrownOutlined style={{ color: '#faad14' }} />
            <span>积分: <b style={{ color: '#faad14' }}>850</b></span>
            <span style={{ fontSize: 12, color: '#999', marginLeft: 8 }}>点击充值</span>
          </div>
          <Dropdown menu={{ items: userMenuItems, onClick: handleUserMenuClick }} placement="bottomRight">
            <div style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8 }}>
              <Avatar icon={<UserOutlined />} style={{ background: '#1890ff' }} />
              <span>{user?.username}</span>
            </div>
          </Dropdown>
        </Header>
        <Content style={{ margin: 16, padding: 16, background: '#fff', borderRadius: 8, minHeight: 280, overflow: 'auto' }}><Outlet /></Content>
      </Layout>
    </Layout>
  );
}
