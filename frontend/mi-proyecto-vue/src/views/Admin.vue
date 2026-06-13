<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import TopHeader from '../components/TopHeader.vue'
import Pagination from '../components/Pagination.vue'

const router = useRouter()
const API = 'http://localhost:5000/api'

// ── AUTH ──────────────────────────────────────────────────────────────────
const token = () => localStorage.getItem('token') || ''
const headers = () => ({
  'Content-Type': 'application/json',
  Authorization: `Bearer ${token()}`
})

// ── TAB ───────────────────────────────────────────────────────────────────
const activeTab = ref<'stats' | 'sales' | 'users' | 'config'>('stats')

// ── STATS ─────────────────────────────────────────────────────────────────
const stats = ref({ ticketsSold: 0, totalEarnings: 0, totalCapacity: 0, availableCapacity: 0 })
const loadingStats = ref(true)

const fetchStats = async () => {
  loadingStats.value = true
  const res = await fetch(`${API}/admin/stats`, { headers: headers() })
  if (res.ok) stats.value = await res.json()
  loadingStats.value = false
}

// ── SALES ─────────────────────────────────────────────────────────────────
const sales = ref<any[]>([])
const salesPage = ref(1)
const salesTotalPages = ref(1)
const salesTotal = ref(0)
const loadingSales = ref(false)

const fetchSales = async () => {
  loadingSales.value = true
  const res = await fetch(`${API}/admin/sales?page=${salesPage.value}&limit=8`, { headers: headers() })
  if (res.ok) {
    const data = await res.json()
    sales.value = data.sales
    salesTotalPages.value = data.totalPages
    salesTotal.value = data.total
  }
  loadingSales.value = false
}

const onSalesPage = (p: number) => { salesPage.value = p; fetchSales() }

// ── USERS SEARCH ──────────────────────────────────────────────────────────
const userQuery = ref('')
const users = ref<any[]>([])
const usersPage = ref(1)
const usersTotalPages = ref(1)
const usersTotal = ref(0)
const loadingUsers = ref(false)

const fetchUsers = async () => {
  loadingUsers.value = true
  const q = encodeURIComponent(userQuery.value)
  const res = await fetch(`${API}/users/search?q=${q}&page=${usersPage.value}&limit=8`, { headers: headers() })
  if (res.ok) {
    const data = await res.json()
    users.value = data.users
    usersTotalPages.value = data.totalPages
    usersTotal.value = data.total
  }
  loadingUsers.value = false
}

const onUsersPage = (p: number) => { usersPage.value = p; fetchUsers() }

// Debounce the search
let debounceTimer: ReturnType<typeof setTimeout>
watch(userQuery, () => {
  clearTimeout(debounceTimer)
  debounceTimer = setTimeout(() => {
    usersPage.value = 1
    fetchUsers()
  }, 400)
})

// ── CONFIG ────────────────────────────────────────────────────────────────
const config = ref({
  totalCapacity: 500,
  basePrice: 20,
  priceIncrement: 1,
  eventTitle: '',
  eventDate: '',
  eventTime: '',
  eventLocation: '',
  eventImage: ''
})
const configMsg = ref('')
const configError = ref('')
const savingConfig = ref(false)

const fetchConfig = async () => {
  const res = await fetch(`${API}/admin/config`, { headers: headers() })
  if (res.ok) config.value = await res.json()
}

const saveConfig = async () => {
  savingConfig.value = true
  configMsg.value = ''
  configError.value = ''
  const res = await fetch(`${API}/admin/config`, {
    method: 'PUT',
    headers: headers(),
    body: JSON.stringify(config.value)
  })
  const data = await res.json()
  if (res.ok) {
    configMsg.value = '✅ Configuración guardada correctamente.'
    await fetchStats()
  } else {
    configError.value = data.message || 'Error al guardar.'
  }
  savingConfig.value = false
}

