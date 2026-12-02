import { test, expect } from '@playwright/test'

async function preparar(page, rol, tipo) {
  const token = ['eyJhbGciOiJIUzI1NiJ9', btoa(JSON.stringify({ sub: '42', role: rol, exp: Math.floor(Date.now() / 1000) + 3600 })), 'test'].join('.')
  await page.addInitScript(({ token, rol }) => {
    sessionStorage.setItem('adminToken', token)
    sessionStorage.setItem('adminUser', JSON.stringify({ id: 42, nombre: 'Admin', correo: 'admin@example.test', rol }))
  }, { token, rol })
  let items = tipo === 'categorias' ? [{ id: 1, nombre: 'Electricidad', descripcion: 'Instalaciones', activo: true }, { id: 2, nombre: 'Pintura', descripcion: '', activo: false }] : [{ id: 1, departamento: 'San Salvador', municipio: 'Centro', localidad: 'Norte', activo: true }, { id: 2, departamento: 'La Paz', municipio: 'Sur', localidad: '', activo: false }]
  const calls = []
  await page.route(new RegExp(`/api/${tipo}(?:/|\\?|$)`), async (route) => {
    const request = route.request(); const url = new URL(request.url()); calls.push({ method: request.method(), url, data: request.postDataJSON() })
    if (url.pathname.endsWith('/paginadas')) {
      const filtered = items.filter((item) => Object.entries(Object.fromEntries(url.searchParams)).every(([key, value]) => ['page', 'size'].includes(key) || (key === 'texto' ? JSON.stringify(item).toLowerCase().includes(value.toLowerCase()) : String(item[key]).toLowerCase().includes(value.toLowerCase()))))
      return route.fulfill({ json: { contenido: filtered, totalElementos: filtered.length, pagina: 0, tamanio: 10 } })
    }
    const id = Number(url.pathname.match(/\/(\d+)(?:\/activar)?$/)?.[1])
    if (request.method() === 'POST') items.push({ id: 3, ...request.postDataJSON(), activo: true })
    if (request.method() === 'PUT') items = items.map((item) => item.id === id ? { ...item, ...request.postDataJSON() } : item)
    if (request.method() === 'DELETE' || request.method() === 'PATCH') items = items.map((item) => item.id === id ? { ...item, activo: request.method() === 'PATCH' } : item)
    return route.fulfill({ status: request.method() === 'DELETE' ? 204 : 200, json: {} })
  })
  await page.goto(tipo === 'categorias' ? '/catalogos/categorias' : '/catalogos/zonas')
  return calls
}

