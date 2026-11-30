import { api } from './http';

export const bikeRacksApi = {
    async list(filters = {}, signal) {
        const response = await api.get('/bike-racks', {
            params: filters,
            signal,
        });

        return response.data;
    },

    async show(id, signal) {
        const response = await api.get(
            `/bike-racks/${id}`,
            { signal },
        );

        return response.data.data;
    },

    async create(data) {
        const response = await api.post(
            '/bike-racks',
            data,
        );

        return response.data.data;
    },

    async update(id, data) {
        const response = await api.patch(
            `/bike-racks/${id}`,
            data,
        );

        return response.data.data;
    },

    async remove(id) {
        await api.delete(`/bike-racks/${id}`);
    },

    async open(id) {
        const response = await api.post(
            `/bike-racks/${id}/open`,
        );

        return response.data.data;
    },
};