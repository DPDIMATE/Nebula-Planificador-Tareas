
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

// Elementos de los filtros
const buscarTarea = document.getElementById("buscar-tarea");
const filtroEstado = document.getElementById("filtro-estado");
const filtroPrioridad = document.getElementById("filtro-prioridad");
const filtroCategoria = document.getElementById("filtro-categoria");
const botonLimpiarFiltros = document.getElementById("boton-limpiar-filtros");

// Elementos del temporizador de concentración
const selectorTareaConcentracion = document.getElementById("selector-tarea-concentracion");
const relojConcentracion = document.getElementById("reloj-concentracion");
const estadoTemporizador = document.getElementById("estado-temporizador");
const botonIniciarTemporizador = document.getElementById("boton-iniciar-temporizador");
const botonPausarTemporizador = document.getElementById("boton-pausar-temporizador");
const botonReiniciarTemporizador = document.getElementById("boton-reiniciar-temporizador");
const alertaConcentracion = document.getElementById("alerta-concentracion");

// Elementos del reactor de concentración
const anilloAvance = document.getElementById("anillo-avance");
const experienciaAcumulada = document.getElementById("experiencia-acumulada");

const RECOMPENSA_POMODORO = 25;
const CIRCUNFERENCIA_ANILLO = 2 * Math.PI * 96;

let experienciaNebula = Number(localStorage.getItem("nebula-xp")) || 0;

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

// Variables del calendario, edición y filtros
let fechaCalendario = new Date();
let fechaSeleccionada = null;
let tareaEnEdicion = null;

// Variables del temporizador
const DURACION_CONCENTRACION = 25 * 60;
let segundosRestantes = DURACION_CONCENTRACION;
let intervaloConcentracion = null;
let tareaConcentracionEnCurso = null;

// Función para cambiar la expresión y el mensaje
function cambiarNebula(expresion, mensaje) {
    imagenNebula.src = expresionesNebula[expresion];
    mensajeNebula.textContent = mensaje;
}

// Obtener el estado de una tarea
function obtenerEstadoTarea(tarea) {
    return tarea.estado ||
        (tarea.completada ? "Completada" : "Pendiente");
}

// Normalizar texto para facilitar las búsquedas
function normalizarTexto(texto) {
    return String(texto || "")
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .trim();
}

// Obtener una fecha en formato AAAA-MM-DD
function obtenerClaveFecha(fecha) {
    const anio = fecha.getFullYear();
    const mes = String(fecha.getMonth() + 1).padStart(2, "0");
    const dia = String(fecha.getDate()).padStart(2, "0");

    return anio + "-" + mes + "-" + dia;
}

// Convertir una fecha de texto a fecha local
function convertirFechaLocal(fecha) {
    if (!fecha) {
        return null;
    }

    const partes = fecha.split("-");

    if (partes.length !== 3) {
        return null;
    }

    const anio = Number(partes[0]);
    const mes = Number(partes[1]) - 1;
    const dia = Number(partes[2]);

    const resultado = new Date(anio, mes, dia);
    resultado.setHours(0, 0, 0, 0);

    if (
        resultado.getFullYear() !== anio ||
        resultado.getMonth() !== mes ||
        resultado.getDate() !== dia
    ) {
        return null;
    }

    return resultado;
}

// Identificar la situación de vencimiento de una tarea
function obtenerSituacionFecha(tarea) {
    if (
        obtenerEstadoTarea(tarea) === "Completada" ||
        !tarea.fecha
    ) {
        return "sin-alerta";
    }

    const fechaEntrega = convertirFechaLocal(tarea.fecha);

    if (!fechaEntrega) {
        return "sin-alerta";
    }

    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);

    const manana = new Date(hoy);
    manana.setDate(manana.getDate() + 1);

    if (fechaEntrega < hoy) {
        return "vencida";
    }

    if (fechaEntrega.getTime() === hoy.getTime()) {
        return "hoy";
    }

    if (fechaEntrega.getTime() === manana.getTime()) {
        return "manana";
    }

    return "sin-alerta";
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


// Cargar las tareas desde el backend
let tareas = [];

