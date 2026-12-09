
// Administrador de tareas
const taskManager = new TaskManager();

// Elementos del HTML
const formulario = document.getElementById("formulario-tarea");
const contenedorTareas = document.getElementById("contenedor-tareas");
const alertaFormulario = document.getElementById("alerta-formulario");
const panelCalendario = document.querySelector(".panel-calendario");

const botonGuardarTarea = document.getElementById("boton-guardar-tarea");
const botonCancelarEdicion = document.getElementById("boton-cancelar-edicion");

// Campos del formulario
const nombreTarea = document.getElementById("nombre-tarea");
const fechaTarea = document.getElementById("fecha-tarea");
const descripcionTarea = document.getElementById("descripcion-tarea");
const prioridadTarea = document.getElementById("prioridad-tarea");
const categoriaTarea = document.getElementById("categoria-tarea");
const estadoTarea = document.getElementById("estado-tarea");

// Elementos de Nébula
const imagenNebula = document.getElementById("robot-nebula");
const mensajeNebula = document.getElementById("mensaje-nebula");

// Expresiones de Nébula
const expresionesNebula = {
    saludando: "IMG/nebula saludando.png",
    feliz: "IMG/nebula feliz.png",
    celebrando: "IMG/nebula celebrando.png",
    pensativa: "IMG/nebula pensativa.png",
    dormida: "IMG/nebula dormida.png"
};

// Variables del calendario y edición
let fechaCalendario = new Date();
let fechaSeleccionada = null;
let tareaEnEdicion = null;

// Función para cambiar la expresión y el mensaje
function cambiarNebula(expresion, mensaje) {
    imagenNebula.src = expresionesNebula[expresion];
    mensajeNebula.textContent = mensaje;
}

// Validar el formulario
function validFormFieldInput(data) {
    const errores = [];

    if (!data.nombre.trim()) {
        errores.push("El nombre de la tarea es obligatorio.");
    }

    if (!data.descripcion.trim()) {
        errores.push("La descripción es obligatoria.");
    }

    if (!data.fecha) {
        errores.push("La fecha de entrega es obligatoria.");
    }

    if (!data.estado) {
        errores.push("Debes seleccionar un estado para la tarea.");
    }

    if (!data.prioridad) {
        errores.push("Debes seleccionar una prioridad.");
    }

    if (!data.categoria) {
        errores.push("Debes seleccionar una categoría.");
    }

    return errores;
}

// Bienvenida al abrir el planificador
cambiarNebula(
    "saludando",
    "¡Hola! Qué alegría tenerte por aquí. 💜"
);

// Tareas iniciales de ejemplo
const tareasIniciales = [
    {
        id: 1,
        nombre: "Estudiar JavaScript",
        descripcion: "Repasar funciones, arreglos y objetos para fortalecer mis conocimientos.",
        fecha: "2026-11-05",
        prioridad: "Media",
        categoria: "Estudio",
        completada: false
    },
    {
        id: 2,
        nombre: "Diseñar mi portafolio",
        descripcion: "Organizar las secciones y definir la presentación de mis proyectos.",
        fecha: "2026-11-07",
        prioridad: "Alta",
        categoria: "Personal",
        completada: false
    },
    {
        id: 3,
        nombre: "Practicar Bootstrap",
        descripcion: "Repasar los componentes y las clases de diseño responsive.",
        fecha: "2026-11-08",
        prioridad: "Media",
        categoria: "Estudio",
        completada: false
    },
    {
        id: 4,
        nombre: "Leer un capítulo",
        descripcion: "Dedicar tiempo a la lectura y registrar los avances.",
        fecha: "2026-11-09",
        prioridad: "Baja",
        categoria: "Personal",
        completada: true
    },
    {
        id: 5,
        nombre: "Organizar el proyecto Nébula",
        descripcion: "Revisar las actividades pendientes y organizar las próximas entregas.",
        fecha: "2026-11-10",
        prioridad: "Alta",
        categoria: "Trabajo",
        completada: false
    }
];

// Cargar las tareas guardadas
taskManager.load();

// Si es la primera vez que se abre la aplicación
if (localStorage.getItem("tasks") === null) {
    taskManager.tasks = tareasIniciales;

    taskManager.currentId = tareasIniciales.reduce(function(mayorId, tarea) {
        return Math.max(mayorId, Number(tarea.id) || 0);
    }, 0);

    taskManager.save();
}

