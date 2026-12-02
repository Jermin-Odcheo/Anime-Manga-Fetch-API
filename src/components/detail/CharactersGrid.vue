<script setup>
defineProps({
  characters: { type: Array, required: true },
  showVoices: { type: Boolean, default: true },
});
</script>

<template>
  <section v-if="characters.length" class="detail-section">
    <div class="section-header">
      <div>
        <h2 class="section-title">Characters &amp; Cast</h2>
        <p class="section-subtitle">Main and featured supporting characters</p>
      </div>
    </div>

    <div class="characters-grid">
      <article v-for="entry in characters.slice(0, 12)" :key="entry.malId" class="char-card">
        <img :src="entry.image" :alt="entry.name" class="char-card__img" loading="lazy" />
        <div class="char-card__info">
          <h3 class="char-card__name">{{ entry.name }}</h3>
          <span class="char-card__role">{{ entry.role }}</span>
          <p
            v-if="showVoices && entry.voiceActors?.length"
            class="char-card__va"
          >
            VA: {{ entry.voiceActors[0].name }} ({{ entry.voiceActors[0].language }})
          </p>
        </div>
      </article>
    </div>
  </section>
</template>

<style scoped>
.characters-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 0.85rem;
}

.char-card {
  display: flex;
  gap: 0.75rem;
  align-items: center;
  background: var(--surface-raised);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-md);
  padding: 0.65rem;
}

.char-card__img {
  width: 54px;
  height: 76px;
  object-fit: cover;
  border-radius: var(--radius-sm);
  flex-shrink: 0;
}

.char-card__info {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
}

.char-card__name {
  font-size: 0.9rem;
  font-weight: 700;
  color: var(--text-highlight);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.char-card__role {
  font-size: 0.76rem;
  font-weight: 600;
  color: var(--primary-color);
}

.char-card__va {
  font-size: 0.76rem;
  color: var(--text-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>
