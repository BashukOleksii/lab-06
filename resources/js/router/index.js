import {
    createRouter,
    createWebHistory,
} from 'vue-router';

import { useAuthStore } from '../stores/auth.store';

import AppLayout from '../layouts/AppLayout.vue';

import HomePage from '../pages/HomePage.vue';
import LoginPage from '../pages/auth/LoginPage.vue';

import BikeRackIndexPage
    from '../pages/bike-racks/BikeRackIndexPage.vue';

import NotFoundPage from '../pages/NotFoundPage.vue';

const routes = [
    {
        path: '/login',
        name: 'login',
        component: LoginPage,

        meta: {
            guestOnly: true,
        },
    },

    {
        path: '/',
        component: AppLayout,

        meta: {
            requiresAuth: true,
        },

        children: [
            {
                path: '',
                name: 'home',
                component: HomePage,
            },

            {
                path: 'bike-racks',
                name: 'bike-racks.index',
                component: BikeRackIndexPage,
            },
        ],
    },

    {
        path: '/:pathMatch(.*)*',
        name: 'not-found',
        component: NotFoundPage,
    },
];

const router = createRouter({
    history: createWebHistory('/app/'),

    routes,
});

router.beforeEach(async (to) => {
    if (!to.meta.requiresAuth && !to.meta.guestOnly) {
        return true;
    }

    const auth = useAuthStore();

    if (
        !auth.initialized
        && !auth.initializationError
    ) {
        await auth.initialize();
    }

    if (
        to.meta.requiresAuth
        && !auth.isAuthenticated
    ) {
        return {
            name: 'login',

            query: {
                redirect: to.fullPath,
            },
        };
    }

    if (
        to.meta.guestOnly
        && auth.isAuthenticated
    ) {
        return {
            name: 'bike-racks.index',
        };
    }

    return true;
});

export default router;