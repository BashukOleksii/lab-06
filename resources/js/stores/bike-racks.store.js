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

    let lastFilters = {};

    let sessionEpoch = 0;

    function cancel() {
        requestId++;

        controller?.abort();

        controller = null;

        loading.value = false;
    }

    function reset() {
        sessionEpoch++;

        cancel();

        items.value = [];

        meta.value = null;

        error.value = null;

        lastFilters = {};
    }

    async function load(filters = {}) {
        cancel();

        lastFilters = { ...filters };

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

    async function refresh() {
        const filters = { ...lastFilters };

        const result = await load(filters);

        if (
            result
            && Number(filters.page ?? 1) > result.last_page
        ) {
            return load({
                ...filters,

                page: Math.max(1, result.last_page),
            });
        }

        return result;
    }

    async function mutate(request, ...args) {
        const currentEpoch = sessionEpoch;

        const result = await request(...args);

        if (currentEpoch === sessionEpoch) {
            await refresh();
        }

        return result;
    }

    function create(data) {
        return mutate(
            bikeRacksApi.create,
            data,
        );
    }

    function update(id, data) {
        return mutate(
            bikeRacksApi.update,
            id,
            data,
        );
    }

    function remove(id) {
        return mutate(
            bikeRacksApi.remove,
            id,
        );
    }

    function open(id) {
        return mutate(
            bikeRacksApi.open,
            id,
        );
    }

    return {
        items,
        meta,
        loading,
        error,

        total,

        load,
        refresh,
        cancel,
        reset,

        create,
        update,
        remove,
        open,
    };
});