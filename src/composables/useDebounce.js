import { ref, watch, onUnmounted } from 'vue';

export function useDebouncedValue(sourceRef, delayMs = 400) {
  const debounced = ref(sourceRef.value);
  let timer = null;

  watch(sourceRef, (val) => {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      debounced.value = val;
    }, delayMs);
  });

  onUnmounted(() => {
    if (timer) clearTimeout(timer);
  });

  return debounced;
}
