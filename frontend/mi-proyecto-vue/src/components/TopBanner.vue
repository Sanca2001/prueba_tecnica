<script setup lang="ts">
import { ref } from 'vue'

const isVisible = ref(true)

const closeBanner = () => {
  isVisible.value = false
}
</script>

<template>

</template>
