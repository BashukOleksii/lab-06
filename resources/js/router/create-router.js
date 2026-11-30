import {
    createRouter,
    createWebHistory,
} from 'vue-router';

import { useAuthStore } from '../stores/auth.store';

import AppLayout from '../layouts/AppLayout.vue';

import HomePage from '../pages/HomePage.vue';
import LoginPage from '../pages/auth/LoginPage.vue';
import NotFoundPage from '../pages/NotFoundPage.vue';

import BikeRackIndexPage
    from '../pages/bike-racks/BikeRackIndexPage.vue';

import BikeRackShowPage
    from '../pages/bike-racks/BikeRackShowPage.vue';

import BikeRackCreatePage
    from '../pages/bike-racks/BikeRackCreatePage.vue';

import BikeRackEditPage
    from '../pages/bike-racks/BikeRackEditPage.vue';

import NoteCreatePage
    from '../pages/notes/NoteCreatePage.vue';

import NoteShowPage
    from '../pages/notes/NoteShowPage.vue';

import NoteEditPage
    from '../pages/notes/NoteEditPage.vue';

import ConfirmationReceiptIndexPage
    from '../pages/confirmation-receipts/ConfirmationReceiptIndexPage.vue';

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

            {
                path: 'bike-racks/create',
                name: 'bike-racks.create',
                component: BikeRackCreatePage,
            },

            {
                path: 'bike-racks/:id(\\d+)',
                name: 'bike-racks.show',
                component: BikeRackShowPage,
            },

            {
                path: 'bike-racks/:id(\\d+)/edit',
                name: 'bike-racks.edit',
                component: BikeRackEditPage,
            },

            {
                path: 'bike-racks/:id(\\d+)/notes/create',
                name: 'bike-racks.notes.create',
                component: NoteCreatePage,
            },

            {
                path: 'bike-racks/:id(\\d+)/notes/:noteId(\\d+)',
                name: 'bike-racks.notes.show',
                component: NoteShowPage,
            },

            {
                path: 'bike-racks/:id(\\d+)/notes/:noteId(\\d+)/edit',
                name: 'bike-racks.notes.edit',
                component: NoteEditPage,
            },

            {
                path: 'confirmation-receipts',
                name: 'confirmation-receipts.index',
                component: ConfirmationReceiptIndexPage,
            },
        ],
    },

    {
        path: '/:pathMatch(.*)*',
        name: 'not-found',
        component: NotFoundPage,
    },
];

export function createAppRouter(
    history = createWebHistory('/app/'),
) {
    const router = createRouter({
        history,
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

    return router;
}