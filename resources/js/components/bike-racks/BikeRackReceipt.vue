<script setup>
import { computed } from 'vue';

const props = defineProps({
    status: {
        type: String,
        required: true,
    },

    receipt: {
        type: Object,
        default: null,
    },

    loading: {
        type: Boolean,
        default: false,
    },
});

const emit = defineEmits(['refresh']);

const formattedDate = computed(() => {
    const value = props.receipt?.created_at;

    if (!value) {
        return '—';
    }

    return new Intl.DateTimeFormat('uk-UA', {
        dateStyle: 'short',
        timeStyle: 'short',
        timeZone: 'Europe/Kyiv',
    }).format(new Date(value));
});
</script>

<template>
    <div class="card mb-4">
        <div class="card-body">
            <h2 class="h5 mb-3">
                Чек підтвердження відкриття
            </h2>

            <p
                v-if="status === 'draft'"
                class="text-body-secondary mb-0"
            >
                Чек буде сформовано після
                підтвердження відкриття.
            </p>

            <template v-else-if="!receipt">
                <div class="alert alert-warning">
                    Відкриття велопарковки підтверджено.
                    Очікується формування чека.
                </div>

                <button
                    type="button"
                    class="btn btn-outline-secondary btn-sm"
                    :disabled="loading"
                    @click="emit('refresh')"
                >
                    Оновити інформацію
                </button>
            </template>

            <template v-else>
                <span class="badge text-bg-success mb-3">
                    Чек сформовано
                </span>

                <dl class="row mb-0">
                    <dt class="col-sm-4">
                        Номер чека
                    </dt>

                    <dd class="col-sm-8">
                        {{ receipt.id }}
                    </dd>

                    <dt class="col-sm-4">
                        Підтвердження
                    </dt>

                    <dd class="col-sm-8">
                        {{ receipt.summary }}
                    </dd>

                    <dt class="col-sm-4">
                        Дата формування
                    </dt>

                    <dd class="col-sm-8">
                        {{ formattedDate }}
                    </dd>
                </dl>
            </template>
        </div>
    </div>
</template>