import { useEffect, useState } from 'react'
import { Layout, Card, Button, Tag, Spin, Alert, Modal, message } from 'antd'
import {
  BellOutlined,
  TrophyOutlined,
  WarningOutlined,
  AimOutlined,
  ClockCircleOutlined,
  ThunderboltOutlined,
  BarChartOutlined,
  CheckOutlined,
  DeleteOutlined,
  SmileOutlined,
  ExclamationCircleOutlined,
} from '@ant-design/icons'
import Sidebar from '../../components/Layout/Sidebar'
import { notificacionesService } from '../../services/notificacionesService'
import type { Notificacion } from '../../types'
import axios from 'axios'

const { Content } = Layout
const { confirm } = Modal
const USER_ID = 99

interface NotificacionesPageProps {
  noLeidas: number
  recargar: () => void
}

const iconosPorTipo = {
  logro:        <TrophyOutlined style={{ color: '#00d4ff' }} />,
  alerta:       <WarningOutlined style={{ color: '#faad14' }} />,
  meta:         <AimOutlined style={{ color: '#a855f7' }} />,
  recordatorio: <ClockCircleOutlined style={{ color: '#8b5cf6' }} />,
  racha:        <ThunderboltOutlined style={{ color: '#00d4ff' }} />,
  analisis:     <BarChartOutlined style={{ color: '#10b981' }} />,
}

const tiempoRelativo = (fecha: string) => {
  const diff = Date.now() - new Date(fecha).getTime()
  const mins = Math.floor(diff / 60000)
  const horas = Math.floor(mins / 60)
  const dias = Math.floor(horas / 24)
  
  if (dias > 0) return `Hace ${dias} día${dias > 1 ? 's' : ''}`
  if (horas > 0) return `Hace ${horas} hora${horas > 1 ? 's' : ''}`
  if (mins > 0) return `Hace ${mins} minuto${mins > 1 ? 's' : ''}`
  return 'Justo ahora'
}

