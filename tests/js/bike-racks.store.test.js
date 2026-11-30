import {
    beforeEach,
    describe,
    it,
    expect,
    vi,
} from 'vitest';

import {
    createPinia,
    setActivePinia,
} from 'pinia';

import { bikeRacksApi }
    from '../../resources/js/api/bike-racks.api';

import { useBikeRacksStore }
    from '../../resources/js/stores/bike-racks.store';

import {
    makeRack,
    makePage,
    httpError,
    deferred,
} from './fixtures';

vi.mock('../../resources/js/api/bike-racks.api', () => ({
    bikeRacksApi: {
        list: vi.fn(),
        show: vi.fn(),
        create: vi.fn(),
        update: vi.fn(),
        remove: vi.fn(),
        open: vi.fn(),
    },
}));

beforeEach(() => {
    vi.resetAllMocks();

    setActivePinia(createPinia());
});

describe('BikeRacksStore', () => {
    it('успішно завантажує записи та pagination meta', async () => {
        const rack = makeRack();

        const response = makePage([rack]);

        bikeRacksApi.list.mockResolvedValue(response);

        const store = useBikeRacksStore();

        const result = await store.load({
            status: 'draft',
        });

        expect(bikeRacksApi.list)
            .toHaveBeenCalledWith(
                { status: 'draft' },
                expect.any(AbortSignal),
            );

        expect(store.items).toEqual([rack]);

        expect(store.meta).toEqual(response.meta);

        expect(store.total).toBe(1);

        expect(store.loading).toBe(false);

        expect(store.error).toBeNull();

        expect(result).toEqual(response.meta);
    });

    it('коректно обробляє помилку завантаження', async () => {
        bikeRacksApi.list.mockRejectedValue(
            httpError(500),
        );

        const store = useBikeRacksStore();

        const result = await store.load();

        expect(store.items).toEqual([]);

        expect(store.meta).toBeNull();

        expect(store.total).toBe(0);

        expect(store.loading).toBe(false);

        expect(store.error.status).toBe(500);

        expect(store.error.message)
            .toBe('Виникла внутрішня помилка сервера.');

        expect(result).toBeNull();
    });

    it('ігнорує застарілу відповідь попереднього пошуку', async () => {
        const first = deferred();

        const second = deferred();

        bikeRacksApi.list
            .mockReturnValueOnce(first.promise)
            .mockReturnValueOnce(second.promise);

        const store = useBikeRacksStore();

        const firstRequest = store.load({
            search: 'Школа',
        });

        const firstSignal =
            bikeRacksApi.list.mock.calls[0][1];

        expect(store.loading).toBe(true);

        const secondRequest = store.load({
            search: 'Парк',
        });

        expect(firstSignal.aborted).toBe(true);

        const newRack = makeRack({
            id: 20,
            title: 'Парковка біля парку',
        });

        second.resolve(
            makePage([newRack]),
        );

        await secondRequest;

        first.resolve(
            makePage([makeRack()]),
        );

        await firstRequest;

        expect(store.items).toEqual([newRack]);

        expect(store.loading).toBe(false);

        expect(store.error).toBeNull();
    });

    it('після видалення останнього запису коригує сторінку', async () => {
        const remainingRack = makeRack({
            id: 16,
        });

        bikeRacksApi.list
            .mockResolvedValueOnce(
                makePage([makeRack()], {
                    current_page: 2,
                    per_page: 1,
                    total: 2,
                }),
            )
            .mockResolvedValueOnce(
                makePage([], {
                    current_page: 2,
                    per_page: 1,
                    total: 1,
                }),
            )
            .mockResolvedValueOnce(
                makePage([remainingRack], {
                    current_page: 1,
                    per_page: 1,
                    total: 1,
                }),
            );

        bikeRacksApi.remove.mockResolvedValue(undefined);

        const store = useBikeRacksStore();

        await store.load({
            page: '2',
            per_page: '1',
        });

        await store.remove(15);

        expect(bikeRacksApi.remove)
            .toHaveBeenCalledWith(15);

        expect(bikeRacksApi.list)
            .toHaveBeenCalledTimes(3);

        expect(bikeRacksApi.list)
            .toHaveBeenLastCalledWith(
                {
                    page: 1,
                    per_page: '1',
                },
                expect.any(AbortSignal),
            );

        expect(store.items)
            .toEqual([remainingRack]);

        expect(store.meta.current_page).toBe(1);

        expect(store.total).toBe(1);
    });
});