<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import TopBanner from '../components/TopBanner.vue'

const router = useRouter()

const eventTitle = ref('')
const eventDate = ref('')
const eventTime = ref('')
const eventLocation = ref('')
const eventImage = ref('')
const availableTickets = ref<number | null>(null)
const totalCapacity = ref<number | null>(null)
const currentPrice = ref<number | null>(null)
const loading = ref(true)
const buying = ref(false)
const showConfirmModal = ref(false)

// Navigation state
const navOpen = ref(false)
const speakersOpen = ref(false)
const scheduleOpen = ref(false)

// Authentication state & roles
const isLoggedIn = computed(() => !!localStorage.getItem('token'))
const userRole = computed(() => {
  const user = JSON.parse(localStorage.getItem('user') || '{}')
  return user.role || ''
})
const isAdmin = computed(() => userRole.value === 'admin')

const logout = () => {
  localStorage.removeItem('token')
  localStorage.removeItem('user')
  window.location.reload()
}

// Countdown target: 22 days, 13 hours, 46 minutes, 18 seconds from page load
const targetDate = ref(new Date(Date.now() + (22 * 24 * 60 * 60 * 1000) + (13 * 60 * 60 * 1000) + (46 * 60 * 1000) + (18 * 1000)))
const remaining = ref({ days: 0, hours: 0, minutes: 0, seconds: 0 })

function pad(n: number) {
  return n.toString().padStart(2, '0')
}

function updateCountdown() {
  const diff = Math.max(0, targetDate.value.getTime() - new Date().getTime())

  const days = Math.floor(diff / (1000 * 60 * 60 * 24))
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
  const seconds = Math.floor((diff % (1000 * 60)) / 1000)

  remaining.value = { days, hours, minutes, seconds }
}

const fetchLandingInfo = async () => {
  try {
    const res = await fetch('http://localhost:5000/api/tickets/landing-info')
    if (res.ok) {
      const data = await res.json()
      eventTitle.value = data.eventTitle
      eventDate.value = data.eventDate
      eventTime.value = data.eventTime
      eventLocation.value = data.eventLocation
      eventImage.value = data.eventImage
      availableTickets.value = data.availableTickets
      totalCapacity.value = data.totalCapacity
      currentPrice.value = data.currentPrice
    }
  } catch (error) {
    console.error('Error fetching landing info:', error)
  } finally {
    loading.value = false
  }
}

const openConfirmModal = () => {
  const token = localStorage.getItem('token')
  if (!token) {
    router.push('/login')
    return
  }
  showConfirmModal.value = true
}

const confirmAndBuy = async () => {
  showConfirmModal.value = false
  await buyTicket()
}

const buyTicket = async () => {
  const token = localStorage.getItem('token')
  if (!token) {
    router.push('/login')
    return
  }

  if (currentPrice.value === null) return

  buying.value = true
  try {
    const res = await fetch('http://localhost:5000/api/tickets/buy', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        pricePaid: currentPrice.value
      })
    })

    if (res.ok) {
      const data = await res.json()
      alert(`✅ ¡Ticket comprado con éxito!\nCódigo: ${data.ticket.code}\nPrecio pagado: $${data.ticket.pricePaid.toFixed(2)}`)
      router.push('/my-tickets')
    } else {
      const data = await res.json()
      alert(data.message || 'Error al comprar')
      fetchLandingInfo()
    }
  } catch (err) {
    alert('Error de conexión con el servidor')
  } finally {
    buying.value = false
  }
}

let intervalId: any
onMounted(() => {
  fetchLandingInfo()
  updateCountdown()
  intervalId = setInterval(updateCountdown, 1000)
})

onUnmounted(() => {
  if (intervalId) clearInterval(intervalId)
})
</script>

