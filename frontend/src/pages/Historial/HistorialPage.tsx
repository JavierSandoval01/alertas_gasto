import { useEffect, useState } from 'react'
import { Layout, Spin, Card } from 'antd'
import Sidebar from '../../components/Layout/Sidebar'
import { analisisService } from '../../services/analisisService'
import type { AnalisisHistorial } from '../../types'

const { Content } = Layout
const USER_ID = 99

interface HistorialPageProps {
  noLeidas: number
  recargar: () => void
}

const nivelConfig = {
  excelente: { color: '#10b981', label: 'Excelente', bg: 'rgba(16,185,129,0.15)' },
  bueno: { color: '#3b82f6', label: 'Bueno', bg: 'rgba(59,130,246,0.15)' },
  regular: { color: '#f59e0b', label: 'Regular', bg: 'rgba(245,158,11,0.15)' },
  critico: { color: '#ef4444', label: 'Critico', bg: 'rgba(239,68,68,0.15)' },
}

const mesesNombres = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']

export default function HistorialPage({ noLeidas }: HistorialPageProps) {
  const [historial, setHistorial] = useState<AnalisisHistorial[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [anioActual, setAnioActual] = useState(new Date().getFullYear())

  useEffect(() => { cargarHistorial() }, [])

  const cargarHistorial = async () => {
    try {
      setLoading(true)
      const data = await analisisService.getHistorial(USER_ID)
      setHistorial(data.historial || [])
    } catch {
      setError('Error al cargar el historial')
    } finally {
      setLoading(false)
    }
  }

  // Años disponibles
  const aniosDisponibles = [...new Set(historial.map(h => parseInt(h.periodo_mes.split('-')[0])))].sort()
  const anioMin = aniosDisponibles[0] ?? anioActual
  const anioMax = aniosDisponibles[aniosDisponibles.length - 1] ?? anioActual

  // Filtrar por año actual
  const datosMes = historial.filter(h => h.periodo_mes.startsWith(String(anioActual)))

  // Gráfica de líneas SVG
  const W = 900
  const H = 220
  const padL = 48
  const padR = 24
  const padT = 24
  const padB = 40
  const innerW = W - padL - padR
  const innerH = H - padT - padB

  const puntos = datosMes.map((item, i) => {
    const x = padL + (i / (Math.max(datosMes.length - 1, 1))) * innerW
    const y = padT + innerH - (item.puntuacion_salud / 100) * innerH
    return { x, y, item }
  })

  const pathD = puntos.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ')
  const areaD = puntos.length > 0
    ? `${pathD} L ${puntos[puntos.length - 1].x} ${padT + innerH} L ${puntos[0].x} ${padT + innerH} Z`
    : ''

  // Líneas guía horizontales
  const guias = [0, 25, 50, 70, 80, 90, 100]

  return (
    <Layout style={{ minHeight: '100vh', background: '#0a0d14' }}>
      <Sidebar notificacionesNoLeidas={noLeidas} />
      <Layout style={{ background: '#0a0d14' }}>
        <Content style={{ padding: '32px 40px' }}>

          {/* Header */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 32 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <div style={{
                width: 52, height: 52, borderRadius: 16,
                background: 'linear-gradient(135deg, #00d4ff, #0891b2)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                boxShadow: '0 0 20px rgba(0,212,255,0.4)',
              }}>
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="white" width={40} height={40}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 3v11.25A2.25 2.25 0 0 0 6 16.5h2.25M3.75 3h-1.5m1.5 0h16.5m0 0h1.5m-1.5 0v11.25A2.25 2.25 0 0 1 18 16.5h-2.25m-7.5 0h7.5m-7.5 0-1 3m8.5-3 1 3m0 0 .5 1.5m-.5-1.5h-9.5m0 0-.5 1.5m.75-9 3-3 2.148 2.148A12.061 12.061 0 0 1 16.5 7.605" />
                </svg>
              </div>
              <div>
                <h1 style={{ color: '#fff', margin: 0, fontSize: 28, fontWeight: 700 }}>
                  Historial de Evolución
                </h1>
                <p style={{ color: '#555', margin: 0, fontSize: 14 }}>
                  Tu progreso financiero mes a mes
                </p>
              </div>
            </div>
            <a href="/analisis" style={{
              display: 'inline-flex', alignItems: 'center', gap: 8,
              padding: '10px 20px', borderRadius: 12,
              background: 'rgba(39,39,42,0.5)',
              border: '1px solid rgba(63,63,70,0.5)',
              color: '#a1a1aa', textDecoration: 'none', fontSize: 14,
            }}>
              ← Volver a Análisis
            </a>
          </div>

          {loading && <div style={{ textAlign: 'center', padding: 60 }}><Spin size="large" /></div>}
          {error && <p style={{ color: '#ef4444', textAlign: 'center' }}>{error}</p>}

          {!loading && historial.length > 0 && (
            <>
              {/* Navegacion por año */}
              <div style={{
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                gap: 24, marginBottom: 24,
              }}>
                <button
                  onClick={() => setAnioActual(a => a - 1)}
                  disabled={anioActual <= anioMin}
                  style={{
                    width: 40, height: 40, borderRadius: 10,
                    background: anioActual <= anioMin ? '#1a1f35' : 'rgba(0,212,255,0.15)',
                    border: `1px solid ${anioActual <= anioMin ? '#1f2235' : '#00d4ff40'}`,
                    color: anioActual <= anioMin ? '#444' : '#00d4ff',
                    fontSize: 18, cursor: anioActual <= anioMin ? 'not-allowed' : 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}
                >‹</button>

                <div style={{ textAlign: 'center' }}>
                  <span style={{ color: '#fff', fontSize: 28, fontWeight: 700 }}>{anioActual}</span>
                  <div style={{ color: '#555', fontSize: 12, marginTop: 2 }}>
                    {datosMes.length} mes{datosMes.length !== 1 ? 'es' : ''} registrado{datosMes.length !== 1 ? 's' : ''}
                  </div>
                </div>

                <button
                  onClick={() => setAnioActual(a => a + 1)}
                  disabled={anioActual >= anioMax}
                  style={{
                    width: 40, height: 40, borderRadius: 10,
                    background: anioActual >= anioMax ? '#1a1f35' : 'rgba(0,212,255,0.15)',
                    border: `1px solid ${anioActual >= anioMax ? '#1f2235' : '#00d4ff40'}`,
                    color: anioActual >= anioMax ? '#444' : '#00d4ff',
                    fontSize: 18, cursor: anioActual >= anioMax ? 'not-allowed' : 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}
                >›</button>
              </div>

              {/* Grafica de lineas */}
              <div style={{
                background: '#0f1117', border: '1px solid #1e2440',
                borderRadius: 20, padding: '32px', marginBottom: 24,
              }}>
                <h2 style={{ color: '#fff', margin: '0 0 24px', fontSize: 18, fontWeight: 700 }}>
                  ✦ Puntuación de Salud — {anioActual}
                </h2>

                {datosMes.length === 0 ? (
                  <p style={{ color: '#555', textAlign: 'center', padding: '40px 0' }}>
                    No hay datos para {anioActual}
                  </p>
                ) : (
                  <div style={{ overflowX: 'auto' }}>
                    <svg width="100%" viewBox={`0 0 ${W} ${H}`} style={{ minWidth: 600 }}>
                      <defs>
                        <linearGradient id="lineGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#00d4ff" stopOpacity="0.3" />
                          <stop offset="100%" stopColor="#00d4ff" stopOpacity="0" />
                        </linearGradient>
                      </defs>

                      {/* Lineas guia */}
                      {guias.map(g => {
                        const y = padT + innerH - (g / 100) * innerH
                        const esNivel = [70, 80, 90].includes(g)
                        return (
                          <g key={g}>
                            <line
                              x1={padL} y1={y} x2={W - padR} y2={y}
                              stroke={esNivel ? '#ffffff15' : '#ffffff08'}
                              strokeWidth={esNivel ? 1 : 0.5}
                              strokeDasharray={esNivel ? '4 4' : ''}
                            />
                            <text x={padL - 8} y={y + 4} fill="#4b5563" fontSize={10} textAnchor="end">
                              {g}
                            </text>
                            {esNivel && (
                              <text x={W - padR + 4} y={y + 4} fill="#4b5563" fontSize={9}>
                                {g === 70 ? 'Regular' : g === 80 ? 'Bueno' : 'Excelente'}
                              </text>
                            )}
                          </g>
                        )
                      })}

                      {/* Area bajo la linea */}
                      {areaD && (
                        <path d={areaD} fill="url(#lineGrad)" />
                      )}

                      {/* Linea principal */}
                      {pathD && (
                        <path
                          d={pathD}
                          fill="none"
                          stroke="#00d4ff"
                          strokeWidth={2.5}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      )}

                      {/* Puntos */}
                      {puntos.map((p, i) => {
                        const cfg = nivelConfig[p.item.nivel_color] || nivelConfig.critico
                        const mes = parseInt(p.item.periodo_mes.split('-')[1]) - 1
                        return (
                          <g key={i}>
                            {/* Circulo exterior */}
                            <circle cx={p.x} cy={p.y} r={7} fill={cfg.color} opacity={0.2} />
                            {/* Circulo interior */}
                            <circle cx={p.x} cy={p.y} r={4} fill={cfg.color} />
                            {/* Etiqueta mes */}
                            <text x={p.x} y={H - 8} fill="#6b7280" fontSize={11} textAnchor="middle">
                              {mesesNombres[mes]}
                            </text>
                            {/* Puntuacion encima */}
                            <text x={p.x} y={p.y - 12} fill={cfg.color} fontSize={11} textAnchor="middle" fontWeight="bold">
                              {p.item.puntuacion_salud}
                            </text>
                          </g>
                        )
                      })}
                    </svg>
                  </div>
                )}
              </div>

              {/* Tabla detalle del año */}
              <div style={{
                background: '#0f1117', border: '1px solid #1e2440',
                borderRadius: 20, overflow: 'hidden',
              }}>
                <div style={{ padding: '24px 32px 16px' }}>
                  <h2 style={{ color: '#fff', margin: 0, fontSize: 18, fontWeight: 700 }}>
                    ✦ Detalle por Mes — {anioActual}
                  </h2>
                </div>

                {/* Header */}
                <div style={{
                  display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr 1fr 1fr',
                  padding: '12px 32px',
                  background: '#0a0d14',
                  borderTop: '1px solid #1e2440',
                  borderBottom: '1px solid #1e2440',
                }}>
                  {['Mes', 'Ingresos', 'Gastos', 'Balance', 'Puntuacion', 'Nivel'].map(h => (
                    <span key={h} style={{ color: '#6b7280', fontSize: 12, fontWeight: 600 }}>{h}</span>
                  ))}
                </div>

                {datosMes.length === 0 ? (
                  <p style={{ color: '#555', textAlign: 'center', padding: '32px' }}>
                    No hay datos para {anioActual}
                  </p>
                ) : (
                  datosMes.map((item, i) => {
                    const cfg = nivelConfig[item.nivel_color] || nivelConfig.critico
                    const mes = parseInt(item.periodo_mes.split('-')[1]) - 1
                    return (
                      <div key={item.id} style={{
                        display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr 1fr 1fr',
                        padding: '16px 32px',
                        background: i % 2 === 0 ? '#0f1117' : '#0a1020',
                        borderBottom: '1px solid #1e244020',
                        alignItems: 'center',
                      }}>
                        <span style={{ color: '#fff', fontWeight: 600 }}>
                          {mesesNombres[mes]}
                        </span>
                        <span style={{ color: '#10b981' }}>${item.total_ingresos.toLocaleString()}</span>
                        <span style={{ color: '#ef4444' }}>${item.total_gastos.toLocaleString()}</span>
                        <span style={{ color: item.balance >= 0 ? '#10b981' : '#ef4444' }}>
                          {item.balance >= 0 ? '+' : ''}${item.balance.toLocaleString()}
                        </span>
                        <span style={{ color: cfg.color, fontWeight: 700 }}>{item.puntuacion_salud}</span>
                        <span style={{
                          display: 'inline-block', padding: '4px 10px', borderRadius: 20,
                          background: cfg.bg, color: cfg.color,
                          fontSize: 12, fontWeight: 600, width: 'fit-content',
                        }}>
                          {cfg.label}
                        </span>
                      </div>
                    )
                  })
                )}
              </div>
            </>
          )}

          {!loading && historial.length === 0 && !error && (
            <Card style={{ background: '#0f1117', border: '1px solid #1e2440', textAlign: 'center', borderRadius: 16 }}>
              <p style={{ color: '#555' }}>No hay historial disponible aún.</p>
            </Card>
          )}

        </Content>
      </Layout>
    </Layout>
  )
}