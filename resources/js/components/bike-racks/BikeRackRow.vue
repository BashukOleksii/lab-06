<script setup>
import { computed } from 'vue';

const props = defineProps({
    rack: {
        type: Object,
        required: true,
    },
});

const emit = defineEmits(['select']);

const statusLabel = computed(() => {
    return props.rack.status === 'draft'
        ? 'Чернетка'
        : 'Відкриття підтверджено';
});

const statusClass = computed(() => {
    return props.rack.status === 'draft'
        ? 'text-bg-secondary'
        : 'text-bg-success';
});

const formattedDate = computed(() => {
    return props.rack.scheduled_opening_on
        ?.split('-')
        .reverse()
        .join('.') ?? '—';
});
</script>

<template>
    <tr>
        <td>
            <button
                type="button"
                class="btn btn-link p-0 text-start"
                @click="emit('select', rack.id)"
            >
                {{ rack.title }}
            </button>
        </td>

        <td>
            {{ rack.district?.name ?? '—' }}
        </td>

        <td>
            {{ rack.slot_count }}
        </td>

        <td>
            {{ formattedDate }}
        </td>

        <td>
            <span class="badge" :class="statusClass">
                {{ statusLabel }}
            </span>
        </td>
    </tr>
</template>