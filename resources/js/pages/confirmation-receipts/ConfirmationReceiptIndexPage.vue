<script setup>
import {
    computed,
    reactive,
    watch,
} from 'vue';

import { useRoute, useRouter } from 'vue-router';

import { confirmationReceiptsApi }
    from '../../api/confirmation-receipts.api';

import { useAsyncData }
    from '../../composables/useAsyncData';

import {
    DEFAULT_RECEIPT_FILTERS,
    readReceiptFilters,
    toReceiptQuery,
} from '../../utils/receipt-filters';

import LoadingState
    from '../../components/common/LoadingState.vue';

import ErrorState
    from '../../components/common/ErrorState.vue';

import PaginationControls
    from '../../components/common/PaginationControls.vue';

const router = useRouter();
const route = useRoute();

const filters = computed(() => {
    return readReceiptFilters(route.query);
});

const draft = reactive({
    search: '',
    per_page: DEFAULT_RECEIPT_FILTERS.per_page,
});

const {
    data: result,
    loading,
    error,
    load,
} = useAsyncData(confirmationReceiptsApi.list);

const receipts = computed(() => {
    return result.value?.data ?? [];
});

const meta = computed(() => {
    return result.value?.meta ?? null;
});

const total = computed(() => {
    return meta.value?.total ?? 0;
});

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
    filters,

    (value) => {
        draft.search = value.search;

        draft.per_page = value.per_page;
    },

    {
        immediate: true,
    },
);

async function loadList() {
    if (route.name !== 'confirmation-receipts.index') {
        return;
    }

    const currentPath = route.fullPath;

    const currentFilters = {
        ...filters.value,
    };

    const response = await load(
        toReceiptQuery(currentFilters),
    );

    if (
        response
        && route.name === 'confirmation-receipts.index'
        && route.fullPath === currentPath
        && currentFilters.page > response.meta.last_page
    ) {
        await router.replace({
            name: 'confirmation-receipts.index',

            query: toReceiptQuery({
                ...currentFilters,

                page: Math.max(
                    1,
                    response.meta.last_page,
                ),
            }),
        });
    }
}

function changeFilters() {
    return router.push({
        name: 'confirmation-receipts.index',

        query: toReceiptQuery(
            readReceiptFilters({
                search: draft.search,
                per_page: draft.per_page,
                page: 1,
            }),
        ),
    });
}

function resetFilters() {
    draft.search = '';

    draft.per_page = DEFAULT_RECEIPT_FILTERS.per_page;

    return router.push({
        name: 'confirmation-receipts.index',

        query: toReceiptQuery(DEFAULT_RECEIPT_FILTERS),
    });
}

function changePage(page) {
    return router.push({
        name: 'confirmation-receipts.index',

        query: toReceiptQuery({
            ...filters.value,

            page,
        }),
    });
}

watch(
    () => route.fullPath,

    loadList,

    {
        immediate: true,
    },
);
</script>

<template>
    <section>
        <div
            class="d-flex flex-wrap
                   justify-content-between
                   align-items-center gap-2 mb-3"
        >
            <h1 class="h3 mb-0">
                Чеки підтвердження відкриття
            </h1>

            <button
                type="button"
                class="btn btn-outline-primary"
                :disabled="loading"
                @click="loadList"
            >
                Оновити список
            </button>
        </div>

        <form
            class="row g-2 align-items-end mb-4"
            @submit.prevent="changeFilters"
        >
            <div class="col-sm-7 col-lg-6">
                <label
                    for="receipt-search"
                    class="form-label"
                >
                    Пошук
                </label>

                <input
                    id="receipt-search"
                    v-model.trim="draft.search"
                    type="search"
                    class="form-control"
                    placeholder="Назва парковки або текст чека"
                    maxlength="120"
                >
            </div>

            <div class="col-sm-5 col-lg-2">
                <label
                    for="receipt-per-page"
                    class="form-label"
                >
                    На сторінці
                </label>

                <input
                    id="receipt-per-page"
                    v-model.number="draft.per_page"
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
                    Знайти
                </button>

                <button
                    type="button"
                    class="btn btn-outline-secondary"
                    @click="resetFilters"
                >
                    Скинути
                </button>
            </div>
        </form>

        <LoadingState
            v-if="loading"
            label="Завантаження чеків..."
        />

        <ErrorState
            v-else-if="error"
            :message="error.message"
            retryable
            @retry="loadList"
        />

        <template v-else-if="result">
            <p class="text-body-secondary">
                Знайдено {{ total }} чеків.
            </p>

            <div
                v-if="receipts.length === 0"
                class="alert alert-info"
                role="status"
            >
                За заданими параметрами чеків не знайдено.
            </div>

            <template v-else>
                <div class="table-responsive">
                    <table class="table table-striped align-middle">
                        <thead>
                            <tr>
                                <th scope="col">
                                    Номер
                                </th>

                                <th scope="col">
                                    Велопарковка
                                </th>

                                <th scope="col">
                                    Квартал
                                </th>

                                <th scope="col">
                                    Підтвердження
                                </th>

                                <th scope="col">
                                    Дата формування
                                </th>
                            </tr>
                        </thead>

                        <tbody>
                            <tr
                                v-for="receipt in receipts"
                                :key="receipt.id"
                            >
                                <td>
                                    {{ receipt.id }}
                                </td>

                                <td>
                                    <RouterLink
                                        :to="{
                                            name: 'bike-racks.show',
                                            params: {
                                                id: receipt.bike_rack_id,
                                            },
                                        }"
                                    >
                                        {{ receipt.bike_rack?.title
                                            ?? `Парковка №${receipt.bike_rack_id}` }}
                                    </RouterLink>
                                </td>

                                <td>
                                    {{ receipt.bike_rack?.district?.name
                                        ?? '—' }}
                                </td>

                                <td class="text-break">
                                    {{ receipt.summary }}
                                </td>

                                <td>
                                    {{ formatDate(receipt.created_at) }}
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>

                <PaginationControls
                    v-if="meta"
                    :current-page="meta.current_page"
                    :last-page="meta.last_page"
                    :total="meta.total"
                    :disabled="loading"
                    @change="changePage"
                />
            </template>
        </template>
    </section>
</template>