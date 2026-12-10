
// Progreso del mapa de Nébula
const CLAVE_PROGRESO_NEBULA = "nebulaPlanetProgress";

const misionesNebula = [
    {
        nivel: 1,
        nombre: "Despegue",
        descripcion: "Completa tu primera tarea y comienza tu viaje espacial.",
        tipo: "tareas",
        objetivo: 1,
        estrellas: [1],
        planeta: "lava"
    },
    {
        nivel: 2,
        nombre: "Exploradora",
        descripcion: "Demuestra tu constancia completando tareas.",
        tipo: "tareas",
        objetivo: 5,
        estrellas: [5, 8, 10],
        planeta: "verde"
    },
    {
        nivel: 3,
        nombre: "Constelación",
        descripcion: "Sigue avanzando y completa más misiones.",
        tipo: "tareas",
        objetivo: 15,
        estrellas: [15, 18, 20],
        planeta: "azul"
    },
    {
        nivel: 4,
        nombre: "Supernova",
        descripcion: "Alcanza un nuevo nivel de productividad.",
        tipo: "tareas",
        objetivo: 30,
        estrellas: [30, 35, 40],
        planeta: "cristal"
    },
    {
        nivel: 5,
        nombre: "Enfoque espacial",
        descripcion: "Completa sesiones de concentración de 25 minutos.",
        tipo: "pomodoros",
        objetivo: 5,
        estrellas: [5, 8, 10],
        planeta: "ondas"
    },
    {
        nivel: 6,
        nombre: "Órbita perfecta",
        descripcion: "Mantén tu concentración y completa más sesiones.",
        tipo: "pomodoros",
        objetivo: 15,
        estrellas: [15, 18, 20],
        planeta: "oscuro"
    },
    {
        nivel: 7,
        nombre: "Galaxia imparable",
        descripcion: "Completa 50 tareas y demuestra tu constancia.",
        tipo: "tareas",
        objetivo: 50,
        estrellas: [50, 55, 60],
        planeta: "rocoso"
    },
    {
        nivel: 8,
        nombre: "Leyenda cósmica",
        descripcion: "Completa tareas y sesiones de concentración para convertirte en una leyenda.",
        tipo: "mixto",
        objetivo: 75,
        estrellas: [1, 2, 3],
        planeta: "portal"
    }
];

function obtenerTareasInicialesNebula() {
    try {
        const tareasGuardadas = JSON.parse(localStorage.getItem("tasks") || "[]");

        return Array.isArray(tareasGuardadas) ? tareasGuardadas : [];
    } catch (error) {
        return [];
    }
}

function cargarProgresoNebula() {
    const progresoGuardado = localStorage.getItem(CLAVE_PROGRESO_NEBULA);

    if (progresoGuardado) {
        try {
            const progreso = JSON.parse(progresoGuardado);

            return {
                tareasCompletadas: Math.max(
                    0,
                    Number(progreso.tareasCompletadas) || 0
                ),
                sesionesPomodoro: Math.max(
                    0,
                    Number(progreso.sesionesPomodoro) || 0
                )
            };
        } catch (error) {
            console.error("No se pudo cargar el progreso de Nébula.", error);
        }
    }

    const tareasIniciales = obtenerTareasInicialesNebula();

    const tareasCompletadas = tareasIniciales.filter(function(tarea) {
        return tarea.completada === true ||
            tarea.estado === "Completada" ||
            tarea.status === "DONE";
    }).length;

    const progresoInicial = {
        tareasCompletadas: tareasCompletadas,
        sesionesPomodoro: 0
    };

    localStorage.setItem(
        CLAVE_PROGRESO_NEBULA,
        JSON.stringify(progresoInicial)
    );

    return progresoInicial;
}

let progresoNebula = cargarProgresoNebula();
let planetaSeleccionado = 1;

function guardarProgresoNebula() {
    localStorage.setItem(
        CLAVE_PROGRESO_NEBULA,
        JSON.stringify(progresoNebula)
    );
}

function registrarTareaCompletadaNebula() {
    progresoNebula.tareasCompletadas++;
    guardarProgresoNebula();
    actualizarMapaNebula();
}

function registrarSesionPomodoroNebula() {
    progresoNebula.sesionesPomodoro++;
    guardarProgresoNebula();
    actualizarMapaNebula();
}

function obtenerAvanceMision(mision) {
    if (mision.tipo === "tareas") {
        return progresoNebula.tareasCompletadas;
    }

    if (mision.tipo === "pomodoros") {
        return progresoNebula.sesionesPomodoro;
    }

    return Math.min(
        progresoNebula.tareasCompletadas,
        progresoNebula.sesionesPomodoro
    );
}

function misionCompletada(mision) {
    if (mision.tipo === "mixto") {
        return progresoNebula.tareasCompletadas >= 75 &&
            progresoNebula.sesionesPomodoro >= 25;
    }

    return obtenerAvanceMision(mision) >= mision.objetivo;
}

function obtenerEstrellasMision(mision) {
    if (mision.nivel === 1) {
        return progresoNebula.tareasCompletadas >= 1 ? 1 : 0;
    }

    if (mision.tipo === "mixto") {
        const tareas = progresoNebula.tareasCompletadas;
        const pomodoros = progresoNebula.sesionesPomodoro;

        if (tareas >= 100 && pomodoros >= 35) return 3;
        if (tareas >= 85 && pomodoros >= 30) return 2;
        if (tareas >= 75 && pomodoros >= 25) return 1;

        return 0;
    }

    const avance = obtenerAvanceMision(mision);

    return mision.estrellas.filter(function(objetivo) {
        return avance >= objetivo;
    }).length;
}

