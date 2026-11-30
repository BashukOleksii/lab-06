<script setup>
import { reactive, watch } from 'vue';

import FormFieldError
    from '../common/FormFieldError.vue';

const props = defineProps({
    initial: {
        type: Object,
        default: () => ({}),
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
    title: '',
    body: '',
});

watch(
    () => props.initial,

    (initial) => {
        Object.assign(form, {
            title: initial.title ?? '',
            body: initial.body ?? '',
        });
    },

    {
        immediate: true,
    },
);

function invalid(field) {
    return Boolean(props.errors[field]?.length);
}

function errorId(field) {
    return invalid(field)
        ? `${field}-errors`
        : undefined;
}

function submit() {
    if (props.submitting) {
        return;
    }

    emit('submit', {
        title: form.title,
        body: form.body,
    });
}
</script>

<template>
    <form @submit.prevent="submit" novalidate>
        <fieldset :disabled="submitting">
            <div class="mb-3">
                <label
                    for="title"
                    class="form-label"
                >
                    Заголовок
                </label>

                <input
                    id="title"
                    v-model="form.title"
                    type="text"
                    class="form-control"
                    :class="{
                        'is-invalid': invalid('title'),
                    }"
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
                <label
                    for="body"
                    class="form-label"
                >
                    Текст примітки
                </label>

                <textarea
                    id="body"
                    v-model="form.body"
                    class="form-control"
                    :class="{
                        'is-invalid': invalid('body'),
                    }"
                    :aria-invalid="invalid('body')"
                    :aria-describedby="errorId('body')"
                    maxlength="2000"
                    rows="6"
                    required
                ></textarea>

                <FormFieldError
                    id="body-errors"
                    :messages="errors.body"
                />

                <div class="form-text text-end">
                    {{ form.body.length }} / 2000
                </div>
            </div>

            <button
                type="submit"
                class="btn btn-primary"
            >
                {{ submitting
                    ? 'Збереження...'
                    : submitLabel }}
            </button>
        </fieldset>
    </form>
</template>