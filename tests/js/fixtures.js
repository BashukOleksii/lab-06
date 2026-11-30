export const districts = [
    {
        id: 1,
        name: 'Центральний квартал',
        code: 'central',
    },

    {
        id: 2,
        name: 'Північний квартал',
        code: 'north',
    },
];

export function makeRack(overrides = {}) {
    return {
        id: 15,

        district_id: 1,

        district: {
            ...districts[0],
        },

        title: 'Велопарковка біля школи',

        description: 'Тестовий опис',

        slot_count: 15,

        scheduled_opening_on: '2027-01-15',

        status: 'draft',

        confirmation_receipt: null,

        notes: [],

        created_at: '2026-11-30T10:00:00Z',

        updated_at: '2026-11-30T10:00:00Z',

        ...overrides,
    };
}

export function makeNote(overrides = {}) {
    return {
        id: 3,

        bike_rack_id: 15,

        title: 'Перевірка обладнання',

        body: 'Необхідно перевірити кріплення стійок.',

        created_at: '2026-11-30T10:00:00Z',

        updated_at: '2026-11-30T10:00:00Z',

        ...overrides,
    };
}

export function makePage(items, overrides = {}) {
    const meta = {
        current_page: 1,

        per_page: 10,

        total: items.length,

        ...overrides,
    };

    meta.last_page = Math.max(
        1,
        Math.ceil(meta.total / meta.per_page),
    );

    return {
        data: items,

        links: {},

        meta,
    };
}

export function httpError(status, errors = {}) {
    return {
        response: {
            status,

            data: {
                message: 'Test HTTP error',

                errors,
            },
        },
    };
}

export function deferred() {
    let resolve;
    let reject;

    const promise = new Promise((res, rej) => {
        resolve = res;
        reject = rej;
    });

    return {
        promise,
        resolve,
        reject,
    };
}