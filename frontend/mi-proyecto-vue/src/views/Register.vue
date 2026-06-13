<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const form = ref({
  dni: '',
  name: '',
  lastName: '',
  email: '',
  password: ''
})
const error = ref('')

const handleRegister = async () => {
  try {
    const res = await fetch('http://localhost:5000/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form.value)
    })

    const data = await res.json()

    if (!res.ok) {
      error.value = data.message || 'Error al registrarse'
      return
    }

    // Auto-login or redirect to login
    router.push('/login')
  } catch (err) {
    error.value = 'Error de conexión con el servidor'
  }
}
</script>

<template>
  <div class="min-h-screen flex items-center justify-center bg-[#f3f4f8] px-4 py-8">
    <div class="bg-white p-8 rounded-xl shadow-xl w-full max-w-md">
      <div class="text-center mb-8">
        <h1 class="text-2xl font-bold text-gray-800"> Crear cuenta </h1>
        <p class="text-gray-500 text-sm mt-2"> Únete a nosotras para comprar y administrar tus entradas.(femenino) </p>
      </div>

      <form @submit.prevent="handleRegister" class="space-y-4">
        <div v-if="error" class="bg-red-50 text-red-500 p-3 rounded-md text-sm border border-red-200">
          {{ error }}
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">DNI</label>
          <input 
            v-model="form.dni" 
            type="text" 
            required
            class="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-purple-400 focus:border-purple-400 outline-none transition-colors"
            placeholder="Numero de Documento"
          />
        </div>

        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Nombres</label>
            <input 
              v-model="form.name" 
              type="text" 
              required
              class="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-purple-400 focus:border-purple-400 outline-none transition-colors"
              placeholder="Nombre"
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1"> Apellido </label>
            <input 
              v-model="form.lastName" 
              type="text" 
              required
              class="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-purple-400 focus:border-purple-400 outline-none transition-colors"
              placeholder="Apellido"
            />
          </div>
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Email</label>
          <input 
            v-model="form.email" 
            type="email" 
            required
            class="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-purple-400 focus:border-purple-400 outline-none transition-colors"
            placeholder="you@example.com"
          />
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1"> Contraseña </label>
          <input 
            v-model="form.password" 
            type="password" 
            required
            class="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-purple-400 focus:border-purple-400 outline-none transition-colors"
            placeholder="••••••••"
          />
        </div>

        <button 
          type="submit" 
          class="w-full bg-[#4b4b6b] hover:bg-[#3a3a54] text-white font-medium py-2.5 rounded-md transition-colors mt-4"
        >
          Registrarse
        </button>
      </form>

      <p class="text-center text-sm text-gray-600 mt-6">
        ¿Ya tienes cuenta? 
        <router-link to="/login" class="text-purple-600 font-medium hover:underline"> Iniciar Sesion  </router-link>
      </p>
    </div>
  </div>
</template>
