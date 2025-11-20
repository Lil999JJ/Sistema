import api from './api';

export const tesisService = {
    // Registrar nueva tesis
    create: async (data) => {
        try {
            const response = await api.post('/tesis', data);
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    // Obtener todas las tesis con filtros
    getAll: async (filters = {}) => {
        try {
            const response = await api.get('/tesis', { params: filters });
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    // Obtener tesis por ID
    getById: async (id) => {
        try {
            const response = await api.get(`/tesis/${id}`);
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    // Obtener estadísticas mensuales
    getEstadisticasMes: async (periodo) => {
        try {
            const response = await api.get(`/tesis/mes/${periodo}`);
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    // Actualizar tesis
    update: async (id, data) => {
        try {
            const response = await api.put(`/tesis/${id}`, data);
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    // Eliminar tesis
    delete: async (id) => {
        try {
            const response = await api.delete(`/tesis/${id}`);
            return response.data;
        } catch (error) {
            throw error;
        }
    },
};