function planetaDesbloqueado(nivel) {
    if (nivel === 1) {
        return true;
    }

    const misionAnterior = misionesNebula[nivel - 2];

    return misionCompletada(misionAnterior);
}

function obtenerTextoProgreso(mision) {
    if (mision.tipo === "tareas") {
        return progresoNebula.tareasCompletadas +
            " de " + mision.objetivo + " tareas";
    }

    if (mision.tipo === "pomodoros") {
        return progresoNebula.sesionesPomodoro +
            " de " + mision.objetivo + " sesiones";
    }

    return progresoNebula.tareasCompletadas +
        " de 75 tareas y " +
        progresoNebula.sesionesPomodoro +
        " de 25 sesiones";
}

function obtenerPorcentajeMision(mision) {
    if (mision.tipo === "mixto") {
        const avanceTareas = Math.min(
            progresoNebula.tareasCompletadas / 75,
            1
        );

        const avancePomodoros = Math.min(
            progresoNebula.sesionesPomodoro / 25,
            1
        );

        return Math.round(
            Math.min(avanceTareas, avancePomodoros) * 100
        );
    }

    return Math.min(
        Math.round(
            obtenerAvanceMision(mision) / mision.objetivo * 100
        ),
        100
    );
}

function crearEstrellasNebula(cantidad) {
    let html = "";

    for (let i = 1; i <= 3; i++) {
        const clase = i <= cantidad ? "estrella-activa" : "estrella-inactiva";

        html += `<span class="${clase}">★</span>`;
    }

    return html;
}

function mostrarPlanetasNebula() {
    const contenedor = document.getElementById("mapa-planetas-nebula");

    if (!contenedor) {
        return;
    }

    let html = "";

    misionesNebula.forEach(function(mision) {
        const desbloqueado = planetaDesbloqueado(mision.nivel);
        const completada = misionCompletada(mision);
        const estrellas = obtenerEstrellasMision(mision);

        let clases = "planeta-item";

        if (!desbloqueado) {
            clases += " planeta-bloqueado";
        }

        if (completada) {
            clases += " planeta-completado";
        }

        html += `
            <button
                type="button"
                class="${clases}"
                data-planeta="${mision.nivel}"
                ${!desbloqueado ? "disabled" : ""}
                aria-label="Planeta ${mision.nivel}: ${mision.nombre}"
            >
                <span class="numero-planeta">${mision.nivel}</span>

                <span class="planeta-visual planeta-${mision.planeta}">
                    ${!desbloqueado ? '<span class="candado-planeta">🔒</span>' : ""}
                </span>

                <span class="estrellas-planeta">
                    ${crearEstrellasNebula(estrellas)}
                </span>

                <span class="nombre-planeta">${mision.nombre}</span>
            </button>
        `;
    });

    contenedor.innerHTML = html;
}

function mostrarDetallePlaneta(nivel) {
    const detalle = document.getElementById("detalle-mision-nebula");
    const mision = misionesNebula[nivel - 1];

    if (!detalle || !mision || !planetaDesbloqueado(nivel)) {
        return;
    }

    planetaSeleccionado = nivel;

    const estrellas = obtenerEstrellasMision(mision);
    const porcentaje = obtenerPorcentajeMision(mision);
    const completada = misionCompletada(mision);

    detalle.classList.remove("d-none");

    detalle.innerHTML = `
        <div class="contenido-detalle-mision">
            <div class="detalle-encabezado">
                <span class="detalle-nivel">PLANETA ${mision.nivel}</span>
                <h3>${mision.nombre}</h3>
                <p>${mision.descripcion}</p>
            </div>

            <div class="detalle-estrellas">
                ${crearEstrellasNebula(estrellas)}
            </div>

            <div class="progreso-mision">
                <div class="progreso-mision-texto">
                    <span>Progreso de la misión</span>
                    <strong>${porcentaje}%</strong>
                </div>

                <div class="barra-progreso-nebula">
                    <div
                        class="barra-progreso-nebula-valor"
                        style="width: ${porcentaje}%">
                    </div>
                </div>

                <p>${obtenerTextoProgreso(mision)}</p>
            </div>

            <div class="recompensa-mision">
                ${completada
                    ? "¡Misión completada! Has desbloqueado el siguiente planeta."
                    : "Sigue avanzando para conseguir estrellas y desbloquear el siguiente planeta."}
            </div>
        </div>
    `;
}

function actualizarMapaNebula() {
    const contadorTareas = document.getElementById("contador-tareas-nebula");
    const contadorPomodoros = document.getElementById("contador-pomodoros-nebula");

    if (contadorTareas) {
        contadorTareas.textContent = progresoNebula.tareasCompletadas;
    }

    if (contadorPomodoros) {
        contadorPomodoros.textContent = progresoNebula.sesionesPomodoro;
    }

    mostrarPlanetasNebula();

    const misionSeleccionada = misionesNebula[planetaSeleccionado - 1];

    if (misionSeleccionada && planetaDesbloqueado(planetaSeleccionado)) {
        mostrarDetallePlaneta(planetaSeleccionado);
    } else {
        mostrarDetallePlaneta(1);
    }
}

const mapaPlanetasNebula = document.getElementById("mapa-planetas-nebula");

if (mapaPlanetasNebula) {
    mapaPlanetasNebula.addEventListener("click", function(evento) {
        const planeta = evento.target.closest("[data-planeta]");

        if (!planeta || planeta.disabled) {
            return;
        }

        const nivel = Number(planeta.dataset.planeta);

        mostrarDetallePlaneta(nivel);
    });
}

window.addEventListener(
    "nebula:task-completed",
    registrarTareaCompletadaNebula
);

window.addEventListener(
    "nebula:pomodoro-completed",
    registrarSesionPomodoroNebula
);

actualizarMapaNebula();
mostrarDetallePlaneta(1);