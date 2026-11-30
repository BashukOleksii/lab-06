<script setup>
import { reactive, watch } from 'vue';

import FormFieldError
    from '../common/FormFieldError.vue';

const props = defineProps({
    initial: {
        type: Object,
        default: () => ({}),
    },

    districts: {
        type: Array,
        default: () => [],
    },

    errors: {
        type: Object,
        default: () => ({}),
    },

    submitting: {
        type: Boolean,
        default: false,
    },

    submitLabel: {
        type: String,
        default: 'Зберегти',
    },
});

const emit = defineEmits(['submit']);

const form = reactive({
    district_id: '',
    title: '',
    description: '',
    slot_count: '',
    scheduled_opening_on: '',
});

watch(
    () => props.initial,

    (initial) => {
        Object.assign(form, {
            district_id: initial.district_id ?? '',
            title: initial.title ?? '',
            description: initial.description ?? '',
            slot_count: initial.slot_count ?? '',
            scheduled_opening_on:
                initial.scheduled_opening_on ?? '',
        });
    },

    {
        immediate: true,
    },
);

function submit() {
    if (props.submitting) {
        return;
    }

    emit('submit', {
        district_id: form.district_id,
        title: form.title,
        description: form.description,
        slot_count: form.slot_count,
        scheduled_opening_on:
            form.scheduled_opening_on,
    });
}

function invalid(field) {
    return Boolean(props.errors[field]?.length);
}

function errorId(field) {
    return invalid(field)
        ? `${field}-errors`
        : undefined;
}
</script>

<template>
    <form @submit.prevent="submit" novalidate>
        <fieldset :disabled="submitting">
            <div class="mb-3">
                <label for="district_id" class="form-label">
                    Квартал
                </label>

                <select
                    id="district_id"
                    v-model="form.district_id"
                    class="form-select"
                    :class="{ 'is-invalid': invalid('district_id') }"
                    :aria-invalid="invalid('district_id')"
                    :aria-describedby="errorId('district_id')"
                    required
                >
                    <option value="" disabled>
                        Оберіть квартал
                    </option>

                    <option
                        v-for="district in districts"
                        :key="district.id"
                        :value="district.id"
                    >
                        {{ district.name }}
                    </option>
                </select>

                <FormFieldError
                    id="district_id-errors"
                    :messages="errors.district_id"
                />
            </div>

            <div class="mb-3">
                <label for="title" class="form-label">
                    Назва
                </label>

                <input
                    id="title"
                    v-model="form.title"
                    type="text"
                    class="form-control"
                    :class="{ 'is-invalid': invalid('title') }"
                    :aria-invalid="invalid('title')"
                    :aria-describedby="errorId('title')"
                    maxlength="120"
                    required
                >

                <FormFieldError
                    id="title-errors"
                    :messages="errors.title"
                />
            </div>

            <div class="mb-3">
                <label for="description" class="form-label">
                    Опис
                </label>

                <textarea
                    id="description"
                    v-model="form.description"
                    class="form-control"
                    :class="{ 'is-invalid': invalid('description') }"
                    :aria-invalid="invalid('description')"
                    :aria-describedby="errorId('description')"
                    rows="4"
                    maxlength="1000"
                ></textarea>

                <FormFieldError
                    id="description-errors"
                    :messages="errors.description"
                />
            </div>

            <div class="mb-3">
                <label for="slot_count" class="form-label">
                    Кількість місць
                </label>

                <input
                    id="slot_count"
                    v-model.number="form.slot_count"
                    type="number"
                    class="form-control"
                    :class="{ 'is-invalid': invalid('slot_count') }"
                    :aria-invalid="invalid('slot_count')"
                    :aria-describedby="errorId('slot_count')"
                    min="1"
                    max="1000"
                    step="1"
                    required
                >

                <FormFieldError
                    id="slot_count-errors"
                    :messages="errors.slot_count"
                />
            </div>

            <div class="mb-3">
                <label
                    for="scheduled_opening_on"
                    class="form-label"
                >
                    Запланована дата відкриття
                </label>

                <input
                    id="scheduled_opening_on"
                    v-model="form.scheduled_opening_on"
                    type="date"
                    class="form-control"
                    :class="{
                        'is-invalid':
                            invalid('scheduled_opening_on'),
                    }"
                    :aria-invalid="
                        invalid('scheduled_opening_on')
                    "
                    :aria-describedby="
                        errorId('scheduled_opening_on')
                    "
                    required
                >

                <FormFieldError
                    id="scheduled_opening_on-errors"
                    :messages="errors.scheduled_opening_on"
                />
            </div>

            <button type="submit" class="btn btn-primary">
                {{ submitting
                    ? 'Збереження...'
                    : submitLabel }}
            </button>
        </fieldset>
    </form>
</template>