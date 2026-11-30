<script setup>
const props = defineProps({
    label: {
        type: String,
        required: true,
    },

    message: {
        type: String,
        required: true,
    },

    busy: {
        type: Boolean,
        default: false,
    },

    disabled: {
        type: Boolean,
        default: false,
    },

    variant: {
        type: String,
        default: 'outline-danger',
    },
});

const emit = defineEmits(['confirm']);

function confirmAction() {
    if (props.busy || props.disabled) {
        return;
    }

    if (window.confirm(props.message)) {
        emit('confirm');
    }
}
</script>

<template>
    <button
        type="button"
        class="btn"
        :class="`btn-${variant}`"
        :disabled="busy || disabled"
        @click="confirmAction"
    >
        {{ busy ? 'Виконується...' : label }}
    </button>
</template>