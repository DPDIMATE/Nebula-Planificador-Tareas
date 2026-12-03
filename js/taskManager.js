
class TaskManager {
    constructor(currentId = 0) {
        this.tasks = [];
        this.currentId = currentId;
        this.renderCallback = null;
    }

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

    save() {
    const tasksJson = JSON.stringify(this.tasks);
    localStorage.setItem("tasks", tasksJson);

    const currentId = String(this.currentId);
    localStorage.setItem("currentId", currentId);
}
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

    render() {
        if (typeof this.renderCallback === "function") {
            this.renderCallback();
        }
    }
}