# Nébula – Planificador de Tareas

## Descripción del proyecto

Nébula es una aplicación web de planificación y gestión de tareas diseñada para ayudar a organizar actividades, administrar pendientes y hacer seguimiento a su progreso de una manera sencilla, visual e interactiva.

Su interfaz está inspirada en un universo galáctico, con una identidad visual propia y una mascota virtual que acompaña al usuario durante la experiencia.

El proyecto evolucionó desde una aplicación frontend con almacenamiento local hasta una aplicación Full Stack, incorporando un backend desarrollado con Spring Boot y una base de datos PostgreSQL para garantizar la persistencia de la información.

## Demo y enlaces del proyecto

- **Aplicación web:** https://dpdimate.github.io/Nebula-Planificador-Tareas/?v=937383e
- **Backend – API REST:** https://nebula-backend-2uly.onrender.com/api/tasks
- **Código fuente – GitHub:** https://github.com/DPDIMATE/Nebula-Planificador-Tareas
- **Código fuente del backend:** https://github.com/DPDIMATE/Nebula-Planificador-Tareas/tree/redise%C3%B1o-nebula/backend

## Organización del proyecto

Tablero de Trello: [Nébula – Planificador de Tareas](https://trello.com/b/hwbHCuFm/nebula-planificador-tareas)

## Diseño y wireframe

Archivo de Figma: [Nébula – Wireframe Sprint 1](https://www.figma.com/design/Gt6DM5am0ZzTGKZTlTzkVl/N%C3%A9bula-%E2%80%94-Wireframe-Sprint-1.?node-id=1669-162202&p=f)

## Tecnologías utilizadas

### Frontend
- HTML5
- CSS3
- JavaScript
- Bootstrap 5
- Web Storage API (LocalStorage)
- Fetch API

### Backend
- Java
- Spring Boot
- Spring Data JPA
- Hibernate
- Maven
- API REST

### Base de datos
- PostgreSQL
- Neon (base de datos en la nube)

### Despliegue y control de versiones
- Git
- GitHub
- GitHub Pages
- Render
- Docker

## Funcionalidades

### Gestión de tareas
- Crear nuevas tareas.
- Validar los campos del formulario.
- Visualizar las tareas registradas.
- Asignar prioridades y categorías.
- Establecer fechas de vencimiento.
- Cambiar el estado de las tareas.
- Editar tareas existentes.
- Eliminar tareas.
- Filtrar y organizar las tareas.

### Organización y seguimiento
- Visualizar estadísticas de tareas pendientes y realizadas.
- Consultar el progreso de las actividades.
- Consultar un calendario con festivos de Colombia.
- Visualizar un mapa de progreso con temática galáctica.

### Herramientas de productividad
- Temporizador Pomodoro de 25 minutos.
- Seguimiento de experiencia (XP) y progreso.
- Mascota virtual Nébula con diferentes expresiones según la interacción.

### Persistencia de datos
- Almacenamiento local mediante LocalStorage.
- Recuperación de información después de recargar la página.
- Integración con un backend para almacenar las tareas en PostgreSQL.
- Operaciones CRUD mediante una API REST.
- Sincronización de las operaciones de creación, consulta, edición y eliminación con la base de datos.

## Arquitectura del proyecto

Nébula utiliza una arquitectura Full Stack:

- **Frontend:** interfaz web desarrollada con HTML, CSS, Bootstrap y JavaScript.
- **Backend:** aplicación REST desarrollada con Java y Spring Boot.
- **Base de datos:** PostgreSQL alojada en Neon.
- **Despliegue frontend:** GitHub Pages.
- **Despliegue backend:** Render.

El frontend se comunica con el backend mediante solicitudes HTTP utilizando Fetch API. El backend procesa las operaciones y gestiona la persistencia de las tareas en PostgreSQL.

## Operaciones CRUD

La API permite realizar las siguientes operaciones sobre las tareas:

| Método HTTP | Operación |
|---|---|
| GET | Consultar tareas |
| POST | Crear tareas |
| PUT | Actualizar tareas |
| DELETE | Eliminar tareas |

Endpoint principal:

`https://nebula-backend-2uly.onrender.com/api/tasks`

## Repositorio

[GitHub – Nébula Planificador de Tareas](https://github.com/DPDIMATE/Nebula-Planificador-Tareas)

