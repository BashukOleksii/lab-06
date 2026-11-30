import { computed, ref } from 'vue';
import { defineStore } from 'pinia';

import { authApi } from '../api/auth.api';
import { getHttpError } from '../utils/http-errors';
import { useBikeRacksStore } from './bike-racks.store';

export const useAuthStore = defineStore('auth', () => {
    const bikeRacks = useBikeRacksStore();

    const user = ref(null);

    const initialized = ref(false);

    const initializing = ref(false);

    const initializationError = ref(null);

    const sessionVersion = ref(0);

    const isAuthenticated = computed(() => user.value !== null);

    let initializationPromise = null;

    function clearSession() {
        sessionVersion.value++;

        user.value = null;

        initialized.value = true;

        initializationError.value = null;

        bikeRacks.reset();
    }

    async function initialize() {
        if (initialized.value) {
            return;
        }

        if (initializationPromise) {
            return initializationPromise;
        }

        initializing.value = true;

        initializationError.value = null;

        initializationPromise = (async () => {
            try {
                user.value = await authApi.currentUser();

                initialized.value = true;
            } catch (exception) {
                if (exception.response?.status === 401) {
                    clearSession();
                } else {
                    initializationError.value =
                        getHttpError(exception).message;
                }
            }
        })();

        try {
            await initializationPromise;
        } finally {
            initializing.value = false;

            initializationPromise = null;
        }
    }

    async function login(credentials) {
        await authApi.login(credentials);

        try {
            const currentUser = await authApi.currentUser();

            sessionVersion.value++;

            bikeRacks.reset();

            user.value = currentUser;

            initialized.value = true;

            initializationError.value = null;
        } catch (exception) {
            initialized.value = false;

            initializationError.value =
                getHttpError(exception).message;

            throw exception;
        }
    }

    async function logout() {
        try {
            await authApi.logout();
        } catch (exception) {
            if (exception.response?.status !== 401) {
                throw exception;
            }
        }

        clearSession();
    }

    return {
        user,
        initialized,
        initializing,
        initializationError,
        sessionVersion,

        isAuthenticated,

        initialize,
        login,
        logout,
        clearSession,
    };
});