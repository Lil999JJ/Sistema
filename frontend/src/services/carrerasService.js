import api from './api';

export const carrerasService = {
    // Obtener todas las carreras
    getAll: async (nivel = null) => {
        try {
            const params = nivel ? { nivel } : {};
            const response = await api.get('/carreras', { params });
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    // Obtener carrera por código
    getByCode: async (codigo) => {
        try {
            const response = await api.get(`/carreras/${codigo}`);
            return response.data;
        } catch (error) {
            throw error;
        }
    },
};
