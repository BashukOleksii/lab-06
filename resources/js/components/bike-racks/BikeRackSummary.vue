<script setup>
import { storeToRefs } from 'pinia';

import { useBikeRacksStore } from '../../stores/bike-racks.store';

const store = useBikeRacksStore();

const {
    total,
    meta,
    loading,
} = storeToRefs(store);
</script>

<template>
    <p class="text-body-secondary">
        <template v-if="loading">
            Оновлення списку...
        </template>

        <template v-else-if="meta">
            Знайдено {{ total }} записів.
        </template>

        <template v-else>
            Кількість записів поки невідома.
        </template>
    </p>
</template>