import { api } from './http';

export const districtsApi = {
    async list(signal) {
        const response = await api.get('/districts', {
            signal,
        });

        return response.data.data;
    },
};