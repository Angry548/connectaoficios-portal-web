import { useEffect, useState } from 'react'
import { Alert, Box, Chip, Paper, TableCell, TableRow, Typography } from '@mui/material'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import service from '../../services/adminPromotionsService'
import usePromotionList from './usePromotionList'
import usePromotionRelations from './usePromotionRelations'
import { PromotionFilters, PromotionTable } from './PromotionComponents'
import { fecha, obtenerMensajeError, precio } from './promotionUtils'

const metodos = { STRIPE_SIMULADO: 'Stripe simulado', TIGO_MONEY_SIMULADO: 'Tigo Money simulado' }
const estados = { APROBADA: 'success', PENDIENTE: 'warning', RECHAZADA: 'error', CANCELADA: 'default' }
const fields = [
  { name: 'metodo', label: 'Método', options: [['', 'Todos'], ...Object.entries(metodos)] },
  { name: 'estado', label: 'Estado', options: [['', 'Todos'], ...Object.keys(estados).map(estado => [estado, estado])] },
  { name: 'fechaDesde', label: 'Desde', type: 'datetime-local' },
  { name: 'fechaHasta', label: 'Hasta', type: 'datetime-local' },
]

function Indicadores({ stats }) {
  const items = [
    ['Ventas simuladas', precio(stats.ventas)],
    ['Comisiones simuladas', precio(stats.comisiones)],
    ['Ingresos simulados totales', precio(stats.total)],
    ['Pagos simulados aprobados', stats.aprobadas],
    ['Pagos simulados pendientes', stats.pendientes],
    ['Promociones activas', stats.promocionesActivas],
  ]
  const periodos = stats.periodos.map(p => ({ ...p, periodo: `${p.anio}-${String(p.mes).padStart(2, '0')}` }))

  return <>
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(3, 1fr)' }, gap: 1.5, mb: 2 }}>
      {items.map(([label, value]) => <Paper key={label} variant="outlined" sx={{ p: 2 }}>
        <Typography variant="body2" color="text.secondary">{label}</Typography>
        <Typography variant="h6" fontWeight={700}>{value}</Typography>
      </Paper>)}
    </Box>
    {periodos.length > 0 && (
      <Paper variant="outlined" sx={{ p: 2, mb: 2 }}>
        <Typography fontWeight={700} sx={{ mb: 1 }}>Ingresos simulados mensuales de promociones aprobadas</Typography>
        <Box sx={{ height: 230 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={periodos} aria-label="Ingresos simulados por mes">
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="periodo" />
              <YAxis />
              <Tooltip formatter={value => precio(value)} />
              <Bar name="Ingresos simulados totales" dataKey="total" fill="#0D9488" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Box>
      </Paper>
    )}
  </>
}

export default function PromotionTransactionsPage() {
  const list = usePromotionList(service.obtenerTransacciones)
  const relations = usePromotionRelations(list.contenido)
  const [stats, setStats] = useState(null)
  const [statsError, setStatsError] = useState('')
  const [revision, setRevision] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    service.obtenerIngresosSimulados({ signal: controller.signal }).then(result => {
      if (controller.signal.aborted) return
      setStats(result)
      setStatsError('')
    }).catch(error => {
      if (!controller.signal.aborted) setStatsError(obtenerMensajeError(error))
    })
    return () => controller.abort()
  }, [revision])

  return <Box>
    <Alert severity="info" sx={{ mb: 2 }}>Los indicadores corresponden a la simulación académica. Los pagos históricos sin identificación de simulación no se incluyen en los ingresos.</Alert>
    {statsError && <Alert severity="error" sx={{ mb: 2 }}>{statsError}</Alert>}
    {stats && <Indicadores stats={stats} />}
    <PromotionFilters fields={fields} onApply={list.apply} disabled={list.loading}
      onRefresh={() => { list.reload(); setRevision(value => value + 1) }} refreshing={list.loading} />
    <PromotionTable list={list} columns={['Trabajador', 'Servicio', 'Plan', 'Referencia', 'Método', 'Precio base', 'Comisión', 'Total', 'Fecha', 'Estado']}>
      {list.contenido.map(t => <TableRow key={t.id} hover>
        <TableCell>{relations.workers[t.trabajadorId] || `Trabajador #${t.trabajadorId}`}</TableCell>
        <TableCell>{t.servicioTitulo || relations.services[t.servicioId] || `Servicio #${t.servicioId}`}</TableCell>
        <TableCell>{t.planNombre || '—'}</TableCell>
        <TableCell sx={{ overflowWrap: 'anywhere', minWidth: 126 }}>{t.referenciaExterna || '—'}</TableCell>
        <TableCell>{metodos[t.metodoSimulado] || (t.simulada ? 'Simulado · pendiente de confirmación' : 'Sin método registrado')}</TableCell>
        <TableCell>{precio(t.precioBase)}</TableCell>
        <TableCell>{precio(t.importeComision)}{t.porcentajeComision != null && ` · ${t.porcentajeComision} %`}</TableCell>
        <TableCell>{t.moneda === 'USD' ? precio(t.monto) : `${t.monto} ${t.moneda || ''}`}</TableCell>
        <TableCell>{fecha(t.fecha)}</TableCell>
        <TableCell><Chip size="small" label={t.estado || '—'} color={estados[t.estado] ?? 'default'} /></TableCell>
      </TableRow>)}
    </PromotionTable>
  </Box>
}
