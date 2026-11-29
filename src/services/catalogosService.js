import apiJava from './apiJava'

function catalogo(ruta) {
  return {
    async listar(params) { return (await apiJava.get(`${ruta}/paginadas`, { params })).data },
    async buscar(texto, limit = 10) { return (await apiJava.get(`${ruta}/buscar`, { params: { texto, limit } })).data },
    async obtener(id) { return (await apiJava.get(`${ruta}/${id}`)).data },
    async crear(datos) { return (await apiJava.post(ruta, datos)).data },
    async editar(id, datos) { return (await apiJava.put(`${ruta}/${id}`, datos)).data },
    async desactivar(id) { await apiJava.delete(`${ruta}/${id}`) },
    async activar(id) { return (await apiJava.patch(`${ruta}/${id}/activar`)).data },
  }
}

export const categoriaService = catalogo('/api/categorias')
export const zonaCoberturaService = catalogo('/api/zonas-cobertura')
