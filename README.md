# Plataforma de Seguimiento de Actividades

Proyecto web fullstack para registrar, asignar y dar seguimiento a actividades internas, con usuarios, roles, observaciones, aplazamientos e historial de cambios.

## 1. Descripcion general

La plataforma permite controlar actividades y proyectos asignados a responsables. No funciona como diario diario de tareas, sino como sistema institucional de seguimiento con fechas, estados, observaciones, aplazamientos y auditoria.

## 2. Objetivo del sistema

Registrar actividades, asignarlas a empleados, agruparlas por proyectos o lineas de trabajo, controlar fechas de entrega y conservar historial de modificaciones para saber que cambio, quien lo hizo y cuando.

## 3. Estructura del proyecto

```text
.
├── frontend/   # Next.js App Router con JSX, CSS Modules y servicios API
├── backend/    # Django, DRF, JWT, permisos, PostgreSQL y auditoria
├── nginx/      # Proxy reverso HTTP para frontend y backend
├── docker-compose.yml
└── README.md
```

## 4. Tecnologias utilizadas

- Frontend: Next.js, React, JavaScript/JSX, CSS Modules, Axios, Montserrat.
- Backend: Django, Django REST Framework, Simple JWT, django-filter.
- Base de datos: PostgreSQL 16.
- Infraestructura local: Docker Compose y Nginx.

## 5. Roles del sistema

- `ADMIN`: acceso total, gestion de usuarios, proyectos, actividades e historial.
- `ENCARGADO`: crea y edita actividades, asigna responsables, registra aplazamientos y ve todo.
- `EMPLEADO`: ve sus actividades asignadas y agrega comentarios generales.
- `SUPERVISOR`: ve actividades, agrega observaciones de jefe y administra sus propias observaciones.

## 6. Modulos principales

- Usuarios y perfiles con rol, area y puesto.
- Proyectos con estado activo, inactivo o archivado.
- Actividades con responsable, proyecto, fechas, estado, prioridad y observaciones.
- Comentarios generales por actividad.
- Observaciones de jefe con permisos por rol.
- Aplazamientos con fecha anterior, nueva fecha, motivo, usuario y fecha de registro.
- Historial de cambios para campos relevantes de actividad.
- Dashboard con conteos por estado, vencidas y sin fecha.

## 7. Como levantar el proyecto

```bash
docker compose up --build
```

En desarrollo se cargan datos iniciales automaticamente porque `CREATE_DEV_DATA=True`.

Credenciales de desarrollo:

- `admin` / `admin123`
- `encargado` / `encargado123`
- `empleado` / `empleado123`
- `supervisor` / `supervisor123`

Cambia estas credenciales antes de cualquier uso productivo.

## 8. Como detener el proyecto

```bash
docker compose down
```

Para borrar volumenes y reiniciar la base:

```bash
docker compose down -v
```

## 9. URLs esperadas

- Frontend via Nginx: http://localhost
- Backend health: http://localhost/api/health/
- Admin Django: http://localhost/api/admin/
