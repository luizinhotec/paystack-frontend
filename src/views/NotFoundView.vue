<template>
  <section class="card">
    <h2>Pagina nao encontrada</h2>
    <RouterLink to="/app">Voltar para o app</RouterLink>
  </section>
</template>

<script setup lang="ts">
import { RouterLink } from 'vue-router'
</script>

<style scoped>
.card {
  max-width: 520px;
  background-color: #fff;
  border: 1px solid #dce3f4;
  border-radius: 1rem;
  padding: 1.25rem;
}

h2 {
  margin: 0 0 0.7rem;
  color: #14213d;
}
</style>
