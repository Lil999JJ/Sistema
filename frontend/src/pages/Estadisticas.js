import React, { useState } from 'react';
import { tesisService } from '../services/tesisService';
import { exportarEstadisticasAPDF } from '../utils/reportes';
import './Estadisticas.css';

function Estadisticas() {
    const [periodo, setPeriodo] = useState('');
    const [estadisticas, setEstadisticas] = useState(null);
    const [loading, setLoading] = useState(false);
    const [mensaje, setMensaje] = useState({ tipo: '', texto: '' });

    const handleConsultar = async () => {
        if (!periodo) {
            mostrarMensaje('error', 'Seleccione un periodo');
            return;
        }

        setLoading(true);
        try {
            const data = await tesisService.getEstadisticasMes(periodo);
            setEstadisticas(data);
            
            if (data.total === 0) {
                mostrarMensaje('info', 'No hay registros para el periodo seleccionado');
            }
        } catch (error) {
            console.error('Error al obtener estadísticas:', error);
            mostrarMensaje('error', 'Error al obtener las estadísticas');
        } finally {
            setLoading(false);
        }
    };

    const mostrarMensaje = (tipo, texto) => {
        setMensaje({ tipo, texto });
        setTimeout(() => setMensaje({ tipo: '', texto: '' }), 5000);
    };

    const getPorcentaje = (valor, total) => {
        if (total === 0) return 0;
        return ((valor / total) * 100).toFixed(1);
    };

    const handleExportarPDF = () => {
        if (!estadisticas || estadisticas.total === 0) {
            mostrarMensaje('error', 'No hay datos para exportar');
            return;
        }
        exportarEstadisticasAPDF(estadisticas);
        mostrarMensaje('success', 'PDF generado exitosamente');
    };

    return (
        <div className="estadisticas-container">
            <div className="card">
                <h2>📊 Estadísticas Mensuales</h2>
                
                {mensaje.texto && (
                    <div className={`alert alert-${mensaje.tipo}`}>
                        {mensaje.texto}
                    </div>
                )}

                <div className="periodo-selector">
                    <div className="form-group">
                        <label>Seleccione el mes:</label>
                        <input
                            type="month"
                            value={periodo}
                            onChange={(e) => setPeriodo(e.target.value)}
                            max={new Date().toISOString().slice(0, 7)}
                        />
                    </div>
                    <div className="periodo-actions">
                        <button 
                            onClick={handleConsultar}
                            className="btn btn-primary"
                            disabled={loading}
                        >
                            {loading ? 'Consultando...' : 'Consultar'}
                        </button>
                        {estadisticas && estadisticas.total > 0 && (
                            <button 
                                onClick={handleExportarPDF}
                                className="btn btn-export btn-pdf"
                            >
                                📄 Exportar PDF
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {estadisticas && (
                <>
                    <div className="stats-grid">
                        <div className="stat-card stat-total">
                            <div className="stat-icon">📚</div>
                            <div className="stat-value">{estadisticas.total}</div>
                            <div className="stat-label">Total de Tesis</div>
                        </div>

                        <div className="stat-card stat-success">
                            <div className="stat-icon">✅</div>
                            <div className="stat-value">{estadisticas.con_portada}</div>
                            <div className="stat-label">Con Portada</div>
                            <div className="stat-percent">
                                {getPorcentaje(estadisticas.con_portada, estadisticas.total)}%
                            </div>
                        </div>

                        <div className="stat-card stat-warning">
                            <div className="stat-icon">❌</div>
                            <div className="stat-value">{estadisticas.sin_portada}</div>
                            <div className="stat-label">Sin Portada</div>
                            <div className="stat-percent">
                                {getPorcentaje(estadisticas.sin_portada, estadisticas.total)}%
                            </div>
                        </div>
                    </div>

                    {Object.keys(estadisticas.por_persona).length > 0 && (
                        <div className="card">
                            <h3>Por Persona</h3>
                            <div className="personas-list">
                                {Object.entries(estadisticas.por_persona)
                                    .sort((a, b) => b[1] - a[1])
                                    .map(([persona, cantidad]) => (
                                        <div key={persona} className="persona-item">
                                            <div className="persona-info">
                                                <span className="persona-nombre">{persona}</span>
                                                <span className="persona-cantidad">{cantidad} tesis</span>
                                            </div>
                                            <div className="persona-bar">
                                                <div 
                                                    className="persona-bar-fill"
                                                    style={{ 
                                                        width: `${getPorcentaje(cantidad, estadisticas.total)}%` 
                                                    }}
                                                />
                                            </div>
                                            <div className="persona-percent">
                                                {getPorcentaje(cantidad, estadisticas.total)}%
                                            </div>
                                        </div>
                                    ))}
                            </div>
                        </div>
                    )}

                    {estadisticas.por_carrera && estadisticas.por_carrera.length > 0 && (
                        <div className="card">
                            <h3>📊 Estadísticas por Carrera</h3>
                            <div className="carreras-stats">
                                {estadisticas.por_carrera.map((carrera, index) => (
                                    <div key={index} className="carrera-stat-item">
                                        <div className="carrera-header">
                                            <div className="carrera-info">
                                                <span className="carrera-nombre">{carrera.carrera}</span>
                                                <span className={`badge badge-${carrera.nivel}`}>{carrera.nivel}</span>
                                            </div>
                                            <div className="carrera-totales">
                                                <span className="total-badge">{carrera.total} tesis</span>
                                                <span className="porcentaje-badge">
                                                    {getPorcentaje(carrera.total, estadisticas.total)}%
                                                </span>
                                            </div>
                                        </div>
                                        
                                        <div className="carrera-bar-container">
                                            <div 
                                                className="carrera-bar"
                                                style={{ width: `${getPorcentaje(carrera.total, estadisticas.total)}%` }}
                                            />
                                        </div>

                                        <div className="portadas-detalle">
                                            <div className="portada-item portada-si">
                                                <span className="portada-icon">✅</span>
                                                <span className="portada-texto">Con portada: {carrera.con_portada}</span>
                                                <span className="portada-porcentaje">
                                                    ({getPorcentaje(carrera.con_portada, carrera.total)}%)
                                                </span>
                                            </div>
                                            <div className="portada-item portada-no">
                                                <span className="portada-icon">❌</span>
                                                <span className="portada-texto">Sin portada: {carrera.sin_portada}</span>
                                                <span className="portada-porcentaje">
                                                    ({getPorcentaje(carrera.sin_portada, carrera.total)}%)
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {estadisticas.por_carrera && estadisticas.por_carrera.length > 0 && (
                        <div className="card">
                            <h3>📈 Distribución de Portadas por Carrera</h3>
                            <div className="portadas-por-carrera">
                                {estadisticas.por_carrera.map((carrera, index) => (
                                    <div key={index} className="portada-carrera-item">
                                        <div className="portada-carrera-nombre">
                                            {carrera.carrera}
                                        </div>
                                        <div className="portada-bars">
                                            <div className="portada-bar-row">
                                                <span className="portada-label">Con portada</span>
                                                <div className="portada-bar-bg">
                                                    <div 
                                                        className="portada-bar-fill portada-fill-success"
                                                        style={{ 
                                                            width: `${getPorcentaje(carrera.con_portada, carrera.total)}%` 
                                                        }}
                                                    >
                                                        {carrera.con_portada > 0 && (
                                                            <span className="bar-text">
                                                                {carrera.con_portada} ({getPorcentaje(carrera.con_portada, carrera.total)}%)
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="portada-bar-row">
                                                <span className="portada-label">Sin portada</span>
                                                <div className="portada-bar-bg">
                                                    <div 
                                                        className="portada-bar-fill portada-fill-danger"
                                                        style={{ 
                                                            width: `${getPorcentaje(carrera.sin_portada, carrera.total)}%` 
                                                        }}
                                                    >
                                                        {carrera.sin_portada > 0 && (
                                                            <span className="bar-text">
                                                                {carrera.sin_portada} ({getPorcentaje(carrera.sin_portada, carrera.total)}%)
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    <div className="card">
                        <h3>Resumen Visual</h3>
                        <div className="chart-container">
                            <div className="chart-bar-container">
                                <div 
                                    className="chart-bar chart-bar-success"
                                    style={{ 
                                        width: `${getPorcentaje(estadisticas.con_portada, estadisticas.total)}%` 
                                    }}
                                >
                                    <span>Con Portada: {estadisticas.con_portada}</span>
                                </div>
                            </div>
                            <div className="chart-bar-container">
                                <div 
                                    className="chart-bar chart-bar-danger"
                                    style={{ 
                                        width: `${getPorcentaje(estadisticas.sin_portada, estadisticas.total)}%` 
                                    }}
                                >
                                    <span>Sin Portada: {estadisticas.sin_portada}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}

export default Estadisticas;