<template>
  <div class="min-h-screen bg-[#130d3a] font-sans antialiased text-slate-100 selection:bg-[#F08A6C] selection:text-white">
    <TopBanner />

    <!-- Loading State -->
    <div v-if="loading" class="min-h-screen flex flex-col items-center justify-center py-20 bg-[#160f4d]">
      <div class="w-12 h-12 border-4 border-[#F08A6C] border-t-transparent rounded-full animate-spin"></div>
      <p class="mt-4 text-slate-300 font-medium">Cargando detalles del evento...</p>
    </div>

    <!-- Main Content -->
    <div v-else class="flex flex-col min-h-screen">
      <!-- HERO & NAVBAR SECTION -->
      <section class="relative hero-bg min-h-screen overflow-hidden flex flex-col">
        <!-- darkening overlay simulating the crowd/concert photo at the bottom -->
        <div class="absolute inset-0 crowd-overlay pointer-events-none"></div>

        <div class="relative z-10 flex flex-col min-h-screen">
          <!-- NAVBAR -->
          <header class="flex items-center justify-between px-6 md:px-12 lg:px-20 py-6">
            <a href="#" class="text-2xl font-bold text-white tracking-wide">
              Sanca<span class="text-[#F08A6C]">.</span>
            </a>

            <!-- Desktop Nav -->
            <nav class="hidden lg:flex items-center gap-8 text-white/90 text-sm font-medium">
              <a href="#" class="hover:text-white transition-colors">Home</a>



     

              <!-- Auth/Tickets dynamic links -->
              <router-link v-if="isLoggedIn" to="/my-tickets" class="hover:text-white transition-colors">Mis Tickets</router-link>
              <router-link v-if="isAdmin" to="/admin" class="text-[#F08A6C] font-semibold hover:text-[#e87a5c] transition-colors">⚙️ Panel Admin</router-link>
            </nav>

            <div class="hidden lg:flex items-center gap-4">
              <button v-if="isLoggedIn" @click="logout" class="text-white/80 hover:text-white font-medium text-sm transition-colors mr-2">
                Cerrar Sesión
              </button>
              <router-link v-else to="/login" class="text-white/80 hover:text-white font-medium text-sm transition-colors mr-2">
                Iniciar Sesión
              </router-link>

              <a href="#booking-section" class="bg-white text-[#3a2bbf] font-semibold text-sm px-6 py-3 rounded-md hover:bg-white/90 transition-all active:scale-[0.98]">
                Obtener Tickets
              </a>
            </div>

            <!-- mobile menu button -->
            <button @click="navOpen = !navOpen" class="lg:hidden text-white">
              <svg class="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </header>

          <!-- mobile nav -->
          <div v-if="navOpen" class="lg:hidden px-6 pb-6 flex flex-col gap-3 text-white/90 text-sm font-medium bg-[#2a1f8f]/95 border-b border-white/10 shadow-lg">
            <a href="#" class="hover:text-white py-2">Home</a>
            <router-link v-if="isLoggedIn" to="/my-tickets" class="hover:text-white py-2">Mis Tickets</router-link>
            <router-link v-if="isAdmin" to="/admin" class="text-[#F08A6C] hover:text-[#e87a5c] py-2">⚙️ Panel Admin</router-link>
            
            <button v-if="isLoggedIn" @click="logout" class="text-left text-white/80 hover:text-white py-2">
              Cerrar Sesión
            </button>
            <router-link v-else to="/login" class="hover:text-white py-2">
              Iniciar Sesión
            </router-link>

            <a href="#booking-section" @click="navOpen = false" class="bg-white text-[#3a2bbf] font-semibold text-sm px-6 py-3 rounded-md text-center mt-2">
              Obtener Tickets
            </a>
          </div>

          <!-- HERO CONTENT -->
          <div class="flex-1 flex flex-col items-center justify-center text-center px-6 py-16">
            <h1 class="text-white font-extrabold leading-tight text-4xl sm:text-5xl md:text-6xl max-w-4xl">
              La mejor experiencia de <br />
              <span class="text-gradient-coral">{{ eventTitle || 'Music' }}</span>
            </h1>

            <!-- Event Details -->
            <div class="mt-6 flex flex-wrap justify-center items-center gap-6 text-white/80 font-medium text-sm md:text-base">
              <span class="flex items-center gap-2 bg-white/10 px-3 py-1.5 rounded-full backdrop-blur-sm">
                📅 {{ eventDate }}
              </span>
              <span class="flex items-center gap-2 bg-white/10 px-3 py-1.5 rounded-full backdrop-blur-sm">
                🕒 {{ eventTime }}
              </span>
              <span class="flex items-center gap-2 bg-white/10 px-3 py-1.5 rounded-full backdrop-blur-sm">
                📍 {{ eventLocation }}
              </span>
            </div>

            <p class="mt-6 text-white/70 max-w-xl text-sm md:text-base leading-relaxed">
              Prepárate para vivir una experiencia inolvidable. Este evento reúne lo mejor en una presentación única y espectacular con la más alta producción audiovisual.
            </p>

            <div class="mt-8 flex items-center gap-6">
              <a href="#booking-section" class="bg-[#F08A6C] text-white font-semibold text-sm px-7 py-3.5 rounded-md shadow-lg shadow-[#F08A6C]/30 hover:bg-[#e87a5c] transition-all active:scale-[0.98]">
                Get Started
              </a>

              <a href="#" class="flex items-center gap-3 text-white font-semibold text-sm group">
                <span class="flex items-center justify-center w-11 h-11 rounded-full border-2 border-white/70 group-hover:border-white transition-colors">
                  <svg class="w-4 h-4 ml-0.5" fill="white" viewBox="0 0 24 24">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                </span>
                Watch Video
              </a>
            </div>
          </div>

          <!-- COUNTDOWN -->
          <div class="pb-10 md:pb-14 z-10">
            <div class="grid grid-cols-4 max-w-4xl mx-auto px-4 text-center">
              <div class="flex flex-col items-center">
                <span class="countdown-number font-extrabold">{{ remaining.days }}<span class="text-2xl md:text-4xl ml-1">d</span></span>
              </div>
              <div class="flex flex-col items-center">
                <span class="countdown-number font-extrabold">{{ pad(remaining.hours) }}<span class="text-2xl md:text-4xl ml-1">h</span></span>
              </div>
              <div class="flex flex-col items-center">
                <span class="countdown-number font-extrabold">{{ pad(remaining.minutes) }}<span class="text-2xl md:text-4xl ml-1">m</span></span>
              </div>
              <div class="flex flex-col items-center">
                <span class="countdown-number font-extrabold">{{ pad(remaining.seconds) }}<span class="text-2xl md:text-4xl ml-1">s</span></span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- DETAILS & BOOKING SECTION -->
      <main id="booking-section" class="bg-slate-50 text-slate-800 scroll-mt-6">
        <div class="max-w-[1200px] mx-auto px-6 py-16 md:px-12 md:py-20 grid grid-cols-1 lg:grid-cols-3 gap-10">
          <!-- Column 1 & 2: Info & Details -->
          <div class="lg:col-span-2 flex flex-col gap-8">
            <!-- Main image of the event inside content details -->
            <div class="relative rounded-3xl overflow-hidden h-[300px] shadow-lg">
              <img :src="eventImage" :alt="eventTitle" class="w-full h-full object-cover" />
              <div class="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/30 to-transparent"></div>
              <div class="absolute bottom-6 left-6 right-6 text-white">
                <span class="bg-[#F08A6C] text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-widest mb-2 inline-block">
                  Evento Principal
                </span>
                <h2 class="text-2xl md:text-3xl font-bold">{{ eventTitle }}</h2>
              </div>
            </div>

            <div class="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-slate-100">
              <h2 class="text-xl font-bold text-slate-900 border-b border-slate-100 pb-4 mb-4">
                Acerca del Evento
              </h2>
              <p class="text-slate-600 leading-relaxed text-justify mb-4">
                Prepárate para vivir una experiencia inolvidable. Este evento reúne lo mejor de nuestro repertorio en una presentación única y espectacular con la más alta producción audiovisual. El recinto cuenta con zonas cómodas, accesos seguros y una acústica inigualable.
              </p>
              <p class="text-slate-600 leading-relaxed text-justify">
                <strong>Importante:</strong> La compra de entradas se rige bajo un sistema de precios dinámicos. Esto significa que a medida que las entradas se agoten, el costo unitario se incrementará automáticamente. Te recomendamos asegurar tu cupo con anticipación para obtener la mejor tarifa disponible.
              </p>
            </div>

            <div class="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-slate-100">
              <h2 class="text-xl font-bold text-slate-900 border-b border-slate-100 pb-4 mb-4">
                Información Adicional
              </h2>
              <ul class="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-slate-600 font-medium">
                <li class="flex items-center gap-3">
                  ✔️ Apertura de puertas: 2 horas antes
                </li>
                <li class="flex items-center gap-3">
                  ✔️ Estacionamiento vigilado disponible
                </li>
                <li class="flex items-center gap-3">
                  ✔️ Acceso permitido a todas las edades
                </li>
                <li class="flex items-center gap-3">
                  ✔️ Política de entradas nominativas e intransferibles
                </li>
              </ul>
            </div>
          </div>

          <!-- Column 3: Sticky Booking Widget -->
          <div class="lg:col-span-1">
            <div class="bg-white rounded-2xl shadow-md border border-slate-100 p-6 md:p-8 sticky top-6 flex flex-col gap-6">
              <!-- Title/Header of widget -->
              <div>
                <h3 class="font-bold text-slate-900 text-lg">Reserva tus Entradas</h3>
                <p class="text-xs text-slate-500 mt-1">Precios dinámicos basados en la demanda actual</p>
              </div>

              <!-- Price Box -->
              <div class="bg-slate-50 rounded-xl p-4 flex justify-between items-center border border-slate-100">
                <div>
                  <span class="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Precio Unitario</span>
                  <span class="text-3xl font-extrabold font-mono text-[#F08A6C]">
                    ${{ currentPrice !== null ? currentPrice.toFixed(2) : '0.00' }}
                  </span>
                </div>
                <span class="bg-[#F08A6C]/10 text-[#F08A6C] text-[10px] font-bold px-2 py-1 rounded-full uppercase">
                  Fase Actual
                </span>
              </div>

              <!-- Capacity Box -->
              <div class="flex flex-col gap-2">
                <div class="flex justify-between items-center text-sm">
                  <span class="text-slate-500 font-medium">Entradas Disponibles</span>
                  <span class="font-bold text-emerald-600 font-mono">
                    {{ availableTickets ?? 0 }} / {{ totalCapacity ?? 0 }}
                  </span>
                </div>

                <!-- Progress Bar -->
                <div v-if="totalCapacity" class="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                  <div 
                    class="bg-gradient-to-r from-emerald-500 to-teal-500 h-full rounded-full transition-all duration-1000"
                    :style="{ width: `${Math.min(100, Math.max(0, ((availableTickets ?? 0) / totalCapacity) * 100))}%` }"
                  ></div>
                </div>
              </div>

              <!-- CTA Button -->
              <button 
                @click="openConfirmModal" 
                :disabled="buying || (availableTickets !== null && availableTickets <= 0)"
                class="w-full py-4 rounded-xl font-bold text-sm text-white transition-all flex items-center justify-center gap-2"
                :class="availableTickets !== null && availableTickets <= 0 
                  ? 'bg-slate-300 cursor-not-allowed' 
                  : 'bg-gradient-to-r from-[#2a1f8f] to-[#4b32c3] hover:from-[#1d1469] hover:to-[#3b2bbf] active:scale-[0.98] shadow-md'"
              >
                <span v-if="buying" class="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                <span v-else-if="availableTickets !== null && availableTickets <= 0">Aforo Agotado</span>
                <span v-else>Comprar Entrada</span>
              </button>

              <!-- Safety disclaimer -->
              <div class="flex items-center justify-center gap-2 text-xs text-slate-400 font-medium">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
                <span>Compra protegida y garantizada</span>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>

    <!-- Purchase Confirmation Modal -->
    <div v-if="showConfirmModal" class="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div class="bg-white rounded-2xl max-w-md w-full shadow-2xl overflow-hidden transform transition-all border border-slate-100 p-6 flex flex-col gap-6 animate-fade-in text-slate-800">
        <!-- Modal Header -->
        <div class="flex items-center justify-between border-b border-slate-100 pb-3">
          <h3 class="font-bold text-slate-900 text-lg">Confirmación de Compra</h3>
          <button @click="showConfirmModal = false" class="text-slate-400 hover:text-slate-600 transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <!-- Event Summary Card -->
        <div class="flex gap-4 bg-slate-50 p-4 rounded-xl border border-slate-100">
          <img :src="eventImage" :alt="eventTitle" class="w-20 h-20 object-cover rounded-lg flex-shrink-0" />
          <div class="flex flex-col justify-center">
            <h4 class="font-bold text-slate-900 text-sm leading-tight mb-1">{{ eventTitle }}</h4>
            <p class="text-xs text-slate-500 flex items-center gap-1 mb-0.5">📅 {{ eventDate }}</p>
            <p class="text-xs text-slate-500 flex items-center gap-1">📍 {{ eventLocation }}</p>
          </div>
        </div>

        <!-- Checkout Details -->
        <div class="flex flex-col gap-3 text-sm border-b border-slate-100 pb-4">
          <div class="flex justify-between items-center text-slate-600">
            <span>Cantidad</span>
            <span class="font-medium text-slate-800">1 x Entrada General</span>
          </div>
          <div class="flex justify-between items-center text-slate-600">
            <span>Precio Unitario</span>
            <span class="font-mono text-slate-800">${{ currentPrice !== null ? currentPrice.toFixed(2) : '0.00' }}</span>
          </div>
          <div class="flex justify-between items-center text-slate-600">
            <span>Cargos de Servicio</span>
            <span class="text-emerald-600 font-medium">Gratis</span>
          </div>
          <div class="flex justify-between items-center text-base pt-2 font-bold text-slate-900">
            <span>Total a Pagar</span>
            <span class="font-mono text-[#F08A6C] text-lg">${{ currentPrice !== null ? currentPrice.toFixed(2) : '0.00' }}</span>
          </div>
        </div>

        <!-- Action Buttons -->
        <div class="flex gap-4">
          <button 
            @click="showConfirmModal = false" 
            class="flex-1 py-3 border border-slate-200 text-slate-600 font-bold rounded-xl text-sm hover:bg-slate-50 transition-colors"
          >
            Cancelar
          </button>
          <button 
            @click="confirmAndBuy" 
            :disabled="buying"
            class="flex-1 py-3 bg-gradient-to-r from-[#2a1f8f] to-[#4b32c3] hover:from-[#1d1469] hover:to-[#3b2bbf] text-white font-bold rounded-xl text-sm transition-all flex items-center justify-center gap-2 shadow-md"
          >
            <span v-if="buying" class="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
            <span v-else>Confirmar y Pagar</span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* Diagonal light-ray beams, recreated with layered gradients */
