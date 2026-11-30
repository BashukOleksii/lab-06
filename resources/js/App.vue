<script setup>
import { useRoute } from 'vue-router';

import { useAuthStore } from './stores/auth.store';

import LoadingState
    from './components/common/LoadingState.vue';

const auth = useAuthStore();

const route = useRoute();
</script>

<template>
    <main
        v-if="auth.initializing && !route.name"
        class="container py-4"
    >
        <LoadingState
            label="Перевірка автентифікації..."
        />
    </main>

    <RouterView v-else />
</template>