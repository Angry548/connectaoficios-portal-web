import { useCallback, useEffect, useState } from 'react'
import { Alert, Box, Button, Chip, CircularProgress, DialogActions, DialogContent, DialogTitle, MenuItem, Snackbar, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TablePagination, TableRow, TextField, Typography } from '@mui/material'
import { AddOutlined, CategoryOutlined, PlaceOutlined } from '@mui/icons-material'
import AdminPageHeader from '../../components/AdminPageHeader'
import AdminFilterCard from '../../components/AdminFilterCard'
import AdminTableCard from '../../components/AdminTableCard'
import AdminDialog from '../../components/AdminDialog'
import ConfirmActionDialog from '../../components/ConfirmActionDialog'
import RowActionsMenu from '../../components/RowActionsMenu'
import { useAuth } from '../../context/AuthContext'
import { categoriaService, zonaCoberturaService } from '../../services/catalogosService'
import getApiErrorMessage from '../../utils/getApiErrorMessage'

const definiciones = {
  categorias: { titulo: 'Categorías', singular: 'categoría', service: categoriaService, icon: <CategoryOutlined />, campos: [{ key: 'nombre', label: 'Nombre', max: 100, required: true }, { key: 'descripcion', label: 'Descripción', max: 255 }] },
  zonas: { titulo: 'Zonas de cobertura', singular: 'zona de cobertura', service: zonaCoberturaService, icon: <PlaceOutlined />, campos: [{ key: 'departamento', label: 'Departamento', max: 100, required: true }, { key: 'municipio', label: 'Municipio', max: 100, required: true }, { key: 'localidad', label: 'Localidad', max: 150 }] },
}
const filtrosIniciales = { texto: '', departamento: '', municipio: '', activo: '' }
const botonPrincipal = { minHeight: 46, borderRadius: 2, px: 2.5, textTransform: 'none', fontWeight: 700, backgroundColor: '#0D9488', boxShadow: 'none', '&:hover': { backgroundColor: '#0F766E', boxShadow: 'none' } }
const aplicarEstilo = { minWidth: 150, minHeight: 44, borderRadius: 2, textTransform: 'none', fontWeight: 700, backgroundColor: '#0D9488', boxShadow: 'none', '&:hover': { backgroundColor: '#0F766E', boxShadow: 'none' } }
const limpiarEstilo = { minWidth: 130, minHeight: 44, borderRadius: 2, textTransform: 'none', fontWeight: 700, borderColor: '#D0D5DD', color: '#475467' }
const actualizarEstilo = { minHeight: 44, textTransform: 'none', fontWeight: 700, color: '#0D9488' }

