<script setup>
import { reactive, watch } from 'vue';

import {
    DEFAULT_FILTERS,
    SORT_OPTIONS,
} from '../../utils/bike-rack-filters';

const props = defineProps({
    filters: {
        type: Object,
        required: true,
    },

    districts: {
        type: Array,
        default: () => [],
    },

    disabled: {
        type: Boolean,
        default: false,
    },
});

const emit = defineEmits([
    'change',
    'reset',
]);

const draft = reactive({
    ...DEFAULT_FILTERS,
});

watch(
    () => props.filters,

    (filters) => {
        Object.assign(draft, filters);
    },

    {
        immediate: true,
    },
);

function submit() {
    emit('change', {
        search: draft.search,
        district_id: draft.district_id,
        status: draft.status,
        sort: draft.sort,
        per_page: draft.per_page,
    });
}

function reset() {
    Object.assign(draft, DEFAULT_FILTERS);

    emit('reset');
}
</script>

<template>
    <form
        class="row g-2 align-items-end mb-4"
        @submit.prevent="submit"
    >
        <div class="col-sm-6 col-lg">
            <label for="search" class="form-label">
                Пошук
            </label>

            <input
                v-model.trim="draft.search"
                id="search"
                type="search"
                class="form-control"
                maxlength="120"
            >
        </div>

        <div class="col-sm-6 col-lg">
            <label for="district_id" class="form-label">
                Квартал
            </label>

            <select
                v-model="draft.district_id"
                id="district_id"
                class="form-select"
                :disabled="disabled"
            >
                <option value="">Усі квартали</option>

                <option
                    v-for="district in districts"
                    :key="district.id"
                    :value="String(district.id)"
                >
                    {{ district.name }}
                </option>
            </select>
        </div>

        <div class="col-sm-6 col-lg">
            <label for="status" class="form-label">
                Статус
            </label>

            <select
                v-model="draft.status"
                id="status"
                class="form-select"
            >
                <option value="">Усі статуси</option>

                <option value="draft">
                    Чернетка
                </option>

                <option value="confirmed">
                    Відкриття підтверджено
                </option>
            </select>
        </div>

        <div class="col-sm-6 col-lg">
            <label for="sort" class="form-label">
                Сортування
            </label>

            <select
                v-model="draft.sort"
                id="sort"
                class="form-select"
            >
                <option
                    v-for="option in SORT_OPTIONS"
                    :key="option.value"
                    :value="option.value"
                >
                    {{ option.label }}
                </option>
            </select>
        </div>

        <div class="col-sm-6 col-lg-auto">
            <label for="per_page" class="form-label">
                На сторінці
            </label>

            <input
                v-model.number="draft.per_page"
                id="per_page"
                type="number"
                class="form-control"
                min="1"
                max="50"
                step="1"
                required
            >
        </div>

        <div class="col-12 col-lg-auto d-flex gap-2">
            <button
                type="submit"
                class="btn btn-primary"
            >
                Фільтрувати
            </button>

            <button
                type="button"
                class="btn btn-outline-secondary"
                @click="reset"
            >
                Скинути
            </button>
        </div>
    </form>
</template>