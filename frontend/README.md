# Frontend - Sistema de Control de Portadas

Aplicación React para el sistema de control de portadas académicas.

## Instalación

```bash
npm install
```

## Configuración

La aplicación se conecta por defecto a `http://localhost:3001/api` (backend).

Para cambiar la URL del API, edite el archivo `src/services/api.js`.

## Desarrollo

```bash
npm start
```

La aplicación se ejecutará en `http://localhost:3000`

## Construir para producción

```bash
npm run build
```

## Estructura

```
src/
├── pages/          # Páginas principales
├── services/       # Servicios API
├── App.js          # Componente principal
└── index.js        # Punto de entrada
```

## Páginas disponibles

- `/` - Inicio
- `/registro` - Registro de tesis
- `/consulta` - Consulta y filtrado
- `/estadisticas` - Estadísticas mensuales
