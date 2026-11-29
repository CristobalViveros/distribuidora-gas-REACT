import { useEffect, useState } from 'react'
import TiendaContext from './tienda.js'
import * as authApi from '../services/authService.js'
import * as productoApi from '../services/productoService.js'

const CLAVE_SESION = 'el-volcan-sesion'

function leerSesion() {
  try {
    return JSON.parse(window.localStorage.getItem(CLAVE_SESION) || 'null')
  } catch {
    return null
  }
}

function aSesion(data) {
  return {
    nombre: data.nombre,
    email: data.email,
    telefono: data.telefono,
    comuna: data.comuna,
    rol: data.rol === 'ADMIN' ? 'admin' : 'cliente',
  }
}

export function TiendaProvider({ children }) {
  const [productos, setProductos] = useState([])
  const [carrito, setCarrito] = useState([])
  const [usuario, setUsuario] = useState(leerSesion)

  useEffect(() => {
    let activo = true
    productoApi.listarProductos()
      .then((lista) => { if (activo) setProductos(lista) })
      .catch(() => {})
    return () => { activo = false }
  }, [])

  async function recargarProductos() {
    setProductos(await productoApi.listarProductos())
  }

  function guardarSesion(sesion) {
    window.localStorage.setItem(CLAVE_SESION, JSON.stringify(sesion))
    setUsuario(sesion)
  }

  async function iniciarSesion(email, password) {
    try {
      const data = await authApi.iniciarSesion(email.trim().toLowerCase(), password)
      const sesion = aSesion(data)
      guardarSesion(sesion)
      return sesion
    } catch (error) {
      if (error.response?.status === 401) {
        return null
      }
      throw error
    }
  }

  async function registrarCuenta({ nombre, email, password, telefono, comuna }) {
    const data = await authApi.registrarUsuario({
      nombre: nombre.trim(),
      email: email.trim().toLowerCase(),
      password,
      telefono,
      comuna,
    })
    guardarSesion(aSesion(data))
  }

  function cerrarSesion() {
    authApi.cerrarSesion()
    window.localStorage.removeItem(CLAVE_SESION)
    setUsuario(null)
  }

  function actualizarPerfil(datos) {
    guardarSesion({ ...usuario, ...datos })
  }

  async function agregarProducto(producto) {
    const datos = { ...producto }
    delete datos.id
    await productoApi.crearProducto(datos)
    await recargarProductos()
  }

  async function actualizarProducto(productoActualizado) {
    await productoApi.actualizarProducto(productoActualizado.id, productoActualizado)
    await recargarProductos()
  }

  async function eliminarProducto(id) {
    await productoApi.eliminarProducto(id)
    await recargarProductos()
    setCarrito((actual) => actual.filter((item) => item.producto.id !== id))
  }

  function agregarAlCarrito(producto, cantidad = 1) {
    setCarrito((actual) => {
      const existente = actual.find((item) => item.producto.id === producto.id)
      if (existente) {
        return actual.map((item) => item.producto.id === producto.id
          ? { ...item, cantidad: item.cantidad + cantidad }
          : item)
      }
      return [...actual, { producto, cantidad }]
    })
  }

  function cambiarCantidad(id, cambio) {
    setCarrito((actual) => actual
      .map((item) => item.producto.id === id
        ? { ...item, cantidad: Math.max(1, item.cantidad + cambio) }
        : item))
  }

  function quitarDelCarrito(id) {
    setCarrito((actual) => actual.filter((item) => item.producto.id !== id))
  }

  function vaciarCarrito() {
    setCarrito([])
  }

  const valor = {
    productos,
    carrito,
    usuario,
    cantidadCarrito: carrito.reduce((total, item) => total + item.cantidad, 0),
    iniciarSesion,
    registrarCuenta,
    cerrarSesion,
    actualizarPerfil,
    agregarProducto,
    actualizarProducto,
    eliminarProducto,
    agregarAlCarrito,
    cambiarCantidad,
    quitarDelCarrito,
    vaciarCarrito,
  }

  return <TiendaContext.Provider value={valor}>{children}</TiendaContext.Provider>
}