let tareas = taskManager.tasks;

// Obtener una fecha en formato AAAA-MM-DD
function obtenerClaveFecha(fecha) {
    const anio = fecha.getFullYear();
    const mes = String(fecha.getMonth() + 1).padStart(2, "0");
    const dia = String(fecha.getDate()).padStart(2, "0");

    return anio + "-" + mes + "-" + dia;
}

// Obtener la fecha de Pascua de un año
function obtenerPascua(anio) {
    const a = anio % 19;
    const b = Math.floor(anio / 100);
    const c = anio % 100;
    const d = Math.floor(b / 4);
    const e = b % 4;
    const f = Math.floor((b + 8) / 25);
    const g = Math.floor((b - f + 1) / 3);
    const h = (19 * a + b - d - g + 15) % 30;
    const i = Math.floor(c / 4);
    const k = c % 4;
    const l = (32 + 2 * e + 2 * i - h - k) % 7;
    const m = Math.floor((a + 11 * h + 22 * l) / 451);
    const mes = Math.floor((h + l - 7 * m + 114) / 31);
    const dia = ((h + l - 7 * m + 114) % 31) + 1;

    return new Date(anio, mes - 1, dia);
}

// Trasladar un festivo al lunes siguiente
function trasladarAlLunes(fecha) {
    const resultado = new Date(fecha);
    const diaSemana = resultado.getDay();

    if (diaSemana !== 1) {
        resultado.setDate(resultado.getDate() + (8 - diaSemana) % 7);
    }

    return resultado;
}

// Obtener los festivos colombianos de un año
function obtenerFestivosColombia(anio) {
    const festivos = {};

    function agregar(fecha, nombre) {
        festivos[obtenerClaveFecha(fecha)] = nombre;
    }

    function fechaFija(mes, dia) {
        return new Date(anio, mes - 1, dia);
    }

    agregar(fechaFija(1, 1), "Año Nuevo");
    agregar(fechaFija(5, 1), "Día del Trabajo");
    agregar(fechaFija(7, 20), "Día de la Independencia");
    agregar(fechaFija(8, 7), "Batalla de Boyacá");
    agregar(fechaFija(12, 8), "Inmaculada Concepción");
    agregar(fechaFija(12, 25), "Navidad");

    const trasladables = [
        [1, 6, "Reyes Magos"],
        [3, 19, "Día de San José"],
        [6, 29, "San Pedro y San Pablo"],
        [7, 9, "Virgen de Chiquinquirá"],
        [8, 15, "Asunción de la Virgen"],
        [10, 12, "Día de la Raza"],
        [11, 1, "Todos los Santos"],
        [11, 11, "Independencia de Cartagena"]
    ];

    trasladables.forEach(function(festivo) {
        agregar(
            trasladarAlLunes(fechaFija(festivo[0], festivo[1])),
            festivo[2]
        );
    });

    const pascua = obtenerPascua(anio);

    const juevesSanto = new Date(pascua);
    juevesSanto.setDate(pascua.getDate() - 3);
    agregar(juevesSanto, "Jueves Santo");

    const viernesSanto = new Date(pascua);
    viernesSanto.setDate(pascua.getDate() - 2);
    agregar(viernesSanto, "Viernes Santo");

    const ascension = new Date(pascua);
    ascension.setDate(pascua.getDate() + 39);
    agregar(trasladarAlLunes(ascension), "Ascensión del Señor");

    const corpusChristi = new Date(pascua);
    corpusChristi.setDate(pascua.getDate() + 60);
    agregar(trasladarAlLunes(corpusChristi), "Corpus Christi");

    const sagradoCorazon = new Date(pascua);
    sagradoCorazon.setDate(pascua.getDate() + 68);
    agregar(trasladarAlLunes(sagradoCorazon), "Sagrado Corazón de Jesús");

    return festivos;
}

