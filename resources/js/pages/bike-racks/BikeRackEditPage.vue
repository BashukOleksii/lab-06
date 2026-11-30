<script setup>
import { computed, watch, onMounted } from 'vue';

import { useRoute, useRouter } from 'vue-router';

import { useBikeRacksStore }
    from '../../stores/bike-racks.store';

import { bikeRacksApi }
    from '../../api/bike-racks.api';

import { districtsApi }
    from '../../api/districts.api';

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

const id = computed(() => route.params.id);

const listQuery = computed(() => {
    return toQuery(readFilters(route.query));
});

const {
    data: rack,
    loading: rackLoading,
    error: rackError,
    load: loadRack,
} = useAsyncData(bikeRacksApi.show);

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
    reset,
} = useMutation(store.update);

watch(
    id,

    (value) => {
        if (route.name !== 'bike-racks.edit') {
            return;
        }

        reset();

        void loadRack(value);
    },

    {
        immediate: true,
    },
);

onMounted(() => loadDistricts());

async function submit(data) {
    const rackId = id.value;

    const result = await execute(
        rackId,
        data,
    );

    if (
        result?.ok
        && route.name === 'bike-racks.edit'
        && id.value === rackId
    ) {
        await router.replace({
            name: 'bike-racks.show',

            params: {
                id: rackId,
            },

            query: listQuery.value,
        });
    }
}
</script>

<template>
    <section>
        <h1 class="h3 mb-4">
            Редагування велопарковки
        </h1>

        <LoadingState
            v-if="rackLoading || districtsLoading"
            label="Завантаження даних..."
        />

        <ErrorState
            v-else-if="rackError"
            :message="rackError.message"
            :retryable="![403, 404].includes(rackError.status)"
            @retry="loadRack(id)"
        />

        <ErrorState
            v-else-if="districtsError"
            :message="districtsError.message"
            retryable
            @retry="loadDistricts()"
        />

        <template v-else-if="rack">
            <ErrorState
                v-if="error"
                :message="error.message"
            />

            <BikeRackForm
                :initial="rack"
                :districts="districts"
                :errors="errors"
                :submitting="submitting"
                submit-label="Зберегти зміни"
                @submit="submit"
            />

            <RouterLink
                :to="{
                    name: 'bike-racks.show',
                    params: { id },
                    query: listQuery,
                }"
                class="btn btn-outline-secondary mt-3"
            >
                Скасувати
            </RouterLink>
        </template>

        <RouterLink
            :to="{
                name: 'bike-racks.index',
                query: listQuery,
            }"
            class="btn btn-outline-secondary mt-3 ms-2"
        >
            До списку
        </RouterLink>
    </section>
</template>