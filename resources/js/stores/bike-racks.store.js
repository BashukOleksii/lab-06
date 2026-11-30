import { computed, ref } from 'vue';
import { defineStore } from 'pinia';

import { bikeRacksApi } from '../api/bike-racks.api';
import { getHttpError } from '../utils/http-errors';

export const useBikeRacksStore = defineStore('bike-racks', () => {
    const items = ref([]);

    const meta = ref(null);

    const loading = ref(false);

    const error = ref(null);

    const total = computed(() => meta.value?.total ?? 0);
  
    let requestId = 0;

    let controller = null;

    function cancel() {
        requestId++;

        controller?.abort();

        controller = null;

        loading.value = false;
    }

    function reset() {
        cancel();

        items.value = [];
        meta.value = null;
        error.value = null;
    }

    async function load(filters = {}) {
        cancel();

        const currentId = requestId;

        const currentController = new AbortController();

        controller = currentController;

        loading.value = true;

        error.value = null;

        items.value = [];
        meta.value = null;

        try {
            const result = await bikeRacksApi.list(
                filters,
                currentController.signal,
            );

            if (currentId !== requestId) {
                return null;
            }

            items.value = result.data;

            meta.value = result.meta;

            return result.meta;
        } catch (exception) {
            if (
                currentId !== requestId
                || currentController.signal.aborted
            ) {
                return null;
            }

            error.value = getHttpError(exception);

            return null;
        } finally {
            if (currentId === requestId) {
                loading.value = false;

                controller = null;
            }
        }
    }

    return {
        items,
        meta,
        loading,
        error,

        total,

        load,
        cancel,
        reset,
    };
});