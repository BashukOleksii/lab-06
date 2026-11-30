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

import ErrorState
    from '../../components/common/ErrorState.vue';

import LoadingState
    from '../../components/common/LoadingState.vue';

import ConfirmAction
    from '../../components/common/ConfirmAction.vue';

const router = useRouter();
const route = useRoute();

const rackId = computed(() => route.params.id);

const noteId = computed(() => route.params.noteId);

const listQuery = computed(() => {
    return toQuery(readFilters(route.query));
});

const {
    data: note,
    loading,
    error,
    load,
} = useAsyncData(notesApi.show);

const {
    submitting: deleting,
    error: deletingError,
    execute: executeDelete,
    reset,
} = useMutation(notesApi.remove);

const dateFormatter = new Intl.DateTimeFormat('uk-UA', {
    dateStyle: 'short',
    timeStyle: 'short',
    timeZone: 'Europe/Kyiv',
});

function formatDate(value) {
    return value
        ? dateFormatter.format(new Date(value))
        : '—';
}

watch(
    [rackId, noteId],

    ([currentRackId, currentNoteId]) => {
        if (route.name !== 'bike-racks.notes.show') {
            return;
        }

        reset();

        void load(
            currentRackId,
            currentNoteId,
        );
    },

    {
        immediate: true,
    },
);

function loadNote() {
    return load(
        rackId.value,
        noteId.value,
    );
}

async function removeNote() {
    if (deleting.value) {
        return;
    }

    const currentRackId = rackId.value;
    const currentNoteId = noteId.value;

    const result = await executeDelete(
        currentRackId,
        currentNoteId,
    );

    if (
        result?.ok
        && route.name === 'bike-racks.notes.show'
        && rackId.value === currentRackId
        && noteId.value === currentNoteId
    ) {
        await router.replace({
            name: 'bike-racks.show',

            params: {
                id: currentRackId,
            },

            query: listQuery.value,
        });
    }
}
</script>

<template>
    <section>
        <LoadingState
            v-if="loading"
            label="Завантаження примітки..."
        />

        <ErrorState
            v-else-if="error"
            :message="error.message"
            :retryable="![403, 404].includes(error.status)"
            @retry="loadNote"
        />

        <template v-else-if="note">
            <h1 class="h3 mb-3">
                {{ note.title }}
            </h1>

            <p class="text-body-secondary">
                Велопарковка №{{ rackId }}
            </p>

            <ErrorState
                v-if="deletingError"
                :message="deletingError.message"
            />

            <div class="card mb-4">
                <div class="card-body">
                    <p
                        class="text-break mb-0"
                        style="white-space: pre-wrap"
                    >{{ note.body }}</p>
                </div>
            </div>

            <dl class="row">
                <dt class="col-sm-4">
                    Створено
                </dt>

                <dd class="col-sm-8">
                    {{ formatDate(note.created_at) }}
                </dd>

                <dt class="col-sm-4">
                    Оновлено
                </dt>

                <dd class="col-sm-8">
                    {{ formatDate(note.updated_at) }}
                </dd>
            </dl>

            <div class="d-flex flex-wrap gap-2 mb-3">
                <RouterLink
                    v-if="!deleting"
                    :to="{
                        name: 'bike-racks.notes.edit',
                        params: {
                            id: rackId,
                            noteId,
                        },
                        query: listQuery,
                    }"
                    class="btn btn-outline-primary"
                >
                    Редагувати
                </RouterLink>

                <ConfirmAction
                    label="Видалити примітку"
                    message="Ви дійсно бажаєте видалити цю примітку?"
                    :busy="deleting"
                    @confirm="removeNote"
                />

                <button
                    type="button"
                    class="btn btn-outline-secondary"
                    :disabled="deleting"
                    @click="loadNote"
                >
                    Оновити
                </button>
            </div>
        </template>

        <RouterLink
            :to="{
                name: 'bike-racks.show',
                params: { id: rackId },
                query: listQuery,
            }"
            class="btn btn-outline-secondary"
        >
            До велопарковки
        </RouterLink>
    </section>
</template>