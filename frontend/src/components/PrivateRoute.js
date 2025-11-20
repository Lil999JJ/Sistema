import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const PrivateRoute = ({ children, requiereAdmin = false }) => {
    const { usuario, cargando } = useAuth();

    if (cargando) {
        return (
            <div style={{ 
                display: 'flex', 
                justifyContent: 'center', 
                alignItems: 'center', 
                height: '100vh' 
            }}>
                <h2>Cargando...</h2>
            </div>
        );
    }

    if (!usuario) {
        return <Navigate to="/login" replace />;
    }

    if (requiereAdmin && usuario.rol !== 'administrador') {
        return <Navigate to="/" replace />;
    }

    return children;
};

export default PrivateRoute;
