import { createApp } from 'vue';
import { createPinia } from 'pinia';

import 'bootstrap/dist/css/bootstrap.min.css';

import App from './App.vue';

import router from './router/index.js';

import { api } from './api/http';

import { useAuthStore } from './stores/auth.store';

const app = createApp(App);

const pinia = createPinia();

app.use(pinia);

const auth = useAuthStore(pinia);

api.interceptors.request.use((config) => {
    config.sessionVersion = auth.sessionVersion;

    return config;
});

api.interceptors.response.use(
    (response) => response,

    (error) => {
        const status = error.response?.status;

        const isCurrentUserRequest =
            error.config?.url === '/user';

        const belongsToCurrentSession =
            error.config?.sessionVersion
            === auth.sessionVersion;

        if (
            status === 401
            && !isCurrentUserRequest
            && belongsToCurrentSession
            && auth.isAuthenticated
        ) {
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

        return Promise.reject(error);
    },
);

app.use(router);

app.mount('#app');