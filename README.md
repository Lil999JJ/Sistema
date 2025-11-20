# 🚀 Sistema de Control de Portadas Académicas

Sistema completo para gestionar documentos académicos de carreras, maestrías y especialidades.

## 📋 Estructura del Proyecto

```
Sistema/
├── backend/          # API REST con Node.js + Express + SQLite
│   ├── db/          # Base de datos y scripts SQL
│   ├── routes/      # Rutas de la API
│   ├── app.js       # Servidor principal
│   └── create_db.js # Script de inicialización
│
└── frontend/        # Interfaz con React
    ├── public/      # Archivos estáticos
    └── src/         # Código fuente
        ├── pages/   # Páginas de la aplicación
        └── services/# Servicios API
```

## 🔧 Instalación

### 1. Instalar Backend

```powershell
cd backend
npm install
```

### 2. Instalar Frontend

```powershell
cd ../frontend
npm install
```

## 🎯 Iniciar el Sistema

### Paso 1: Inicializar la Base de Datos (solo la primera vez)

```powershell
cd backend
npm run init-db
```

Esto creará:
- `control_academico.db` con las tablas necesarias
- Cargará 23 carreras/maestrías/especialidades de ejemplo

### Paso 2: Iniciar el Backend

```powershell
# En la carpeta backend
npm start
```

El servidor estará disponible en: `http://localhost:3001`

### Paso 3: Iniciar el Frontend (en otra terminal)

```powershell
# En la carpeta frontend
npm start
```

La aplicación se abrirá automáticamente en: `http://localhost:3000`

## 📚 Características Implementadas

### ✅ FASE 2 - Infraestructura (COMPLETADA)
- ✓ Backend completo con Node.js + Express
- ✓ Base de datos SQLite con esquema definido
- ✓ Frontend React con estructura completa
- ✓ Sistema de enrutamiento

### ✅ FASE 3 - Backend Funcional (COMPLETADA)
- ✓ Endpoints de carreras (GET)
- ✓ Endpoints de tesis (POST, GET, DELETE)
- ✓ Estadísticas mensuales (GET)
- ✓ Validaciones de datos
- ✓ Manejo de errores

### ✅ FASE 4 - Frontend (COMPLETADA)
- ✓ Página de Inicio con navegación
- ✓ Registro de Tesis (formulario completo)
- ✓ Consulta de Tesis (tabla con filtros)
- ✓ Estadísticas Mensuales (visualización)
- ✓ Diseño responsive

### ✅ NUEVAS FUNCIONALIDADES (COMPLETADAS)
- ✓ **Edición de registros** - Editar tesis directamente desde consulta
- ✓ **Estadísticas por carrera** - Gráficos detallados por programa
- ✓ **Exportación a PDF** - Reportes de consultas y estadísticas
- ✓ **Exportación a Excel** - Tablas editables para análisis

## 🌐 Endpoints de la API

### Carreras
- `GET /api/carreras` - Todas las carreras
- `GET /api/carreras?nivel=LICENCIATURA` - Filtrar por nivel
- `GET /api/carreras/:codigo` - Carrera específica

### Tesis
- `POST /api/tesis` - Registrar nueva tesis
- `PUT /api/tesis/:id` - Actualizar tesis existente
- `GET /api/tesis` - Listar con filtros
- `GET /api/tesis/:id` - Detalle de tesis
- `GET /api/tesis/mes/:yyyy-mm` - Estadísticas mensuales (incluye por carrera)
- `DELETE /api/tesis/:id` - Eliminar tesis

## 📱 Módulos de la Aplicación

1. **Inicio** - Dashboard con acceso a todos los módulos
2. **Registro** - Formulario para registrar tesis con código único
3. **Consulta** - Búsqueda avanzada con:
   - Filtros múltiples (carrera, código, persona, fechas, portada)
   - Edición inline de registros
   - Exportación a PDF y Excel
4. **Estadísticas** - Reportes mensuales con:
   - Resumen general
   - Estadísticas por persona
   - Gráficos por carrera
   - Distribución de portadas
   - Exportación a PDF

## 🔄 Próximas Fases

### ~~FASE 5 - Reportes (Pendiente)~~  ✅ COMPLETADA
- ✅ Exportar a PDF
- ✅ Exportar a Excel
- ✅ Estadísticas por carrera con gráficos

### FASE 6 - Pruebas (Pendiente)
- Exportar a CSV
- Exportar a PDF
- Gráficas avanzadas

### FASE 6 - Pruebas (Pendiente)
- Testing de formularios
- Validaciones
- Pruebas de rendimiento

### FASE 7 - Empaquetado (Pendiente)
- Configuración para producción
- Documentación de instalación

## 🛠️ Tecnologías Utilizadas

- **Backend**: Node.js, Express, SQLite3, CORS
- **Frontend**: React 18, React Router, Axios
- **Estilos**: CSS3 personalizado
- **Base de Datos**: SQLite

## 📝 Notas Importantes

1. El backend debe iniciarse antes que el frontend
2. La base de datos se crea en `backend/db/control_academico.db`
3. El frontend usa proxy para conectarse al backend
4. Las fechas deben estar en formato `YYYY-MM-DD`

## 🆘 Solución de Problemas

### El backend no inicia
```powershell
# Verificar que Node.js esté instalado
node --version

# Reinstalar dependencias
cd backend
rm -rf node_modules
npm install
```

### El frontend no carga
```powershell
# Verificar que el backend esté corriendo
# Reinstalar dependencias si es necesario
cd frontend
rm -rf node_modules
npm install
```

### Error de base de datos
```powershell
# Reinicializar la base de datos
cd backend
npm run init-db
```

## 👨‍💻 Desarrollo

El sistema está listo para usar. Puedes:
- Registrar tesis desde el módulo de Registro
- Consultar y filtrar desde Consulta
- Ver estadísticas por mes desde Estadísticas

---

¿Necesitas ayuda? Revisa los archivos README.md en cada carpeta (backend y frontend).
