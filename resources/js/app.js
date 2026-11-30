import { createApp } from 'vue';
import { createPinia } from 'pinia';

import 'bootstrap/dist/css/bootstrap.min.css';

import App from './App.vue';

import router from './router/index.js';

import { api, sessionHttp } from './api/http';
import { authApi } from './api/auth.api';

import { useAuthStore } from './stores/auth.store';

const app = createApp(App);

const pinia = createPinia();

app.use(pinia);

const auth = useAuthStore(pinia);

function expireSession(sessionVersion) {
    if (
        !auth.isAuthenticated
        || sessionVersion !== auth.sessionVersion
    ) {
        return;
    }

    const currentRoute = router.currentRoute.value;

    auth.clearSession();

    if (currentRoute.meta.requiresAuth) {
        void router.replace({
            name: 'login',

            query: {
                redirect: currentRoute.fullPath,
                expired: '1',
            },
        });
    }
}

api.interceptors.request.use((config) => {
    config.sessionVersion = auth.sessionVersion;

    return config;
});

api.interceptors.response.use(
    response => response,

    async (error) => {
        const status = error.response?.status;

        const sessionVersion =
            error.config?.sessionVersion;

        const isCurrentUserRequest =
            error.config?.url === '/user';

        const belongsToCurrentSession =
            sessionVersion === auth.sessionVersion;

        if (
            !isCurrentUserRequest
            && belongsToCurrentSession
            && auth.isAuthenticated
        ) {
            if (status === 401) {
                expireSession(sessionVersion);
            }

            if (status === 419) {
                try {
                    await authApi.currentUser();

                    if (
                        sessionVersion === auth.sessionVersion
                        && auth.isAuthenticated
                    ) {
                        await sessionHttp.get(
                            '/sanctum/csrf-cookie',
                        );
                    }
                } catch (exception) {
                    if (exception.response?.status === 401) {
                        expireSession(sessionVersion);
                    }
                }
            }
        }

        return Promise.reject(error);
    },
);

app.use(router);

app.mount('#app');