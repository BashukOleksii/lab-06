export const SORT_OPTIONS = [
    {
        value: 'opening_desc',
        label: 'Дата відкриття ↓',
    },
    {
        value: 'opening_asc',
        label: 'Дата відкриття ↑',
    },
    {
        value: 'title_asc',
        label: 'Назва А–Я',
    },
    {
        value: 'title_desc',
        label: 'Назва Я–А',
    },
    {
        value: 'slots_asc',
        label: 'Кількість місць ↑',
    },
    {
        value: 'slots_desc',
        label: 'Кількість місць ↓',
    },
    {
        value: 'created_desc',
        label: 'Найновіші',
    },
];

export const DEFAULT_FILTERS = Object.freeze({
    search: '',
    district_id: '',
    status: '',
    sort: 'opening_desc',
    per_page: 10,
    page: 1,
});

function readString(value, fallback = '') {
    return typeof value === 'string'
        ? value
        : fallback;
}

function positiveInteger(
    value,
    fallback,
    max = Number.MAX_SAFE_INTEGER,
) {
    if (
        typeof value !== 'string'
        && typeof value !== 'number'
    ) {
        return fallback;
    }

    if (!/^\d+$/.test(String(value))) {
        return fallback;
    }

    const number = Number(value);

    return Number.isSafeInteger(number)
        && number >= 1
        && number <= max
        ? number
        : fallback;
}

export function readFilters(query = {}) {
    const sort = readString(query.sort);

    const status = readString(query.status);

    const districtId = positiveInteger(
        query.district_id,
        null,
    );

    return {
        search: readString(query.search)
            .trim()
            .slice(0, 120),

        district_id: districtId === null
            ? ''
            : String(districtId),

        status: ['draft', 'confirmed'].includes(status)
            ? status
            : '',

        sort: SORT_OPTIONS.some(
            option => option.value === sort
        )
            ? sort
            : DEFAULT_FILTERS.sort,

        per_page: positiveInteger(
            query.per_page,
            DEFAULT_FILTERS.per_page,
            50,
        ),

        page: positiveInteger(
            query.page,
            DEFAULT_FILTERS.page,
        ),
    };
}

export function toQuery(filters) {
    const query = {};

    for (const [key, value] of Object.entries(filters)) {
        if (
            value !== ''
            && value !== null
            && value !== undefined
            && value !== DEFAULT_FILTERS[key]
        ) {
            query[key] = String(value);
        }
    }

    return query;
}