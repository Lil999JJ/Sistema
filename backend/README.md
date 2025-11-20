# Backend - Sistema de Control de Portadas

## Instalación

```bash
npm install
```

## Inicializar la base de datos

```bash
npm run init-db
```

## Iniciar el servidor

```bash
npm start
```

El servidor se ejecutará en `http://localhost:3001`

## Endpoints disponibles

### Carreras
- `GET /api/carreras` - Obtener todas las carreras
- `GET /api/carreras?nivel=LICENCIATURA` - Filtrar por nivel
- `GET /api/carreras/:codigo` - Obtener carrera por código

### Tesis
- `POST /api/tesis` - Registrar nueva tesis
- `GET /api/tesis` - Obtener todas las tesis (con filtros opcionales)
- `GET /api/tesis/:id` - Obtener tesis por ID
- `GET /api/tesis/mes/:aaaa-mm` - Estadísticas mensuales
- `DELETE /api/tesis/:id` - Eliminar tesis
