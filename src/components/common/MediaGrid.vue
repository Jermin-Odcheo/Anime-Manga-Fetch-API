<script setup>
import MediaCard from './MediaCard.vue';

defineProps({
  items: { type: Array, required: true },
  ranked: { type: Boolean, default: false },
  startRank: { type: Number, default: 1 },
});
</script>

<template>
  <div class="media-grid">
    <MediaCard
      v-for="(item, idx) in items"
      :key="item.id"
      :item="item"
      :rank="ranked ? startRank + idx : null"
    />
  </div>
</template>
