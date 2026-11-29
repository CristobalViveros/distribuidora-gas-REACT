import api from './api.js'

export async function iniciarSesion(email, password) {
  const { data } = await api.post('/auth/login', { email, password })
  localStorage.setItem('token', data.token)
  return data
}

export async function registrarUsuario({ nombre, email, password, telefono, comuna }) {
  const { data } = await api.post('/auth/registro', { nombre, email, password, telefono, comuna })
  localStorage.setItem('token', data.token)
  return data
}

export function cerrarSesion() {
  localStorage.removeItem('token')
}