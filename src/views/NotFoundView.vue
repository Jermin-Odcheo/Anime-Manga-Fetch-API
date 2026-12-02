<script setup>
import { RouterLink } from 'vue-router';
</script>

<template>
  <div class="container not-found">
    <span class="not-found__code">404</span>
    <h1>Page Not Found</h1>
    <p>The page you requested does not exist in Media Archives.</p>
    <div class="not-found__actions">
      <RouterLink :to="{ name: 'home' }" class="btn btn-primary">Back to Home</RouterLink>
      <RouterLink :to="{ name: 'search' }" class="btn btn-secondary">Search Catalogue</RouterLink>
    </div>
  </div>
</template>

<style scoped>
.not-found {
  text-align: center;
  padding: 5rem 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.75rem;
}

.not-found__code {
  font-size: 4rem;
  font-weight: 900;
  color: var(--primary-color);
  line-height: 1;
}

.not-found p {
  color: var(--text-muted);
}

.not-found__actions {
  display: flex;
  gap: 0.75rem;
  margin-top: 0.75rem;
}
</style>