// Actualizar las estadísticas
function actualizarEstadisticas() {
    const pendientes = tareas.filter(function(tarea) {
        const estado = tarea.estado || (tarea.completada ? "Completada" : "Pendiente");
        return estado === "Pendiente";
    }).length;

    const realizadas = tareas.filter(function(tarea) {
        const estado = tarea.estado || (tarea.completada ? "Completada" : "Pendiente");
        return estado === "Completada";
    }).length;

    const reabiertas = tareas.filter(function(tarea) {
        return tarea.reabierta === true;
    }).length;

    const total = tareas.length;

    const porcentaje = total === 0
        ? 0
        : Math.round((realizadas / total) * 100);

    document.getElementById("stat-pendientes").textContent = pendientes;
    document.getElementById("stat-realizadas").textContent = realizadas;
    document.getElementById("stat-reabiertas").textContent = reabiertas;
    document.getElementById("stat-porcentaje").textContent = porcentaje + "%";
}

// Mostrar el calendario mensual
function mostrarCalendario() {
    if (!panelCalendario) {
        return;
    }

    const anio = fechaCalendario.getFullYear();
    const mes = fechaCalendario.getMonth();

    const primerDia = new Date(anio, mes, 1);
    const ultimoDia = new Date(anio, mes + 1, 0);

    const diasDelMes = ultimoDia.getDate();
    const espacioInicial = (primerDia.getDay() + 6) % 7;
    const totalCeldas = Math.ceil((espacioInicial + diasDelMes) / 7) * 7;

    const hoy = obtenerClaveFecha(new Date());
    const festivos = obtenerFestivosColombia(anio);

    const nombresMeses = [
        "Enero", "Febrero", "Marzo", "Abril",
        "Mayo", "Junio", "Julio", "Agosto",
        "Septiembre", "Octubre", "Noviembre", "Diciembre"
    ];

    const nombresDias = [
        "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"
    ];

    const tareasPorFecha = {};

    tareas.forEach(function(tarea) {
        if (tarea.fecha) {
            tareasPorFecha[tarea.fecha] =
                (tareasPorFecha[tarea.fecha] || 0) + 1;
        }
    });

    let contenido = `
        <div class="d-flex justify-content-between align-items-center mb-3">
            <button type="button" class="btn btn-outline-light btn-sm" data-accion="anterior">
                &lt;
            </button>
            <h4 class="mb-0">${nombresMeses[mes]} ${anio}</h4>
            <button type="button" class="btn btn-outline-light btn-sm" data-accion="siguiente">
                &gt;
            </button>
        </div>

        <div class="table-responsive">
            <table class="table table-bordered text-center align-middle">
                <thead>
                    <tr>
                        ${nombresDias.map(function(dia) {
                            return `<th scope="col">${dia}</th>`;
                        }).join("")}
                    </tr>
                </thead>
                <tbody>
    `;

    for (let semana = 0; semana < totalCeldas / 7; semana++) {
        contenido += "<tr>";

        for (let dia = 0; dia < 7; dia++) {
            const numeroCelda = semana * 7 + dia;
            const numeroDia = numeroCelda - espacioInicial + 1;

            if (numeroDia < 1 || numeroDia > diasDelMes) {
                contenido += "<td></td>";
                continue;
            }

            const fecha = new Date(anio, mes, numeroDia);
            const clave = obtenerClaveFecha(fecha);
            const nombreFestivo = festivos[clave];
            const cantidadTareas = tareasPorFecha[clave] || 0;

            const esHoy = clave === hoy;
            const estaSeleccionado = clave === fechaSeleccionada;

            let clases = "btn btn-sm w-100";

            if (esHoy) {
                clases += " btn-primary";
            } else if (estaSeleccionado) {
                clases += " btn-info";
            } else if (nombreFestivo) {
                clases += " btn-warning";
            } else {
                clases += " btn-outline-light";
            }

            contenido += `
                <td>
                    <button
                        type="button"
                        class="${clases}"
                        data-fecha="${clave}"
                        title="${nombreFestivo || ""}"
                    >
                        ${numeroDia}
                        ${cantidadTareas > 0
                            ? `<span class="badge text-bg-dark">${cantidadTareas}</span>`
                            : ""}
                    </button>
                    ${nombreFestivo
                        ? `<small class="d-block text-warning">${nombreFestivo}</small>`
                        : ""}
                </td>
            `;
        }

        contenido += "</tr>";
    }

    contenido += `
                </tbody>
            </table>
        </div>

        <div class="d-flex flex-wrap gap-3 small mt-2">
            <span><span class="badge text-bg-primary"> </span> Hoy</span>
            <span><span class="badge text-bg-warning"> </span> Festivo</span>
            <span><span class="badge text-bg-dark"> </span> Cantidad de tareas</span>
        </div>
    `;

    if (fechaSeleccionada) {
        contenido += `
            <div class="mt-3">
                <p class="mb-2">Filtro por fecha: <strong>${fechaSeleccionada}</strong></p>
                <button type="button" class="btn btn-outline-light btn-sm" data-accion="todas">
                    Mostrar todas las tareas
                </button>
            </div>
        `;
    }

    panelCalendario.innerHTML = contenido;
}

