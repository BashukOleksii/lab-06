export const DEFAULT_RECEIPT_FILTERS = Object.freeze({
    search: '',
    per_page: 10,
    page: 1,
});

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

export function readReceiptFilters(query = {}) {
    return {
        search: typeof query.search === 'string'
            ? query.search.trim().slice(0, 120)
            : '',

        per_page: positiveInteger(
            query.per_page,
            DEFAULT_RECEIPT_FILTERS.per_page,
            50,
        ),

        page: positiveInteger(
            query.page,
            DEFAULT_RECEIPT_FILTERS.page,
        ),
    };
}

export function toReceiptQuery(filters) {
    const query = {};

    for (const [key, defaultValue] of Object.entries(
        DEFAULT_RECEIPT_FILTERS
    )) {
        const value = filters[key];

        if (
            value !== ''
            && value !== null
            && value !== undefined
            && value !== defaultValue
        ) {
            query[key] = String(value);
        }
    }

    return query;
}