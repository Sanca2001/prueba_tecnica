# Sistema de Tickets - Musik 🎫

Este es un proyecto Full-Stack desarrollado como prueba técnica. Consiste en una plataforma de venta de entradas para eventos (en este caso enfocado en un festival musical y eventos dinámicos) que implementa un **sistema de precios dinámicos** basados en la demanda, junto con control de aforo y autenticación de usuarios.

---

## 🛠️ Tecnologías Utilizadas

### Backend
* **Runtime**: [Node.js](https://nodejs.org/)
* **Framework**: [Express.js](https://expressjs.com/)
* **Base de Datos**: [MongoDB Atlas](https://www.mongodb.com/atlas) (a través de [Mongoose](https://mongoosejs.com/))
* **Seguridad**: [JSON Web Tokens (JWT)](https://jwt.io/) para autenticación y [bcrypt](https://www.npmjs.com/package/bcrypt) para encriptación de contraseñas.

### Frontend
* **Framework**: [Vue 3](https://vuejs.org/) (Single File Components con `<script setup lang="ts">`)
* **Router**: [Vue Router](https://router.vuejs.org/)
* **Build Tool**: [Vite](https://vite.dev/)
* **Estilizado**: [Tailwind CSS v4](https://tailwindcss.com/)

---

## 📂 Estructura del Proyecto

El proyecto está de la siguiente manera:
```text
├── backend/                # Servidor API Express y esquemas de Mongoose
│   ├── middleware/         # Filtros de autenticación (JWT)
│   ├── models/             # Esquemas de MongoDB (User, Ticket, Config)
│   ├── routes/             # Endpoints (auth, tickets, users, admin)
│   ├── .env                # Variables de entorno
│   └── server.js           # Punto de entrada del backend
│
└── frontend/
    └── mi-proyecto-vue/    # Aplicación cliente Vue 3 + Vite
        ├── src/
        │   ├── components/ # Componentes reutilizables
        │   ├── views/      # Vistas principales (Home, Admin, Login, Register, MyTickets)
        │   ├── router/     # Configuración de rutas
        │   └── style.css   # Estilos globales y Tailwind
        └── index.html      # Plantilla HTML base
```

---

## ⚙️ Configuración del Backend

1. Navega al directorio del backend:
   ```bash
   cd backend
   ```

2. Instala las dependencias necesarias:
   ```bash
   npm install
   ```

3. Crea o verifica tu archivo `.env` en la raíz de la carpeta `backend` con las siguientes variables:
   ```env
   PORT=5000
   MONGO_URI=mongodb+srv://sanca:sanca2026@cluster0.i4atavn.mongodb.net/ticketing?appName=Cluster0
   JWT_SECRET=super_secret_jwt_key_123
   ```

4. Inicia el servidor de desarrollo:
   ```bash
   node server.js
   ```
   El backend correrá por defecto en `http://localhost:5000`.

---

## 💻 Configuración del Frontend

1. Navega al directorio del proyecto de Vue:
   ```bash
   cd frontend/mi-proyecto-vue
   ```

2. Instala las dependencias del cliente:
   ```bash
   npm install
   ```

3. Inicia el servidor de desarrollo local de Vite:
   ```bash
   npm run dev
   ```
   La aplicación estará disponible para abrir en el navegador, usualmente en `http://localhost:5173`.

---

## 🔑 Características Principales

1. **Precios Dinámicos**: El precio de las entradas se incrementa automáticamente a medida que se venden más boletos basándose en el parámetro de incremento definido.
2. **Cuenta Regresiva en Tiempo Real**: Un contador dinámico e interactivo integrado en el Hero Section con estética cyberpunk/festival de música.
3. **Autenticación Completa**:
   * Registro e Inicio de sesión para clientes.
   * Restricciones de rutas protegidas para la compra de boletos y visualización de boletos propios.
4. **Panel de Administración**:
   * Configuración de aforo máximo, precio base e incremento dinámico de precio.
   * Gestión dinámica del título del evento, fecha, lugar e imagen principal.
5. **Estética Premium**: Diseño inmersivo estilo festival musical con degradados fluidos y tipografía de alta calidad.
