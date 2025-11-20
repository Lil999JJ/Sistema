import React, { useState, useEffect } from 'react';
import { carrerasService } from '../services/carrerasService';
import { tesisService } from '../services/tesisService';
import './RegistroTesis.css';

function RegistroTesis() {
    const [carreras, setCarreras] = useState([]);
    const [loading, setLoading] = useState(false);
    const [mensaje, setMensaje] = useState({ tipo: '', texto: '' });

    const [formData, setFormData] = useState({
        carrera_codigo: '',
        codigo_tesis: '',
        tiene_portada: false,
        fecha: new Date().toISOString().split('T')[0],
        persona: '',
        observaciones: ''
    });

    useEffect(() => {
        cargarCarreras();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const cargarCarreras = async () => {
        try {
            const data = await carrerasService.getAll();
            setCarreras(data);
        } catch (error) {
            console.error('Error al cargar carreras:', error);
            mostrarMensaje('error', 'Error al cargar las carreras');
        }
    };

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const mostrarMensaje = (tipo, texto) => {
        setMensaje({ tipo, texto });
        setTimeout(() => setMensaje({ tipo: '', texto: '' }), 5000);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!formData.carrera_codigo || !formData.codigo_tesis || !formData.persona) {
            mostrarMensaje('error', 'Por favor complete todos los campos obligatorios');
            return;
        }

        setLoading(true);
        try {
            await tesisService.create(formData);
            mostrarMensaje('success', 'Tesis registrada exitosamente');
            
            // Limpiar formulario
            setFormData({
                carrera_codigo: '',
                codigo_tesis: '',
                tiene_portada: false,
                fecha: new Date().toISOString().split('T')[0],
                persona: '',
                observaciones: ''
            });
        } catch (error) {
            console.error('Error al registrar:', error);
            mostrarMensaje('error', 'Error al registrar la tesis');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="registro-container">
            <div className="card">
                <h2>📝 Registro de Tesis</h2>
                <p className="subtitle">Complete el formulario para registrar una nueva tesis o documento</p>

                {mensaje.texto && (
                    <div className={`alert alert-${mensaje.tipo}`}>
                        {mensaje.texto}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="registro-form">
                    <div className="form-group">
                        <label htmlFor="carrera_codigo">
                            Carrera / Maestría / Especialidad <span className="required">*</span>
                        </label>
                        <select
                            id="carrera_codigo"
                            name="carrera_codigo"
                            value={formData.carrera_codigo}
                            onChange={handleChange}
                            required
                        >
                            <option value="">Seleccione una opción...</option>
                            {carreras.map(carrera => (
                                <option key={carrera.codigo} value={carrera.codigo}>
                                    [{carrera.nivel}] {carrera.nombre}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="form-group">
                        <label htmlFor="codigo_tesis">
                            Código/Numeración de Tesis <span className="required">*</span>
                        </label>
                        <input
                            type="text"
                            id="codigo_tesis"
                            name="codigo_tesis"
                            value={formData.codigo_tesis}
                            onChange={handleChange}
                            placeholder="Ej: T-2025-001, CONT-123, etc."
                            required
                        />
                        <small style={{color: '#666', fontSize: '12px'}}>
                            Ingrese el código o número de identificación de la tesis
                        </small>
                    </div>

                    <div className="form-group">
                        <label htmlFor="persona">
                            Persona que lo trabajó <span className="required">*</span>
                        </label>
                        <input
                            type="text"
                            id="persona"
                            name="persona"
                            value={formData.persona}
                            onChange={handleChange}
                            placeholder="Nombre completo"
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="fecha">
                            Fecha <span className="required">*</span>
                        </label>
                        <input
                            type="date"
                            id="fecha"
                            name="fecha"
                            value={formData.fecha}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="form-group checkbox-group">
                        <input
                            type="checkbox"
                            id="tiene_portada"
                            name="tiene_portada"
                            checked={formData.tiene_portada}
                            onChange={handleChange}
                        />
                        <label htmlFor="tiene_portada">
                            ¿Tiene portada?
                        </label>
                    </div>

                    <div className="form-group">
                        <label htmlFor="observaciones">Observaciones</label>
                        <textarea
                            id="observaciones"
                            name="observaciones"
                            value={formData.observaciones}
                            onChange={handleChange}
                            rows="4"
                            placeholder="Observaciones adicionales (opcional)"
                        />
                    </div>

                    <div className="form-actions">
                        <button 
                            type="submit" 
                            className="btn btn-primary"
                            disabled={loading}
                        >
                            {loading ? 'Guardando...' : 'Registrar Tesis'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default RegistroTesis;
