<script setup>
defineProps({
    messages: {
        type: Array,
        default: () => [],
    },

    id: {
        type: String,
        default: undefined,
    },
});
</script>

<template>
    <div
        v-if="messages.length"
        :id="id"
        class="invalid-feedback d-block"
        role="alert"
    >
        <div
            v-for="(message, index) in messages"
            :key="index"
        >
            {{ message }}
        </div>
    </div>
</template>