// Eventos del calendario
if (panelCalendario) {
    panelCalendario.addEventListener("click", function(event) {
        const boton = event.target.closest("button");

        if (!boton) {
            return;
        }

        const accion = boton.dataset.accion;

        if (accion === "anterior") {
            fechaCalendario.setMonth(fechaCalendario.getMonth() - 1);
            fechaSeleccionada = null;
            mostrarTareas();
        }

        if (accion === "siguiente") {
            fechaCalendario.setMonth(fechaCalendario.getMonth() + 1);
            fechaSeleccionada = null;
            mostrarTareas();
        }

        if (accion === "todas") {
            fechaSeleccionada = null;
            mostrarTareas();
        }

        if (boton.dataset.fecha) {
            fechaSeleccionada = boton.dataset.fecha;
            mostrarTareas();
        }
    });
}

// Preparar el formulario para editar una tarea
function iniciarEdicion(tarea) {
    tareaEnEdicion = tarea.id;

    nombreTarea.value = tarea.nombre;
    fechaTarea.value = tarea.fecha;
    descripcionTarea.value = tarea.descripcion;
    prioridadTarea.value = tarea.prioridad;
    categoriaTarea.value = tarea.categoria;

    estadoTarea.value = tarea.estado ||
        (tarea.completada ? "Completada" : "Pendiente");

    botonGuardarTarea.textContent = "Guardar cambios";
    botonCancelarEdicion.classList.remove("d-none");

    alertaFormulario.classList.add("d-none");

    formulario.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });

    cambiarNebula(
        "pensativa",
        "Vamos a modificar esta misión. ¡Tú puedes!"
    );
}

// Cancelar la edición
function cancelarEdicion() {
    tareaEnEdicion = null;

    formulario.reset();

    botonGuardarTarea.textContent = "+ Agregar tarea";
    botonCancelarEdicion.classList.add("d-none");

    alertaFormulario.classList.add("d-none");

    cambiarNebula(
        "saludando",
        "¡No pasa nada! Puedes seguir organizando tus misiones."
    );
}

// Evento del botón cancelar edición
botonCancelarEdicion.addEventListener("click", cancelarEdicion);

