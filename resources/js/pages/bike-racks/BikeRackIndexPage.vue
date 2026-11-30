<script setup>
import {
    computed,
    ref,
    watch,
    onMounted,
    onUnmounted,
} from 'vue';

import { storeToRefs } from 'pinia';

import { useRoute, useRouter } from 'vue-router';

import { useBikeRacksStore }
    from '../../stores/bike-racks.store';

import { districtsApi }
    from '../../api/districts.api';

import { getHttpError }
    from '../../utils/http-errors';

import {
    DEFAULT_FILTERS,
    readFilters,
    toQuery,
} from '../../utils/bike-rack-filters';

import BikeRackFilterBar
    from '../../components/bike-racks/BikeRackFilterBar.vue';

import BikeRackRow
    from '../../components/bike-racks/BikeRackRow.vue';

import BikeRackSummary
    from '../../components/bike-racks/BikeRackSummary.vue';

import PaginationControls
    from '../../components/common/PaginationControls.vue';

import LoadingState
    from '../../components/common/LoadingState.vue';

import ErrorState
    from '../../components/common/ErrorState.vue';

const router = useRouter();

const route = useRoute();

const store = useBikeRacksStore();

const {
    items,
    meta,
    loading,
    error,
} = storeToRefs(store);

const districts = ref([]);

const districtsLoading = ref(false);

const districtsError = ref(null);

let districtsController = null;

const filters = computed(() => {
    return readFilters(route.query);
});

async function loadDistricts() {
    districtsController?.abort();

    const controller = new AbortController();

    districtsController = controller;

    districtsLoading.value = true;

    districtsError.value = null;

    try {
        const result = await districtsApi.list(
            controller.signal,
        );

        if (!controller.signal.aborted) {
            districts.value = result;
        }
    } catch (exception) {
        if (!controller.signal.aborted) {
            districtsError.value =
                getHttpError(exception).message;
        }
    } finally {
        if (districtsController === controller) {
            districtsLoading.value = false;

            districtsController = null;
        }
    }
}

async function loadList() {
    if (route.name !== 'bike-racks.index') {
        return;
    }

    const currentPath = route.fullPath;

    const currentFilters = {
        ...filters.value,
    };

    const result = await store.load(
        toQuery(currentFilters),
    );

    if (
        result
        && route.name === 'bike-racks.index'
        && route.fullPath === currentPath
        && currentFilters.page > result.last_page
    ) {
        await router.replace({
            name: 'bike-racks.index',

            query: toQuery({
                ...currentFilters,

                page: Math.max(
                    1,
                    result.last_page,
                ),
            }),
        });
    }
}

function changeFilters(values) {
    return router.push({
        name: 'bike-racks.index',

        query: toQuery(
            readFilters({
                ...values,

                page: 1,
            }),
        ),
    });
}

function resetFilters() {
    return router.push({
        name: 'bike-racks.index',

        query: toQuery(DEFAULT_FILTERS),
    });
}

function changePage(page) {
    return router.push({
        name: 'bike-racks.index',

        query: toQuery({
            ...filters.value,

            page,
        }),
    });
}

function showRack(id) {
    window.location.assign(`/bike-racks/${id}`);
}

watch(
    () => route.fullPath,

    loadList,

    {
        immediate: true,
    },
);

onMounted(() => {
    void loadDistricts();
});

onUnmounted(() => {
    districtsController?.abort();

    districtsController = null;

    store.cancel();
});
</script>

<template>
    <section>
        <div
            class="d-flex flex-wrap
                   justify-content-between
                   align-items-center gap-2 mb-3"
        >
            <h1 class="h3 mb-0">
                Мої велопарковки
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

        <ErrorState
            v-if="districtsError"
            :message="districtsError"
            retryable
            @retry="loadDistricts"
        />

        <BikeRackFilterBar
            :filters="filters"
            :districts="districts"
            :disabled="districtsLoading"
            @change="changeFilters"
            @reset="resetFilters"
        />

        <BikeRackSummary />

        <LoadingState
            v-if="loading"
            label="Завантаження велопарковок..."
        />

        <ErrorState
            v-else-if="error"
            :message="error.message"
            retryable
            @retry="loadList"
        />

        <div
            v-else-if="items.length === 0"
            class="alert alert-info"
            role="status"
        >
            За заданими параметрами
            велопарковок не знайдено.
        </div>

        <template v-else>
            <div class="table-responsive">
                <table class="table table-striped align-middle">
                    <thead>
                        <tr>
                            <th scope="col">
                                Назва
                            </th>

                            <th scope="col">
                                Квартал
                            </th>

                            <th scope="col">
                                Місць
                            </th>

                            <th scope="col">
                                Запланована дата
                            </th>

                            <th scope="col">
                                Статус
                            </th>
                        </tr>
                    </thead>

                    <tbody>
                        <BikeRackRow
                            v-for="rack in items"
                            :key="rack.id"
                            :rack="rack"
                            @select="showRack"
                        />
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
    </section>
</template>