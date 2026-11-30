<script setup>
import { computed, watch } from 'vue';

import { useRoute, useRouter } from 'vue-router';

import { useBikeRacksStore }
    from '../../stores/bike-racks.store';

import { bikeRacksApi }
    from '../../api/bike-racks.api';

import { useAsyncData }
    from '../../composables/useAsyncData';

import { useMutation }
    from '../../composables/useMutation';

import {
    readFilters,
    toQuery,
} from '../../utils/bike-rack-filters';

import LoadingState
    from '../../components/common/LoadingState.vue';

import ErrorState
    from '../../components/common/ErrorState.vue';

import ConfirmAction
    from '../../components/common/ConfirmAction.vue';

import BikeRackReceipt
    from '../../components/bike-racks/BikeRackReceipt.vue';

const router = useRouter();
const route = useRoute();

const store = useBikeRacksStore();

const id = computed(() => route.params.id);

const listQuery = computed(() => {
    return toQuery(readFilters(route.query));
});

const {
    data: rack,
    loading,
    error,
    load,
} = useAsyncData(bikeRacksApi.show);

const {
    submitting: opening,
    error: openingError,
    execute: executeOpen,
    reset: resetOpen,
} = useMutation(store.open);

const {
    submitting: deleting,
    error: deletingError,
    execute: executeDelete,
    reset: resetDelete,
} = useMutation(store.remove);

const busy = computed(() => {
    return opening.value || deleting.value;
});

const actionError = computed(() => {
    return openingError.value ?? deletingError.value;
});

const formattedDate = computed(() => {
    return rack.value?.scheduled_opening_on
        ?.split('-')
        .reverse()
        .join('.') ?? '—';
});

const statusLabel = computed(() => {
    return rack.value?.status === 'draft'
        ? 'Чернетка'
        : 'Відкриття підтверджено';
});

watch(
    id,

    (value) => {
        if (route.name !== 'bike-racks.show') {
            return;
        }

        resetOpen();

        resetDelete();

        void load(value);
    },

    {
        immediate: true,
    },
);

function loadRack() {
    return load(id.value);
}

async function openRack() {
    if (busy.value) {
        return;
    }

    resetDelete();

    const rackId = id.value;

    const result = await executeOpen(rackId);

    if (
        result?.ok
        && route.name === 'bike-racks.show'
        && id.value === rackId
    ) {
        rack.value = {
            ...rack.value,
            ...result.data,
        };
    }
}

async function removeRack() {
    if (busy.value) {
        return;
    }

    resetOpen();

    const rackId = id.value;

    const result = await executeDelete(rackId);

    if (
        result?.ok
        && route.name === 'bike-racks.show'
        && id.value === rackId
    ) {
        await router.replace({
            name: 'bike-racks.index',

            query: listQuery.value,
        });
    }
}
</script>

<template>
    <section>
        <LoadingState
            v-if="loading"
            label="Завантаження велопарковки..."
        />

        <ErrorState
            v-else-if="error"
            :message="error.message"
            :retryable="![403, 404].includes(error.status)"
            @retry="loadRack"
        />

        <template v-else-if="rack">
            <h1 class="h3 mb-4">
                {{ rack.title }}
            </h1>

            <ErrorState
                v-if="actionError"
                :message="actionError.message"
            />

            <dl class="row">
                <dt class="col-sm-4">
                    Квартал
                </dt>

                <dd class="col-sm-8">
                    {{ rack.district?.name ?? '—' }}
                </dd>

                <dt class="col-sm-4">
                    Кількість місць
                </dt>

                <dd class="col-sm-8">
                    {{ rack.slot_count }}
                </dd>

                <dt class="col-sm-4">
                    Запланована дата відкриття
                </dt>

                <dd class="col-sm-8">
                    {{ formattedDate }}
                </dd>

                <dt class="col-sm-4">
                    Статус
                </dt>

                <dd class="col-sm-8">
                    <span
                        class="badge"
                        :class="rack.status === 'draft'
                            ? 'text-bg-secondary'
                            : 'text-bg-success'"
                    >
                        {{ statusLabel }}
                    </span>
                </dd>

                <dt class="col-sm-4">
                    Опис
                </dt>

                <dd class="col-sm-8">
                    {{ rack.description || 'Не вказано' }}
                </dd>
            </dl>

            <BikeRackReceipt
                :status="rack.status"
                :receipt="rack.confirmation_receipt"
                :loading="loading || busy"
                @refresh="loadRack"
            />

            <div class="card mb-4">
                <div class="card-body">
                    <h2 class="h5">
                        Примітки
                    </h2>

                    <p v-if="!rack.notes?.length"
                       class="text-body-secondary mb-0">
                        Приміток поки немає.
                    </p>

                    <ul v-else class="list-group list-group-flush">
                        <li
                            v-for="note in rack.notes"
                            :key="note.id"
                            class="list-group-item px-0"
                        >
                            {{ note.title }}
                        </li>
                    </ul>
                </div>
            </div>

            <div class="d-flex flex-wrap gap-2 mb-3">
                <RouterLink
                    v-if="!busy"
                    :to="{
                        name: 'bike-racks.edit',
                        params: { id: rack.id },
                        query: listQuery,
                    }"
                    class="btn btn-outline-primary"
                >
                    Редагувати
                </RouterLink>

                <ConfirmAction
                    v-if="rack.status === 'draft'"
                    label="Підтвердити відкриття"
                    message="Підтвердити відкриття велопарковки?"
                    variant="success"
                    :busy="opening"
                    :disabled="busy"
                    @confirm="openRack"
                />

                <ConfirmAction
                    label="Видалити"
                    message="Ви дійсно бажаєте видалити велопарковку та її примітки?"
                    :busy="deleting"
                    :disabled="busy"
                    @confirm="removeRack"
                />

                <button
                    type="button"
                    class="btn btn-outline-secondary"
                    :disabled="busy"
                    @click="loadRack"
                >
                    Оновити
                </button>
            </div>
        </template>

        <RouterLink
            :to="{
                name: 'bike-racks.index',
                query: listQuery,
            }"
            class="btn btn-outline-secondary"
        >
            До списку
        </RouterLink>
    </section>
</template>