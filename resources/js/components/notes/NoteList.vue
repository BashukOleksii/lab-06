<script setup>
defineProps({
    notes: {
        type: Array,
        default: () => [],
    },

    rackId: {
        type: [Number, String],
        required: true,
    },

    listQuery: {
        type: Object,
        default: () => ({}),
    },

    disabled: {
        type: Boolean,
        default: false,
    },
});
</script>

<template>
    <div class="card mb-4">
        <div class="card-body">
            <div
                class="d-flex flex-wrap
                       justify-content-between
                       align-items-center gap-2 mb-3"
            >
                <h2 class="h5 mb-0">
                    Примітки ({{ notes.length }})
                </h2>

                <RouterLink
                    v-if="!disabled"
                    :to="{
                        name: 'bike-racks.notes.create',
                        params: { id: rackId },
                        query: listQuery,
                    }"
                    class="btn btn-outline-primary btn-sm"
                >
                    Додати примітку
                </RouterLink>
            </div>

            <p
                v-if="notes.length === 0"
                class="text-body-secondary mb-0"
            >
                Приміток поки немає.
            </p>

            <ul v-else class="list-group list-group-flush">
                <li
                    v-for="note in notes"
                    :key="note.id"
                    class="list-group-item px-0"
                >
                    <div
                        class="d-flex flex-wrap
                               justify-content-between
                               align-items-center gap-2"
                    >
                        <RouterLink
                            v-if="!disabled"
                            :to="{
                                name: 'bike-racks.notes.show',
                                params: {
                                    id: rackId,
                                    noteId: note.id,
                                },
                                query: listQuery,
                            }"
                            class="fw-semibold text-decoration-none"
                        >
                            {{ note.title }}
                        </RouterLink>

                        <span v-else class="fw-semibold">
                            {{ note.title }}
                        </span>

                        <RouterLink
                            v-if="!disabled"
                            :to="{
                                name: 'bike-racks.notes.edit',
                                params: {
                                    id: rackId,
                                    noteId: note.id,
                                },
                                query: listQuery,
                            }"
                            class="btn btn-outline-secondary btn-sm"
                        >
                            Редагувати
                        </RouterLink>
                    </div>

                    <p class="text-body-secondary text-break mb-0 mt-2">
                        {{ note.body }}
                    </p>
                </li>
            </ul>
        </div>
    </div>
</template>