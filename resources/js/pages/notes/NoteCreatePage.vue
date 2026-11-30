<script setup>
import { computed, watch } from 'vue';

import { useRoute, useRouter } from 'vue-router';

import { notesApi } from '../../api/notes.api';
import { bikeRacksApi } from '../../api/bike-racks.api';

import { useAsyncData }
    from '../../composables/useAsyncData';

import { useMutation }
    from '../../composables/useMutation';

import {
    readFilters,
    toQuery,
} from '../../utils/bike-rack-filters';

import NoteForm
    from '../../components/notes/NoteForm.vue';

import ErrorState
    from '../../components/common/ErrorState.vue';

import LoadingState
    from '../../components/common/LoadingState.vue';

const router = useRouter();
const route = useRoute();

const rackId = computed(() => route.params.id);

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
    submitting,
    error,
    errors,
    execute,
    reset,
} = useMutation(notesApi.create);

watch(
    rackId,

    (value) => {
        if (route.name !== 'bike-racks.notes.create') {
            return;
        }

        reset();

        void loadRack(value);
    },

    {
        immediate: true,
    },
);

async function submit(data) {
    const currentRackId = rackId.value;

    const result = await execute(
        currentRackId,
        data,
    );

    if (
        result?.ok
        && route.name === 'bike-racks.notes.create'
        && rackId.value === currentRackId
    ) {
        await router.replace({
            name: 'bike-racks.notes.show',

            params: {
                id: currentRackId,
                noteId: result.data.id,
            },

            query: listQuery.value,
        });
    }
}
</script>

<template>
    <section>
        <h1 class="h3 mb-3">
            Створення примітки
        </h1>

        <LoadingState
            v-if="rackLoading"
            label="Завантаження велопарковки..."
        />

        <ErrorState
            v-else-if="rackError"
            :message="rackError.message"
            :retryable="![403, 404].includes(rackError.status)"
            @retry="loadRack(rackId)"
        />

        <template v-else-if="rack">
            <p class="text-body-secondary mb-4">
                Велопарковка: {{ rack.title }}
            </p>

            <ErrorState
                v-if="error"
                :message="error.message"
            />

            <NoteForm
                :errors="errors"
                :submitting="submitting"
                submit-label="Створити примітку"
                @submit="submit"
            />
        </template>

        <RouterLink
            :to="{
                name: 'bike-racks.show',
                params: { id: rackId },
                query: listQuery,
            }"
            class="btn btn-outline-secondary mt-3"
        >
            До велопарковки
        </RouterLink>
    </section>
</template>