import api from './api.js'

const normalizar = (producto) => ({ ...producto, id: String(producto.id) })

export const listarProductos = () => api.get('/productos').then((r) => r.data.map(normalizar))
export const crearProducto = (producto) => api.post('/productos', producto).then((r) => normalizar(r.data))
export const actualizarProducto = (id, producto) => api.put(`/productos/${id}`, producto).then((r) => normalizar(r.data))
export const eliminarProducto = (id) => api.delete(`/productos/${id}`)
