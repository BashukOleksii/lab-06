<script setup>
defineProps({
    label: {
        type: String,
        default: 'Завантаження...',
    },
});
</script>

<template>
    <div
        class="d-flex align-items-center gap-3 py-4"
        role="status"
    >
        <div
            class="spinner-border text-primary"
            aria-hidden="true"
        ></div>

        <span>{{ label }}</span>
    </div>
</template>