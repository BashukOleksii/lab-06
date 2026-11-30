<script setup>
defineProps({
    message: {
        type: String,
        required: true,
    },

    retryable: {
        type: Boolean,
        default: false,
    },
});

const emit = defineEmits(['retry']);
</script>

<template>
    <div class="alert alert-danger" role="alert">
        <p :class="retryable ? 'mb-2' : 'mb-0'">
            {{ message }}
        </p>

        <button
            v-if="retryable"
            type="button"
            class="btn btn-outline-danger btn-sm"
            @click="emit('retry')"
        >
            Спробувати повторно
        </button>
    </div>
</template>