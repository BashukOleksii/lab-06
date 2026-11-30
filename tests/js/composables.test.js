import {
    describe,
    it,
    expect,
    vi,
} from 'vitest';

import { effectScope } from 'vue';

import { useAsyncData }
    from '../../resources/js/composables/useAsyncData';

import { useMutation }
    from '../../resources/js/composables/useMutation';

import {
    makeRack,
    httpError,
    deferred,
} from './fixtures';

describe('useAsyncData', () => {
    it('скасовує запит при завершенні scope', async () => {
        const scope = effectScope();

        const pending = deferred();

        const request = vi.fn()
            .mockReturnValue(pending.promise);

        const state = scope.run(() => {
            return useAsyncData(request);
        });

        try {
            const loading = state.load(15);

            expect(state.loading.value).toBe(true);

            const signal = request.mock.calls[0][1];

            expect(signal.aborted).toBe(false);

            scope.stop();

            expect(signal.aborted).toBe(true);

            expect(state.loading.value).toBe(false);

            pending.resolve(makeRack());

            const result = await loading;

            expect(result).toBeNull();

            expect(state.data.value).toBeNull();
        } finally {
            scope.stop();
        }
    });
});

describe('useMutation', () => {
    it('блокує повторний запит і дозволяє повторити після помилки', async () => {
        const scope = effectScope();

        const pending = deferred();

        const request = vi.fn()
            .mockReturnValueOnce(pending.promise)
            .mockResolvedValueOnce(makeRack());

        const state = scope.run(() => {
            return useMutation(request);
        });

        try {
            const firstRequest = state.execute({
                title: '',
            });

            expect(state.submitting.value).toBe(true);

            const duplicate = await state.execute({
                title: 'Повторний запит',
            });

            expect(duplicate).toBeNull();

            expect(request).toHaveBeenCalledTimes(1);

            pending.reject(
                httpError(422, {
                    title: [
                        'Назва є обов’язковою.',
                    ],
                }),
            );

            const failedResult = await firstRequest;

            expect(failedResult).toBeNull();

            expect(state.submitting.value).toBe(false);

            expect(state.error.value.status).toBe(422);

            expect(state.errors.value.title)
                .toEqual([
                    'Назва є обов’язковою.',
                ]);

            const successfulResult = await state.execute({
                title: 'Виправлена назва',
            });

            expect(successfulResult).toEqual({
                ok: true,
                data: makeRack(),
            });

            expect(request).toHaveBeenCalledTimes(2);

            expect(state.submitting.value).toBe(false);

            expect(state.error.value).toBeNull();

            expect(state.errors.value).toEqual({});
        } finally {
            scope.stop();
        }
    });
});