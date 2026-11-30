import { ref, onScopeDispose } from 'vue';

import { getHttpError } from '../utils/http-errors';

export function useAsyncData(request, initialValue = null) {
    const data = ref(initialValue);

    const loading = ref(false);

    const error = ref(null);

    let controller = null;

    function cancel() {
        controller?.abort();

        controller = null;

        loading.value = false;
    }

    async function load(...args) {
        cancel();

        const currentController = new AbortController();

        controller = currentController;

        loading.value = true;

        error.value = null;

        data.value = initialValue;

        try {
            const result = await request(
                ...args,
                currentController.signal,
            );

            if (
                controller !== currentController
                || currentController.signal.aborted
            ) {
                return null;
            }

            data.value = result;

            return result;
        } catch (exception) {
            if (
                controller !== currentController
                || currentController.signal.aborted
            ) {
                return null;
            }

            error.value = getHttpError(exception);

            return null;
        } finally {
            if (controller === currentController) {
                loading.value = false;

                controller = null;
            }
        }
    }

    onScopeDispose(cancel);

    return {
        data,
        loading,
        error,
        load,
        cancel,
    };
}