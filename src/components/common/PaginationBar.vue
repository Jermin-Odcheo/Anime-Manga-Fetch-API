<script setup>
import { computed } from 'vue';
import { ChevronLeft, ChevronRight } from '@lucide/vue';

const props = defineProps({
  currentPage: { type: Number, required: true },
  lastPage: { type: Number, required: true },
  totalItems: { type: Number, default: 0 },
  perPage: { type: Number, default: 24 },
});

const emit = defineEmits(['page-change']);

const pages = computed(() => {
  const current = props.currentPage;
  const last = props.lastPage;
  if (last <= 7) {
    return Array.from({ length: last }, (_, i) => i + 1);
  }
  const result = [1];
  if (current > 3) result.push('...');
  for (let p = Math.max(2, current - 1); p <= Math.min(last - 1, current + 1); p++) {
    result.push(p);
  }
  if (current < last - 2) result.push('...');
  result.push(last);
  return result;
});

function goTo(page) {
  if (page < 1 || page > props.lastPage || page === props.currentPage) return;
  emit('page-change', page);
}
</script>

<template>
  <nav v-if="lastPage > 1" class="pagination-wrap" aria-label="Pagination">
    <div class="pagination">
      <button
        type="button"
        class="page-btn page-btn--nav"
        :disabled="currentPage <= 1"
        @click="goTo(currentPage - 1)"
      >
        <ChevronLeft :size="16" aria-hidden="true" />
        <span>Prev</span>
      </button>

      <div class="pagination-pages">
        <template v-for="(entry, idx) in pages" :key="`${entry}-${idx}`">
          <span v-if="entry === '...'" class="page-ellipsis" aria-hidden="true">…</span>
          <button
            v-else
            type="button"
            class="page-btn"
            :class="{ 'page-btn--active': entry === currentPage }"
            :aria-current="entry === currentPage ? 'page' : undefined"
            @click="goTo(entry)"
          >
            {{ entry }}
          </button>
        </template>
      </div>

      <button
        type="button"
        class="page-btn page-btn--nav"
        :disabled="currentPage >= lastPage"
        @click="goTo(currentPage + 1)"
      >
        <span>Next</span>
        <ChevronRight :size="16" aria-hidden="true" />
      </button>
    </div>

    <p class="pagination-info">
      Page {{ currentPage.toLocaleString() }} of {{ lastPage.toLocaleString() }}
      <template v-if="totalItems > 0">
        • {{ totalItems.toLocaleString() }} total entries
      </template>
    </p>
  </nav>
</template>

<style scoped>
.pagination-wrap {
  margin-top: 2rem;
}

.pagination {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.6rem;
  flex-wrap: wrap;
}

.pagination-pages {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  flex-wrap: wrap;
  justify-content: center;
}

.page-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.25rem;
  min-width: 40px;
  height: 38px;
  padding: 0 0.75rem;
  background: var(--surface-raised);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  color: var(--text-highlight);
  font-size: 0.88rem;
  font-weight: 600;
  cursor: pointer;
  transition: border-color 0.18s ease, background-color 0.18s ease, transform 0.18s ease;
}

.page-btn:hover:not(:disabled) {
  border-color: var(--primary-color);
  transform: translateY(-1px);
}

.page-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.page-btn--active {
  background: var(--primary-color);
  border-color: var(--primary-color);
  color: var(--text-on-brand);
}

.page-ellipsis {
  padding: 0 0.3rem;
  color: var(--text-muted);
  font-weight: 700;
}

.pagination-info {
  text-align: center;
  margin-top: 0.75rem;
  font-size: 0.85rem;
  color: var(--text-muted);
}

@media (max-width: 480px) {
  .pagination-pages .page-btn:not(.page-btn--active) {
    display: none;
  }
}
</style>