// Mostrar las tareas en pantalla
function mostrarTareas() {
    contenedorTareas.innerHTML = "";

    const tareasVisibles = fechaSeleccionada
        ? tareas.filter(function(tarea) {
            return tarea.fecha === fechaSeleccionada;
        })
        : tareas;

    if (fechaSeleccionada) {
        const mensajeFiltro = document.createElement("div");
        mensajeFiltro.classList.add("col-12", "mb-3");

        mensajeFiltro.textContent =
            "Tareas del día " + fechaSeleccionada;

        contenedorTareas.appendChild(mensajeFiltro);
    }

    if (tareasVisibles.length === 0) {
        const mensajeVacio = document.createElement("div");
        mensajeVacio.classList.add("col-12", "text-center", "py-3");

        mensajeVacio.textContent = fechaSeleccionada
            ? "No tienes tareas programadas para este día."
            : "Todavía no tienes tareas registradas.";

        contenedorTareas.appendChild(mensajeVacio);
    }

    tareasVisibles.forEach(function(tarea) {
        const tarjeta = document.createElement("div");
        tarjeta.classList.add("col-md-6", "col-lg-4", "mb-4");

        const card = document.createElement("div");
        card.classList.add("card", "h-100");

        const cuerpo = document.createElement("div");
        cuerpo.classList.add("card-body");
        cuerpo.dataset.taskId = tarea.id;

        const titulo = document.createElement("h5");
        titulo.classList.add("card-title");
        titulo.textContent = tarea.nombre;

        const identificador = document.createElement("p");
        identificador.textContent = "ID: " + tarea.id;

        const descripcion = document.createElement("p");
        descripcion.classList.add("card-text");
        descripcion.textContent = tarea.descripcion;

        const fecha = document.createElement("p");
        fecha.classList.add("card-text");
        fecha.textContent = "Fecha de entrega: " + tarea.fecha;

        const prioridad = document.createElement("p");
        prioridad.classList.add("card-text");
        prioridad.textContent = "Prioridad: " + tarea.prioridad;

        const categoria = document.createElement("p");
        categoria.classList.add("card-text");
        categoria.textContent = "Categoría: " + tarea.categoria;

        const estado = document.createElement("span");
        estado.classList.add("badge");

        const estadoActual = tarea.estado ||
            (tarea.completada ? "Completada" : "Pendiente");

        if (estadoActual === "Completada") {
            estado.classList.add("text-bg-success");
            titulo.style.textDecoration = "line-through";
        } else if (estadoActual === "En progreso") {
            estado.classList.add("text-bg-info");
        } else {
            estado.classList.add("text-bg-warning");
        }

        estado.textContent = estadoActual;

        // Botón para editar
        const botonEditar = document.createElement("button");
        botonEditar.classList.add(
            "btn", "btn-outline-secondary", "mt-3", "me-2", "edit-button"
        );
        botonEditar.textContent = "Editar";

        // Botón para cambiar el estado
        const botonCompletar = document.createElement("button");
        botonCompletar.classList.add(
            "btn", "btn-primary", "mt-3", "me-2", "done-button"
        );

        botonCompletar.textContent = tarea.completada
            ? "Reabrir tarea"
            : "Completar";

        // Botón para eliminar
        const botonEliminar = document.createElement("button");
        botonEliminar.classList.add(
            "btn", "btn-danger", "mt-3", "delete-button"
        );
        botonEliminar.textContent = "Eliminar";

        // Organización de la tarjeta
        cuerpo.append(
            titulo,
            identificador,
            descripcion,
            fecha,
            prioridad,
            categoria,
            estado,
            document.createElement("br"),
            botonEditar,
            botonCompletar,
            botonEliminar
        );

        card.appendChild(cuerpo);
        tarjeta.appendChild(card);
        contenedorTareas.appendChild(tarjeta);
    });

    actualizarEstadisticas();
    mostrarCalendario();
}

// Conectar el método render con la función que muestra las tareas
taskManager.renderCallback = mostrarTareas;

// Eventos para editar, completar y eliminar tareas
contenedorTareas.addEventListener("click", function(event) {
    // Editar una tarea
    if (event.target.classList.contains("edit-button")) {
        const parentTask = event.target.parentElement;
        const taskId = Number(parentTask.dataset.taskId);

        const task = taskManager.getTaskById(taskId);

        if (task) {
            iniciarEdicion(task);
        }

        return;
    }

    // Actualizar el estado de una tarea
    if (event.target.classList.contains("done-button")) {
        const parentTask = event.target.parentElement;
        const taskId = Number(parentTask.dataset.taskId);

        const task = taskManager.getTaskById(taskId);

        if (!task) {
            return;
        }

        const estabaCompletada = task.completada;

        task.completada = !task.completada;
        task.estado = task.completada ? "Completada" : "Pendiente";
        task.status = task.completada ? "DONE" : "PORHACER";

        if (estabaCompletada && !task.completada) {
            task.reabierta = true;
        }

        taskManager.save();
        taskManager.render();

        if (task.completada) {
            cambiarNebula("feliz", "¡Lo lograste! Una misión menos.");
        } else {
            cambiarNebula(
                "pensativa",
                "¡Esta misión vuelve a estar pendiente! Vamos paso a paso."
            );
        }

        return;
    }

    // Eliminar una tarea
    if (event.target.classList.contains("delete-button")) {
        const parentTask = event.target.parentElement;
        const taskId = Number(parentTask.dataset.taskId);

        const confirmarEliminacion = confirm(
            "¿Estás segura de que deseas eliminar esta tarea?"
        );

        if (confirmarEliminacion) {
            if (tareaEnEdicion === taskId) {
                cancelarEdicion();
            }

            taskManager.deleteTask(taskId);
            tareas = taskManager.tasks;

            taskManager.save();
            taskManager.render();
        }
    }
});