for (const tipo of ['categorias', 'zonas-cobertura']) {
  const categoria = tipo === 'categorias'
  test(`${tipo}: consulta, filtros y permisos de administrador`, async ({ page }) => {
    const calls = await preparar(page, 'Administrador', tipo)
    await expect(page.getByText('Activa', { exact: true }).first()).toBeVisible()
    await expect(page.getByText('Inactiva', { exact: true }).first()).toBeVisible()
    await expect(page.getByRole('button', { name: /Nueva/ })).toHaveCount(0)
    await expect(page.getByRole('button', { name: /Acciones/ })).toHaveCount(0)
    const iniciales = calls.length
    await page.getByLabel(categoria ? 'Buscar' : 'Departamento').fill(categoria ? 'Pintura' : 'La Paz')
    await page.waitForTimeout(600)
    expect(calls).toHaveLength(iniciales)
    await page.getByRole('button', { name: 'Aplicar filtros' }).click()
    await expect.poll(() => calls.some((c) => c.url.searchParams.get(categoria ? 'texto' : 'departamento') === (categoria ? 'Pintura' : 'La Paz'))).toBe(true)
    await expect(page.getByText(categoria ? 'Pintura' : 'La Paz', { exact: true })).toBeVisible()
    await page.getByRole('button', { name: 'Limpiar' }).click()
    await expect(page.getByLabel(categoria ? 'Buscar' : 'Departamento')).toHaveValue('')
    await expect(page.getByText(categoria ? 'Electricidad' : 'San Salvador', { exact: true }).first()).toBeVisible()
    const antesActualizar = calls.length
    await page.getByRole('button', { name: 'Actualizar' }).click()
    await expect.poll(() => calls.length).toBeGreaterThan(antesActualizar)
    await expect(page.getByRole('button', { name: 'Aplicar filtros' })).toBeEnabled()
    if (!categoria) {
      await page.getByLabel('Municipio').fill('Sur')
      await page.getByLabel('Buscar').fill('Paz')
    }
    await page.getByRole('combobox', { name: 'Estado' }).click()
    await page.getByRole('option', { name: 'Inactiva' }).click()
    await page.getByRole('button', { name: 'Aplicar filtros' }).click()
    await expect.poll(() => calls.some((c) => c.url.searchParams.get('activo') === 'false' && (categoria || (c.url.searchParams.get('municipio') === 'Sur' && c.url.searchParams.get('texto') === 'Paz')))).toBe(true)
    await page.getByRole('button', { name: 'Limpiar' }).click()
    await page.getByRole('combobox', { name: 'Estado' }).click()
    await expect(page.getByRole('option', { name: 'Todos' })).toHaveAttribute('aria-selected', 'true')
    await page.keyboard.press('Escape')
    if (!categoria) await expect(page.getByLabel('Municipio')).toHaveValue('')
  })
  test(`${tipo}: principal crea, edita, desactiva y activa`, async ({ page }) => {
    const calls = await preparar(page, 'AdministradorPrincipal', tipo)
    await page.getByRole('button', { name: /Nueva/ }).click()
    if (categoria) await page.getByRole('dialog').getByRole('textbox', { name: 'Nombre' }).fill('Carpintería')
    else { await page.getByRole('dialog').getByRole('textbox', { name: 'Departamento' }).fill('Santa Ana'); await page.getByRole('dialog').getByRole('textbox', { name: 'Municipio' }).fill('Metapán') }
    await page.getByRole('button', { name: 'Guardar' }).click()
    await expect.poll(() => calls.some((c) => c.method === 'POST')).toBe(true)
    await page.getByRole('button', { name: 'Acciones 1' }).click(); await page.getByRole('menuitem', { name: 'Editar' }).click()
    await page.getByRole('dialog').getByRole('textbox', { name: categoria ? 'Nombre' : 'Municipio' }).fill('Actualizado')
    await page.getByRole('button', { name: 'Guardar' }).click()
    await expect.poll(() => calls.some((c) => c.method === 'PUT')).toBe(true)
    await page.getByRole('button', { name: 'Acciones 1' }).click(); await page.getByRole('menuitem', { name: 'Desactivar' }).click()
    await page.getByRole('dialog').getByRole('button', { name: 'Desactivar' }).click()
    await expect.poll(() => calls.some((c) => c.method === 'DELETE')).toBe(true)
    await expect(page.getByRole('row').filter({ hasText: 'Actualizado' }).getByText('Inactiva')).toBeVisible()
    await page.getByRole('button', { name: 'Acciones 1' }).click(); await page.getByRole('menuitem', { name: 'Activar' }).click()
    await page.getByRole('dialog').getByRole('button', { name: 'Activar' }).click()
    await expect.poll(() => calls.some((c) => c.method === 'PATCH' && c.url.pathname.endsWith('/1/activar'))).toBe(true)
  })
}

test('error de API se muestra sin detalles técnicos', async ({ page }) => {
  await preparar(page, 'Administrador', 'categorias')
  await page.route(/\/api\/categorias\/paginadas/, (route) => route.fulfill({ status: 403, json: {} }))
  await page.getByLabel('Buscar').fill('error')
  await page.getByRole('button', { name: 'Aplicar filtros' }).click()
  await expect(page.getByRole('alert')).toContainText('No tiene permisos para realizar esta acción.')
})
