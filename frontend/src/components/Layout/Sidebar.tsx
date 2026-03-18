import { Layout, Menu } from 'antd'
import {
  DashboardOutlined,
  SwapOutlined,
  BulbOutlined,
  UserOutlined,
  BellOutlined,
} from '@ant-design/icons'
import { useNavigate, useLocation } from 'react-router-dom'

const { Sider } = Layout

interface SidebarProps {
  notificacionesNoLeidas?: number
}

export default function Sidebar({ notificacionesNoLeidas = 0 }: SidebarProps) {
  const navigate = useNavigate()
  const location = useLocation()

  const items = [
    {
      key: '/dashboard',
      icon: <DashboardOutlined />,
      label: 'Dashboard',
    },
    {
      key: '/transacciones',
      icon: <SwapOutlined />,
      label: 'Transacciones',
    },
    {
      key: '/analisis',
      icon: <BulbOutlined />,
      label: 'Análisis IA',
    },
    {
      key: '/perfil',
      icon: <UserOutlined />,
      label: 'Perfil',
    },
    {
      key: '/notificaciones',
      icon: <BellOutlined />,
      label: (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingRight: 8 }}>
          <span>Notificaciones</span>
          {notificacionesNoLeidas > 0 && (
            <span style={{
              backgroundColor: '#ef4444',
              color: '#fff',
              fontSize: 11,
              fontWeight: 700,
              borderRadius: '50%',
              minWidth: 20,
              height: 20,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '0 5px',
              lineHeight: 1,
            }}>
              {notificacionesNoLeidas > 99 ? '99+' : notificacionesNoLeidas}
            </span>
          )}
        </div>
      ),
    },
  ]

  return (
    <Sider
      width={220}
      style={{
        background: '#0f1117',
        minHeight: '100vh',
        borderRight: '1px solid #1f2235',
      }}
    >
      {/* Logo */}
      <div style={{
        padding: '24px 16px',
        borderBottom: '1px solid #1f2235',
      }}>
        <h2 style={{ color: '#00d4ff', margin: 0, fontSize: 22, fontWeight: 'bold' }}>
          SaveSmart
        </h2>
        <p style={{ color: '#666', margin: 0, fontSize: 12 }}>
          Tu futuro financiero
        </p>
      </div>

      <Menu
        mode="inline"
        selectedKeys={[location.pathname]}
        onClick={({ key }) => navigate(key)}
        items={items}
        style={{ background: '#0f1117', border: 'none', marginTop: 16 }}
        theme="dark"
      />
    </Sider>
  )
}