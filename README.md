# ESOC - Event & Social Organizer

ESOC es una plataforma integral diseñada para la gestión de grupos de amigos, equipos deportivos y la organización de eventos sociales (juntadas). Su objetivo principal es simplificar la coordinación de partidos, comidas y reuniones, gestionando asistencia, roles, tareas y gastos de manera eficiente.

## 🚀 Características Principales

*   **Gestión de Eventos Híbridos**: Soporte para eventos que combinan actividades deportivas y gastronómicas (ej. Fútbol + Asado).
*   **Control de Asistencia**: Confirmación detallada de asistencia (solo deporte, solo comida, o ambos).
*   **Roles y Tareas**: Asignación de roles (MVP, Goleador, Asador, Comprador) y gestión de tareas logísticas.
*   **Gamificación**: Sistema de insignias (badges) y votaciones para premiar a los participantes.
*   **División de Gastos**: Registro de gastos y cálculo de divisiones equitativas.

## 🛠 Tech Stack

### Frontend
*   **Framework**: [Next.js 16](https://nextjs.org/) (App Router)
*   **Lenguaje**: TypeScript
*   **Estilos**: [Tailwind CSS v4](https://tailwindcss.com/)
*   **Animaciones**: Framer Motion
*   **Iconos**: Lucide React

### Backend
*   **Framework**: [NestJS](https://nestjs.com/)
*   **Lenguaje**: TypeScript
*   **Base de Datos**: PostgreSQL
*   **ORM**: [Prisma](https://www.prisma.io/)
*   **Autenticación**: JWT (Passport)

## 📦 Instalación y Configuración

### Prerrequisitos
*   Node.js (v20 o superior recomendado)
*   PostgreSQL
*   npm o yarn

### Pasos

1.  **Clonar el repositorio**
    ```bash
    git clone https://github.com/Sawkker/esoc.git
    cd esoc
    ```

2.  **Configuración del Backend**
    ```bash
    cd backend
    npm install
    
    # Configurar variables de entorno .env (basado en .env.example si existe)
    # npx prisma generate
    # npx prisma migrate dev
    
    npm run start:dev
    ```

3.  **Configuración del Frontend**
    ```bash
    cd frontend
    npm install
    npm run dev
    ```

## 🤝 Contribución

Las contribuciones son bienvenidas. Por favor, abre un issue o un pull request para sugerencias y mejoras.
