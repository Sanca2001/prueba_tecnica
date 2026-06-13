import { createApp } from 'vue'
import './style.css'
import App from './App.vue'
import router from './router'

// Al iniciar la app, refrescar datos del usuario desde la BD
// Esto permite que cambios de rol en MongoDB se reflejen sin tener que
// cerrar sesión manualmente.
const refreshSession = async () => {
  const token = localStorage.getItem('token')
  if (!token) return

  try {
    const res = await fetch('http://localhost:5000/api/auth/me', {
      headers: { Authorization: `Bearer ${token}` }
    })

    if (res.ok) {
      const data = await res.json()
      // Actualizar token y datos del usuario en localStorage
      localStorage.setItem('token', data.token)
      localStorage.setItem('user', JSON.stringify(data.user))
    } else {
      // Token inválido o expirado — limpiar sesión
      localStorage.removeItem('token')
      localStorage.removeItem('user')
    }
  } catch {
    // Error de red — no cerrar sesión (servidor puede estar apagándose)
  }
}

refreshSession().then(() => {
  const app = createApp(App)
  app.use(router)
  app.mount('#app')
})