export default function NotificacionesPage({ noLeidas, recargar }: NotificacionesPageProps) {
  const [notificaciones, setNotificaciones] = useState<Notificacion[]>([])
  const [filtro, setFiltro] = useState<'todas' | 'no_leidas'>('todas')
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false) 
  const cargarNotificaciones = async (silencioso = false) => {
    try {
      if (silencioso) {
        setRefreshing(true)
      } else {
        setLoading(true)
      }
      const data = await notificacionesService.getNotificaciones(USER_ID)
      setNotificaciones(data.notificaciones || [])
    } catch (err) {
      setError('Error al cargar notificaciones')
      console.error('Error cargando notificaciones:', err)
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }
  const [error, setError] = useState('')
  const [limpiando, setLimpiando] = useState(false)

  useEffect(() => {
    cargarNotificaciones()
    
    const intervalo = setInterval(() => {
        cargarNotificaciones(true)
    }, 10000)
    
    return () => clearInterval(intervalo)
}, [])

  const marcarLeida = async (id: number) => {
    try {
      await notificacionesService.marcarLeida(id)
      setNotificaciones(prev =>
        prev.map(n => n.id === id ? { ...n, leida: true } : n)
      )
      recargar()
      message.success('Notificación marcada como leída')
    } catch (error) {
      message.error('Error al marcar como leída')
      console.error('Error:', error)
    }
  }

  const marcarTodasLeidas = async () => {
    try {
      await notificacionesService.marcarTodasLeidas(USER_ID)
      setNotificaciones(prev => prev.map(n => ({ ...n, leida: true })))
      recargar()
      message.success('Todas las notificaciones fueron marcadas como leídas')
    } catch (error) {
      message.error('Error al marcar todas como leídas')
      console.error('Error:', error)
    }
  }

  const limpiarTodas = () => {
    if (notificaciones.length === 0) {
      message.info('No hay notificaciones para limpiar')
      return
    }

    confirm({
      title: '¿Limpiar todas las notificaciones?',
      icon: <ExclamationCircleOutlined style={{ color: '#ff4d4f' }} />,
      content: 'Esta acción eliminará permanentemente todas tus notificaciones. ¿Estás seguro?',
      okText: 'Sí, limpiar todo',
      okType: 'danger',
      cancelText: 'Cancelar',
      centered: true,
      onOk: async () => {
        try {
          setLimpiando(true)
          console.log('Iniciando limpieza de notificaciones...')
          
          const resultado = await notificacionesService.limpiarTodas(USER_ID)
          console.log('Resultado de limpieza:', resultado)
          
          setNotificaciones([])
          recargar()
          message.success('Todas las notificaciones fueron eliminadas')
        } catch (error) {
          console.error('Error completo en limpieza:', error)
          
          // Mostrar mensaje más específico si es posible
          if (axios.isAxiosError(error)) {
            if (error.response?.status === 404) {
              message.error('El endpoint de limpieza no existe en el servidor')
            } else if (error.response?.status === 500) {
              message.error('Error interno del servidor al limpiar notificaciones')
            } else {
              message.error(`Error ${error.response?.status || 'desconocido'} al limpiar notificaciones`)
            }
          } else {
            message.error('Error al conectar con el servidor')
          }
        } finally {
          setLimpiando(false)
        }
      },
    })
  }

  const eliminarNotificacion = async (id: number, e: React.MouseEvent) => {
    e.stopPropagation()
    
    confirm({
      title: '¿Eliminar notificación?',
      icon: <ExclamationCircleOutlined style={{ color: '#ff4d4f' }} />,
      content: 'Esta acción no se puede deshacer.',
      okText: 'Sí, eliminar',
      okType: 'danger',
      cancelText: 'Cancelar',
      centered: true,
      onOk: async () => {
        try {
          console.log('Eliminando notificación ID:', id)
          
          const resultado = await notificacionesService.eliminarNotificacion(id)
          console.log('Resultado de eliminación:', resultado)
          
          setNotificaciones(prev => prev.filter(n => n.id !== id))
          recargar()
          message.success('Notificación eliminada')
        } catch (error) {
          console.error('Error eliminando notificación:', error)
          
          if (axios.isAxiosError(error)) {
            if (error.response?.status === 404) {
              message.error('La notificación ya no existe o el endpoint no está disponible')
            } else {
              message.error(`Error ${error.response?.status || 'desconocido'} al eliminar`)
            }
          } else {
            message.error('Error al eliminar notificación')
          }
        }
      },
    })
  }

  const notificacionesFiltradas = filtro === 'no_leidas'
    ? notificaciones.filter(n => !n.leida)
    : notificaciones

  const noLeidasLocal = notificaciones.filter(n => !n.leida).length

  return (
    <Layout style={{ minHeight: '100vh', background: '#0f1117' }}>
      <Sidebar notificacionesNoLeidas={noLeidas} />
      <Content style={{ padding: '32px', background: '#0f1117' }}>

        {/* Header */}
        <div style={{ marginBottom: 32 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
            <BellOutlined style={{ fontSize: 28, color: '#00d4ff' }} />
            <h1 style={{ color: '#fff', fontSize: 32, margin: 0, fontWeight: 600 }}>
              Notificaciones
            </h1>
          </div>
          <p style={{ color: '#888', fontSize: 16, margin: 0 }}>
            Tienes <span style={{ color: '#00d4ff', fontWeight: 600 }}>{noLeidasLocal}</span> notificaciones sin leer
          </p>
        </div>

        {/* Barra de filtros y acciones */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 24,
          background: '#1a1f35',
          borderRadius: 12,
          padding: '8px 12px',
          border: '1px solid #1f2235',
        }}>
          {/* Filtros */}
          <div style={{ display: 'flex', gap: 4 }}>
            <Button
              onClick={() => setFiltro('todas')}
              type="text"
              style={{
                color: filtro === 'todas' ? '#00d4ff' : '#888',
                fontWeight: filtro === 'todas' ? 600 : 400,
                borderBottom: filtro === 'todas' ? '2px solid #00d4ff' : 'none',
                borderRadius: 0,
                padding: '8px 16px',
              }}
            >
              Todas ({notificaciones.length})
            </Button>
            <Button
              onClick={() => setFiltro('no_leidas')}
              type="text"
              style={{
                color: filtro === 'no_leidas' ? '#00d4ff' : '#888',
                fontWeight: filtro === 'no_leidas' ? 600 : 400,
                borderBottom: filtro === 'no_leidas' ? '2px solid #00d4ff' : 'none',
                borderRadius: 0,
                padding: '8px 16px',
              }}
            >
              Sin leer
              {noLeidasLocal > 0 && (
                <span style={{
                  background: '#00d4ff',
                  color: '#000',
                  fontSize: 12,
                  fontWeight: 600,
                  padding: '2px 8px',
                  borderRadius: 20,
                  marginLeft: 8,
                }}>
                  {noLeidasLocal}
                </span>
              )}
            </Button>
          </div>

          {/* Acciones */}
          <div style={{ display: 'flex', gap: 8 }}>
            <Button
              icon={<CheckOutlined />}
              onClick={marcarTodasLeidas}
              disabled={noLeidasLocal === 0 || limpiando}
              style={{
                background: 'transparent',
                border: '1px solid #1f2235',
                color: noLeidasLocal === 0 ? '#555' : '#fff',
              }}
            >
              Marcar todas
            </Button>
            <Button
              icon={<DeleteOutlined />}
              onClick={limpiarTodas}
              disabled={notificaciones.length === 0 || limpiando}
              loading={limpiando}
              style={{
                background: 'transparent',
                border: '1px solid #1f2235',
                color: notificaciones.length === 0 ? '#555' : '#ff4d4f',
              }}
            >
              Limpiar
            </Button>
          </div>
        </div>

        {loading && (
          <div style={{ textAlign: 'center', padding: 60 }}>
            <Spin size="large" />
          </div>
        )}

        {error && (
          <Alert type="error" message={error} style={{ marginBottom: 24 }} />
        )}

        {/* Lista de notificaciones */}
        {!loading && (
          <>
            {notificacionesFiltradas.length > 0 ? (
              notificacionesFiltradas.map(notif => (
                <Card
                  key={notif.id}
                  onClick={() => !notif.leida && marcarLeida(notif.id)}
                  style={{
                    background: notif.leida ? '#0f1117' : '#1a1f35',
                    border: notif.leida ? '1px solid #1f2235' : '1px solid #2a3a5c',
                    marginBottom: 12,
                    cursor: notif.leida ? 'default' : 'pointer',
                    transition: 'all 0.2s',
                  }}
                  hoverable={!notif.leida}
                  bodyStyle={{ padding: '16px 20px' }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start', flex: 1 }}>
                      <div style={{
                        width: 44, height: 44, borderRadius: '50%',
                        background: notif.leida ? '#1a1f35' : '#0f1117',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: 20, flexShrink: 0,
                        border: !notif.leida ? '1px solid #2a3a5c' : 'none',
                      }}>
                        {iconosPorTipo[notif.tipo]}
                      </div>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                          <h3 style={{ 
                            color: '#fff', 
                            margin: 0, 
                            fontSize: 16, 
                            fontWeight: notif.leida ? 400 : 600 
                          }}>
                            {notif.titulo}
                          </h3>
                          {!notif.leida && (
                            <Tag color="blue" style={{ 
                              margin: 0, 
                              fontSize: 10, 
                              borderRadius: 12,
                              background: '#00d4ff20',
                              border: '1px solid #00d4ff40',
                              color: '#00d4ff'
                            }}>
                              Nuevo
                            </Tag>
                          )}
                        </div>
                        <p style={{ color: '#aaa', margin: 0, fontSize: 14 }}>
                          {notif.mensaje}
                        </p>
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <span style={{ color: '#666', fontSize: 12 }}>
                        {tiempoRelativo(notif.created_at)}
                      </span>
                      <Button
                        icon={<DeleteOutlined />}
                        size="small"
                        onClick={(e) => eliminarNotificacion(notif.id, e)}
                        style={{
                          background: 'transparent',
                          border: 'none',
                          color: '#ff4d4f',
                          opacity: 0.5,
                          transition: 'opacity 0.2s',
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.opacity = '1'}
                        onMouseLeave={(e) => e.currentTarget.style.opacity = '0.5'}
                      />
                    </div>
                  </div>
                </Card>
              ))
            ) : (
              <Card style={{ 
                background: '#1a1f35', 
                border: '1px solid #1f2235', 
                textAlign: 'center',
                padding: '48px 24px',
                borderRadius: 16,
              }}>
                {filtro === 'no_leidas' ? (
                  <>
                    <div style={{
                      width: 80,
                      height: 80,
                      borderRadius: '50%',
                      background: '#00d4ff10',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      margin: '0 auto 20px',
                      border: '2px solid #00d4ff30',
                    }}>
                      <SmileOutlined style={{ fontSize: 40, color: '#00d4ff' }} />
                    </div>
                    <h2 style={{ color: '#fff', fontSize: 24, margin: '0 0 8px', fontWeight: 600 }}>
                      ¡Todo al día!
                    </h2>
                    <p style={{ color: '#aaa', fontSize: 16, margin: '0 0 24px' }}>
                      No tienes notificaciones pendientes por leer. Excelente trabajo.
                    </p>
                    <Button
                      onClick={() => setFiltro('todas')}
                      style={{
                        background: 'transparent',
                        border: '1px solid #00d4ff',
                        color: '#00d4ff',
                      }}
                    >
                      Ver todas
                    </Button>
                  </>
                ) : (
                  <>
                    <BellOutlined style={{ fontSize: 48, color: '#333', marginBottom: 16 }} />
                    <p style={{ color: '#666', fontSize: 16, margin: 0 }}>
                      No hay notificaciones
                    </p>
                  </>
                )}
              </Card>
            )}
          </>
        )}
      </Content>
    </Layout>
  )
}