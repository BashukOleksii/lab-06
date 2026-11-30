<script setup>
import { reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { useAuthStore } from '../../stores/auth.store';
import { getHttpError } from '../../utils/http-errors';

import FormFieldError
    from '../../components/common/FormFieldError.vue';

import ErrorState
    from '../../components/common/ErrorState.vue';

const auth = useAuthStore();

const router = useRouter();
const route = useRoute();

const form = reactive({
    email: '',
    password: '',
});

const submitting = ref(false);

const errors = ref({});

const error = ref(null);

function redirectTarget() {
    const redirect = route.query.redirect;

    if (
        typeof redirect === 'string'
        && redirect.startsWith('/')
        && !redirect.startsWith('//')
    ) {
        try {
            const target = router.resolve(redirect);

            if (target.meta.requiresAuth) {
                return target.fullPath;
            }
        } catch {
            // Використовуємо стандартний маршрут.
        }
    }

    return {
        name: 'bike-racks.index',
    };
}

async function retrySession() {
    await auth.initialize();

    if (auth.isAuthenticated) {
        await router.replace(redirectTarget());
    }
}

async function submit() {
    if (submitting.value) {
        return;
    }

    submitting.value = true;

    error.value = null;
    errors.value = {};

    try {
        await auth.login({
            email: form.email,
            password: form.password,
        });

        form.password = '';

        await router.replace(redirectTarget());
    } catch (exception) {
        const result = getHttpError(exception);

        error.value = result.message;

        errors.value = result.errors;
    } finally {
        submitting.value = false;
    }
}
</script>

<template>
    <main class="container py-5">
        <div class="row justify-content-center">
            <div class="col-sm-8 col-md-6 col-lg-4">
                <h1 class="h3 mb-2">
                    Вхід у систему
                </h1>

                <p class="text-body-secondary mb-4">
                    Система управління велопарковками
                </p>

                <div
                    v-if="route.query.expired === '1'"
                    class="alert alert-warning"
                    role="alert"
                >
                    Сесія завершилася.
                    Увійдіть повторно.
                </div>

                <ErrorState
                    v-if="auth.initializationError"
                    :message="auth.initializationError"
                    :retryable="!auth.initializing && !submitting"
                    @retry="retrySession"
                />

                <ErrorState
                    v-if="error"
                    :message="error"
                />

                <form @submit.prevent="submit" novalidate>
                    <div class="mb-3">
                        <label for="email" class="form-label">
                            Електронна пошта
                        </label>

                        <input
                            v-model="form.email"
                            id="email"
                            name="email"
                            type="email"
                            autocomplete="username"
                            class="form-control"
                            :class="{
                                'is-invalid': errors.email?.length,
                            }"
                            :aria-invalid="!!errors.email?.length"
                            :aria-describedby="
                                errors.email?.length
                                    ? 'email-errors'
                                    : undefined
                            "
                            :disabled="submitting || auth.initializing"
                            required
                        >

                        <FormFieldError
                            id="email-errors"
                            :messages="errors.email"
                        />
                    </div>

                    <div class="mb-3">
                        <label for="password" class="form-label">
                            Пароль
                        </label>

                        <input
                            v-model="form.password"
                            id="password"
                            name="password"
                            type="password"
                            autocomplete="current-password"
                            class="form-control"
                            :class="{
                                'is-invalid': errors.password?.length,
                            }"
                            :aria-invalid="!!errors.password?.length"
                            :aria-describedby="
                                errors.password?.length
                                    ? 'password-errors'
                                    : undefined
                            "
                            :disabled="submitting || auth.initializing"
                            required
                        >

                        <FormFieldError
                            id="password-errors"
                            :messages="errors.password"
                        />
                    </div>

                    <button
                        type="submit"
                        class="btn btn-primary w-100"
                        :disabled="submitting || auth.initializing"
                    >
                        {{ submitting
                            ? 'Виконується вхід...'
                            : 'Увійти' }}
                    </button>
                </form>

                <hr>

                <a href="/login" class="text-decoration-none">
                    Перейти до Blade-інтерфейсу
                </a>
            </div>
        </div>
    </main>
</template>