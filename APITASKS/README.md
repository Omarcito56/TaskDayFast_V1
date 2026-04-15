# TaskDayFast API

REST API para la app móvil **TaskDayFast** — agenda de tareas personales y notas rápidas.
Construida con **Express.js** + **SQL Server** (mssql).

---

## 📋 Requisitos

- Node.js v18+
- SQL Server 2019+ (o SQL Server Express)
- npm

---

## 🚀 Inicio rápido

### 1. Instalar dependencias

```bash
npm install
```

### 2. Configurar variables de entorno

```bash
copy .env.example .env
```

Edita `.env` con tus credenciales de SQL Server:

```env
PORT=3000
DB_SERVER=localhost
DB_DATABASE=TaskDayFastDB
DB_USER=sa
DB_PASSWORD=tu_contraseña
DB_PORT=1433
JWT_SECRET=cambia_esto_por_algo_seguro
JWT_EXPIRES_IN=7d
```

### 3. Crear la base de datos

En SQL Server Management Studio (SSMS) o Azure Data Studio:

```sql
CREATE DATABASE TaskDayFastDB;
```

Luego ejecuta los scripts:

```bash
# Ejecuta database/schema.sql para crear las tablas
# Ejecuta database/seed.sql para insertar categorías iniciales
```

### 4. Iniciar el servidor

```bash
# Desarrollo (hot reload)
npm run dev

# Producción
npm start
```

El servidor arranca en: `http://localhost:3000`

---

## 📡 Endpoints

### Auth (Público)

| Método | Ruta | Descripción |
|--------|------|-------------|
| `POST` | `/api/auth/register` | Registrar nuevo usuario |
| `POST` | `/api/auth/login` | Iniciar sesión, obtener JWT |

**Body `register`:**
```json
{
  "fullName": "Juan Pérez",
  "email": "juan@email.com",
  "password": "123456"
}
```

**Body `login`:**
```json
{
  "email": "juan@email.com",
  "password": "123456"
}
```

**Respuesta:**
```json
{
  "token": "eyJhbGci...",
  "user": { "id": "...", "fullName": "Juan Pérez", "email": "juan@email.com" }
}
```

---

### Tareas 🔒 (Requieren `Authorization: Bearer <token>`)

| Método | Ruta | Descripción |
|--------|------|-------------|
| `GET` | `/api/tasks?date=YYYY-MM-DD` | Listar tareas del día |
| `POST` | `/api/tasks` | Crear nueva tarea |
| `PUT` | `/api/tasks/:id` | Actualizar tarea |

**Body `POST /api/tasks`:**
```json
{
  "title": "Reunión de equipo",
  "date": "2026-03-02",
  "startTime": "09:00",
  "endTime": "10:00",
  "categoryId": 1,
  "reminderMinutes": 15
}
```

**Body `PUT /api/tasks/:id`** (todos los campos opcionales):
```json
{
  "isCompleted": true,
  "title": "Nuevo título",
  "date": "2026-03-03"
}
```

---

### Notas Rápidas 🔒

| Método | Ruta | Descripción |
|--------|------|-------------|
| `GET` | `/api/notes` | Listar notas del usuario |
| `POST` | `/api/notes` | Crear nota rápida |

**Body `POST /api/notes`:**
```json
{
  "content": "Idea para el proyecto...",
  "attachmentUrl": "https://..." 
}
```

---

### Categorías (Público)

| Método | Ruta | Descripción |
|--------|------|-------------|
| `GET` | `/api/categories` | Listar todas las categorías |

---

## 🏗️ Estructura del proyecto

```
APITASKS/
├── database/
│   ├── schema.sql          # Creación de tablas
│   └── seed.sql            # Categorías iniciales
├── src/
│   ├── config/
│   │   └── db.js           # Pool de conexión SQL Server
│   ├── controllers/
│   │   ├── auth.controller.js
│   │   ├── tasks.controller.js
│   │   ├── notes.controller.js
│   │   └── categories.controller.js
│   ├── middleware/
│   │   ├── auth.js         # JWT verification
│   │   └── errorHandler.js
│   ├── routes/
│   │   ├── auth.routes.js
│   │   ├── tasks.routes.js
│   │   ├── notes.routes.js
│   │   └── categories.routes.js
│   ├── app.js              # Express setup
│   └── server.js           # Entry point
├── .env.example
├── .gitignore
└── package.json
```

---

## 🔒 Seguridad

- Contraseñas hasheadas con **bcryptjs** (salt rounds: 10)
- Autenticación con **JWT** — token expira en 7 días
- Aislamiento de datos: cada usuario solo accede a sus tareas/notas
- CORS habilitado para React Native / Expo
- Parámetros SQL siempre con placeholders (previene SQL Injection)
