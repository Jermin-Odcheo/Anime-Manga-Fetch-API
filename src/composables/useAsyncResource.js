import { ref, onUnmounted } from 'vue';

export function useAsyncResource(fetcher, options = {}) {
  const { initialData = null } = options;
  const data = ref(initialData);
  const loading = ref(false);
  const error = ref(null);
  let activeController = null;

  async function execute(...args) {
    if (activeController) {
      activeController.abort();
    }
    const controller = new AbortController();
    activeController = controller;

    loading.value = true;
    error.value = null;

    try {
      const result = await fetcher(...args, controller.signal);
      if (!controller.signal.aborted) {
        data.value = result;
      }
      return result;
    } catch (err) {
      if (err?.name === 'AbortError') {
        return undefined;
      }
      error.value = err;
      throw err;
    } finally {
      if (activeController === controller) {
        loading.value = false;
        activeController = null;
      }
    }
  }

  function cancel() {
    if (activeController) {
      activeController.abort();
      activeController = null;
    }
  }

  onUnmounted(cancel);

  return {
    data,
    loading,
    error,
    execute,
    cancel,
  };
}
