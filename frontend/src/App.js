import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useNavigate } from 'react-router-dom';
import './App.css';
import { AuthProvider, useAuth } from './context/AuthContext';
import PrivateRoute from './components/PrivateRoute';
import Login from './pages/Login';
import Inicio from './pages/Inicio';
import RegistroTesis from './pages/RegistroTesis';
import ConsultaTesis from './pages/ConsultaTesis';
import Estadisticas from './pages/Estadisticas';
import GestionUsuarios from './pages/GestionUsuarios';

function NavBar() {
  const { usuario, logout, esAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!usuario) return null;

  return (
    <nav className="navbar">
      <div className="nav-container">
        <h1 className="nav-title">📚 Control de Portadas</h1>
        <ul className="nav-menu">
          <li><Link to="/">Inicio</Link></li>
          <li><Link to="/registro">Registro</Link></li>
          <li><Link to="/consulta">Consulta</Link></li>
          <li><Link to="/estadisticas">Estadísticas</Link></li>
          {esAdmin() && <li><Link to="/usuarios">Usuarios</Link></li>}
        </ul>
        <div className="nav-user">
          <span className="user-info">
            👤 {usuario.nombre_completo} <span className="user-rol">({usuario.rol})</span>
          </span>
          <button className="btn-logout" onClick={handleLogout}>
            Cerrar Sesión
          </button>
        </div>
      </div>
    </nav>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <NavBar />

          <main className="main-content">
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/" element={<PrivateRoute><Inicio /></PrivateRoute>} />
              <Route path="/registro" element={<PrivateRoute><RegistroTesis /></PrivateRoute>} />
              <Route path="/consulta" element={<PrivateRoute><ConsultaTesis /></PrivateRoute>} />
              <Route path="/estadisticas" element={<PrivateRoute><Estadisticas /></PrivateRoute>} />
              <Route path="/usuarios" element={
                <PrivateRoute requiereAdmin={true}>
                  <GestionUsuarios />
                </PrivateRoute>
              } />
            </Routes>
          </main>

          <footer className="footer">
            <p>&copy; 2025 Sistema de Control de Portadas Académicas</p>
          </footer>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
