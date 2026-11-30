<script setup>
import { ref } from 'vue';
import { storeToRefs } from 'pinia';
import { useRouter } from 'vue-router';

import { useAuthStore } from '../stores/auth.store';

import { getHttpError } from '../utils/http-errors';

import ErrorState
    from '../components/common/ErrorState.vue';

const auth = useAuthStore();

const router = useRouter();

const { user } = storeToRefs(auth);

const submitting = ref(false);

const error = ref(null);

async function logout() {
    if (submitting.value) {
        return;
    }

    submitting.value = true;

    error.value = null;

    try {
        await auth.logout();

        await router.replace({
            name: 'login',
        });
    } catch (exception) {
        error.value = getHttpError(exception).message;
    } finally {
        submitting.value = false;
    }
}
</script>

<template>
    <header class="border-bottom bg-light">
        <nav
            class="container py-3 d-flex flex-wrap
                   align-items-center gap-3"
        >
            <RouterLink
                :to="{ name: 'home' }"
                class="navbar-brand fw-semibold"
            >
                Велопарковки
            </RouterLink>

            <div class="nav nav-pills gap-2">
                <RouterLink
                    :to="{ name: 'home' }"
                    class="nav-link"
                    exact-active-class="active"
                >
                    Головна
                </RouterLink>

                <RouterLink
                    :to="{ name: 'bike-racks.index' }"
                    class="nav-link"
                    :class="{
                        active:
                            typeof $route.name === 'string'
                            && $route.name.startsWith('bike-racks.'),
                    }"
                >
                    Велопарковки
                </RouterLink>

                <RouterLink
                    :to="{ name: 'confirmation-receipts.index' }"
                    class="nav-link"
                    active-class="active"
                >
                    Чеки
                </RouterLink>
            </div>

            <div
                class="ms-auto d-flex flex-wrap
                       align-items-center gap-2"
            >
                <span
                    v-if="user"
                    class="text-body-secondary"
                >
                    {{ user.name }}
                </span>

                <a
                    href="/bike-racks"
                    class="btn btn-outline-secondary btn-sm"
                >
                    Blade
                </a>

                <button
                    type="button"
                    class="btn btn-outline-danger btn-sm"
                    :disabled="submitting"
                    @click="logout"
                >
                    {{ submitting ? 'Вихід...' : 'Вийти' }}
                </button>
            </div>
        </nav>
    </header>

    <main class="container py-4">
        <ErrorState
            v-if="error"
            :message="error"
        />

        <RouterView />
    </main>
</template>