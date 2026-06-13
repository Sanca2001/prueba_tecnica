<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const email = ref('')
const password = ref('')
const error = ref('')

const handleLogin = async () => {
  try {
    const res = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email.value, password: password.value })
    })

    const data = await res.json()

    if (!res.ok) {
      error.value = data.message || 'Error al iniciar sesión'
      return
    }

    localStorage.setItem('token', data.token)
    localStorage.setItem('user', JSON.stringify(data.user))
    
    router.push('/')
  } catch (err) {
    error.value = 'Error de conexión con el servidor'
  }
}
</script>

<template>
  <div class="min-h-screen flex items-center justify-center bg-[#f3f4f8] px-4">
    <div class="bg-white p-8 rounded-xl shadow-xl w-full max-w-md">
      <div class="text-center mb-8">
        <h1 class="text-2xl font-bold text-gray-800">Bienvenido</h1>
        <p class="text-gray-500 text-sm mt-2"> Por favor, introduzca sus datos para iniciar sesión. </p>
      </div>

      <form @submit.prevent="handleLogin" class="space-y-5">
        <div v-if="error" class="bg-red-50 text-red-500 p-3 rounded-md text-sm border border-red-200">
          {{ error }}
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1"> Email </label>
          <input 
            v-model="email" 
            type="email" 
            required
            class="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-purple-400 focus:border-purple-400 outline-none transition-colors"
            placeholder="you@example.com"
          />
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1"> Contraseña </label>
          <input 
            v-model="password" 
            type="password" 
            required
            class="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-purple-400 focus:border-purple-400 outline-none transition-colors"
            placeholder="••••••••"
          />
        </div>

        <button 
          type="submit" 
          class="w-full bg-[#4b4b6b] hover:bg-[#3a3a54] text-white font-medium py-2.5 rounded-md transition-colors mt-2"
        >
          Iniciar Sesion
        </button>
      </form>

      <p class="text-center text-sm text-gray-600 mt-6">
        ¿No tienes cuenta? 
        <router-link to="/register" class="text-purple-600 font-medium hover:underline"> Registrate </router-link>
      </p>
    </div>
  </div>
</template>
