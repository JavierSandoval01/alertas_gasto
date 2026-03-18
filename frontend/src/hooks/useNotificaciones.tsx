import { useState, useEffect, useRef } from 'react'
import { notification } from 'antd'
import { notificacionesService } from '../services/notificacionesService'

const USER_ID = 99

export function useNotificaciones() {
  const [noLeidas, setNoLeidas] = useState<number>(0)
  const prevNoLeidas = useRef<number>(0)
  const primeraVez = useRef<boolean>(true)

  const cargar = async () => {
    try {
      const data = await notificacionesService.getNotificaciones(USER_ID)
      const nuevas = data.total_no_leidas
      const ultima = data.notificaciones[0]

      if (!primeraVez.current && nuevas > prevNoLeidas.current) {
        notification.open({
          message: (
            <span style={{ color: '#fff', fontWeight: 600, fontSize: 15 }}>
              {ultima?.titulo ?? '🔔 Nueva notificación'}
            </span>
          ),
          description: (
            <span style={{ color: '#6366f1', fontSize: 12, fontWeight: 500 }}>
              Toca para ver → Notificaciones
            </span>
          ),
          placement: 'topRight',
          duration: 4,
          closable: false,
          className: 'notif-toast',
          onClick: () => window.location.href = '/notificaciones',
          style: {
            background: 'linear-gradient(135deg, #0f1628 0%, #1a1040 100%)',
            border: '1.5px solid transparent',
            borderRadius: 14,
            backgroundClip: 'padding-box',
            boxShadow: '0 0 0 1.5px #6366f1, 0 0 24px rgba(99,102,241,0.25), 0 8px 32px rgba(0,0,0,0.4)',
            padding: '14px 18px',
            cursor: 'pointer',
          },
          icon: (
            <div style={{
              width: 36,
              height: 36,
              borderRadius: 10,
              background: 'linear-gradient(135deg, #6366f1, #a855f7)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 18,
              boxShadow: '0 0 12px rgba(168,85,247,0.4)',
            }}>
              🔔
            </div>
          ),
        })
      }

      primeraVez.current = false
      prevNoLeidas.current = nuevas
      setNoLeidas(nuevas)
    } catch (e) {}
  }

  useEffect(() => {
    cargar()
    const interval = setInterval(cargar, 5000)
    return () => clearInterval(interval)
  }, [])

  return { noLeidas, recargar: cargar }
}