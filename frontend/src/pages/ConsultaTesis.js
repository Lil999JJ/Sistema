import React, { useState, useEffect } from 'react';
import { carrerasService } from '../services/carrerasService';
import { tesisService } from '../services/tesisService';
import { exportarTesisAPDF, exportarTesisAExcel } from '../utils/reportes';
import './ConsultaTesis.css';

function ConsultaTesis() {
    const [tesis, setTesis] = useState([]);
    const [carreras, setCarreras] = useState([]);
    const [loading, setLoading] = useState(false);
    const [mensaje, setMensaje] = useState({ tipo: '', texto: '' });
    const [editando, setEditando] = useState(null);
    const [formEdit, setFormEdit] = useState({
        carrera_codigo: '',
        codigo_tesis: '',
        tiene_portada: false,
        fecha: '',
        persona: '',
        observaciones: ''
    });

    const [filtros, setFiltros] = useState({
        carrera_codigo: '',
        carrera_nombre: '',
        codigo_tesis: '',
        persona: '',
        tiene_portada: '',
        fecha_desde: '',
        fecha_hasta: ''
    });

    useEffect(() => {
        cargarCarreras();
        cargarTesis();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const cargarCarreras = async () => {
        try {
            const data = await carrerasService.getAll();
            setCarreras(data);
        } catch (error) {
            console.error('Error al cargar carreras:', error);
        }
    };

    const cargarTesis = async (filtrosAplicados = {}) => {
        setLoading(true);
        try {
            const data = await tesisService.getAll(filtrosAplicados);
            setTesis(data);
        } catch (error) {
            console.error('Error al cargar tesis:', error);
            mostrarMensaje('error', 'Error al cargar las tesis');
        } finally {
            setLoading(false);
        }
    };

    const handleFiltroChange = (e) => {
        const { name, value } = e.target;
        setFiltros(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const aplicarFiltros = () => {
        const filtrosLimpios = {};
        Object.keys(filtros).forEach(key => {
            if (filtros[key]) {
                filtrosLimpios[key] = filtros[key];
            }
        });
        cargarTesis(filtrosLimpios);
    };

    const limpiarFiltros = () => {
        setFiltros({
            carrera_codigo: '',
            carrera_nombre: '',
            codigo_tesis: '',
            persona: '',
            tiene_portada: '',
            fecha_desde: '',
            fecha_hasta: ''
        });
        cargarTesis();
    };

    const eliminarTesis = async (id) => {
        if (!window.confirm('¿Está seguro de eliminar esta tesis?')) {
            return;
        }

        try {
            await tesisService.delete(id);
            mostrarMensaje('success', 'Tesis eliminada exitosamente');
            cargarTesis();
        } catch (error) {
            console.error('Error al eliminar:', error);
            mostrarMensaje('error', 'Error al eliminar la tesis');
        }
    };

    const iniciarEdicion = (item) => {
        setEditando(item.id);
        setFormEdit({
            carrera_codigo: item.carrera_codigo,
            codigo_tesis: item.codigo_tesis,
            tiene_portada: item.tiene_portada === 1,
            fecha: item.fecha,
            persona: item.persona,
            observaciones: item.observaciones || ''
        });
    };

    const cancelarEdicion = () => {
        setEditando(null);
        setFormEdit({
            carrera_codigo: '',
            codigo_tesis: '',
            tiene_portada: false,
            fecha: '',
            persona: '',
            observaciones: ''
        });
    };

    const handleEditChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormEdit(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const guardarEdicion = async () => {
        if (!formEdit.carrera_codigo || !formEdit.codigo_tesis || !formEdit.persona) {
            mostrarMensaje('error', 'Complete todos los campos obligatorios');
            return;
        }

        try {
            await tesisService.update(editando, formEdit);
            mostrarMensaje('success', 'Tesis actualizada exitosamente');
            cancelarEdicion();
            cargarTesis();
        } catch (error) {
            console.error('Error al actualizar:', error);
            mostrarMensaje('error', 'Error al actualizar la tesis');
        }
    };

    const mostrarMensaje = (tipo, texto) => {
        setMensaje({ tipo, texto });
        setTimeout(() => setMensaje({ tipo: '', texto: '' }), 5000);
    };

    const handleExportarPDF = () => {
        if (tesis.length === 0) {
            mostrarMensaje('error', 'No hay datos para exportar');
            return;
        }
        exportarTesisAPDF(tesis, filtros);
        mostrarMensaje('success', 'PDF generado exitosamente');
    };

    const handleExportarExcel = () => {
        if (tesis.length === 0) {
            mostrarMensaje('error', 'No hay datos para exportar');
            return;
        }
        exportarTesisAExcel(tesis, filtros);
        mostrarMensaje('success', 'Excel generado exitosamente');
    };

    return (
        <div className="consulta-container">
            <div className="card">
                <h2>🔍 Consulta de Tesis</h2>

                {mensaje.texto && (
                    <div className={`alert alert-${mensaje.tipo}`}>
                        {mensaje.texto}
                    </div>
                )}

                <div className="filtros-section">
                    <h3>Filtros de búsqueda</h3>
                    <div className="filtros-grid">
                        <div className="form-group">
                            <label>Carrera (Dropdown)</label>
                            <select
                                name="carrera_codigo"
                                value={filtros.carrera_codigo}
                                onChange={handleFiltroChange}
                            >
                                <option value="">Todas</option>
                                {carreras.map(carrera => (
                                    <option key={carrera.codigo} value={carrera.codigo}>
                                        [{carrera.nivel}] {carrera.nombre}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="form-group">
                            <label>Buscar Carrera por Nombre</label>
                            <input
                                type="text"
                                name="carrera_nombre"
                                value={filtros.carrera_nombre}
                                onChange={handleFiltroChange}
                                placeholder="Ej: Contabilidad, Derecho..."
                            />
                        </div>

                        <div className="form-group">
                            <label>Código de Tesis</label>
                            <input
                                type="text"
                                name="codigo_tesis"
                                value={filtros.codigo_tesis}
                                onChange={handleFiltroChange}
                                placeholder="Ej: T-2025-001..."
                            />
                        </div>

                        <div className="form-group">
                            <label>Persona</label>
                            <input
                                type="text"
                                name="persona"
                                value={filtros.persona}
                                onChange={handleFiltroChange}
                                placeholder="Nombre..."
                            />
                        </div>

                        <div className="form-group">
                            <label>Tiene portada</label>
                            <select
                                name="tiene_portada"
                                value={filtros.tiene_portada}
                                onChange={handleFiltroChange}
                            >
                                <option value="">Todos</option>
                                <option value="true">Sí</option>
                                <option value="false">No</option>
                            </select>
                        </div>

                        <div className="form-group">
                            <label>Fecha desde</label>
                            <input
                                type="date"
                                name="fecha_desde"
                                value={filtros.fecha_desde}
                                onChange={handleFiltroChange}
                            />
                        </div>

                        <div className="form-group">
                            <label>Fecha hasta</label>
                            <input
                                type="date"
                                name="fecha_hasta"
                                value={filtros.fecha_hasta}
                                onChange={handleFiltroChange}
                            />
                        </div>
                    </div>

                    <div className="filtros-actions">
                        <button onClick={aplicarFiltros} className="btn btn-primary">
                            Buscar
                        </button>
                        <button onClick={limpiarFiltros} className="btn btn-secondary">
                            Limpiar
                        </button>
                    </div>
                </div>
            </div>

            <div className="card">
                <div className="resultados-header">
                    <h3>Resultados ({tesis.length})</h3>
                    {tesis.length > 0 && (
                        <div className="export-buttons">
                            <button onClick={handleExportarPDF} className="btn btn-export btn-pdf">
                                📄 Exportar PDF
                            </button>
                            <button onClick={handleExportarExcel} className="btn btn-export btn-excel">
                                📊 Exportar Excel
                            </button>
                        </div>
                    )}
                </div>

                {loading ? (
                    <div className="loading">Cargando...</div>
                ) : tesis.length === 0 ? (
                    <div className="no-data">No se encontraron registros</div>
                ) : (
                    <div className="table-container">
                        <table className="table">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Código Tesis</th>
                                    <th>Carrera</th>
                                    <th>Nivel</th>
                                    <th>Persona</th>
                                    <th>Fecha</th>
                                    <th>Portada</th>
                                    <th>Observaciones</th>
                                    <th>Acciones</th>
                                </tr>
                            </thead>
                            <tbody>
                                {tesis.map(item => (
                                    editando === item.id ? (
                                        <tr key={item.id} className="editing-row">
                                            <td>{item.id}</td>
                                            <td>
                                                <input
                                                    type="text"
                                                    name="codigo_tesis"
                                                    value={formEdit.codigo_tesis}
                                                    onChange={handleEditChange}
                                                    className="edit-input"
                                                />
                                            </td>
                                            <td>
                                                <select
                                                    name="carrera_codigo"
                                                    value={formEdit.carrera_codigo}
                                                    onChange={handleEditChange}
                                                    className="edit-input"
                                                >
                                                    {carreras.map(carrera => (
                                                        <option key={carrera.codigo} value={carrera.codigo}>
                                                            {carrera.nombre}
                                                        </option>
                                                    ))}
                                                </select>
                                            </td>
                                            <td>-</td>
                                            <td>
                                                <input
                                                    type="text"
                                                    name="persona"
                                                    value={formEdit.persona}
                                                    onChange={handleEditChange}
                                                    className="edit-input"
                                                />
                                            </td>
                                            <td>
                                                <input
                                                    type="date"
                                                    name="fecha"
                                                    value={formEdit.fecha}
                                                    onChange={handleEditChange}
                                                    className="edit-input"
                                                />
                                            </td>
                                            <td>
                                                <input
                                                    type="checkbox"
                                                    name="tiene_portada"
                                                    checked={formEdit.tiene_portada}
                                                    onChange={handleEditChange}
                                                />
                                            </td>
                                            <td>
                                                <input
                                                    type="text"
                                                    name="observaciones"
                                                    value={formEdit.observaciones}
                                                    onChange={handleEditChange}
                                                    className="edit-input"
                                                />
                                            </td>
                                            <td>
                                                <button
                                                    onClick={guardarEdicion}
                                                    className="btn-icon btn-success"
                                                    title="Guardar"
                                                >
                                                    ✅
                                                </button>
                                                <button
                                                    onClick={cancelarEdicion}
                                                    className="btn-icon btn-secondary"
                                                    title="Cancelar"
                                                >
                                                    ❌
                                                </button>
                                            </td>
                                        </tr>
                                    ) : (
                                        <tr key={item.id}>
                                            <td>{item.id}</td>
                                            <td><strong>{item.codigo_tesis}</strong></td>
                                            <td>{item.carrera_nombre}</td>
                                            <td>
                                                <span className={`badge badge-${item.carrera_nivel}`}>
                                                    {item.carrera_nivel}
                                                </span>
                                            </td>
                                            <td>{item.persona}</td>
                                            <td>{item.fecha}</td>
                                            <td>
                                                <span className={`badge ${item.tiene_portada ? 'badge-success' : 'badge-danger'}`}>
                                                    {item.tiene_portada ? 'Sí' : 'No'}
                                                </span>
                                            </td>
                                            <td>{item.observaciones || '-'}</td>
                                            <td>
                                                <button
                                                    onClick={() => iniciarEdicion(item)}
                                                    className="btn-icon btn-primary"
                                                    title="Editar"
                                                >
                                                    ✏️
                                                </button>
                                                <button
                                                    onClick={() => eliminarTesis(item.id)}
                                                    className="btn-icon btn-danger"
                                                    title="Eliminar"
                                                >
                                                    🗑️
                                                </button>
                                            </td>
                                        </tr>
                                    )
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}

export default ConsultaTesis;
