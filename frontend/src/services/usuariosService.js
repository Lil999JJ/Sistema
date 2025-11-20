import api from './api';

export const obtenerUsuarios = async () => {
    const response = await api.get('/usuarios');
    return response.data;
};

export const crearUsuario = async (datosUsuario) => {
    const response = await api.post('/usuarios', datosUsuario);
    return response.data;
};

export const actualizarUsuario = async (id, datosUsuario) => {
    const response = await api.put(`/usuarios/${id}`, datosUsuario);
    return response.data;
};

export const eliminarUsuario = async (id) => {
    const response = await api.delete(`/usuarios/${id}`);
    return response.data;
};