// ── INIT ──────────────────────────────────────────────────────────────────
onMounted(async () => {
  const user = JSON.parse(localStorage.getItem('user') || '{}')
  if (!token() || user.role !== 'admin') {
    router.push('/')
    return
  }
  await Promise.all([fetchStats(), fetchSales(), fetchUsers(), fetchConfig()])
})

// Load tab data when switching
watch(activeTab, (tab) => {
  if (tab === 'stats')  fetchStats()
  if (tab === 'sales')  fetchSales()
  if (tab === 'users')  fetchUsers()
  if (tab === 'config') fetchConfig()
})

const formatDate = (d: string) => new Date(d).toLocaleString('es-CO', {
  dateStyle: 'short', timeStyle: 'short'
})
</script>

<template>
  <div class="min-h-screen bg-[#f3f4f8] font-sans antialiased">
    <div class="max-w-[1200px] mx-auto bg-white shadow-xl min-h-screen">
      <TopHeader />

      <main class="p-6 md:p-8">
        <!-- Page title -->
        <div class="mb-8">
          <h1 class="text-2xl font-bold text-gray-800">Panel de Administración</h1>
          <p class="text-sm text-gray-400 mt-1">Gestión de ventas, usuarios y configuración del sistema</p>
        </div>

        <!-- Tab Navigation -->
        <div class="flex gap-2 flex-wrap mb-8 border-b border-gray-100 pb-0">
          <button
            v-for="tab in [
              { key: 'stats',  label: '📊 Estadísticas' },
              { key: 'sales',  label: '🎟️ Ventas' },
              { key: 'users',  label: '👥 Usuarios' },
              { key: 'config', label: '⚙️ Configuración' }
            ]"
            :key="tab.key"
            @click="activeTab = tab.key as any"
            class="px-4 py-2 text-sm font-medium rounded-t border-b-2 transition-colors"
            :class="activeTab === tab.key
              ? 'border-[#4b4b6b] text-[#4b4b6b] bg-purple-50'
              : 'border-transparent text-gray-500 hover:text-gray-700'"
          >
            {{ tab.label }}
          </button>
        </div>

        <!-- ── ESTADÍSTICAS ──────────────────────────────────────────── -->
        <div v-if="activeTab === 'stats'">
          <div v-if="loadingStats" class="text-gray-400 text-sm">Cargando estadísticas...</div>
          <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <!-- Card -->
            <div class="bg-gradient-to-br from-purple-500 to-purple-700 rounded-xl p-5 text-white shadow">
              <p class="text-xs uppercase tracking-wider opacity-80">Tickets Vendidos</p>
              <p class="text-4xl font-bold mt-2">{{ stats.ticketsSold }}</p>
            </div>
            <div class="bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl p-5 text-white shadow">
              <p class="text-xs uppercase tracking-wider opacity-80">Ganancias Totales</p>
              <p class="text-4xl font-bold mt-2">${{ stats.totalEarnings.toLocaleString('es-CO') }}</p>
            </div>
            <div class="bg-gradient-to-br from-blue-500 to-blue-700 rounded-xl p-5 text-white shadow">
              <p class="text-xs uppercase tracking-wider opacity-80">Aforo Total</p>
              <p class="text-4xl font-bold mt-2">{{ stats.totalCapacity }}</p>
            </div>
            <div class="bg-gradient-to-br from-orange-400 to-pink-500 rounded-xl p-5 text-white shadow">
              <p class="text-xs uppercase tracking-wider opacity-80">Aforo Disponible</p>
              <p class="text-4xl font-bold mt-2">{{ stats.availableCapacity }}</p>
            </div>
          </div>

          <!-- Earnings check note -->
          <div class="mt-6 bg-blue-50 border border-blue-100 rounded-lg p-4 text-sm text-blue-700">
            💡 Las ganancias se calculan en tiempo real sumando el <strong>precio pagado</strong> de cada ticket en la base de datos, garantizando que los números siempre sean exactos y consistentes.
          </div>
        </div>

        <!-- ── VENTAS ────────────────────────────────────────────────── -->
        <div v-if="activeTab === 'sales'">
          <div class="flex items-center justify-between mb-4">
            <h2 class="font-semibold text-gray-700">Historial de Ventas</h2>
            <span class="text-xs text-gray-400">{{ salesTotal }} venta(s) en total</span>
          </div>

          <div v-if="loadingSales" class="text-gray-400 text-sm">Cargando ventas...</div>
          <div v-else-if="sales.length === 0" class="text-gray-400 text-sm py-8 text-center">No hay ventas registradas aún.</div>
          <div v-else class="overflow-x-auto rounded-lg border border-gray-100 shadow-sm">
            <table class="w-full text-left text-sm">
              <thead class="bg-gray-50 text-gray-500 uppercase text-xs tracking-wider">
                <tr>
                  <th class="px-4 py-3">Código</th>
                  <th class="px-4 py-3">Comprador</th>
                  <th class="px-4 py-3">DNI</th>
                  <th class="px-4 py-3">Evento</th>
                  <th class="px-4 py-3">Precio Pagado</th>
                  <th class="px-4 py-3">Hora de Compra</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-gray-50">
                <tr v-for="sale in sales" :key="sale._id" class="hover:bg-gray-50 transition-colors">
                  <td class="px-4 py-3 font-mono text-xs text-purple-600 font-medium">{{ sale.code }}</td>
                  <td class="px-4 py-3">
                    <p class="font-medium text-gray-800">{{ sale.userId?.name }} {{ sale.userId?.lastName }}</p>
                    <p class="text-xs text-gray-400">{{ sale.userId?.email }}</p>
                  </td>
                  <td class="px-4 py-3 font-mono text-gray-600 text-xs">{{ sale.userId?.dni }}</td>
                  <td class="px-4 py-3 text-gray-700">{{ sale.eventTitle }}</td>
                  <td class="px-4 py-3 font-semibold text-emerald-600">${{ sale.pricePaid?.toFixed(2) }}</td>
                  <td class="px-4 py-3 text-gray-500 text-xs">{{ formatDate(sale.purchaseDate) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <Pagination :current-page="salesPage" :total-pages="salesTotalPages" @change-page="onSalesPage" />
        </div>

        <!-- ── USUARIOS ──────────────────────────────────────────────── -->
        <div v-if="activeTab === 'users'">
          <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4">
            <h2 class="font-semibold text-gray-700">Búsqueda de Usuarios</h2>
            <span class="text-xs text-gray-400">{{ usersTotal }} resultado(s)</span>
          </div>

          <!-- Search bar -->
          <div class="relative mb-5">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              v-model="userQuery"
              type="text"
              placeholder="Buscar por nombre, apellido o DNI (admite DNI con ceros iniciales)..."
              class="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-purple-300 focus:border-purple-300 transition text-sm"
            />
          </div>

          <div v-if="loadingUsers" class="text-gray-400 text-sm">Buscando...</div>
          <div v-else-if="users.length === 0" class="text-gray-400 text-sm py-8 text-center">No se encontraron usuarios.</div>
          <div v-else class="overflow-x-auto rounded-lg border border-gray-100 shadow-sm">
            <table class="w-full text-left text-sm">
              <thead class="bg-gray-50 text-gray-500 uppercase text-xs tracking-wider">
                <tr>
                  <th class="px-4 py-3">Nombre</th>
                  <th class="px-4 py-3">DNI</th>
                  <th class="px-4 py-3">Email</th>
                  <th class="px-4 py-3">Rol</th>
                  <th class="px-4 py-3">Registrado</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-gray-50">
                <tr v-for="user in users" :key="user._id" class="hover:bg-gray-50 transition-colors">
                  <td class="px-4 py-3 font-medium text-gray-800">{{ user.name }} {{ user.lastName }}</td>
                  <td class="px-4 py-3 font-mono text-gray-600 text-xs">{{ user.dni }}</td>
                  <td class="px-4 py-3 text-gray-500">{{ user.email }}</td>
                  <td class="px-4 py-3">
                    <span
                      class="px-2 py-0.5 rounded-full text-xs font-semibold"
                      :class="user.role === 'admin' ? 'bg-purple-100 text-purple-700' : 'bg-gray-100 text-gray-600'"
                    >
                      {{ user.role }}
                    </span>
                  </td>
                  <td class="px-4 py-3 text-gray-400 text-xs">{{ formatDate(user.createdAt) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <Pagination :current-page="usersPage" :total-pages="usersTotalPages" @change-page="onUsersPage" />
        </div>

        <!-- ── CONFIGURACIÓN ─────────────────────────────────────────── -->
        <div v-if="activeTab === 'config'" class="max-w-lg">
          <h2 class="font-semibold text-gray-700 mb-6">Configuración del Sistema</h2>

          <div v-if="configMsg" class="mb-4 bg-green-50 border border-green-200 text-green-700 rounded p-3 text-sm">{{ configMsg }}</div>
          <div v-if="configError" class="mb-4 bg-red-50 border border-red-200 text-red-600 rounded p-3 text-sm">{{ configError }}</div>

          <form @submit.prevent="saveConfig" class="space-y-5">
            <h3 class="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 border-b border-gray-100 pb-1">Detalles del Evento Único</h3>
            
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Título del Evento</label>
              <input
                v-model="config.eventTitle"
                type="text" required
                class="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-purple-400 outline-none transition"
              />
            </div>

            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Fecha</label>
                <input
                  v-model="config.eventDate"
                  type="text" placeholder="Ej: Sáb 14.06.2025" required
                  class="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-purple-400 outline-none transition"
                />
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Hora</label>
                <input
                  v-model="config.eventTime"
                  type="text" placeholder="Ej: 20:45 pm" required
                  class="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-purple-400 outline-none transition"
                />
              </div>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Ubicación</label>
              <input
                v-model="config.eventLocation"
                type="text" required
                class="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-purple-400 outline-none transition"
              />
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">URL de la Imagen</label>
              <input
                v-model="config.eventImage"
                type="text" required
                class="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-purple-400 outline-none transition"
              />
            </div>

            <h3 class="text-xs font-bold text-gray-400 uppercase tracking-wider mt-6 mb-2 border-b border-gray-100 pb-1">Configuración de Tickets</h3>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Aforo Total</label>
              <p class="text-xs text-gray-400 mb-2">Número máximo de tickets que se pueden vender.</p>
              <input
                v-model.number="config.totalCapacity"
                type="number" min="1" required
                class="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-purple-400 outline-none transition"
              />
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Precio Base ($)</label>
              <p class="text-xs text-gray-400 mb-2">Precio del primer ticket vendido.</p>
              <input
                v-model.number="config.basePrice"
                type="number" min="0" step="0.01" required
                class="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-purple-400 outline-none transition"
              />
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Incremento por Ticket ($)</label>
              <p class="text-xs text-gray-400 mb-2">
                Cuánto sube el precio con cada ticket vendido.
                <br>
                <em>Ej: Base ${{ config.basePrice }}, Incremento ${{ config.priceIncrement }} → Ticket #10 costará ${{ (config.basePrice + 9 * config.priceIncrement).toFixed(2) }}</em>
              </p>
              <input
                v-model.number="config.priceIncrement"
                type="number" min="0" step="0.01" required
                class="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-purple-400 outline-none transition"
              />
            </div>

            <button
              type="submit"
              :disabled="savingConfig"
              class="w-full bg-[#4b4b6b] hover:bg-[#3a3a54] text-white font-medium py-2.5 rounded-md transition-colors disabled:opacity-60"
            >
              {{ savingConfig ? 'Guardando...' : 'Guardar Configuración' }}
            </button>
          </form>
        </div>

      </main>
    </div>
  </div>
</template>
