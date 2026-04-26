import { createRouter, createWebHashHistory } from 'vue-router';
import { useAuthStore } from '../../stores/auth.store';
const routes = [
    {
        path: '/',
        redirect: '/auth',
    },
    {
        path: '/auth',
        name: 'auth',
        component: () => import('../../pages/auth/AuthPage.vue'),
        meta: { public: true },
    },
    {
        path: '/home',
        name: 'home',
        component: () => import('../../pages/home/HomePage.vue'),
        meta: { requiresAuth: true },
    },
    {
        path: '/detail',
        redirect: '/home',
    },
    {
        path: '/ledger',
        name: 'ledger',
        component: () => import('../../pages/ledger/LedgerPage.vue'),
        meta: { requiresAuth: true },
    },
    {
        path: '/report',
        name: 'report',
        component: () => import('../../pages/report/ReportPage.vue'),
        meta: { requiresAuth: true },
    },
    {
        path: '/category',
        name: 'category',
        component: () => import('../../pages/category/CategoryPage.vue'),
        meta: { requiresAuth: true },
    },
    {
        path: '/profile',
        name: 'profile',
        component: () => import('../../pages/profile/ProfilePage.vue'),
        meta: { requiresAuth: true },
    },
    {
        path: '/transactions',
        name: 'transactions',
        component: () => import('../../pages/transactions/TransactionsPage.vue'),
        meta: { requiresAuth: true },
    },
];
export const router = createRouter({
    history: createWebHashHistory(),
    routes,
});
router.beforeEach((to) => {
    const authStore = useAuthStore();
    const isPublic = Boolean(to.meta.public);
    const needAuth = Boolean(to.meta.requiresAuth);
    if (!authStore.hasRegistered) {
        if (to.path !== '/auth') {
            return { path: '/auth', query: { mode: 'register' } };
        }
        return true;
    }
    if (needAuth && !authStore.isLoggedIn) {
        return { path: '/auth', query: { mode: 'login' } };
    }
    if (isPublic && authStore.isLoggedIn) {
        return { path: '/home' };
    }
    return true;
});
//# sourceMappingURL=index.js.map