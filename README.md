# KTM Web - Gestión Ágil de Proyectos

Aplicación web completa para gestión multi-proyecto con metodologías SCRUM/Agile, incluyendo Key Task Matrix (KTM), Kanban, Sprints y métricas avanzadas.

## 🚀 Inicio Rápido

### Requisitos
- Node.js 18+
- npm

### Configuración

1. Clonar el repositorio
```bash
git clone https://github.com/tu-usuario/ktm-web.git
cd ktm-web
```

2. Configurar variables de entorno
```bash
cp .env.example .env
# Editar .env con tus credenciales
```

3. Iniciar con Docker (recomendado)
```bash
docker compose up --build
```

4. Acceder a la aplicación
- Frontend: http://localhost:3000
- Backend API: http://localhost:3001
- Swagger Docs: http://localhost:3001/api-docs

### Desarrollo Local

1. Instalar dependencias
```bash
npm install
```

2. Iniciar servicios
```bash
# Terminal 1 - Backend
cd packages/backend
npm run dev

# Terminal 2 - Frontend
cd packages/frontend
npm run dev
```

## 📦 Estructura del Proyecto

```
ktm-web/
├── packages/
│   ├── frontend/       # React + Vite + Tailwind
│   ├── backend/        # Node.js + Express + TypeORM
│   └── shared/         # Tipos y utilidades compartidas
├── .env.example
└── README.md
```

## 🔧 Scripts Disponibles

- `npm run dev`: Inicia frontend y backend en modo desarrollo
- `npm run build`: Compila para producción
- `npm run start`: Inicia el backend en producción
- `npm run test`: Ejecuta pruebas
- `npm run db:migrate`: Ejecuta migraciones de base de datos
- `npm run db:seed`: Carga datos de ejemplo

## 🎯 Características Principales

- ✅ Multi-organización y multi-proyecto
- ✅ Gestión Agile completa (Backlog, Kanban, Sprints)
- ✅ Key Task Matrix (KTM) con timeline semanal, por dia y anual...
- ✅ Drag & Drop en Kanban y KTM
- ✅ Métricas avanzadas (Burndown, Burnup, CFD, Velocity)
- ✅ Autenticación JWT + RBAC con 5 roles
- ✅ Internacionalización (Español/Inglés)
- ✅ Notificaciones en tiempo real con Socket.IO
- ✅ Exportación de boards (PNG/PDF/CSV)
- ✅ Accesibilidad WCAG AA

## 📄 Documentación

- [Arquitectura](architecture.md)
- [API Documentation](packages/backend/docs/api.md)
- [Guía de Desarrollo](docs/development.md)

## 🔐 Seguridad

- JWT con refresh tokens
- CORS configurado
- Rate limiting
- Sanitización de inputs
- Autorización por recurso (orgId/projectId)

## 📊 Base de Datos

- postgress SQL
- 18 tablas principales con relaciones (proporciona el script del schema para crear la db y tablas en postgressql)
- Índices optimizados para consultas frecuentes

## 🌐 Internacionalización

La aplicación detecta automáticamente el idioma del navegador (español/inglés) y permite cambiar manualmente.

## 🎨 Tecnologías

**Frontend**: React 18, TypeScript, Vite, Tailwind CSS, React Query, react-beautiful-dnd, Recharts

**Backend**: Node.js, TypeScript, Express, Socket.IO, JWT

**Infraestructura**: Postgress SQL  Server, ESLint, Prettier, Vitest/Jest

## Pasos:

- ✅ Crea una lista de task para asegurar el funcionamiento correcto de la aplicacion
- ✅ Empieza creando el front end, vista por vista, componente por componente (hay que asegurarce que el fronend corre, sin importar el backend)
- ✅ Crea el backend, ruta por ruta, modelo por modelo, agregando un test por cada ruta. (asegurarce que el backend se puede consultar)
- ✅ Conecta el frontend con el backend, asegurando que la aplicacion funcione correctamente.
- ✅ Crea un script para crear la base de datos y las tablas en postgressql.
- ✅ Crea un script para poblar la base de datos con datos de prueba.
- ✅ Crea un script para crear un usuario administrador.
