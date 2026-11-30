<script setup>
import { computed, onMounted } from 'vue';

import { useRoute, useRouter } from 'vue-router';

import { useBikeRacksStore }
    from '../../stores/bike-racks.store';

import { districtsApi } from '../../api/districts.api';

import { useAsyncData }
    from '../../composables/useAsyncData';

import { useMutation }
    from '../../composables/useMutation';

import {
    readFilters,
    toQuery,
} from '../../utils/bike-rack-filters';

import BikeRackForm
    from '../../components/bike-racks/BikeRackForm.vue';

import LoadingState
    from '../../components/common/LoadingState.vue';

import ErrorState
    from '../../components/common/ErrorState.vue';

const router = useRouter();
const route = useRoute();

const store = useBikeRacksStore();

const listQuery = computed(() => {
    return toQuery(readFilters(route.query));
});

const {
    data: districts,
    loading: districtsLoading,
    error: districtsError,
    load: loadDistricts,
} = useAsyncData(districtsApi.list, []);

const {
    submitting,
    error,
    errors,
    execute,
} = useMutation(store.create);

onMounted(() => loadDistricts());

async function submit(data) {
    const result = await execute(data);

    if (result?.ok) {
        await router.replace({
            name: 'bike-racks.show',

            params: {
                id: result.data.id,
            },

            query: listQuery.value,
        });
    }
}
</script>

<template>
    <section>
        <h1 class="h3 mb-4">
            Створення велопарковки
        </h1>

        <LoadingState
            v-if="districtsLoading"
            label="Завантаження кварталів..."
        />

        <ErrorState
            v-else-if="districtsError"
            :message="districtsError.message"
            retryable
            @retry="loadDistricts()"
        />

        <template v-else>
            <ErrorState
                v-if="error"
                :message="error.message"
            />

            <BikeRackForm
                :districts="districts"
                :errors="errors"
                :submitting="submitting"
                submit-label="Створити"
                @submit="submit"
            />
        </template>

        <RouterLink
            :to="{
                name: 'bike-racks.index',
                query: listQuery,
            }"
            class="btn btn-outline-secondary mt-3"
        >
            До списку
        </RouterLink>
    </section>
</template>