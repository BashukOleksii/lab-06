<script setup>
import { computed, watch } from 'vue';

import { useRoute, useRouter } from 'vue-router';

import { notesApi } from '../../api/notes.api';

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

const noteId = computed(() => route.params.noteId);

const listQuery = computed(() => {
    return toQuery(readFilters(route.query));
});

const {
    data: note,
    loading: noteLoading,
    error: noteError,
    load: loadNote,
} = useAsyncData(notesApi.show);

const {
    submitting,
    error,
    errors,
    execute,
    reset,
} = useMutation(notesApi.update);

watch(
    [rackId, noteId],

    ([currentRackId, currentNoteId]) => {
        if (route.name !== 'bike-racks.notes.edit') {
            return;
        }

        reset();

        void loadNote(
            currentRackId,
            currentNoteId,
        );
    },

    {
        immediate: true,
    },
);

async function submit(data) {
    const currentRackId = rackId.value;
    const currentNoteId = noteId.value;

    const result = await execute(
        currentRackId,
        currentNoteId,
        data,
    );

    if (
        result?.ok
        && route.name === 'bike-racks.notes.edit'
        && rackId.value === currentRackId
        && noteId.value === currentNoteId
    ) {
        await router.replace({
            name: 'bike-racks.notes.show',

            params: {
                id: currentRackId,
                noteId: currentNoteId,
            },

            query: listQuery.value,
        });
    }
}
</script>

<template>
    <section>
        <h1 class="h3 mb-3">
            Редагування примітки
        </h1>

        <p class="text-body-secondary">
            Велопарковка №{{ rackId }}
        </p>

        <LoadingState
            v-if="noteLoading"
            label="Завантаження примітки..."
        />

        <ErrorState
            v-else-if="noteError"
            :message="noteError.message"
            :retryable="![403, 404].includes(noteError.status)"
            @retry="loadNote(rackId, noteId)"
        />

        <template v-else-if="note">
            <ErrorState
                v-if="error"
                :message="error.message"
            />

            <NoteForm
                :initial="note"
                :errors="errors"
                :submitting="submitting"
                submit-label="Зберегти зміни"
                @submit="submit"
            />

            <RouterLink
                :to="{
                    name: 'bike-racks.notes.show',
                    params: {
                        id: rackId,
                        noteId,
                    },
                    query: listQuery,
                }"
                class="btn btn-outline-secondary mt-3 me-2"
            >
                Скасувати
            </RouterLink>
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