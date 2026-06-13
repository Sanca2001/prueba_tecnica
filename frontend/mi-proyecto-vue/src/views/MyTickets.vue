<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import TopHeader from '../components/TopHeader.vue'
import Pagination from '../components/Pagination.vue'

const router = useRouter()
const tickets = ref<any[]>([])
const eventTitle = ref('')
const eventDate = ref('')
const eventLocation = ref('')
const loading = ref(true)
const page = ref(1)
const totalPages = ref(1)
const total = ref(0)

const fetchTickets = async (p = 1) => {
  loading.value = true
  const token = localStorage.getItem('token')
  if (!token) { router.push('/login'); return }

  try {
    const res = await fetch(
      `http://localhost:5000/api/tickets/my-tickets?page=${p}&limit=6`,
      { headers: { Authorization: `Bearer ${token}` } }
    )
    if (res.ok) {
      const data = await res.json()
      tickets.value = data.tickets
      totalPages.value = data.totalPages
      total.value = data.total
      page.value = data.page
      eventTitle.value = data.eventTitle
      eventDate.value = data.eventDate
      eventLocation.value = data.eventLocation
    }
  } catch (err) {
    console.error('Error fetching tickets', err)
  } finally {
    loading.value = false
  }
}

const onPage = (p: number) => fetchTickets(p)

const formatDate = (d: string) => new Date(d).toLocaleString('es-CO', {
  dateStyle: 'medium', timeStyle: 'short'
})

onMounted(() => fetchTickets())
</script>

<template>
  <div class="min-h-screen bg-[#f3f4f8] font-sans antialiased text-gray-800">
    <div class="max-w-[1200px] mx-auto bg-white shadow-xl min-h-screen">
      <TopHeader />

      <main class="p-6 md:p-8">
        <div class="flex items-center justify-between mb-6">
          <div>
            <h1 class="text-2xl font-bold text-gray-800">Mis Tickets</h1>
            <p class="text-sm text-gray-400 mt-1">{{ total }} ticket(s) comprado(s)</p>
          </div>
          <router-link to="/" class="text-sm text-[#4b4b6b] hover:underline font-medium">
            ← Volver al evento
          </router-link>
        </div>

        <div v-if="loading" class="text-gray-400 text-sm py-12 text-center">Cargando tus tickets...</div>

        <div v-else-if="tickets.length === 0" class="text-center py-16 bg-gray-50 rounded-xl border border-gray-100">
          <p class="text-4xl mb-3">🎟️</p>
          <p class="text-gray-500 mb-4 font-medium">Aún no has comprado tickets.</p>
          <router-link to="/" class="bg-[#4b4b6b] hover:bg-[#3a3a54] text-white px-6 py-2 rounded-md font-medium transition-colors text-sm">
            Ver Evento
          </router-link>
        </div>

        <div v-else>
          <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div
              v-for="ticket in tickets"
              :key="ticket._id"
              class="border border-gray-100 rounded-xl shadow-sm hover:shadow-md transition-shadow overflow-hidden bg-white"
            >
              <!-- Ticket header -->
              <div class="bg-gradient-to-r from-[#4b4b6b] to-purple-600 px-4 py-3 flex items-center justify-between">
                <span class="text-white font-mono text-xs font-bold">{{ ticket.code }}</span>
                <span class="bg-white/20 text-white text-[10px] px-2 py-0.5 rounded-full uppercase tracking-wide">Válido</span>
              </div>

              <!-- Ticket body -->
              <div class="px-4 py-4 flex flex-col gap-2">
                <h3 class="font-bold text-gray-800 leading-tight">{{ eventTitle }}</h3>
                <div class="text-xs text-gray-500 flex flex-col gap-1 mt-1">
                  <span class="flex items-center gap-1">🗓 {{ eventDate }}</span>
                  <span class="flex items-center gap-1">📍 {{ eventLocation }}</span>
                  <span class="flex items-center gap-1">🕒 {{ formatDate(ticket.purchaseDate) }}</span>
                </div>
              </div>

              <!-- Ticket footer (perforated) -->
              <div class="border-t border-dashed border-gray-200 mx-4"></div>
              <div class="px-4 py-3 flex items-center justify-between">
                <span class="text-xs text-gray-400">Precio pagado</span>
                <span class="font-bold text-emerald-600 text-sm">${{ ticket.pricePaid?.toFixed(2) }}</span>
              </div>
            </div>
          </div>

          <Pagination :current-page="page" :total-pages="totalPages" @change-page="onPage" />
        </div>
      </main>
    </div>
  </div>
</template>
