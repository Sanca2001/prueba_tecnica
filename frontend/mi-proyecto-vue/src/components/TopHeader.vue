<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const isMobileMenuOpen = ref(false)
const isLoggedIn = ref(false)
const userRole = ref('')

onMounted(() => {
  const token = localStorage.getItem('token')
  const user = JSON.parse(localStorage.getItem('user') || '{}')
  isLoggedIn.value = !!token
  userRole.value = user.role || ''
})

const isAdmin = computed(() => userRole.value === 'admin')

const handleAuthClick = () => {
  if (!isLoggedIn.value) {
    router.push('/login')
  }
}

const logout = () => {
  localStorage.removeItem('token')
  localStorage.removeItem('user')
  isLoggedIn.value = false
  router.push('/login')
}
</script>

<template>
  <header class="bg-white border-b border-gray-100 flex flex-wrap items-center justify-between px-4 md:px-6 py-4 gap-4">
    <!-- Logo and Mobile Menu Button -->
    <div class="flex items-center gap-4">
      <button @click="isMobileMenuOpen = !isMobileMenuOpen" class="md:hidden text-gray-500 hover:text-gray-700">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>
      <!-- Logo -->
      <a href="#" class="flex-shrink-0 border border-gray-300 w-50 h-10 flex items-center justify-center rounded-sm hover:border-gray-400 transition-colors">
        <span class="text-gray-500 font-serif text-xl">Sistema de Tickets</span>
      </a>
    </div>

    <!-- Search Area (Hidden on mobile, togglable, or just flex order changed) -->
    <div class="hidden md:flex flex-1 items-center gap-8 max-w-2xl mx-4">
      <!-- Search Bar -->
      <div class="flex-1 relative flex items-center">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-gray-400 absolute left-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <input 
          type="text" 
          placeholder="Buscar eventos..." 
          class="w-full pl-10 pr-4 py-2 bg-transparent border-none outline-none text-gray-600 placeholder-gray-400 focus:ring-0"
        />
      </div>

      <!-- Calendar Icon -->
      <!-- <button class="text-gray-400 hover:text-gray-600 transition-colors p-2">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      </button> -->
    </div>

    <!-- Right Actions Area -->
    <div class="flex items-center gap-4 md:gap-8">
      <!-- Search Icon for Mobile -->
      <button class="md:hidden text-gray-400 hover:text-gray-600">
         <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
      </button>



      <!-- User Cart & Profile -->
      <div class="flex items-center gap-4 sm:border-l border-gray-100 sm:pl-4 md:pl-8">
        <!-- Admin Panel link (desktop, only for admins) -->
        <router-link
          v-if="isAdmin"
          to="/admin"
          class="hidden md:flex items-center gap-1 text-xs font-semibold text-purple-600 bg-purple-50 hover:bg-purple-100 px-3 py-1.5 rounded-full transition-colors"
        >
          ⚙️ Admin
        </router-link>

        <router-link to="/my-tickets" class="flex items-center gap-2 text-gray-500 hover:text-gray-700 transition-colors font-medium text-sm">
          <span class="hidden md:inline">Mis Tickets</span>
          <div class="relative">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-pink-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
            </svg>
          </div>
        </router-link>
        
        <div class="ml-2 relative group">


          <button @click="handleAuthClick" class="text-gray-400 hover:text-gray-600 transition-colors flex items-center">
            <span class="hidden md:inline">Iniciar Sesion</span>

            <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
          </button>
          <div v-if="isLoggedIn" class="absolute right-0 top-8 bg-white border border-gray-100 shadow-md rounded p-2 hidden group-hover:block w-32">
             <button @click="logout" class="w-full text-left text-sm text-red-500 hover:bg-red-50 p-2 rounded">Logout</button>
          </div>
        </div>


        
      </div>
    </div>

    <!-- Mobile Sidebar -->
    <div v-if="isMobileMenuOpen" class="fixed inset-0 z-[100] flex md:hidden">
      <!-- Overlay -->
      <div class="fixed inset-0 bg-black bg-opacity-40 transition-opacity" @click="isMobileMenuOpen = false"></div>
      
      <!-- Sidebar Content -->
      <div class="relative flex flex-col w-64 h-full bg-white shadow-2xl py-6 overflow-y-auto transform transition-transform">
        <div class="flex items-center justify-between px-6 mb-8 border-b border-gray-100 pb-4">
          <span class="font-serif text-xl text-gray-800">Menu</span>
          <button @click="isMobileMenuOpen = false" class="text-gray-400 hover:text-gray-600">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <nav class="flex flex-col gap-2 px-4">
          <!-- Admin link in sidebar -->
          <router-link
            v-if="isAdmin"
            to="/admin"
            class="flex items-center gap-3 px-2 py-3 rounded-md text-purple-700 font-medium hover:bg-purple-50 transition-colors"
            @click="isMobileMenuOpen = false"
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-purple-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            Panel Admin
          </router-link>

          <router-link to="/my-tickets" class="flex items-center gap-3 px-2 py-3 rounded-md text-gray-700 font-medium hover:bg-pink-50 hover:text-pink-500 transition-colors" @click="isMobileMenuOpen = false">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-pink-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
            </svg>
            Mis Tickets
          </router-link>

          <button v-if="!isLoggedIn" @click="handleAuthClick(); isMobileMenuOpen = false" class="flex items-center gap-3 px-2 py-3 rounded-md text-gray-700 font-medium hover:bg-purple-50 hover:text-purple-600 text-left transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
            </svg>
            Iniciar Sesion
          </button>

          <button v-else @click="logout(); isMobileMenuOpen = false" class="flex items-center gap-3 px-2 py-3 rounded-md text-red-500 font-medium hover:bg-red-50 text-left transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            Logout
          </button>

          <hr class="my-4 border-gray-100" />
          
          <div class="px-2">
            <h3 class="text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-3">Categorias</h3>
            <div class="flex flex-col gap-1">
              <a href="#" class="py-2 text-sm text-gray-600 hover:text-emerald-500 transition-colors">Todos</a>
              <a href="#" class="py-2 text-sm text-gray-600 hover:text-emerald-500 flex items-center justify-between transition-colors">
                Teatro <span class="text-pink-400 text-xs font-bold">*</span>
              </a>
              <a href="#" class="py-2 text-sm text-emerald-500 font-medium">Conciertos</a>
              <a href="#" class="py-2 text-sm text-gray-600 hover:text-emerald-500 transition-colors">Deportes</a>
              <a href="#" class="py-2 text-sm text-gray-600 hover:text-emerald-500 transition-colors">Carreras</a>
            </div>
          </div>
        </nav>
      </div>
    </div>
  </header>
</template>