// Registrar una nueva tarea o guardar cambios
formulario.addEventListener("submit", function(event) {
    event.preventDefault();

    const nombre = nombreTarea.value;
    const descripcion = descripcionTarea.value;
    const fecha = fechaTarea.value;
    const estado = estadoTarea.value;
    const prioridad = prioridadTarea.value;
    const categoria = categoriaTarea.value;

    const errores = validFormFieldInput({
        nombre,
        descripcion,
        fecha,
        estado,
        prioridad,
        categoria
    });

    if (errores.length > 0) {
        alertaFormulario.textContent = errores.join(" ");
        alertaFormulario.classList.remove("d-none");
        return;
    }

    alertaFormulario.classList.add("d-none");

    if (tareaEnEdicion !== null) {
        const actualizada = taskManager.updateTask(
            tareaEnEdicion,
            nombre.trim(),
            descripcion.trim(),
            fecha,
            prioridad,
            categoria,
            estado
        );

        if (!actualizada) {
            alertaFormulario.textContent =
                "No se encontró la tarea que intentas modificar.";
            alertaFormulario.classList.remove("d-none");
            return;
        }

        tareas = taskManager.tasks;

        taskManager.save();
        cancelarEdicion();
        taskManager.render();

        cambiarNebula(
            "celebrando",
            "¡Misión actualizada correctamente! 💜"
        );

        return;
    }

    taskManager.addTask(
        nombre.trim(),
        descripcion.trim(),
        fecha,
        prioridad,
        categoria,
        estado
    );

    tareas = taskManager.tasks;

    taskManager.save();
    taskManager.render();

    cambiarNebula(
        "celebrando",
        "¡Una nueva misión! 🎉 Vamos con toda."
    );

    formulario.reset();
});

// Revisar si hay tareas próximas a vencer
function revisarFechasTareas() {
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);

    const manana = new Date(hoy);
    manana.setDate(manana.getDate() + 1);

    const tareasProximas = tareas.filter(function(tarea) {
        const estado = tarea.estado ||
            (tarea.completada ? "Completada" : "Pendiente");

        if (estado === "Completada" || !tarea.fecha) {
            return false;
        }

        const fechaEntrega = new Date(tarea.fecha + "T00:00:00");

        return fechaEntrega.getTime() === hoy.getTime() ||
            fechaEntrega.getTime() === manana.getTime();
    });

    if (tareasProximas.length === 1) {
        cambiarNebula(
            "pensativa",
            "¡Atención! Tienes una misión próxima a vencer. ¡No la olvides! 💜"
        );
    } else if (tareasProximas.length > 1) {
        cambiarNebula(
            "pensativa",
            "¡Atención! Tienes " + tareasProximas.length +
            " misiones próximas a vencer. ¡Vamos con ellas! 💜"
        );
    }
}

// Control de inactividad de Nébula
let temporizadorNebula;

function reiniciarTemporizadorNebula() {
    clearTimeout(temporizadorNebula);

    if (imagenNebula.src.includes("nebula dormida.png")) {
        cambiarNebula(
            "saludando",
            "¡Oh! ¿Volviste? Ya estaba tomando una siestecita. 💜"
        );
    }

    temporizadorNebula = setTimeout(function() {
        cambiarNebula(
            "dormida",
            "Zzz... Me tomaré una siestecita. 😴💜"
        );
    }, 10000);
}

// Detectar actividad en la página
document.addEventListener("mousemove", reiniciarTemporizadorNebula);
document.addEventListener("keydown", reiniciarTemporizadorNebula);
document.addEventListener("scroll", reiniciarTemporizadorNebula);
window.addEventListener("pointerdown", reiniciarTemporizadorNebula);

window.addEventListener("pointerdown", function() {
    console.log("Detecté un clic en la página");
});

// Iniciar el temporizador
reiniciarTemporizadorNebula();

// Mostrar las tareas guardadas al abrir el planificador
taskManager.render();

// Revisar las fechas de entrega
revisarFechasTareas();