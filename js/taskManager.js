// Administrador de tareas
class TaskManager {
    constructor() {
        this.tasks = [];
        this.currentId = 0;
        this.renderCallback = null;
        this.apiUrl = "https://nebula-backend-2uly.onrender.com/api/tasks";
    }

    // Convertir una tarea del backend al formato del frontend
    convertirTarea(tarea) {
        const estado = tarea.status || "Pendiente";

        return {
            id: Number(tarea.id),
            nombre: tarea.name,
            descripcion: tarea.description || "",
            fecha: tarea.dueDate,
            prioridad: tarea.priority,
            categoria: tarea.category,
            estado: estado,
            status: estado === "Completada" ? "DONE" : "PORHACER",
            completada: estado === "Completada"
        };
    }

    // Consultar las tareas del backend
    async load() {
        const respuesta = await fetch(this.apiUrl);

        if (!respuesta.ok) {
            throw new Error("No se pudieron cargar las tareas.");
        }

        let tareasBackend = await respuesta.json();

        // Recuperar las tareas antiguas del navegador si la base está vacía
        if (
            tareasBackend.length === 0 &&
            localStorage.getItem("nebula-migracion-completada") !== "true"
        ) {
            const tareasLocales = JSON.parse(
                localStorage.getItem("tasks") || "[]"
            );

            for (const tarea of tareasLocales) {
                const nuevaTarea = {
                    name: tarea.nombre,
                    description: tarea.descripcion,
                    dueDate: tarea.fecha,
                    priority: tarea.prioridad,
                    category: tarea.categoria,
                    status: tarea.estado ||
                        (tarea.completada ? "Completada" : "Pendiente")
                };

                const respuestaCreacion = await fetch(this.apiUrl, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(nuevaTarea)
                });

                if (!respuestaCreacion.ok) {
                    throw new Error("No se pudieron trasladar las tareas guardadas.");
                }
            }

            localStorage.setItem("nebula-migracion-completada", "true");

            const nuevaRespuesta = await fetch(this.apiUrl);

            if (!nuevaRespuesta.ok) {
                throw new Error("No se pudieron consultar las tareas trasladadas.");
            }

            tareasBackend = await nuevaRespuesta.json();
        }

        this.tasks = tareasBackend.map(tarea => this.convertirTarea(tarea));

        this.currentId = this.tasks.reduce(
            (mayorId, tarea) => Math.max(mayorId, tarea.id),
            0
        );

        return this.tasks;
    }

    // Agregar una tarea
    async addTask(nombre, descripcion, fecha, prioridad, categoria, estado) {
        const nuevaTarea = {
            name: nombre,
            description: descripcion,
            dueDate: fecha,
            priority: prioridad,
            category: categoria,
            status: estado
        };

        const respuesta = await fetch(this.apiUrl, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(nuevaTarea)
        });

        if (!respuesta.ok) {
            throw new Error("No se pudo guardar la tarea.");
        }

        const tareaGuardada = await respuesta.json();
        const tareaConvertida = this.convertirTarea(tareaGuardada);

        this.tasks.push(tareaConvertida);
        this.currentId = Math.max(this.currentId, tareaConvertida.id);

        return tareaConvertida;
    }

    // Actualizar una tarea existente
    async updateTask(taskId, nombre, descripcion, fecha, prioridad, categoria, estado) {
        const tarea = this.getTaskById(taskId);

        if (!tarea) {
            return false;
        }

        const tareaActualizada = {
            name: nombre,
            description: descripcion,
            dueDate: fecha,
            priority: prioridad,
            category: categoria,
            status: estado
        };

        const respuesta = await fetch(this.apiUrl + "/" + taskId, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(tareaActualizada)
        });
console.log("Respuesta del PUT:", respuesta.status);
console.log("Estado enviado:", tareaActualizada.status);

        if (!respuesta.ok) {
            throw new Error("No se pudo actualizar la tarea.");
        }

        const tareaGuardada = await respuesta.json();
        const indice = this.tasks.findIndex(
            tarea => Number(tarea.id) === Number(taskId)
        );

        this.tasks[indice] = {
            ...tarea,
            ...this.convertirTarea(tareaGuardada)
        };

        return true;
    }

    // Eliminar una tarea
    async deleteTask(taskId) {
        const respuesta = await fetch(this.apiUrl + "/" + taskId, {
            method: "DELETE"
        });

        if (!respuesta.ok) {
            throw new Error("No se pudo eliminar la tarea.");
        }

        this.tasks = this.tasks.filter(
            tarea => Number(tarea.id) !== Number(taskId)
        );
    }

    // Buscar una tarea por su ID
    getTaskById(taskId) {
        return this.tasks.find(
            tarea => Number(tarea.id) === Number(taskId)
        );
    }
    // Mantener la función de actualización de la vista
    async save(taskId) {
        const tarea = this.getTaskById(taskId);

        if (!tarea) {
            return false;
        }

        const tareaActualizada = {
            name: tarea.nombre,
            description: tarea.descripcion,
            dueDate: tarea.fecha,
            priority: tarea.prioridad,
            category: tarea.categoria,
            status: tarea.estado
        };

        const respuesta = await fetch(this.apiUrl + "/" + taskId, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(tareaActualizada)
        });

        if (!respuesta.ok) {
            throw new Error("No se pudo guardar el estado de la tarea.");
        }

        const tareaGuardada = await respuesta.json();

        Object.assign(tarea, this.convertirTarea(tareaGuardada));

        return true;
    }

    // Actualizar la vista de tareas
    render() {
        if (typeof this.renderCallback === "function") {
            this.renderCallback();
        }
    }
}