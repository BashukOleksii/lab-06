import { api } from './http';

function basePath(rackId) {
    return `/bike-racks/${rackId}/notes`;
}

export const notesApi = {
    async list(rackId, signal) {
        const response = await api.get(
            basePath(rackId),
            { signal },
        );

        return response.data.data;
    },

    async show(rackId, noteId, signal) {
        const response = await api.get(
            `${basePath(rackId)}/${noteId}`,
            { signal },
        );

        return response.data.data;
    },

    async create(rackId, data) {
        const response = await api.post(
            basePath(rackId),
            data,
        );

        return response.data.data;
    },

    async update(rackId, noteId, data) {
        const response = await api.patch(
            `${basePath(rackId)}/${noteId}`,
            data,
        );

        return response.data.data;
    },

    async remove(rackId, noteId) {
        await api.delete(
            `${basePath(rackId)}/${noteId}`,
        );
    },
};  