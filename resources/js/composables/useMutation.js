import {
    ref,
    computed,
    onScopeDispose,
} from 'vue';

import { getHttpError } from '../utils/http-errors';

export function useMutation(request) {
    const submitting = ref(false);

    const error = ref(null);

    const errors = computed(() => {
        return error.value?.errors ?? {};
    });

    let version = 0;

    function reset() {
        version++;

        submitting.value = false;

        error.value = null;
    }

    async function execute(...args) {
        if (submitting.value) {
            return null;
        }

        const currentVersion = ++version;

        submitting.value = true;

        error.value = null;

        try {
            const result = await request(...args);

            if (currentVersion !== version) {
                return null;
            }

            return {
                ok: true,
                data: result,
            };
        } catch (exception) {
            if (currentVersion === version) {
                error.value = getHttpError(exception);
            }

            return null;
        } finally {
            if (currentVersion === version) {
                submitting.value = false;
            }
        }
    }

    onScopeDispose(reset);

    return {
        submitting,
        error,
        errors,
        execute,
        reset,
    };
}