.hero-bg {
  background-color: #2a1f8f;
  background-image:
    linear-gradient(120deg, rgba(255,255,255,0.08) 0%, transparent 4%, transparent 8%, rgba(255,255,255,0.05) 12%, transparent 16%),
    linear-gradient(115deg, rgba(255,255,255,0.06) 0%, transparent 3%, transparent 25%, rgba(255,255,255,0.04) 28%, transparent 32%),
    linear-gradient(125deg, rgba(255,255,255,0.05) 0%, transparent 2%, transparent 50%, rgba(255,255,255,0.07) 53%, transparent 56%),
    linear-gradient(118deg, rgba(255,255,255,0.04) 0%, transparent 2%, transparent 70%, rgba(255,255,255,0.06) 73%, transparent 76%),
    radial-gradient(ellipse at 50% 0%, rgba(120,90,220,0.6) 0%, transparent 60%),
    linear-gradient(180deg, #4b32c3 0%, #2a1f8f 45%, #160f4d 100%);
}

.crowd-overlay {
  background-image: linear-gradient(180deg, rgba(22,15,77,0.15) 0%, rgba(22,15,77,0.55) 55%, rgba(13,9,46,0.92) 100%);
}

.text-gradient-coral {
  background: linear-gradient(90deg, #F6A98A 0%, #F08A6C 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.countdown-number {
  font-size: clamp(3rem, 9vw, 6rem);
  line-height: 1;
  color: transparent;
  -webkit-text-stroke: 1.5px rgba(255,255,255,0.35);
}
</style>
