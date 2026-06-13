<script setup lang="ts">
defineProps<{
  currentPage: number
  totalPages: number
}>()

const emit = defineEmits<{ (e: 'changePage', page: number): void }>()

const goTo = (page: number) => emit('changePage', page)
</script>

<template>
  <div v-if="totalPages > 1" class="flex items-center justify-center gap-1 mt-6">
    <!-- Prev -->
    <button
      @click="goTo(currentPage - 1)"
      :disabled="currentPage === 1"
      class="px-3 py-1.5 rounded border text-sm transition-colors"
      :class="currentPage === 1
        ? 'border-gray-200 text-gray-300 cursor-not-allowed'
        : 'border-gray-300 text-gray-600 hover:bg-gray-100'"
    >
      ‹
    </button>

    <!-- Page numbers -->
    <template v-for="p in totalPages" :key="p">
      <button
        @click="goTo(p)"
        class="px-3 py-1.5 rounded border text-sm font-medium transition-colors"
        :class="p === currentPage
          ? 'bg-[#4b4b6b] text-white border-[#4b4b6b]'
          : 'border-gray-200 text-gray-600 hover:bg-gray-100'"
      >
        {{ p }}
      </button>
    </template>

    <!-- Next -->
    <button
      @click="goTo(currentPage + 1)"
      :disabled="currentPage === totalPages"
      class="px-3 py-1.5 rounded border text-sm transition-colors"
      :class="currentPage === totalPages
        ? 'border-gray-200 text-gray-300 cursor-not-allowed'
        : 'border-gray-300 text-gray-600 hover:bg-gray-100'"
    >
      ›
    </button>
  </div>
</template>
