import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import './App.css';
import Inicio from './pages/Inicio';
import RegistroTesis from './pages/RegistroTesis';
import ConsultaTesis from './pages/ConsultaTesis';
import Estadisticas from './pages/Estadisticas';

function App() {
  return (
    <Router>
      <div className="App">
        <nav className="navbar">
          <div className="nav-container">
            <h1 className="nav-title">📚 Control de Portadas</h1>
            <ul className="nav-menu">
              <li><Link to="/">Inicio</Link></li>
              <li><Link to="/registro">Registro</Link></li>
              <li><Link to="/consulta">Consulta</Link></li>
              <li><Link to="/estadisticas">Estadísticas</Link></li>
            </ul>
          </div>
        </nav>

        <main className="main-content">
          <Routes>
            <Route path="/" element={<Inicio />} />
            <Route path="/registro" element={<RegistroTesis />} />
            <Route path="/consulta" element={<ConsultaTesis />} />
            <Route path="/estadisticas" element={<Estadisticas />} />
          </Routes>
        </main>

        <footer className="footer">
          <p>&copy; 2025 Sistema de Control de Portadas Académicas</p>
        </footer>
      </div>
    </Router>
  );
}

export default App;
