import React, { createContext, useState, useContext, useEffect } from 'react';
import { verificarToken } from '../services/authService';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [usuario, setUsuario] = useState(null);
    const [cargando, setCargando] = useState(true);

    useEffect(() => {
        verificarAutenticacion();
    }, []);

    const verificarAutenticacion = async () => {
        const token = localStorage.getItem('token');
        
        if (!token) {
            setCargando(false);
            return;
        }

        try {
            const response = await verificarToken();
            setUsuario(response.usuario);
        } catch (error) {
            localStorage.removeItem('token');
            setUsuario(null);
        } finally {
            setCargando(false);
        }
    };

    const login = (token, datosUsuario) => {
        localStorage.setItem('token', token);
        setUsuario(datosUsuario);
    };

    const logout = () => {
        localStorage.removeItem('token');
        setUsuario(null);
    };

    const esAdmin = () => {
        return usuario?.rol === 'administrador';
    };

    const esEditor = () => {
        return usuario?.rol === 'administrador' || usuario?.rol === 'editor';
    };

    return (
        <AuthContext.Provider value={{ 
            usuario, 
            cargando, 
            login, 
            logout, 
            esAdmin, 
            esEditor,
            estaAutenticado: !!usuario
        }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth debe usarse dentro de un AuthProvider');
    }
    return context;
};
