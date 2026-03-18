import { useEffect, useState } from 'react'
import { Layout, Card, Row, Col, Spin, Alert } from 'antd'
import Sidebar from '../../components/Layout/Sidebar'
import { analisisService } from '../../services/analisisService'
import type { AnalisisFinanciero, AlertaGasto } from '../../types'

const { Content } = Layout
const USER_ID = 99

interface AnalisisPageProps {
  noLeidas: number
  recargar: () => void
}

export default function AnalisisPage({ noLeidas, recargar }: AnalisisPageProps) {
  const [analisis, setAnalisis] = useState<AnalisisFinanciero | null>(null)
  const [alertas, setAlertas] = useState<AlertaGasto[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState('')
  const [windowWidth, setWindowWidth] = useState(typeof window !== 'undefined' ? window.innerWidth : 1200)

  useEffect(() => {
    cargarDatos()

    // Refresca cada 10 segundos automáticamente
    const intervalo = setInterval(() => {
      cargarDatos(true) // silencioso, sin mostrar spinner
    }, 10000)

    const handleResize = () => setWindowWidth(window.innerWidth)
    window.addEventListener('resize', handleResize)

    return () => {
      clearInterval(intervalo)
      window.removeEventListener('resize', handleResize)
    }
  }, [])

  const cargarDatos = async (silencioso = false) => {
    try {
      if (silencioso) {
        setRefreshing(true)
      } else {
        setLoading(true)
      }
      const [analisisData, alertasData] = await Promise.all([
        analisisService.getAnalisis(USER_ID),
        analisisService.getAlertas(USER_ID),
      ])
      setAnalisis(analisisData)
      setAlertas(alertasData)
      setTimeout(() => recargar(), 500)
    } catch {
      setError('Error al cargar el análisis')
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  // Configuración de colores según puntuación - MEJORADO CON COLORES MÁS VIBRANTES
  const getPuntuacionInfo = (score: number) => {
    if (score >= 90) return {
      mensaje: 'Excelente',
      submensaje: 'Tu salud financiera es excelente. ¡Sigue así!',
      color: '#10b981',
      bgColor: 'rgba(16, 185, 129, 0.15)',
      borderColor: 'rgba(16, 185, 129, 0.3)',
      textColor: '#10b981'
    }
    if (score >= 80) return {
      mensaje: 'Bueno',
      submensaje: 'Vas por buen camino. Pequeños ajustes pueden mejorar tu situación.',
      color: '#3b82f6',
      bgColor: 'rgba(59, 130, 246, 0.15)',
      borderColor: 'rgba(59, 130, 246, 0.3)',
      textColor: '#3b82f6'
    }
    if (score >= 70) return {
      mensaje: 'Regular',
      submensaje: 'Buen progreso. Sigue así y alcanzarás tus metas.',
      color: '#f59e0b',
      bgColor: 'rgba(245, 158, 11, 0.15)',
      borderColor: 'rgba(245, 158, 11, 0.3)',
      textColor: '#f59e0b'
    }
    return {
      mensaje: 'Critico',
      submensaje: 'Es momento de hacer cambios en tus hábitos financieros.',
      color: '#ef4444',
      bgColor: 'rgba(239, 68, 68, 0.15)',
      borderColor: 'rgba(239, 68, 68, 0.3)',
      textColor: '#ef4444'
    }
  }

  const colorRiesgo: Record<string, { bg: string; color: string; label: string }> = {
    bajo: { bg: 'rgba(16,185,129,0.15)', color: '#10b981', label: 'Estable' },
    medio: { bg: 'rgba(245,158,11,0.15)', color: '#f59e0b', label: 'Moderado' },
    alto: { bg: 'rgba(239,68,68,0.15)', color: '#ef4444', label: 'Alto' },
  }

  // Iconos SVG para consejos
  const consejoIconos = {
    alerta: (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="#f59e0b" width={20} height={20}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z" />
      </svg>
    ),
    meta: (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="#a855f7" width={20} height={20}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.59 14.37a6 6 0 0 1-5.84 7.38v-4.8m5.84-2.58a14.98 14.98 0 0 0 6.16-12.12A14.98 14.98 0 0 0 9.631 8.41m5.96 5.96a14.926 14.926 0 0 1-5.841 2.58m-.119-8.54a6 6 0 0 0-7.381 5.84h4.8m2.581-5.84a14.927 14.927 0 0 0-2.58 5.84m2.699 2.7c-.103.021-.207.041-.311.06a15.09 15.09 0 0 1-2.448-2.448 14.9 14.9 0 0 1 .06-.312m-2.24 2.39a4.493 4.493 0 0 0-1.757 4.306 4.493 4.493 0 0 0 4.306-1.758M16.5 9a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0Z" />
      </svg>
    ),
    logro: (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="#10b981" width={20} height={20}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v12m-3-2.818.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
      </svg>
    ),
    consejo: (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="#06b6d4" width={20} height={20}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 0 0-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 0 0-16.536-1.84M7.5 14.25 5.106 5.272M6 20.25a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Zm12.75 0a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Z" />
      </svg>
    ),
    impulso: (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="#f43f5e" width={20} height={20}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.362 5.214A8.252 8.252 0 0 1 12 21 8.25 8.25 0 0 1 6.038 7.047 8.287 8.287 0 0 0 9 9.601a8.983 8.983 0 0 1 3.361-6.867 8.21 8.21 0 0 0 3 2.48Z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 18a3.75 3.75 0 0 0 .495-7.468 5.99 5.99 0 0 0-1.925 3.547 5.975 5.975 0 0 1-2.133-1.001A3.75 3.75 0 0 0 12 18Z" />
      </svg>
    )
  }

  // Configuración de consejos con iconos SVG
  const consejoConfig: Record<string, { bg: string; color: string; icon: JSX.Element }> = {
    alerta: {
      bg: 'rgba(245,158,11,0.2)',
      color: '#f59e0b',
      icon: consejoIconos.alerta
    },
    meta: {
      bg: 'rgba(168,85,247,0.2)',
      color: '#a855f7',
      icon: consejoIconos.meta
    },
    logro: {
      bg: 'rgba(16,185,129,0.2)',
      color: '#10b981',
      icon: consejoIconos.logro
    },
    consejo: {
      bg: 'rgba(6,182,212,0.2)',
      color: '#06b6d4',
      icon: consejoIconos.consejo
    },
    impulso: {
      bg: 'rgba(244,63,94,0.2)',
      color: '#f43f5e',
      icon: consejoIconos.impulso
    },
  }

  const score = analisis?.puntuacion_salud ?? 0
  const puntuacionInfo = getPuntuacionInfo(score)
  const radius = 54
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (score / 100) * circumference

  // Iconos SVG para todas las estadísticas
  const icons = {
    tasaAhorro: (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" width={20} height={20}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v12m-3-2.818.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
      </svg>
    ),
    gastosVsPresupuesto: (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" width={20} height={20}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 0 1 3 19.875v-6.75ZM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V8.625ZM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V4.125Z" />
      </svg>
    ),
    consistencia: (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" width={20} height={20}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12c0 1.268-.63 2.39-1.593 3.068a3.745 3.745 0 0 1-1.043 3.296 3.745 3.745 0 0 1-3.296 1.043A3.745 3.745 0 0 1 12 21c-1.268 0-2.39-.63-3.068-1.593a3.746 3.746 0 0 1-3.296-1.043 3.745 3.745 0 0 1-1.043-3.296A3.745 3.745 0 0 1 3 12c0-1.268.63-2.39 1.593-3.068a3.745 3.745 0 0 1 1.043-3.296 3.746 3.746 0 0 1 3.296-1.043A3.746 3.746 0 0 1 12 3c1.268 0 2.39.63 3.068 1.593a3.746 3.746 0 0 1 3.296 1.043 3.746 3.746 0 0 1 1.043 3.296A3.745 3.745 0 0 1 21 12Z" />
      </svg>
    ),
    riesgoBajo: (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" width={20} height={20}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75m-3-7.036A11.959 11.959 0 0 1 3.598 6 11.99 11.99 0 0 0 3 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285Z" />
      </svg>
    ),
    riesgoAlto: (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" width={20} height={20}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z" />
      </svg>
    ),
    notificacion: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#a1a1aa" strokeWidth="2">
        <path d="M18 8C18 6.4087 17.3679 4.88258 16.2426 3.75736C15.1174 2.63214 13.5913 2 12 2C10.4087 2 8.88258 2.63214 7.75736 3.75736C6.63214 4.88258 6 6.4087 6 8C6 15 3 17 3 17H21C21 17 18 15 18 8Z" />
        <path d="M13.73 21C13.5542 21.3031 13.3019 21.5547 12.9982 21.7295C12.6946 21.9044 12.3504 21.9965 12 21.9965C11.6496 21.9965 11.3054 21.9044 11.0018 21.7295C10.6982 21.5547 10.4458 21.3031 10.27 21" />
      </svg>
    ),
    estrella: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#818cf8" strokeWidth="2">
        <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2z" />
      </svg>
    ),
    alertaGasto: (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="#f59e0b" width={24} height={24}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M14.857 17.082a23.848 23.848 0 0 0 5.454-1.31A8.967 8.967 0 0 1 18 9.75V9A6 6 0 0 0 6 9v.75a8.967 8.967 0 0 1-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 0 1-5.714 0m5.714 0a3 3 0 1 1-5.714 0M3.124 7.5A8.969 8.969 0 0 1 5.292 3m13.416 0a8.969 8.969 0 0 1 2.168 4.5" />
      </svg>
    ),
    compraOnline: (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="#ef4444" width={24} height={24}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 0 0-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 0 0-16.536-1.84M7.5 14.25 5.106 5.272M6 20.25a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Zm12.75 0a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Z" />
      </svg>
    ),
    advertencia: (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="#f59e0b" width={windowWidth < 640 ? 22 : 24} height={windowWidth < 640 ? 22 : 24}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z" />
      </svg>
    )
  }

  // Estadísticas para las cards con fondos mejorados
  const stats = [
    {
      label: 'Tasa de Ahorro',
      value: `${analisis?.tasa_ahorro || 0}%`,
      trend: '+5.2%',
      trendUp: true,
      icon: icons.tasaAhorro,
      bgColor: 'rgba(16, 185, 129, 0.15)',
      color: '#10b981',
      iconBg: 'rgba(16, 185, 129, 0.25)'
    },
    {
      label: 'Gastos vs Presupuesto',
      value: `${analisis?.uso_presupuesto || 0}%`,
      trend: '-3.1%',
      trendUp: false,
      icon: icons.gastosVsPresupuesto,
      bgColor: 'rgba(245, 158, 11, 0.15)',
      color: '#f59e0b',
      iconBg: 'rgba(245, 158, 11, 0.25)'
    },
    {
      label: 'Consistencia',
      value: `${analisis?.consistencia || 0}%`,
      trend: '+2.8%',
      trendUp: true,
      icon: icons.consistencia,
      bgColor: 'rgba(59, 130, 246, 0.15)',
      color: '#3b82f6',
      iconBg: 'rgba(59, 130, 246, 0.25)'
    },
    {
      label: 'Riesgo Financiero',
      value: analisis?.nivel_riesgo ? (analisis.nivel_riesgo.charAt(0).toUpperCase() + analisis.nivel_riesgo.slice(1)) : 'Bajo',
      trend: colorRiesgo[analisis?.nivel_riesgo ?? 'bajo']?.label ?? 'Estable',
      isRisk: true,
      bgColor: analisis?.nivel_riesgo === 'bajo' ? 'rgba(16, 185, 129, 0.15)' :
        analisis?.nivel_riesgo === 'medio' ? 'rgba(245, 158, 11, 0.15)' :
          'rgba(239, 68, 68, 0.15)',
      color: analisis?.nivel_riesgo === 'bajo' ? '#10b981' :
        analisis?.nivel_riesgo === 'medio' ? '#f59e0b' :
          '#ef4444',
      iconBg: analisis?.nivel_riesgo === 'bajo' ? 'rgba(16, 185, 129, 0.25)' :
        analisis?.nivel_riesgo === 'medio' ? 'rgba(245, 158, 11, 0.25)' :
          'rgba(239, 68, 68, 0.25)',
      icon: analisis?.nivel_riesgo === 'bajo' ? icons.riesgoBajo : icons.riesgoAlto,
    },
  ]

  const contentPadding = windowWidth < 768 ? '16px 16px' : '32px 40px'
  const statsGridTemplate = windowWidth < 640 ? '1fr' :
    windowWidth < 1024 ? 'repeat(2, 1fr)' :
      'repeat(4, 1fr)'

  return (
    <Layout style={{ minHeight: '100vh', background: '#0a0d14' }}>
      <Sidebar notificacionesNoLeidas={noLeidas} />
      <Layout style={{ background: '#0a0d14' }}>
        <Content style={{ padding: contentPadding, background: '#0a0d14' }}>

          {/* Header con botón de notificaciones */}

          <div style={{
            display: 'flex',
            flexDirection: windowWidth < 640 ? 'column' : 'row',
            alignItems: windowWidth < 640 ? 'flex-start' : 'center',
            justifyContent: 'space-between',
            gap: windowWidth < 640 ? '16px' : '0',
            marginBottom: 32
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <div style={{
                width: windowWidth < 640 ? 44 : 52,
                height: windowWidth < 640 ? 44 : 52,
                borderRadius: 16,
                background: 'linear-gradient(135deg, #a855f7, #7c3aed)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                boxShadow: '0 0 20px rgba(168,85,247,0.4)',
              }}>
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="white" width={windowWidth < 640 ? 32 : 40}
 height={windowWidth < 640 ? 32 : 40}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 3v1.5M4.5 8.25H3m18 0h-1.5M4.5 12H3m18 0h-1.5m-15 3.75H3m18 0h-1.5M8.25 19.5V21M12 3v1.5m0 15V21m3.75-18v1.5m0 15V21m-9-1.5h10.5a2.25 2.25 0 0 0 2.25-2.25V6.75a2.25 2.25 0 0 0-2.25-2.25H6.75A2.25 2.25 0 0 0 4.5 6.75v10.5a2.25 2.25 0 0 0 2.25 2.25Zm.75-12h9v9h-9v-9Z" />
                </svg>
              </div>
              <div>
                <h1 style={{ color: '#f7f8f7', fontSize: windowWidth < 640 ? 24 : 30, margin: 0, fontWeight: 700 }}>
                  Análisis IA
                </h1>
                <p style={{ color: '#555', margin: 0, fontSize: windowWidth < 640 ? 12 : 14 }}>
                  Recomendaciones inteligentes basadas en tus hábitos financieros
                </p>
              </div>
            </div>

            {/* Botón de notificaciones */}
            <a
              href="/notificaciones"
              style={{
                position: 'relative',
                padding: windowWidth < 640 ? '10px' : '12px',
                borderRadius: '12px',
                background: 'rgba(39, 39, 42, 0.5)',
                border: '1px solid rgba(63, 63, 70, 0.5)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                transition: 'all 0.2s',
                textDecoration: 'none',
                alignSelf: windowWidth < 640 ? 'flex-end' : 'auto',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = '#27272a';
                e.currentTarget.style.borderColor = '#52525b';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'rgba(39, 39, 42, 0.5)';
                e.currentTarget.style.borderColor = 'rgba(63, 63, 70, 0.5)';
              }}
            >
              {icons.notificacion}
              {noLeidas > 0 && (
                <span style={{
                  position: 'absolute',
                  top: '-4px',
                  right: '-4px',
                  width: '20px',
                  height: '20px',
                  background: '#ef4444',
                  borderRadius: '50%',
                  fontSize: '10px',
                  fontWeight: 'bold',
                  color: 'white',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}>
                  {noLeidas > 9 ? "9+" : noLeidas}
                </span>
              )}
            </a>
          </div>
          {/* Boton ver historial */}
          {!loading && analisis && (
            <div style={{ textAlign: 'right', marginTop: 32, marginBottom: 24, paddingRight: 4 }}>
              <a href="/historial" style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                padding: '12px 24px',
                borderRadius: 12,
                background: 'linear-gradient(135deg, #00d4ff20, #a855f720)',
                border: '1px solid #00d4ff40',
                color: '#00d4ff',
                textDecoration: 'none',
                fontSize: 15,
                fontWeight: 600,
                transition: 'all 0.2s',
              }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'linear-gradient(135deg, #00d4ff30, #a855f730)'
                  e.currentTarget.style.borderColor = '#00d4ff'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'linear-gradient(135deg, #00d4ff20, #a855f720)'
                  e.currentTarget.style.borderColor = '#00d4ff40'
                }}>
                Ver Historial de Evolución
              </a>
            </div>
          )}

          {loading && (
            <div style={{ textAlign: 'center', padding: 60 }}>
              <Spin size="large" />
            </div>
          )}

          {error && <Alert type="error" message={error} style={{ marginBottom: 24 }} />}

          {!loading && analisis && (
            <>
              {/* Tarjeta de Puntuación - Con color dinámico para Regular */}
              <div style={{
                position: 'relative',
                overflow: 'hidden',
                borderRadius: '24px',
                background: 'linear-gradient(135deg, #0B1E33 0%, #0A2A3A 50%, #0B1E33 100%)',

                padding: windowWidth < 640 ? '24px' : '32px',
                marginBottom: '24px',
                boxShadow: '0 4px 30px rgba(0, 0, 0, 0.5)',
              }}>
                {/* Efectos de fondo con color dinámico */}
                <div style={{
                  position: 'absolute',
                  top: 0,
                  right: 0,
                  width: windowWidth < 640 ? '256px' : '384px',
                  height: windowWidth < 640 ? '256px' : '384px',
                  background: `radial-gradient(circle, ${puntuacionInfo.color}20, transparent 70%)`,
                  borderRadius: '50%',
                  filter: 'blur(64px)',
                  pointerEvents: 'none',
                }} />
                <div style={{
                  position: 'absolute',
                  bottom: 0,
                  left: 0,
                  width: windowWidth < 640 ? '192px' : '256px',
                  height: windowWidth < 640 ? '192px' : '256px',
                  background: `radial-gradient(circle, ${puntuacionInfo.color}20, transparent 70%)`,
                  borderRadius: '50%',
                  filter: 'blur(64px)',
                  pointerEvents: 'none',
                }} />

                <div style={{
                  position: 'relative',
                  display: 'flex',
                  flexDirection: windowWidth < 768 ? 'column' : 'row',
                  alignItems: windowWidth < 768 ? 'center' : 'center',
                  justifyContent: 'space-between',
                  gap: '24px',
                }}>
                  <div style={{
                    flex: 1,
                    textAlign: windowWidth < 768 ? 'center' : 'left',
                    width: '100%'
                  }}>
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      marginBottom: '12px',
                      justifyContent: windowWidth < 768 ? 'center' : 'flex-start'
                    }}>
                      {icons.estrella}
                      <h2 style={{ color: '#fff', margin: 0, fontSize: windowWidth < 640 ? '18px' : '20px', fontWeight: 700 }}>
                        Puntuación de Salud Financiera
                      </h2>
                    </div>
                    <p style={{
                      color: '#a1a1aa',
                      margin: '0 0 24px 0',
                      fontSize: windowWidth < 640 ? '13px' : '14px',
                      maxWidth: '440px',
                      textAlign: windowWidth < 768 ? 'center' : 'left',
                      marginLeft: windowWidth < 768 ? 'auto' : '0',
                      marginRight: windowWidth < 768 ? 'auto' : '0',
                    }}>
                      Análisis en tiempo real de tu situación financiera basado en tus ingresos, gastos y hábitos.
                    </p>

                    {/* Mensaje dinámico con color según puntuación */}
                    <div style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '8px 16px',
                      borderRadius: '12px',
                      border: `1px solid ${puntuacionInfo.borderColor}`,
                      backgroundColor: puntuacionInfo.bgColor,
                      maxWidth: '100%',
                      flexWrap: 'wrap',
                      justifyContent: windowWidth < 768 ? 'center' : 'flex-start',
                    }}>
                      <div style={{
                        width: '8px',
                        height: '8px',
                        borderRadius: '50%',
                        backgroundColor: puntuacionInfo.color,

                      }} />
                      <span style={{ color: puntuacionInfo.color, fontSize: '14px', fontWeight: 500 }}>
                        {puntuacionInfo.submensaje}
                      </span>
                    </div>
                  </div>

                  {/* Círculo de puntuación */}
                  <div style={{
                    position: 'relative',
                    width: windowWidth < 640 ? '150px' : '180px',
                    height: windowWidth < 640 ? '150px' : '180px',
                    flexShrink: 0,
                    marginTop: windowWidth < 768 ? '16px' : '0'
                  }}>
                    <svg width={windowWidth < 640 ? "150" : "180"}
                      height={windowWidth < 640 ? "150" : "180"}
                      viewBox="0 0 140 140"
                      style={{ transform: 'rotate(-90deg)' }}>
                      {/* Track */}
                      <circle
                        cx="70"
                        cy="70"
                        r={radius}
                        fill="none"
                        stroke="rgba(255,255,255,0.1)"
                        strokeWidth="10"
                      />
                      {/* Progress con color dinámico según puntuación */}
                      <circle
                        cx="70"
                        cy="70"
                        r={radius}
                        fill="none"
                        stroke={score < 70 ? "#ef4444" :
                          score < 80 ? "#f59e0b" :
                            score < 90 ? "#3b82f6" :
                              "#10b981"}
                        strokeWidth="10"
                        strokeLinecap="round"
                        strokeDasharray={circumference}
                        strokeDashoffset={offset}
                        style={{ transition: 'stroke-dashoffset 1s ease' }}
                      />
                      <defs>
                        <linearGradient id="scoreGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                          <stop offset="0%" stopColor="#06b6d4" />
                          <stop offset="50%" stopColor="#8b5cf6" />
                          <stop offset="100%" stopColor="#a855f7" />
                        </linearGradient>
                      </defs>
                    </svg>
                    <div style={{
                      position: 'absolute',
                      inset: 0,
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}>
                      <span style={{ color: '#fff', fontSize: windowWidth < 640 ? '28px' : '36px', fontWeight: 700, lineHeight: 1 }}>
                        {score}
                      </span>
                      <span style={{ color: puntuacionInfo.color, fontSize: windowWidth < 640 ? '12px' : '14px', fontWeight: 500, marginTop: '8px' }}>
                        {puntuacionInfo.mensaje}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Estadísticas - Con iconos y fondos mejorados */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: statsGridTemplate,
                gap: '16px',
                marginBottom: '32px',
              }}>
                {stats.map((stat, i) => (
                  <div
                    key={i}
                    style={{
                      position: 'relative',
                      overflow: 'hidden',
                      borderRadius: '20px',
                      background: '#0f1117',
                      border: `1px solid ${stat.color}20`,
                      padding: windowWidth < 640 ? '16px' : '20px',
                      transition: 'all 0.3s ease',
                      cursor: 'default',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = stat.color;
                      e.currentTarget.style.background = '#11131a';
                      e.currentTarget.style.transform = 'translateY(-2px)';
                      e.currentTarget.style.boxShadow = `0 10px 20px ${stat.color}20`;
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = `${stat.color}20`;
                      e.currentTarget.style.background = '#0f1117';
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.boxShadow = 'none';
                    }}
                  >
                    {/* Efecto de brillo */}
                    <div style={{
                      position: 'absolute',
                      top: 0,
                      right: 0,
                      width: '96px',
                      height: '96px',
                      background: `radial-gradient(circle, ${stat.color}10, transparent 70%)`,
                      borderRadius: '50%',
                      filter: 'blur(32px)',
                      opacity: 0,
                      transition: 'opacity 0.3s',
                      pointerEvents: 'none',
                    }} className="group-hover:opacity-100" />

                    <div style={{ position: 'relative' }}>
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        marginBottom: '16px',
                      }}>
                        <div style={{
                          padding: '5px 8px',
                          borderRadius: '14px',
                          background: stat.iconBg || stat.bgColor,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          border: `1px solid ${stat.color}30`,
                        }}>
                          <span style={{ color: stat.color, fontSize: windowWidth < 640 ? '18px' : '20px' }}>
                            {stat.icon}
                          </span>
                        </div>
                        <span style={{
                          fontSize: windowWidth < 640 ? '11px' : '12px',
                          fontWeight: 600,
                          padding: '4px 10px',
                          borderRadius: '20px',
                          background: stat.trendUp ? 'rgba(16,185,129,0.15)' : 'rgba(239,68,68,0.15)',
                          color: stat.trendUp ? '#10b981' : '#ef4444',
                          border: `1px solid ${stat.trendUp ? '#10b98130' : '#ef444430'}`,
                        }}>
                          {stat.trend}
                        </span>
                      </div>
                      <div style={{
                        fontSize: windowWidth < 640 ? '24px' : '28px',
                        fontWeight: 700,
                        color: '#fff',
                        marginBottom: '4px',
                        lineHeight: 1.2
                      }}>
                        {stat.value}
                      </div>
                      <div style={{
                        color: '#9ca3af',
                        fontSize: windowWidth < 640 ? '13px' : '14px',
                        fontWeight: 500
                      }}>
                        {stat.label}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Consejos IA con iconos SVG */}
              {analisis.consejos.length > 0 && (
                <>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
                    <span style={{ color: '#6366f1', fontSize: 20 }}>✦</span>
                    <h2 style={{ color: '#fff', margin: 0, fontSize: windowWidth < 640 ? 18 : 20, fontWeight: 700 }}>
                      Recomendaciones Personalizadas
                    </h2>
                  </div>
                  <Row gutter={[16, 16]}>
                    {analisis.consejos.map((consejo, index) => {
                      // Asignar icono según el tipo de consejo o índice
                      const iconType = consejo.tipo; // usar directamente el tipo del backend


                      const cfg = consejoConfig[iconType] || consejoConfig.ahorro;

                      return (
                        <Col xs={24} sm={24} md={12} lg={12} xl={12} key={consejo.id || index}>
                          <div style={{
                            background: '#0f1117',
                            border: `1px solid ${cfg.color}20`,
                            borderRadius: 16,
                            padding: windowWidth < 640 ? '16px 20px' : '20px 24px',
                            display: 'flex',
                            gap: 16,
                            alignItems: 'flex-start',
                            height: '100%',
                            transition: 'all 0.3s ease',
                          }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.borderColor = cfg.color;
                              e.currentTarget.style.background = '#11131a';
                              e.currentTarget.style.transform = 'translateY(-2px)';
                              e.currentTarget.style.boxShadow = `0 10px 20px ${cfg.color}20`;
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.borderColor = `${cfg.color}20`;
                              e.currentTarget.style.background = '#0f1117';
                              e.currentTarget.style.transform = 'translateY(0)';
                              e.currentTarget.style.boxShadow = 'none';
                            }}>
                            <div style={{
                              width: windowWidth < 640 ? 40 : 44,
                              height: windowWidth < 640 ? 40 : 44,
                              borderRadius: 12,
                              flexShrink: 0,
                              background: cfg.bg,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              border: `1px solid ${cfg.color}30`,
                            }}>
                              {cfg.icon}
                            </div>
                            <div>
                              <h3 style={{ color: cfg.color, margin: '0 0 6px', fontSize: windowWidth < 640 ? 14 : 15, fontWeight: 600 }}>
                                {consejo.titulo || (iconType === 'alerta' ? 'Gastos mayores a tus ingresos' :
                                  iconType === 'meta' ? 'Establece una meta de ahorro' :
                                    iconType === 'consejo' ? 'Reduce gastos innecesarios' :
                                      'Evita compras impulsivas')}
                              </h3>
                              <p style={{ color: '#9ca3af', margin: 0, fontSize: windowWidth < 640 ? 12 : 13, lineHeight: 1.5 }}>
                                {consejo.descripcion || (iconType === 'alerta' ?
                                  'Tus gastos actuales superan tus ingresos mensuales. Esto puede provocar problemas financieros si no se controla.' :
                                  iconType === 'meta' ?
                                    'Comienza con una meta pequeña de ahorro mensual para mejorar tu situación financiera.' :
                                    iconType === 'consejo' ?
                                      'Identifica gastos que no sean esenciales y considera reducirlos para mejorar tu estabilidad financiera.' :
                                      'Antes de realizar una compra, evalúa si realmente es necesaria para evitar gastos innecesarios.')}
                              </p>
                            </div>
                          </div>
                        </Col>
                      );
                    })}
                  </Row>
                </>
              )}

              {/* Alertas de Gasto - Diseño mejorado con SVG */}
              {alertas.length > 0 && (
                <>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    marginTop: windowWidth < 640 ? 24 : 32,
                    marginBottom: 20
                  }}>
                    {icons.advertencia}
                    <h2 style={{
                      color: '#fff',
                      margin: 0,
                      fontSize: windowWidth < 640 ? 18 : 20,
                      fontWeight: 700
                    }}>
                      Alertas de Gasto
                    </h2>
                  </div>

                  <Row gutter={[16, 16]}>
                    {alertas.map((alerta, index) => {
                      // Determinar icono según categoría
                      const esEntretenimiento = alerta.categoria?.toLowerCase().includes('entretenimiento') ||
                        alerta.categoria?.toLowerCase().includes('entretienimiento');
                      const esCompraOnline = alerta.categoria?.toLowerCase().includes('compra');
                      const colorAlerta = esEntretenimiento ? '#f59e0b' :
                        esCompraOnline ? '#ef4444' :
                          '#f59e0b';
                      const bgAlerta = esEntretenimiento ? 'rgba(245, 158, 11, 0.1)' :
                        esCompraOnline ? 'rgba(239, 68, 68, 0.1)' :
                          'rgba(245, 158, 11, 0.1)';

                      return (
                        <Col xs={24} sm={24} md={24} lg={24} xl={24} key={alerta.id || index}>
                          <div style={{
                            background: bgAlerta,
                            border: `1px solid ${colorAlerta}30`,
                            borderRadius: 16,
                            padding: windowWidth < 640 ? '16px' : '20px',
                            display: 'flex',
                            gap: 16,
                            alignItems: 'flex-start',
                            backdropFilter: 'blur(10px)',
                            transition: 'all 0.3s ease',
                          }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.background = esEntretenimiento ? 'rgba(245, 158, 11, 0.15)' :
                                esCompraOnline ? 'rgba(239, 68, 68, 0.15)' :
                                  'rgba(245, 158, 11, 0.15)';
                              e.currentTarget.style.borderColor = colorAlerta;
                              e.currentTarget.style.transform = 'translateY(-2px)';
                              e.currentTarget.style.boxShadow = `0 10px 20px ${colorAlerta}20`;
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.background = bgAlerta;
                              e.currentTarget.style.borderColor = `${colorAlerta}30`;
                              e.currentTarget.style.transform = 'translateY(0)';
                              e.currentTarget.style.boxShadow = 'none';
                            }}>
                            <div style={{
                              width: windowWidth < 640 ? 44 : 48,
                              height: windowWidth < 640 ? 44 : 48,
                              borderRadius: 14,
                              background: esEntretenimiento ? 'rgba(245, 158, 11, 0.2)' :
                                esCompraOnline ? 'rgba(239, 68, 68, 0.2)' :
                                  'rgba(245, 158, 11, 0.2)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              flexShrink: 0,
                              border: `1px solid ${colorAlerta}40`,
                            }}>
                              {esEntretenimiento ? icons.alertaGasto :
                                esCompraOnline ? icons.compraOnline :
                                  icons.alertaGasto}
                            </div>

                            <div style={{ flex: 1 }}>
                              <div style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                marginBottom: 8,
                                flexWrap: 'wrap',
                                gap: 8
                              }}>
                                <h3 style={{
                                  color: '#fff',
                                  margin: 0,
                                  fontSize: windowWidth < 640 ? 15 : 16,
                                  fontWeight: 600
                                }}>
                                  {alerta.categoria || (esEntretenimiento ? 'Entretenimiento' :
                                    esCompraOnline ? 'Compra en línea' :
                                      'Alerta de gasto')}
                                </h3>
                                <span style={{
                                  padding: '4px 10px',
                                  borderRadius: 20,
                                  background: esEntretenimiento ? 'rgba(245, 158, 11, 0.2)' :
                                    esCompraOnline ? 'rgba(239, 68, 68, 0.2)' :
                                      'rgba(245, 158, 11, 0.2)',
                                  color: colorAlerta,
                                  fontSize: 11,
                                  fontWeight: 600,
                                  border: `1px solid ${colorAlerta}30`,
                                }}>
                                  {esEntretenimiento ? 'Alto consumo' :
                                    esCompraOnline ? 'Inusual' :
                                      'Alerta'}
                                </span>
                              </div>

                              <p style={{
                                color: '#d1d5db',
                                margin: '0 0 12px 0',
                                fontSize: windowWidth < 640 ? 13 : 14,
                                lineHeight: 1.5
                              }}>
                                {alerta.mensaje || (esEntretenimiento ?
                                  'Tus gastos en entretenimiento superan el 45% de lo recomendado para tu nivel de ingresos.' :
                                  'Se detectó un aumento considerable en compras en línea durante este mes.')}
                              </p>

                              <div style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 8,
                              }}>
                                <span style={{
                                  width: 6,
                                  height: 6,
                                  borderRadius: '50%',
                                  background: colorAlerta,
                                  boxShadow: `0 0 10px ${colorAlerta}`,
                                }} />
                                <span style={{ color: '#6b7280', fontSize: 12 }}>
                                  {esEntretenimiento ? 'Recomendación: Establecer límite' :
                                    esCompraOnline ? 'Recomendación: Revisar compras' :
                                      'Recomendación: Evaluar gasto'}
                                </span>
                              </div>
                            </div>
                          </div>
                        </Col>
                      );
                    })}
                  </Row>
                </>
              )}
            </>
          )}

          {!loading && !analisis && !error && (
            <Card style={{ background: '#0f1117', border: '1px solid #1e2440', textAlign: 'center', borderRadius: 16 }}>
              <p style={{ color: '#555' }}>No hay análisis disponible aún.</p>
            </Card>


          )
          }


        </Content>
      </Layout>
    </Layout>
  )
}