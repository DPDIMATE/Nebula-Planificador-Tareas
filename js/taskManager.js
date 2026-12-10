
// Administrador de tareas
class TaskManager {
    constructor(currentId = 0) {
        this.tasks = [];
        this.currentId = currentId;
        this.renderCallback = null;
    }

    // Agregar una tarea
    addTask(nombre, descripcion, fecha, prioridad, categoria, estado) {
        this.currentId++;

        this.tasks.push({
            id: this.currentId,
            nombre: nombre,
            descripcion: descripcion,
            fecha: fecha,
            prioridad: prioridad,
            categoria: categoria,
            estado: estado,
            status: estado === "Completada" ? "DONE" : "PORHACER",
            completada: estado === "Completada"
        });
    }

    // Actualizar una tarea existente
    updateTask(taskId, nombre, descripcion, fecha, prioridad, categoria, estado) {
        const task = this.getTaskById(taskId);

        if (!task) {
            return false;
        }

        const estabaCompletada = task.completada;

        task.nombre = nombre;
        task.descripcion = descripcion;
        task.fecha = fecha;
        task.prioridad = prioridad;
        task.categoria = categoria;
        task.estado = estado;
        task.completada = estado === "Completada";
        task.status = task.completada ? "DONE" : "PORHACER";

        if (estabaCompletada && !task.completada) {
            task.reabierta = true;
        }

        return true;
    }

    // Eliminar una tarea
    deleteTask(taskId) {
        const newTasks = [];

        for (let task of this.tasks) {
            if (task.id !== taskId) {
                newTasks.push(task);
            }
        }

        this.tasks = newTasks;
    }

    // Buscar una tarea por su ID
    getTaskById(taskId) {
        let foundTask;

        for (let task of this.tasks) {
            if (task.id === taskId) {
                foundTask = task;
            }
        }

        return foundTask;
    }

    // Guardar las tareas en localStorage
    save() {
        const tasksJson = JSON.stringify(this.tasks);
        localStorage.setItem("tasks", tasksJson);

        const currentId = String(this.currentId);
        localStorage.setItem("currentId", currentId);
    }

    // Cargar las tareas guardadas
    load() {
        const tasksJson = localStorage.getItem("tasks");

        if (tasksJson) {
            this.tasks = JSON.parse(tasksJson);
        }

        const currentId = localStorage.getItem("currentId");

        if (currentId) {
            this.currentId = Number(currentId);
        }
    }

    // Actualizar la vista de tareas
    render() {
        if (typeof this.renderCallback === "function") {
            this.renderCallback();
        }
    }
}