export default function CatalogosPage({ tipo }) {
  const config = definiciones[tipo]
  const { usuario } = useAuth()
  const principal = usuario?.rol === 'AdministradorPrincipal'
  const [filtros, setFiltros] = useState(filtrosIniciales)
  const [aplicados, setAplicados] = useState(filtros)
  const [page, setPage] = useState(0)
  const [size, setSize] = useState(10)
  const [revision, setRevision] = useState(0)
  const [resultado, setResultado] = useState({ contenido: [], totalElementos: 0 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [mensaje, setMensaje] = useState('')
  const [registro, setRegistro] = useState(null)
  const [form, setForm] = useState(null)
  const [formError, setFormError] = useState('')
  const [confirmacion, setConfirmacion] = useState(null)
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    let vigente = true
    const params = { page, size }
    for (const [key, value] of Object.entries(aplicados)) {
      if (value.trim()) params[key] = key === 'activo' ? value === 'true' : value.trim()
    }
    config.service.listar(params).then((data) => {
      if (!vigente) return
      if (page > 0 && data.contenido.length === 0 && data.totalElementos <= page * size) { setPage(page - 1); return }
      setResultado(data); setError('')
    }).catch((err) => { if (vigente) setError(getApiErrorMessage(err)) }).finally(() => { if (vigente) setLoading(false) })
    return () => { vigente = false }
  }, [config, aplicados, page, size, revision])

  const refrescar = useCallback(() => { setLoading(true); setRevision((n) => n + 1) }, [])
  const cambiarFiltro = (key, value) => setFiltros((actual) => ({ ...actual, [key]: value }))
  const aplicarFiltros = (event) => { event.preventDefault(); setLoading(true); setPage(0); setAplicados({ ...filtros }) }
  const limpiarFiltros = () => { setLoading(true); setFiltros({ ...filtrosIniciales }); setPage(0); setAplicados({ ...filtrosIniciales }) }
  const abrirFormulario = (item = null) => {
    setRegistro(item)
    setForm(Object.fromEntries(config.campos.map(({ key }) => [key, item?.[key] ?? ''])))
    setFormError('')
  }
  const guardar = async (event) => {
    event.preventDefault()
    if (busy) return
    const datos = Object.fromEntries(config.campos.map(({ key }) => [key, form[key].trim()]))
    if (config.campos.some(({ key, required }) => required && !datos[key])) { setFormError('Complete los campos obligatorios.'); return }
    setBusy(true); setFormError('')
    try {
      if (registro) await config.service.editar(registro.id, datos)
      else await config.service.crear(datos)
      setForm(null); setMensaje(`${registro ? 'Actualización' : 'Creación'} completada correctamente.`); refrescar()
    } catch (err) { setFormError(getApiErrorMessage(err)) } finally { setBusy(false) }
  }
  const cambiarEstado = async () => {
    if (busy) return
    setBusy(true); setFormError('')
    try {
      if (confirmacion.activo) await config.service.desactivar(confirmacion.id)
      else await config.service.activar(confirmacion.id)
      setMensaje(confirmacion.activo ? 'Registro desactivado correctamente.' : 'Registro activado correctamente.')
      setConfirmacion(null); refrescar()
    } catch (err) { setFormError(getApiErrorMessage(err)) } finally { setBusy(false) }
  }
  const columns = config.campos

  return <Box>
    <AdminPageHeader title={config.titulo} description={`Consulta y gestión de ${config.titulo.toLowerCase()}.`} icon={config.icon} actions={principal && <Button variant="contained" startIcon={<AddOutlined />} onClick={() => abrirFormulario()} sx={botonPrincipal}>Nueva {config.singular}</Button>} />
    <AdminFilterCard><Typography sx={{ fontSize: 16, fontWeight: 700, mb: 2.5 }}>Buscar y filtrar</Typography><Box component="form" onSubmit={aplicarFiltros}><Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))', lg: tipo === 'zonas' ? 'repeat(4, minmax(0, 1fr))' : 'repeat(2, minmax(0, 1fr))' }, gap: 2 }}>
      <TextField label="Buscar" value={filtros.texto} onChange={(e) => cambiarFiltro('texto', e.target.value)} />
      {tipo === 'zonas' && <><TextField label="Departamento" value={filtros.departamento} onChange={(e) => cambiarFiltro('departamento', e.target.value)} /><TextField label="Municipio" value={filtros.municipio} onChange={(e) => cambiarFiltro('municipio', e.target.value)} /></>}
      <TextField select label="Estado" value={filtros.activo} onChange={(e) => cambiarFiltro('activo', e.target.value)}><MenuItem value="">Todos</MenuItem><MenuItem value="true">Activa</MenuItem><MenuItem value="false">Inactiva</MenuItem></TextField>
    </Box><Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ mt: 2.5 }}><Button type="submit" variant="contained" disabled={loading} sx={aplicarEstilo}>Aplicar filtros</Button><Button type="button" variant="outlined" disabled={loading} onClick={limpiarFiltros} sx={limpiarEstilo}>Limpiar</Button><Button type="button" disabled={loading} onClick={refrescar} sx={actualizarEstilo}>Actualizar</Button></Stack></Box></AdminFilterCard>
    {error && <Alert severity="error" sx={{ mb: 2 }} action={<Button color="inherit" onClick={refrescar}>Reintentar</Button>}>{error}</Alert>}
    <AdminTableCard><TableContainer><Table><TableHead><TableRow><TableCell>ID</TableCell>{columns.map((field) => <TableCell key={field.key}>{field.label}</TableCell>)}<TableCell>Estado</TableCell>{principal && <TableCell align="center">Acciones</TableCell>}</TableRow></TableHead><TableBody>
      {loading ? <TableRow><TableCell colSpan={columns.length + 3} align="center"><CircularProgress size={24} aria-label="Cargando" /></TableCell></TableRow> : resultado.contenido.length === 0 ? <TableRow><TableCell colSpan={columns.length + 3} align="center"><Typography color="text.secondary">{error ? 'No fue posible cargar los registros.' : `No se encontraron ` + config.titulo.toLowerCase() + '.'}</Typography></TableCell></TableRow> : resultado.contenido.map((item) => <TableRow key={item.id}><TableCell>{item.id}</TableCell>{columns.map((field) => <TableCell key={field.key}>{item[field.key] || '—'}</TableCell>)}<TableCell><Chip size="small" label={item.activo ? 'Activa' : 'Inactiva'} color={item.activo ? 'success' : 'default'} /></TableCell>{principal && <TableCell align="center"><RowActionsMenu label={`Acciones ${item.id}`} actions={[{ label: 'Editar', onClick: () => abrirFormulario(item) }, { label: item.activo ? 'Desactivar' : 'Activar', onClick: () => { setFormError(''); setConfirmacion(item) } }]} /></TableCell>}</TableRow>)}
    </TableBody></Table></TableContainer><TablePagination component="div" count={resultado.totalElementos} page={page} rowsPerPage={size} rowsPerPageOptions={[10, 20, 50]} labelRowsPerPage="Filas por página" disabled={loading} onPageChange={(_, value) => { setLoading(true); setPage(value) }} onRowsPerPageChange={(e) => { setLoading(true); setSize(Number(e.target.value)); setPage(0) }} /></AdminTableCard>
    <AdminDialog open={form !== null} onClose={busy ? undefined : () => setForm(null)} fullWidth maxWidth="sm"><Box component="form" onSubmit={guardar}><DialogTitle>{registro ? 'Editar' : 'Nueva'} {config.singular}</DialogTitle><DialogContent><Box sx={{ display: 'grid', gap: 2, mt: 1 }}>{formError && <Alert severity="error">{formError}</Alert>}{form && columns.map((field) => <TextField key={field.key} label={field.label} required={field.required} fullWidth value={form[field.key]} onChange={(e) => setForm({ ...form, [field.key]: e.target.value })} slotProps={{ htmlInput: { maxLength: field.max } }} />)}</Box></DialogContent><DialogActions><Button variant="outlined" disabled={busy} onClick={() => setForm(null)}>Cancelar</Button><Button type="submit" variant="contained" disabled={busy} startIcon={busy ? <CircularProgress size={16} color="inherit" /> : undefined}>Guardar</Button></DialogActions></Box></AdminDialog>
    <ConfirmActionDialog open={Boolean(confirmacion)} title={`${confirmacion?.activo ? 'Desactivar' : 'Activar'} ${config.singular}`} busy={busy} error={formError} onClose={() => setConfirmacion(null)} onConfirm={cambiarEstado} confirmLabel={confirmacion?.activo ? 'Desactivar' : 'Activar'} color={confirmacion?.activo ? 'warning' : 'success'}>{confirmacion?.activo ? '¿Está seguro de que desea desactivar este registro? Su información histórica se conservará.' : '¿Está seguro de que desea activar nuevamente este registro?'}</ConfirmActionDialog>
    <Snackbar open={Boolean(mensaje)} autoHideDuration={4000} onClose={() => setMensaje('')} anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}><Alert severity="success" variant="filled" onClose={() => setMensaje('')}>{mensaje}</Alert></Snackbar>
  </Box>
}
