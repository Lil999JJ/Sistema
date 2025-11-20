import React, { useState, useEffect } from 'react';
import { obtenerUsuarios, crearUsuario, actualizarUsuario, eliminarUsuario } from '../services/usuariosService';
import './GestionUsuarios.css';

function GestionUsuarios() {
    const [usuarios, setUsuarios] = useState([]);
    const [mostrarModal, setMostrarModal] = useState(false);
    const [usuarioEditando, setUsuarioEditando] = useState(null);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');
    
    const [formData, setFormData] = useState({
        username: '',
        password: '',
        rol: 'consultor',
        nombre_completo: ''
    });

    useEffect(() => {
        cargarUsuarios();
    }, []);

    const cargarUsuarios = async () => {
        try {
            setCargando(true);
            const data = await obtenerUsuarios();
            setUsuarios(data);
        } catch (error) {
            setError('Error al cargar usuarios');
        } finally {
            setCargando(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        try {
            if (usuarioEditando) {
                await actualizarUsuario(usuarioEditando.id, formData);
            } else {
                await crearUsuario(formData);
            }
            
            setMostrarModal(false);
            resetForm();
            cargarUsuarios();
        } catch (error) {
            setError(error.response?.data?.error || 'Error al guardar usuario');
        }
    };

    const handleEliminar = async (id) => {
        if (!window.confirm('¿Está seguro de eliminar este usuario?')) {
            return;
        }

        try {
            await eliminarUsuario(id);
            cargarUsuarios();
        } catch (error) {
            setError(error.response?.data?.error || 'Error al eliminar usuario');
        }
    };

    const handleEditar = (usuario) => {
        setUsuarioEditando(usuario);
        setFormData({
            username: usuario.username,
            password: '',
            rol: usuario.rol,
            nombre_completo: usuario.nombre_completo
        });
        setMostrarModal(true);
    };

    const handleNuevo = () => {
        resetForm();
        setMostrarModal(true);
    };

    const resetForm = () => {
        setUsuarioEditando(null);
        setFormData({
            username: '',
            password: '',
            rol: 'consultor',
            nombre_completo: ''
        });
        setError('');
    };

    const getRolBadge = (rol) => {
        const colores = {
            administrador: 'badge-admin',
            editor: 'badge-editor',
            consultor: 'badge-consultor'
        };
        return colores[rol] || '';
    };

    if (cargando) {
        return <div className="cargando">Cargando usuarios...</div>;
    }

    return (
        <div className="gestion-usuarios">
            <div className="header">
                <h1>Gestión de Usuarios</h1>
                <button className="btn-nuevo" onClick={handleNuevo}>
                    ➕ Nuevo Usuario
                </button>
            </div>

            {error && <div className="error-mensaje">{error}</div>}

            <div className="tabla-container">
                <table className="tabla-usuarios">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Usuario</th>
                            <th>Nombre Completo</th>
                            <th>Rol</th>
                            <th>Estado</th>
                            <th>Fecha Creación</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {usuarios.map(usuario => (
                            <tr key={usuario.id}>
                                <td>{usuario.id}</td>
                                <td><strong>{usuario.username}</strong></td>
                                <td>{usuario.nombre_completo}</td>
                                <td>
                                    <span className={`badge ${getRolBadge(usuario.rol)}`}>
                                        {usuario.rol}
                                    </span>
                                </td>
                                <td>
                                    <span className={`badge ${usuario.activo ? 'badge-activo' : 'badge-inactivo'}`}>
                                        {usuario.activo ? 'Activo' : 'Inactivo'}
                                    </span>
                                </td>
                                <td>{new Date(usuario.fecha_creacion).toLocaleDateString()}</td>
                                <td className="acciones">
                                    <button 
                                        className="btn-editar"
                                        onClick={() => handleEditar(usuario)}
                                    >
                                        ✏️
                                    </button>
                                    {usuario.id !== 1 && (
                                        <button 
                                            className="btn-eliminar"
                                            onClick={() => handleEliminar(usuario.id)}
                                        >
                                            🗑️
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {mostrarModal && (
                <div className="modal-overlay" onClick={() => setMostrarModal(false)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>{usuarioEditando ? 'Editar Usuario' : 'Nuevo Usuario'}</h2>
                            <button 
                                className="btn-cerrar"
                                onClick={() => setMostrarModal(false)}
                            >
                                ✕
                            </button>
                        </div>

                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label>Usuario *</label>
                                <input
                                    type="text"
                                    value={formData.username}
                                    onChange={(e) => setFormData({...formData, username: e.target.value})}
                                    required
                                    disabled={usuarioEditando}
                                />
                            </div>

                            <div className="form-group">
                                <label>
                                    Contraseña {usuarioEditando ? '(dejar vacío para no cambiar)' : '*'}
                                </label>
                                <input
                                    type="password"
                                    value={formData.password}
                                    onChange={(e) => setFormData({...formData, password: e.target.value})}
                                    required={!usuarioEditando}
                                />
                            </div>

                            <div className="form-group">
                                <label>Nombre Completo *</label>
                                <input
                                    type="text"
                                    value={formData.nombre_completo}
                                    onChange={(e) => setFormData({...formData, nombre_completo: e.target.value})}
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label>Rol *</label>
                                <select
                                    value={formData.rol}
                                    onChange={(e) => setFormData({...formData, rol: e.target.value})}
                                    required
                                >
                                    <option value="consultor">Consultor</option>
                                    <option value="editor">Editor</option>
                                    <option value="administrador">Administrador</option>
                                </select>
                            </div>

                            <div className="modal-footer">
                                <button 
                                    type="button" 
                                    className="btn-cancelar"
                                    onClick={() => setMostrarModal(false)}
                                >
                                    Cancelar
                                </button>
                                <button type="submit" className="btn-guardar">
                                    {usuarioEditando ? 'Actualizar' : 'Crear'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

export default GestionUsuarios;