async function iniciarPlanificador() {
    try {
        await taskManager.load();

        tareas = taskManager.tasks;

        taskManager.render();

        console.log("Tareas cargadas desde PostgreSQL:", tareas);
    } catch (error) {
        console.error("Error al iniciar Nébula:", error);

        cambiarNebula(
            "pensativa",
            "No pude conectar con el servidor. Verifica que el backend esté funcionando."
        );
    }
}

iniciarPlanificador();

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

    trasladables.forEach(function (festivo) {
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

// Actualizar las estadísticas del panel de misión
function actualizarEstadisticas() {
    const pendientes = tareas.filter(function (tarea) {
        return obtenerEstadoTarea(tarea) === "Pendiente";
    }).length;

    const realizadas = tareas.filter(function (tarea) {
        return obtenerEstadoTarea(tarea) === "Completada";
    }).length;

    const reabiertas = tareas.reduce(function (total, tarea) {
        return total + (Number(tarea.vecesReabierta) || 0);
    }, 0);

    const total = tareas.length;

    const porcentaje = total === 0
        ? 0
        : Math.round((realizadas / total) * 100);

    document.getElementById("stat-pendientes").textContent = pendientes;
    document.getElementById("stat-realizadas").textContent = realizadas;
    document.getElementById("stat-reabiertas").textContent = reabiertas;
    document.getElementById("stat-porcentaje").textContent = porcentaje + "%";

    document.getElementById("stat-xp").textContent =
        experienciaNebula + " XP acumulados";

    const barraAvance = document.getElementById("barra-avance-orbita");

    barraAvance.style.width = porcentaje + "%";
    barraAvance.setAttribute("aria-valuenow", porcentaje);
}
// Obtener las tareas que cumplen los filtros seleccionados
function obtenerTareasFiltradas() {
    const textoBusqueda = normalizarTexto(buscarTarea.value);
    const estadoSeleccionado = filtroEstado.value;
    const prioridadSeleccionada = filtroPrioridad.value;
    const categoriaSeleccionada = filtroCategoria.value;

    return tareas.filter(function (tarea) {
        const coincideFecha = !fechaSeleccionada ||
            tarea.fecha === fechaSeleccionada;

        const coincideNombre = normalizarTexto(tarea.nombre)
            .includes(textoBusqueda);

        const coincideEstado = !estadoSeleccionado ||
            obtenerEstadoTarea(tarea) === estadoSeleccionado;

        const coincidePrioridad = !prioridadSeleccionada ||
            tarea.prioridad === prioridadSeleccionada;

        const coincideCategoria = !categoriaSeleccionada ||
            tarea.categoria === categoriaSeleccionada;

        return coincideFecha &&
            coincideNombre &&
            coincideEstado &&
            coincidePrioridad &&
            coincideCategoria;
    });
}

// Limpiar todos los filtros
function limpiarFiltros() {
    buscarTarea.value = "";
    filtroEstado.value = "";
    filtroPrioridad.value = "";
    filtroCategoria.value = "";

    fechaSeleccionada = null;

    mostrarTareas();
}

// Eventos de los filtros
buscarTarea.addEventListener("input", mostrarTareas);
filtroEstado.addEventListener("change", mostrarTareas);
filtroPrioridad.addEventListener("change", mostrarTareas);
filtroCategoria.addEventListener("change", mostrarTareas);
botonLimpiarFiltros.addEventListener("click", limpiarFiltros);

// Actualizar las tareas disponibles en el selector de concentración
function actualizarSelectorTareas() {
    const seleccionActual = selectorTareaConcentracion.value;

    selectorTareaConcentracion.innerHTML = "";

    const opcionLibre = document.createElement("option");
    opcionLibre.value = "";
    opcionLibre.textContent = "Concentración libre";

    selectorTareaConcentracion.appendChild(opcionLibre);

    const tareasActivas = tareas.filter(function (tarea) {
        return obtenerEstadoTarea(tarea) !== "Completada";
    });

    tareasActivas.forEach(function (tarea) {
        const opcion = document.createElement("option");

        opcion.value = String(tarea.id);
        opcion.textContent = tarea.nombre;

        selectorTareaConcentracion.appendChild(opcion);
    });

    const seleccionExiste = tareasActivas.some(function (tarea) {
        return String(tarea.id) === seleccionActual;
    });

    if (seleccionExiste) {
        selectorTareaConcentracion.value = seleccionActual;
    } else {
        selectorTareaConcentracion.value = "";
    }
}

// Actualizar el reloj y el anillo de progreso
function actualizarRelojConcentracion() {
    const minutos = Math.floor(segundosRestantes / 60);
    const segundos = segundosRestantes % 60;

    relojConcentracion.textContent =
        String(minutos).padStart(2, "0") + ":" +
        String(segundos).padStart(2, "0");

    const progreso =
        (DURACION_CONCENTRACION - segundosRestantes) /
        DURACION_CONCENTRACION;

    const desplazamiento =
        CIRCUNFERENCIA_ANILLO * progreso;

    anilloAvance.style.strokeDasharray = CIRCUNFERENCIA_ANILLO;
    anilloAvance.style.strokeDashoffset = desplazamiento;
}

// Actualizar la experiencia acumulada
function actualizarExperienciaNebula() {
    experienciaAcumulada.textContent =
        experienciaNebula + " XP acumulados";
}

// Entregar la recompensa por completar una sesión
function otorgarExperienciaPomodoro() {
    experienciaNebula += RECOMPENSA_POMODORO;

    localStorage.setItem("nebula-xp", experienciaNebula);

    actualizarExperienciaNebula();
}

// Iniciar el temporizador
function iniciarTemporizadorConcentracion() {
    if (intervaloConcentracion !== null) {
        return;
    }

    if (segundosRestantes === 0) {
        reiniciarTemporizadorConcentracion();
    }

    const idTarea = selectorTareaConcentracion.value;

    tareaConcentracionEnCurso = idTarea
        ? taskManager.getTaskById(Number(idTarea))
        : null;

    const nombreTareaEnCurso = tareaConcentracionEnCurso
        ? tareaConcentracionEnCurso.nombre
        : "Concentración libre";

    alertaConcentracion.classList.add("d-none");

    estadoTemporizador.textContent =
        "En concentración: " + nombreTareaEnCurso;

    botonIniciarTemporizador.disabled = true;
    botonPausarTemporizador.disabled = false;
    selectorTareaConcentracion.disabled = true;

    cambiarNebula(
        "pensativa",
        "¡Momento de concentrarnos! Estoy acompañándote."
    );

    intervaloConcentracion = setInterval(function () {
        segundosRestantes--;

        actualizarRelojConcentracion();

        if (segundosRestantes <= 0) {
            finalizarTemporizadorConcentracion();
        }
    }, 1000);
}

// Pausar el temporizador
function pausarTemporizadorConcentracion() {
    if (intervaloConcentracion === null) {
        return;
    }

    clearInterval(intervaloConcentracion);
    intervaloConcentracion = null;

    botonIniciarTemporizador.disabled = false;
    botonPausarTemporizador.disabled = true;
    selectorTareaConcentracion.disabled = false;

    estadoTemporizador.textContent = "Temporizador pausado";

    cambiarNebula(
        "saludando",
        "Hiciste una pausa. Cuando quieras, continuamos."
    );
}

// Reiniciar el temporizador
function reiniciarTemporizadorConcentracion() {
    clearInterval(intervaloConcentracion);
    intervaloConcentracion = null;

    segundosRestantes = DURACION_CONCENTRACION;
    tareaConcentracionEnCurso = null;

    actualizarRelojConcentracion();

    botonIniciarTemporizador.disabled = false;
    botonPausarTemporizador.disabled = true;
    selectorTareaConcentracion.disabled = false;

    estadoTemporizador.textContent = "Listo para comenzar";
    alertaConcentracion.classList.add("d-none");

    cambiarNebula(
        "saludando",
        "¡Empezamos de nuevo cuando estés lista!"
    );
}

// Finalizar el temporizador
function finalizarTemporizadorConcentracion() {
    clearInterval(intervaloConcentracion);
    intervaloConcentracion = null;

    segundosRestantes = 0;
    actualizarRelojConcentracion();

    // Entregar experiencia por completar los 25 minutos
    otorgarExperienciaPomodoro();

    // Registrar una sesión solamente cuando termina completa
    window.dispatchEvent(
        new Event("nebula:pomodoro-completed")
    );

    botonIniciarTemporizador.disabled = false;
    botonPausarTemporizador.disabled = true;
    selectorTareaConcentracion.disabled = false;

    const nombreTarea = tareaConcentracionEnCurso
        ? tareaConcentracionEnCurso.nombre
        : "tu sesión de concentración";

    estadoTemporizador.textContent = "¡Sesión completada!";

    alertaConcentracion.textContent =
        "¡Excelente trabajo! Terminaste tus 25 minutos de concentración en " +
        nombreTarea + ". ¡Ganaste 25 XP!";

    alertaConcentracion.classList.remove("d-none");

    cambiarNebula(
        "celebrando",
        "¡Lo lograste! Completaste una sesión y ganaste 25 XP. ¡Muy bien!"
    );

    tareaConcentracionEnCurso = null;
}

// Eventos del temporizador
botonIniciarTemporizador.addEventListener(
    "click",
    iniciarTemporizadorConcentracion
);

botonPausarTemporizador.addEventListener(
    "click",
    pausarTemporizadorConcentracion
);

botonReiniciarTemporizador.addEventListener(
    "click",
    reiniciarTemporizadorConcentracion
);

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

    tareas.forEach(function (tarea) {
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
                        ${nombresDias.map(function (dia) {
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
                    Quitar filtro de fecha
                </button>
            </div>
        `;
    }

    panelCalendario.innerHTML = contenido;
}

// Eventos del calendario
if (panelCalendario) {
    panelCalendario.addEventListener("click", function (event) {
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

    estadoTarea.value = obtenerEstadoTarea(tarea);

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

    const tareasVisibles = obtenerTareasFiltradas();

    const tareasVencidas = tareas.filter(function (tarea) {
        return obtenerSituacionFecha(tarea) === "vencida";
    });

    const hayFiltrosActivos =
        buscarTarea.value.trim() !== "" ||
        filtroEstado.value !== "" ||
        filtroPrioridad.value !== "" ||
        filtroCategoria.value !== "" ||
        fechaSeleccionada !== null;

    // Aviso general de tareas vencidas
    if (tareasVencidas.length > 0) {
        const alertaVencidas = document.createElement("div");
        alertaVencidas.classList.add("col-12");

        const mensajeAlerta = document.createElement("div");
        mensajeAlerta.classList.add("alert", "alert-danger");
        mensajeAlerta.setAttribute("role", "alert");

        const tituloAlerta = document.createElement("strong");
        tituloAlerta.textContent = "¡Tienes tareas vencidas! ";

        const detalleAlerta = document.createElement("span");
        detalleAlerta.textContent =
            "Hay " + tareasVencidas.length +
            (tareasVencidas.length === 1
                ? " tarea pendiente cuya fecha de entrega ya pasó."
                : " tareas pendientes cuyas fechas de entrega ya pasaron.");

        mensajeAlerta.append(tituloAlerta, detalleAlerta);
        alertaVencidas.appendChild(mensajeAlerta);
        contenedorTareas.appendChild(alertaVencidas);
    }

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

        mensajeVacio.textContent = hayFiltrosActivos
            ? "No se encontraron tareas con los filtros seleccionados."
            : "Todavía no tienes tareas registradas.";

        contenedorTareas.appendChild(mensajeVacio);
    }

    tareasVisibles.forEach(function (tarea) {
        const tarjeta = document.createElement("div");
        tarjeta.classList.add("col-12", "col-md-6", "col-lg-4", "mb-3", "tarjeta-tarea");

        const card = document.createElement("div");
        card.classList.add("card", "h-100");

        const cuerpo = document.createElement("div");
        cuerpo.classList.add("card-body");
        cuerpo.dataset.taskId = tarea.id;

        // Título de la tarea
        const titulo = document.createElement("h5");
        titulo.classList.add("card-title");
        titulo.textContent = tarea.nombre;

        titulo.style.overflowWrap = "anywhere";
        titulo.style.wordBreak = "break-all";
        titulo.style.whiteSpace = "normal";
        titulo.style.maxWidth = "100%";
        titulo.style.display = "-webkit-box";
        titulo.style.webkitBoxOrient = "vertical";
        titulo.style.webkitLineClamp = "2";
        titulo.style.overflow = "hidden";

        const identificador = document.createElement("p");
        identificador.textContent = "ID: " + tarea.id;

        // Descripción de la tarea
        const descripcion = document.createElement("p");
        descripcion.classList.add("card-text");
        descripcion.textContent = tarea.descripcion;

        descripcion.style.overflowWrap = "anywhere";
        descripcion.style.wordBreak = "break-all";
        descripcion.style.whiteSpace = "normal";
        descripcion.style.maxWidth = "100%";
        descripcion.style.display = "-webkit-box";
        descripcion.style.webkitBoxOrient = "vertical";
        descripcion.style.webkitLineClamp = "4";
        descripcion.style.overflow = "hidden";

        const fecha = document.createElement("p");
        fecha.classList.add("card-text");
        fecha.textContent = "Fecha de entrega: " + tarea.fecha;

        const situacionFecha = obtenerSituacionFecha(tarea);

        if (situacionFecha === "vencida") {
            fecha.classList.add("text-danger", "fw-bold");
        }

        const prioridad = document.createElement("p");
        prioridad.classList.add("card-text");
        prioridad.textContent = "Prioridad: " + tarea.prioridad;

        const categoria = document.createElement("p");
        categoria.classList.add("card-text");
        categoria.textContent = "Categoría: " + tarea.categoria;

        const estado = document.createElement("span");
        estado.classList.add("badge");

        const estadoActual = obtenerEstadoTarea(tarea);

        if (estadoActual === "Completada") {
            estado.classList.add("text-bg-success");
            titulo.style.textDecoration = "line-through";
        } else if (estadoActual === "En progreso") {
            estado.classList.add("text-bg-info");
        } else {
            estado.classList.add("text-bg-warning");
        }

        estado.textContent = estadoActual;

        // Etiqueta de vencimiento
        const etiquetaVencimiento = document.createElement("span");
        etiquetaVencimiento.classList.add("badge", "ms-2");

        if (situacionFecha === "vencida") {
            etiquetaVencimiento.classList.add("text-bg-danger");
            etiquetaVencimiento.textContent = "Vencida";
        } else if (situacionFecha === "hoy") {
            etiquetaVencimiento.classList.add("text-bg-warning");
            etiquetaVencimiento.textContent = "Vence hoy";
        } else if (situacionFecha === "manana") {
            etiquetaVencimiento.classList.add("text-bg-info");
            etiquetaVencimiento.textContent = "Vence mañana";
        }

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

        botonCompletar.textContent = estadoActual === "Completada"
            ? "Reabrir tarea"
            : "Completar";
        // Botón para eliminar
        const botonEliminar = document.createElement("button");
        botonEliminar.classList.add(
            "btn", "btn-danger", "mt-3", "delete-button"
        );
        botonEliminar.textContent = "Eliminar";

        cuerpo.append(
            titulo,
            identificador,
            descripcion,
            fecha,
            prioridad,
            categoria,
            estado
        );

        if (situacionFecha !== "sin-alerta") {
            cuerpo.appendChild(etiquetaVencimiento);
        }

        cuerpo.append(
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
    actualizarSelectorTareas();
    mostrarCalendario();
}

// Conectar el método render con la función que muestra las tareas
taskManager.renderCallback = mostrarTareas;

// Eventos para editar, completar y eliminar tareas
contenedorTareas.addEventListener("click", async function (event) {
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

        const estabaCompletada =
            task.completada === true ||
            task.estado === "Completada" ||
            task.status === "DONE";

        task.completada = !estabaCompletada;
        task.estado = task.completada ? "Completada" : "Pendiente";
        task.status = task.completada ? "DONE" : "PORHACER";

        if (estabaCompletada && !task.completada) {
            task.reabierta = true;
            task.vecesReabierta = (Number(task.vecesReabierta) || 0) + 1;
        }

        try {
            await taskManager.save(taskId);
        } catch (error) {
            console.error("Error al actualizar el estado:", error);

            await taskManager.load();
            taskManager.render();

            cambiarNebula(
                "pensativa",
                "No pude guardar el cambio. Inténtalo nuevamente."
            );

            return;
        }

        // Registrar únicamente cuando pasa de pendiente a completada
        if (!estabaCompletada && task.completada) {
            window.dispatchEvent(new Event("nebula:task-completed"));
        }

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

            await taskManager.deleteTask(taskId);
            tareas = taskManager.tasks;

            taskManager.save();
            taskManager.render();
        }
    }
});

// Registrar una nueva tarea o guardar cambios
formulario.addEventListener("submit", async function (event) {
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
        // Consultar el estado anterior antes de actualizar
        const tareaAntesDeEditar = taskManager.getTaskById(tareaEnEdicion);

        const estabaCompletada = tareaAntesDeEditar
            ? obtenerEstadoTarea(tareaAntesDeEditar) === "Completada"
            : false;

        const actualizada = await taskManager.updateTask(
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

        // Registrar cuando una misión completada vuelve a estar pendiente
        const tareaActualizada = taskManager.getTaskById(tareaEnEdicion);

        if (
            estabaCompletada &&
            estado !== "Completada" &&
            tareaActualizada
        ) {
            tareaActualizada.reabierta = true;

            tareaActualizada.vecesReabierta =
                (Number(tareaActualizada.vecesReabierta) || 0) + 1;
        }

        taskManager.save();

        // Registrar la tarea si cambió de pendiente a completada
        if (!estabaCompletada && estado === "Completada") {
            window.dispatchEvent(
                new Event("nebula:task-completed")
            );
        }

        cancelarEdicion();
        taskManager.render();

        cambiarNebula(
            "celebrando",
            "¡Misión actualizada correctamente! 💜"
        );

        return;
    }

    await taskManager.addTask(
        nombre.trim(),
        descripcion.trim(),
        fecha,
        prioridad,
        categoria,
        estado
    );

    tareas = taskManager.tasks;

    taskManager.save();

    // Registrar una tarea nueva creada como completada
    if (estado === "Completada") {
        window.dispatchEvent(
            new Event("nebula:task-completed")
        );
    }

    taskManager.render();

    cambiarNebula(
        "celebrando",
        "¡Una nueva misión! 🎉 Vamos con toda."
    );

    formulario.reset();
});

// Revisar las tareas vencidas y próximas a vencer
function revisarFechasTareas() {
    const vencidas = tareas.filter(function (tarea) {
        return obtenerSituacionFecha(tarea) === "vencida";
    });

    const vencenHoy = tareas.filter(function (tarea) {
        return obtenerSituacionFecha(tarea) === "hoy";
    });

    const vencenManana = tareas.filter(function (tarea) {
        return obtenerSituacionFecha(tarea) === "manana";
    });

    if (vencidas.length > 0) {
        cambiarNebula(
            "pensativa",
            "¡Atención! Tienes " + vencidas.length +
            (vencidas.length === 1
                ? " misión vencida. ¡Vamos a ponernos al día!"
                : " misiones vencidas. ¡Vamos a ponernos al día!")
        );
    } else if (vencenHoy.length > 0) {
        cambiarNebula(
            "pensativa",
            "¡Atención! Tienes " + vencenHoy.length +
            (vencenHoy.length === 1
                ? " misión que vence hoy."
                : " misiones que vencen hoy.")
        );
    } else if (vencenManana.length > 0) {
        cambiarNebula(
            "pensativa",
            "¡Recuerda! Tienes " + vencenManana.length +
            (vencenManana.length === 1
                ? " misión que vence mañana."
                : " misiones que vencen mañana.")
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

    temporizadorNebula = setTimeout(function () {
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

window.addEventListener("pointerdown", function () {
    console.log("Detecté un clic en la página");
});

// Iniciar el temporizador de inactividad
reiniciarTemporizadorNebula();

// Mostrar las tareas guardadas al abrir el planificador
taskManager.render();

// Revisar las fechas de entrega
revisarFechasTareas();

// Mostrar el reloj inicial y el progreso del reactor
actualizarRelojConcentracion();

// Mostrar la experiencia acumulada
actualizarExperienciaNebula();