import React from 'react';
import { useNavigate } from 'react-router-dom';
import './Inicio.css';

function Inicio() {
    const navigate = useNavigate();

    const modulos = [
        {
            titulo: 'Registro de Tesis',
            descripcion: 'Registrar nuevas tesis y documentos trabajados',
            icono: '📝',
            ruta: '/registro',
            color: '#3498db'
        },
        {
            titulo: 'Consulta de Tesis',
            descripcion: 'Buscar y consultar tesis registradas',
            icono: '🔍',
            ruta: '/consulta',
            color: '#2ecc71'
        },
        {
            titulo: 'Estadísticas',
            descripcion: 'Ver estadísticas y reportes mensuales',
            icono: '📊',
            ruta: '/estadisticas',
            color: '#e74c3c'
        }
    ];

    return (
        <div className="inicio-container">
            <div className="hero">
                <h1>Sistema de Control de Portadas</h1>
                <p>Gestión de documentos académicos - Carreras, Maestrías y Especialidades</p>
            </div>

            <div className="modulos-grid">
                {modulos.map((modulo, index) => (
                    <div 
                        key={index} 
                        className="modulo-card"
                        onClick={() => navigate(modulo.ruta)}
                        style={{ borderTop: `4px solid ${modulo.color}` }}
                    >
                        <div className="modulo-icono">{modulo.icono}</div>
                        <h3>{modulo.titulo}</h3>
                        <p>{modulo.descripcion}</p>
                        <button 
                            className="btn btn-primary"
                            style={{ backgroundColor: modulo.color }}
                        >
                            Acceder →
                        </button>
                    </div>
                ))}
            </div>

            <div className="info-section">
                <div className="info-card">
                    <h3>🎯 Objetivo</h3>
                    <p>
                        Llevar un control eficiente de los documentos trabajados,
                        identificando cuáles tienen portada y quién los trabajó.
                    </p>
                </div>
                <div className="info-card">
                    <h3>📋 Funcionalidades</h3>
                    <ul>
                        <li>Registro rápido de documentos</li>
                        <li>Consultas con filtros avanzados</li>
                        <li>Estadísticas mensuales automáticas</li>
                        <li>Reportes por persona y carrera</li>
                    </ul>
                </div>
            </div>
        </div>
    );
}

export default Inicio;
