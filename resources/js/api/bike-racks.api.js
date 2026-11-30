import { api } from './http';

export const bikeRacksApi = {
    async list(filters = {}, signal) {
        const response = await api.get('/bike-racks', {
            params: filters,

            signal,
        });

        return response.data;
    },
};