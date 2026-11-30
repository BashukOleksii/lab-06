import { api } from './http';

export const confirmationReceiptsApi = {
    async list(filters = {}, signal) {
        const response = await api.get(
            '/confirmation-receipts',
            {
                params: filters,
                signal,
            },
        );

        return response.data;
    },
};