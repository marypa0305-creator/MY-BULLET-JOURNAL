// =========================================================
// 1. UTILIDADES DE FECHA Y ESTADO INICIAL
// =========================================================
function offsetFecha(dias) {
  const d = new Date();
  d.setDate(d.getDate() + dias);
  return d.toISOString().split("T")[0];
}

function obtenerHoy() {
  return new Date().toISOString().split("T")[0];
}

// Detectar estación automáticamente según el mes actual (Hemisferio Norte)
function detectarEstacionActual() {
  const mes = new Date().getMonth() + 1; // 1-12
  if (mes >= 3 && mes <= 5) return "primavera";
  if (mes >= 6 && mes <= 8) return "verano";
  if (mes >= 9 && mes <= 11) return "otono";
  return "invierno";
}

// Datos iniciales de Usuarios / Líderes
const USUARIOS_INICIALES = [
  { id: "u-1", nombre: "Rui", rol: "Líder Ingeniería & Automatización" },
  { id: "u-2", nombre: "José Carlos", rol: "Supervisor Diseño de Red" }
];

// Datos iniciales de Proyectos vinculados a Líderes
const PROYECTOS_INICIALES = [
  { id: "p-1", nombre: "Implementación Sorter", liderId: "u-1", activo: true, fechaAlta: offsetFecha(-15), fechaBaja: null },
  { id: "p-2", nombre: "Optimización Red Toreo", liderId: "u-2", activo: true, fechaAlta: offsetFecha(-10), fechaBaja: null },
  { id: "p-3", nombre: "Pick-to-Light Piloto", liderId: "u-1", activo: false, fechaAlta: offsetFecha(-30), fechaBaja: offsetFecha(-1) }
];

// Datos iniciales de Tareas
const TAREAS_INICIALES = [
  {
    id: "t-1",
    proyectoId: "p-1",
    nombre: "Aprobación de layout final",
    inicioBase: offsetFecha(-5),
    finBase: offsetFecha(-2),
    dependenciaId: "",
    estado: "en_progreso",
    responsable: "Marycruz",
    pasos: [
      { id: "s-1", texto: "Levantamiento de medidas en piso", hecho: true },
      { id: "s-2", texto: "Simulación de flujo de cajas", hecho: true },
      { id: "s-3", texto: "VoBo final con liderazgo", hecho: false }
    ]
  },
  {
    id: "t-2",
    proyectoId: "p-1",
    nombre: "Compra de componentes y PLC",
    inicioBase: offsetFecha(-1),
    finBase: offsetFecha(3),
    dependenciaId: "t-1",
    estado: "pendiente",
    responsable: "Compras",
    pasos: [
      { id: "s-4", texto: "Cotización con proveedores", hecho: true },
      { id: "s-5", texto: "Emisión de orden de compra", hecho: false }
    ]
  },
  {
    id: "t-3",
    proyectoId: "p-2",
    nombre: "Balanceo de capacidad semanal",
    inicioBase: offsetFecha(-3),
    finBase: offsetFecha(1),
    dependenciaId: "",
    estado: "completada",
    responsable: "Marycruz",
    pasos: [
      { id: "s-6", texto: "Extracción de volúmenes", hecho: true },
      { id: "s-7", texto: "Validación de escenarios", hecho: true }
    ]
  },
  {
    id: "t-4",
    proyectoId: "p-3", // Proyecto dado de baja: tarea completada se conserva
    nombre: "Diagnóstico inicial de líneas",
    inicioBase: offsetFecha(-20),
    finBase: offsetFecha(-10),
    dependenciaId: "",
    estado: "completada",
    responsable: "Marycruz",
    pasos: [
      { id: "s-8", texto: "Mapeo de SKUs", hecho: true }
    ]
  },
  {
    id: "t-5",
    proyectoId: "p-3", // Proyecto dado de baja: tarea futura congelada
    nombre: "Instalación de rieles luminosos",
    inicioBase: offsetFecha(2),
    finBase: offsetFecha(8),
    dependenciaId: "t-4",
    estado: "pendiente",
    responsable: "Mantenimiento",
    pasos: [
      { id: "s-9", texto: "Cableado estructurado", hecho: false }
    ]
  }
];

let usuarios = JSON.parse(localStorage.getItem("bujo_usuarios_v3")) || USUARIOS_INICIALES;
let proyectos = JSON.parse(localStorage.getItem("bujo_proyectos_v3")) || PROYECTOS_INICIALES;
let tareas = JSON.parse(localStorage.getItem("bujo_tareas_v3")) || TAREAS_INICIALES;

let estacionActual = localStorage.getItem("bujo_estacion_v3") || detectarEstacionActual();
let vistaActual = "dia";
let mesCalendario = new Date();
let pasosTemporalesModal = [];
let indiceRelato = 0;

// =========================================================
// 2. TEMÁTICAS ESTACIONALES & RELATOS DE TERROR
// =========================================================
const TEMAS_ESTACIONALES = {
  primavera: {
    icono: "🌸",
    badge: "Primavera Botánica",
    mood: "Jardines llenos de flores silvestres, notas en papel punteado color crema, luz suave de mañana y relatos inquietantes escondidos entre invernaderos.",
    acordes: [261.63, 329.63, 392.00, 493.88], // Cmaj7 suave botánico
    relatos: [
      {
        titulo: "El Invernadero de los Susurros",
        ambientacion: "Jardín Botánico • 02:15 AM",
        texto: "Cada primavera, las camelias blancas del invernadero norte florecen exactamente sobre las mismas baldosas.\n\nEl jardinero juraba que las raíces crecían hacia arriba buscando algo. Anoche, al podar un rosal, notó que los tallos no tenían espinas, sino pequeños dedos pálidos cerrándose suavemente alrededor de sus tijeras."
      },
      {
        titulo: "Polen en la Ventana",
        ambientacion: "Cabaña del Bosque • Abril",
        texto: "Dejaste la ventana abierta para que entrara el aroma a tierra mojada y azahares. A medianoche, el polvo dorado del jardín formó huellas descalzas desde el alféizar hasta el borde de tu cama.\n\nNo había nadie en la habitación, pero algo seguía respirando con olor a lirios frescos."
      }
    ]
  },
  verano: {
    icono: "🏖️",
    badge: "Verano • Playa & Aventura",
    mood: "Arena tibia, brisa salada, espíritu de aventura costera, calma frente al mar y leyendas oscuras que solo se cuentan cuando baja la marea.",
    acordes: [293.66, 369.99, 440.00, 554.37], // Dmaj7 cálido costero
    relatos: [
      {
        titulo: "La Marea de las Tres",
        ambientacion: "Playa Desierta • Verano",
        texto: "Durante el día la caleta es un paraíso de arena blanca. Pero los pescadores jamás se quedan después de las tres de la madrugada.\n\nA esa hora el mar retrocede cien metros en silencio absoluto, dejando al descubierto decenas de siluetas paradas en la arena húmeda, mirando hacia los hoteles con los brazos extendidos."
      },
      {
        titulo: "El Faro sin Guardián",
        ambientacion: "Acantilado Sur • Agosto",
        texto: "Nadamos hasta la cueva del acantilado buscando aventura antes del atardecer. En la pared encontramos un diario impermeable con nuestra propia letra.\n\nLa última página decía: 'Si escuchas las olas golpear desde adentro de la roca, no mires hacia el agua'."
      }
    ]
  },
  otono: {
    icono: "🍂",
    badge: "Otoño • Hojas & Niebla",
    mood: "Tardes ámbar, café caliente, hojas crujiendo bajo los pasos y relatos sobrenaturales entre la neblina.",
    acordes: [220.00, 261.63, 329.63, 392.00], // Am7 nostálgico
    relatos: [
      {
        titulo: "El Sendero de Hojas Secas",
        ambientacion: "Parque Viejo • Octubre",
        texto: "Caminabas solo por el sendero cubierto de hojas secas. Cada vez que dabas un paso, escuchabas el crujido de tus botas... y medio segundo después, un segundo crujido idéntico justo detrás de tu nuca.\n\nCuando te detuviste en seco, el sonido detrás de ti dio un paso más."
      }
    ]
  },
  invierno: {
    icono: "❄️",
    badge: "Invierno • Nieve & Calma",
    mood: "Silencio invernal, estética minimalista limpia, luces cálidas y misterios ocultos bajo la escarcha.",
    acordes: [196.00, 246.94, 293.66, 369.99], // Gmaj7 cristalino
    relatos: [
      {
        titulo: "Huellas en la Escarcha",
        ambientacion: "Cabaña Nevada • Diciembre",
        texto: "La nevada terminó a medianoche dejando el patio intacto. Al asomarte por la ventana viste una sola línea de huellas que llegaba hasta tu puerta.\n\nNo había huellas de regreso, y la nieve sobre el felpudo seguía completamente seca."
      }
    ]
  }
};

function cambiarEstacion(nuevaEstacion) {
  estacionActual = nuevaEstacion;
  localStorage.setItem("bujo_estacion_v3", estacionActual);
  indiceRelato = 0;

  document.body.className = `theme-${estacionActual} bujo-paper antialiased transition-colors duration-500`;
  const tema = TEMAS_ESTACIONALES[estacionActual];

  document.getElementById("season-icon").innerText = tema.icono;
  document.getElementById("season-badge").innerText = tema.badge;
  document.getElementById("mood-descripcion").innerText = tema.mood;

  // Resaltar botón de estación activo
  ["primavera", "verano", "otono", "invierno"].forEach(est => {
    const btn = document.getElementById(`btn-est-${est}`);
    if (est === estacionActual) {
      btn.className = "px-2.5 py-1 rounded-full bujo-btn-primary font-bold shadow-xs transition";
    } else {
      btn.className = "px-2 py-1 rounded-full hover:bg-black/5 opacity-75 transition";
    }
  });

  renderizarRelato();

  // Si la música está sonando, actualizar acordes a la nueva estación
  if (musicaActiva) {
    detenerMusica();
    iniciarMusica();
  }
}

function renderizarRelato() {
  const tema = TEMAS_ESTACIONALES[estacionActual];
  const relato = tema.relatos[indiceRelato % tema.relatos.length];
  document.getElementById("relato-titulo").innerText = relato.titulo;
  document.getElementById("relato-texto").innerText = relato.texto;
  document.getElementById("relato-ambientacion").innerText = relato.ambientacion;
}

function siguienteRelato() {
  indiceRelato++;
  renderizarRelato();
}

// =========================================================
// 3. MOTOR DE MÚSICA AMBIENTAL ESTACIONAL (WEB AUDIO API)
// =========================================================
let audioCtx = null;
let musicaActiva = false;
let intervaloMusica = null;

function toggleMusica() {
  if (musicaActiva) {
    detenerMusica();
  } else {
    iniciarMusica();
  }
}

function iniciarMusica() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume();
  }

  musicaActiva = true;
  document.getElementById("musica-icono").innerText = "⏸️";
  document.getElementById("musica-texto").innerText = "Pausar Ambiente";

  const tocarNotaAmbiental = () => {
    if (!musicaActiva) return;
    const tema = TEMAS_ESTACIONALES[estacionActual];
    const freq = tema.acordes[Math.floor(Math.random() * tema.acordes.length)];
    const ahora = audioCtx.currentTime;

    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = estacionActual === "verano" ? "sine" : "triangle";
    osc.frequency.setValueAtTime(freq, ahora);

    // Envolvente suave tipo caja de música / pad ambiental
    gain.gain.setValueAtTime(0.0001, ahora);
    gain.gain.exponentialRampToValueAtTime(0.035, ahora + 0.8);
    gain.gain.exponentialRampToValueAtTime(0.0001, ahora + 3.8);

    osc.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start(ahora);
    osc.stop(ahora + 4.0);
  };

  tocarNotaAmbiental();
  intervaloMusica = setInterval(tocarNotaAmbiental, 2600);
}

function detenerMusica() {
  musicaActiva = false;
  clearInterval(intervaloMusica);
  document.getElementById("musica-icono").innerText = "🎵";
  document.getElementById("musica-texto").innerText = "Música Ambiental";
}

// =========================================================
// 4. MOTOR DE CRONOGRAMA, DEPENDENCIAS Y BAJAS
// =========================================================
function sumarDias(fechaStr, dias) {
  const d = new Date(fechaStr + "T00:00:00");
  d.setDate(d.getDate() + dias);
  return d.toISOString().split("T")[0];
}

function diferenciaDias(fecha1Str, fecha2Str) {
  const d1 = new Date(fecha1Str + "T00:00:00");
  const d2 = new Date(fecha2Str + "T00:00:00");
  return Math.round((d2 - d1) / (1000 * 60 * 60 * 24));
}

function calcularPorcentajeAvance(tarea) {
  if (tarea.estado === "completada") return 100;
  if (!tarea.pasos || tarea.pasos.length === 0) {
    return tarea.estado === "en_progreso" ? 50 : 0;
  }
  const hechos = tarea.pasos.filter(p => p.hecho).length;
  return Math.round((hechos / tarea.pasos.length) * 100);
}

function calcularCronogramaDinamico() {
  const hoy = obtenerHoy();
  const mapaProyectos = {};
  proyectos.forEach(p => mapaProyectos[p.id] = p);

  const mapaUsuarios = {};
  usuarios.forEach(u => mapaUsuarios[u.id] = u);

  const mapaTareas = {};

  tareas.forEach(t => {
    const proyecto = mapaProyectos[t.proyectoId] || { nombre: "Sin Proyecto", activo: true, liderId: "" };
    const lider = mapaUsuarios[proyecto.liderId] || null;
    const congelada = !proyecto.activo && t.estado !== "completada";

    let diasRetrasoPropio = 0;
    if (!congelada && t.estado !== "completada" && t.finBase < hoy) {
      diasRetrasoPropio = diferenciaDias(t.finBase, hoy);
    }

    mapaTareas[t.id] = {
      ...t,
      proyectoNombre: proyecto.nombre,
      proyectoActivo: proyecto.activo,
      liderId: proyecto.liderId || "",
      liderNombre: lider ? lider.nombre : "Sin líder",
      congelada,
      porcentaje: calcularPorcentajeAvance(t),
      diasRetrasoPropio,
      diasRetrasoHeredado: 0,
      diasRetrasoTotal: diasRetrasoPropio,
      inicioProyectado: t.inicioBase,
      finProyectado: congelada ? t.finBase : sumarDias(t.finBase, diasRetrasoPropio),
      bloqueadaPor: null
    };
  });

  // Propagación en cascada
  let huboCambios = true;
  let iteraciones = 0;
  while (huboCambios && iteraciones < 25) {
    huboCambios = false;
    iteraciones++;

    Object.values(mapaTareas).forEach(tarea => {
      if (tarea.congelada || tarea.estado === "completada") return;
      if (tarea.dependenciaId && mapaTareas[tarea.dependenciaId]) {
        const padre = mapaTareas[tarea.dependenciaId];
        if (!padre.congelada && padre.estado !== "completada") {
          const fechaMinimaInicio = sumarDias(padre.finProyectado, 1);
          if (fechaMinimaInicio > tarea.inicioProyectado) {
            const desplazamiento = diferenciaDias(tarea.inicioBase, fechaMinimaInicio);
            tarea.inicioProyectado = fechaMinimaInicio;
            tarea.finProyectado = sumarDias(tarea.finBase, Math.max(desplazamiento, tarea.diasRetrasoPropio));
            tarea.diasRetrasoHeredado = desplazamiento;
            tarea.diasRetrasoTotal = diferenciaDias(tarea.finBase, tarea.finProyectado);
            tarea.bloqueadaPor = padre.nombre;
            huboCambios = true;
          }
        }
      }
    });
  }

  return Object.values(mapaTareas);
}

// =========================================================
// 5. RENDERIZADO PRINCIPAL, FILTROS Y VISTA PARA LÍDERES
// =========================================================
function guardarPersistencia() {
  localStorage.setItem("bujo_usuarios_v3", JSON.stringify(usuarios));
  localStorage.setItem("bujo_proyectos_v3", JSON.stringify(proyectos));
  localStorage.setItem("bujo_tareas_v3", JSON.stringify(tareas));
}

function actualizarSelectoresFiltros() {
  const filtroLider = document.getElementById("filtro-lider");
  const liderPrevio = filtroLider.value;
  filtroLider.innerHTML = `<option value="TODOS">Todos los Líderes (${usuarios.length})</option>`;
  usuarios.forEach(u => {
    filtroLider.innerHTML += `<option value="${u.id}">${u.nombre} (${u.rol})</option>`;
  });
  if ([...filtroLider.options].some(o => o.value === liderPrevio)) {
    filtroLider.value = liderPrevio;
  }

  const filtroProy = document.getElementById("filtro-proyecto");
  const proyPrevio = filtroProy.value;
  filtroProy.innerHTML = `<option value="TODOS">Todos los proyectos</option>`;
  proyectos.forEach(p => {
    if (filtroLider.value === "TODOS" || p.liderId === filtroLider.value) {
      filtroProy.innerHTML += `<option value="${p.id}">${p.nombre} ${p.activo ? "" : "[Baja]"}</option>`;
    }
  });
  if ([...filtroProy.options].some(o => o.value === proyPrevio)) {
    filtroProy.value = proyPrevio;
  }
}

function renderizar() {
  guardarPersistencia();
  actualizarSelectoresFiltros();

  const todoCronograma = calcularCronogramaDinamico();
  const filtroLiderId = document.getElementById("filtro-lider").value;
  const filtroProyectoId = document.getElementById("filtro-proyecto").value;
  const mostrarCongeladas = document.getElementById("mostrar-congeladas").checked;

  const cronogramaFiltrado = todoCronograma.filter(t => {
    if (filtroLiderId !== "TODOS" && t.liderId !== filtroLiderId) return false;
    if (filtroProyectoId !== "TODOS" && t.proyectoId !== filtroProyectoId) return false;
    if (t.congelada && !mostrarCongeladas) return false;
    return true;
  });

  renderizarBannerLider(todoCronograma, filtroLiderId);
  renderizarKPIs(todoCronograma, filtroLiderId, filtroProyectoId);

  const contenedor = document.getElementById("tablero-contenido");
  contenedor.innerHTML = "";

  if (vistaActual === "dia") renderizarVistaPorDia(cronogramaFiltrado, contenedor);
  else if (vistaActual === "semana") renderizarVistaPorSemana(cronogramaFiltrado, contenedor);
  else if (vistaActual === "mes") renderizarVistaMensual(cronogramaFiltrado, contenedor);
  else renderizarMatrizCompleta(cronogramaFiltrado, contenedor);
}

// Resumen Ejecutivo para cuando seleccionas a un Líder
function renderizarBannerLider(todoCronograma, filtroLiderId) {
  const banner = document.getElementById("banner-lider");
  const btnCopiar = document.getElementById("btn-copiar-reporte");

  if (filtroLiderId === "TODOS") {
    banner.classList.add("hidden");
    btnCopiar.classList.add("hidden");
    return;
  }

  const lider = usuarios.find(u => u.id === filtroLiderId);
  if (!lider) return;

  const tareasLider = todoCronograma.filter(t => t.liderId === filtroLiderId && !t.congelada);
  const hechas = tareasLider.filter(t => t.estado === "completada");
  const faltantes = tareasLider.filter(t => t.estado !== "completada");

  banner.classList.remove("hidden");
  btnCopiar.classList.remove("hidden");

  banner.innerHTML = `
    <div class="flex flex-wrap justify-between items-start gap-4">
      <div>
        <span class="text-[10px] font-bold uppercase tracking-wider opacity-60">Vista Ejecutiva de Seguimiento</span>
        <h2 class="font-serif-editorial text-2xl font-bold">Estatus para: ${lider.nombre} <span class="text-sm font-normal opacity-75">(${lider.rol})</span></h2>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full mt-2">
        <div class="bg-emerald-50/70 border border-emerald-200 rounded-xl p-3">
          <h4 class="text-xs font-bold text-emerald-900 mb-1.5">✅ Lo que ya se hizo (${hechas.length})</h4>
          <ul class="text-xs text-emerald-800 space-y-1">
            ${hechas.length === 0 ? `<li class="italic opacity-70">Aún no hay entregas cerradas.</li>` : hechas.map(t => `<li>• <strong>[${t.proyectoNombre}]</strong> ${t.nombre}</li>`).join("")}
          </ul>
        </div>
        <div class="bg-amber-50/70 border border-amber-200 rounded-xl p-3">
          <h4 class="text-xs font-bold text-amber-900 mb-1.5">⏳ Lo que falta (${faltantes.length})</h4>
          <ul class="text-xs text-amber-900 space-y-1">
            ${faltantes.length === 0 ? `<li class="italic opacity-70">¡Todo al día!</li>` : faltantes.map(t => `<li>• <strong>[${t.proyectoNombre}]</strong> ${t.nombre} (${t.porcentaje}% • Compromiso: ${t.finProyectado})</li>`).join("")}
          </ul>
        </div>
      </div>
    </div>
  `;
}

function copiarReporteLider() {
  const filtroLiderId = document.getElementById("filtro-lider").value;
  const lider = usuarios.find(u => u.id === filtroLiderId);
  if (!lider) return;

  const todoCronograma = calcularCronogramaDinamico();
  const tareasLider = todoCronograma.filter(t => t.liderId === filtroLiderId && !t.congelada);
  const hechas = tareasLider.filter(t => t.estado === "completada");
  const faltantes = tareasLider.filter(t => t.estado !== "completada");

  let texto = `Hola ${lider.nombre}, te comparto el estatus actualizado de nuestros proyectos:\n\n`;
  texto += `✅ COMPLETADO (${hechas.length}):\n`;
  hechas.forEach(t => texto += `- [${t.proyectoNombre}] ${t.nombre}\n`);
  texto += `\n⏳ EN CURSO / PENDIENTE (${faltantes.length}):\n`;
  faltantes.forEach(t => {
    const alerta = t.diasRetrasoTotal > 0 ? ` [⚠️ +${t.diasRetrasoTotal}d desviación]` : "";
    texto += `- [${t.proyectoNombre}] ${t.nombre} — Avance: ${t.porcentaje}% (Entrega: ${t.finProyectado})${alerta}\n`;
  });

  navigator.clipboard.writeText(texto).then(() => {
    alert("¡Resumen copiado al portapapeles! Listo para pegar en Teams, WhatsApp o Correo.");
  });
}

function renderizarKPIs(todoCronograma, filtroLiderId, filtroProyectoId) {
  const base = todoCronograma.filter(t => {
    if (filtroLiderId !== "TODOS" && t.liderId !== filtroLiderId) return false;
    if (filtroProyectoId !== "TODOS" && t.proyectoId !== filtroProyectoId) return false;
    return true;
  });

  const activas = base.filter(t => !t.congelada && t.estado !== "completada").length;
  const completadas = base.filter(t => t.estado === "completada").length;
  const retrasoPropio = base.filter(t => !t.congelada && t.diasRetrasoPropio > 0 && t.estado !== "completada").length;
  const afectadasCascada = base.filter(t => !t.congelada && t.diasRetrasoHeredado > 0 && t.estado !== "completada").length;
  const congeladas = base.filter(t => t.congelada).length;

  const validas = base.filter(t => !t.congelada);
  const promedioAvance = validas.length > 0
    ? Math.round(validas.reduce((acc, t) => acc + t.porcentaje, 0) / validas.length)
    : 0;

  document.getElementById("kpi-container").innerHTML = `
    <div class="bujo-card p-3.5 rounded-2xl border shadow-xs">
      <p class="text-[11px] opacity-65 font-semibold">Avance General</p>
      <div class="flex items-end justify-between mt-1">
        <p class="font-serif-editorial text-3xl font-bold leading-none">${promedioAvance}%</p>
        <span class="text-[11px] opacity-65">${completadas} listas / ${activas} activas</span>
      </div>
      <div class="w-full bg-black/10 h-1.5 rounded-full mt-2 overflow-hidden">
        <div class="bujo-btn-primary h-full progress-fill" style="width: ${promedioAvance}%"></div>
      </div>
    </div>

    <div class="bujo-card p-3.5 rounded-2xl border shadow-xs">
      <p class="text-[11px] text-emerald-700 font-semibold">Completadas</p>
      <p class="font-serif-editorial text-3xl font-bold text-emerald-700 leading-none mt-1">${completadas}</p>
      <p class="text-[10px] opacity-60 mt-1.5">Historial conservado</p>
    </div>

    <div class="bujo-card p-3.5 rounded-2xl border shadow-xs">
      <p class="text-[11px] text-red-600 font-semibold">Retraso Directo</p>
      <p class="font-serif-editorial text-3xl font-bold text-red-600 leading-none mt-1">${retrasoPropio}</p>
      <p class="text-[10px] opacity-60 mt-1.5">Tareas vencidas</p>
    </div>

    <div class="bujo-card p-3.5 rounded-2xl border shadow-xs">
      <p class="text-[11px] text-amber-700 font-semibold">En Cascada</p>
      <p class="font-serif-editorial text-3xl font-bold text-amber-600 leading-none mt-1">${afectadasCascada}</p>
      <p class="text-[10px] opacity-60 mt-1.5">Empujadas por dependencia</p>
    </div>

    <div class="bujo-card p-3.5 rounded-2xl border shadow-xs">
      <p class="text-[11px] opacity-65 font-semibold">Congeladas (Baja)</p>
      <p class="font-serif-editorial text-3xl font-bold opacity-60 leading-none mt-1">${congeladas}</p>
      <p class="text-[10px] opacity-60 mt-1.5">Proyectos pausados</p>
    </div>
  `;
}

// =========================================================
// 6. VISTAS DEL TABLERO (DÍA, SEMANA, MENSUAL, MATRIZ)
// =========================================================
function renderizarVistaPorDia(cronograma, contenedor) {
  const hoy = obtenerHoy();
  const dias = [];
  for (let i = 0; i < 7; i++) dias.push(offsetFecha(i));

  const grid = document.createElement("div");
  grid.className = "grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4";

  dias.forEach(fecha => {
    const tareasDelDia = cronograma.filter(t => {
      if (fecha === hoy && !t.congelada && t.finProyectado <= hoy && t.estado !== "completada") return true;
      return t.finProyectado === fecha;
    });

    const col = document.createElement("div");
    col.className = `bujo-card rounded-2xl border p-4 flex flex-col gap-3 shadow-xs ${fecha === hoy ? "ring-2 ring-current" : ""}`;
    
    const etiquetaDia = fecha === hoy ? `✨ HOY (${fecha})` : fecha;
    col.innerHTML = `
      <div class="flex justify-between items-center border-b border-black/10 pb-2">
        <span class="font-handwriting text-xl font-bold">${etiquetaDia}</span>
        <span class="text-xs bujo-pill px-2.5 py-0.5 rounded-full font-semibold">${tareasDelDia.length}</span>
      </div>
      <div class="space-y-3">
        ${tareasDelDia.length === 0 ? `<p class="text-xs opacity-50 italic py-4 text-center">Día libre de entregas</p>` : ""}
        ${tareasDelDia.map(t => crearTarjetaTareaHTML(t)).join("")}
      </div>
    `;
    grid.appendChild(col);
  });

  contenedor.appendChild(grid);
}

function renderizarVistaPorSemana(cronograma, contenedor) {
  const grupos = {};
  cronograma.forEach(t => {
    const semana = obtenerEtiquetaSemana(t.finProyectado);
    if (!grupos[semana]) grupos[semana] = [];
    grupos[semana].push(t);
  });

  if (Object.keys(grupos).length === 0) {
    contenedor.innerHTML = `<div class="bujo-card p-8 rounded-2xl border text-center text-xs opacity-70">No hay tareas con los filtros actuales.</div>`;
    return;
  }

  Object.keys(grupos).sort().forEach(semana => {
    const tareasSemana = grupos[semana];
    const avanceSemana = Math.round(tareasSemana.reduce((acc, t) => acc + t.porcentaje, 0) / tareasSemana.length);

    const seccion = document.createElement("div");
    seccion.className = "bujo-card rounded-2xl border p-5 shadow-xs";
    seccion.innerHTML = `
      <div class="flex flex-wrap items-center justify-between gap-2 mb-4 pb-3 border-b border-black/10">
        <div>
          <h3 class="font-serif-editorial text-xl font-bold">${semana}</h3>
          <p class="text-xs opacity-65">${tareasSemana.length} tareas programadas</p>
        </div>
        <div class="flex items-center gap-3">
          <span class="text-xs font-bold">Avance: ${avanceSemana}%</span>
          <div class="w-28 bg-black/10 h-2 rounded-full overflow-hidden">
            <div class="bujo-btn-primary h-full progress-fill" style="width: ${avanceSemana}%"></div>
          </div>
        </div>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        ${tareasSemana.map(t => crearTarjetaTareaHTML(t)).join("")}
      </div>
    `;
    contenedor.appendChild(seccion);
  });
}

function renderizarVistaMensual(cronograma, contenedor) {
  const year = mesCalendario.getFullYear();
  const month = mesCalendario.getMonth();
  const primerDiaMes = new Date(year, month, 1);
  const ultimoDiaMes = new Date(year, month + 1, 0);

  const nombresMeses = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
  const prefijoMes = `${year}-${String(month + 1).padStart(2, "0")}`;

  const tareasMes = cronograma.filter(t => t.finProyectado.startsWith(prefijoMes));
  const avanceMes = tareasMes.length > 0
    ? Math.round(tareasMes.reduce((acc, t) => acc + t.porcentaje, 0) / tareasMes.length)
    : 0;
  const completadasMes = tareasMes.filter(t => t.estado === "completada").length;

  const wrapper = document.createElement("div");
  wrapper.className = "bujo-card rounded-2xl border p-5 space-y-4 shadow-xs";

  wrapper.innerHTML = `
    <div class="flex flex-wrap items-center justify-between gap-4 border-b border-black/10 pb-4">
      <div class="flex items-center gap-3">
        <button onclick="cambiarMes(-1)" class="px-3 py-1.5 border rounded-xl text-xs font-semibold hover:bg-black/5">←</button>
        <h2 class="font-serif-editorial text-2xl font-bold min-w-[170px] text-center">${nombresMeses[month]} ${year}</h2>
        <button onclick="cambiarMes(1)" class="px-3 py-1.5 border rounded-xl text-xs font-semibold hover:bg-black/5">→</button>
      </div>

      <div class="flex items-center gap-4 bujo-pill px-4 py-2 rounded-xl border">
        <div>
          <span class="text-[10px] uppercase font-bold opacity-70 block">Cierres del Mes</span>
          <span class="text-xs font-bold">${completadasMes} / ${tareasMes.length} listas</span>
        </div>
        <div class="h-7 w-px bg-current opacity-20"></div>
        <div>
          <span class="text-[10px] uppercase font-bold opacity-70 block">Avance Mensual</span>
          <div class="flex items-center gap-2">
            <span class="text-xs font-bold">${avanceMes}%</span>
            <div class="w-20 bg-black/10 h-1.5 rounded-full overflow-hidden">
              <div class="bujo-btn-primary h-full progress-fill" style="width: ${avanceMes}%"></div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="grid grid-cols-7 gap-2 text-center text-[11px] font-bold uppercase opacity-60">
      <div>Lun</div><div>Mar</div><div>Mié</div><div>Jue</div><div>Vie</div><div>Sáb</div><div>Dom</div>
    </div>

    <div id="grid-calendario-mensual" class="grid grid-cols-1 md:grid-cols-7 gap-2"></div>
  `;

  contenedor.appendChild(wrapper);

  const grid = document.getElementById("grid-calendario-mensual");
  let diaSemanaInicio = primerDiaMes.getDay() - 1;
  if (diaSemanaInicio < 0) diaSemanaInicio = 6;

  for (let i = 0; i < diaSemanaInicio; i++) {
    const empty = document.createElement("div");
    empty.className = "rounded-xl border border-dashed border-black/10 hidden md:block";
    grid.appendChild(empty);
  }

  const hoy = obtenerHoy();

  for (let dia = 1; dia <= ultimoDiaMes.getDate(); dia++) {
    const fechaStr = `${prefijoMes}-${String(dia).padStart(2, "0")}`;
    const tareasDia = tareasMes.filter(t => t.finProyectado === fechaStr);
    const esHoy = fechaStr === hoy;

    const celda = document.createElement("div");
    celda.className = `calendar-day rounded-xl border p-2 flex flex-col justify-between bg-white/60 ${esHoy ? "ring-2 ring-current" : "border-black/10"}`;

    let itemsHTML = tareasDia.map(t => {
      let colorChip = "bg-white border-slate-200";
      if (t.congelada) colorChip = "bg-slate-100 opacity-50 line-through";
      else if (t.estado === "completada") colorChip = "bg-emerald-50 text-emerald-900 border-emerald-200";
      else if (t.diasRetrasoPropio > 0) colorChip = "bg-red-50 text-red-900 border-red-300";
      else if (t.diasRetrasoHeredado > 0) colorChip = "bg-amber-50 text-amber-900 border-amber-300";

      return `
        <div onclick="editarTarea('${t.id}')" class="cursor-pointer border rounded-lg p-1.5 text-[10px] leading-tight hover:opacity-80 ${colorChip}">
          <div class="font-bold truncate">${t.nombre}</div>
          <div class="flex justify-between items-center mt-1 opacity-75">
            <span class="truncate max-w-[60px]">${t.proyectoNombre}</span>
            <span class="font-bold">${t.porcentaje}%</span>
          </div>
        </div>
      `;
    }).join("");

    celda.innerHTML = `
      <div>
        <div class="flex justify-between items-center mb-1">
          <span class="text-xs font-bold ${esHoy ? "bujo-btn-primary px-1.5 py-0.5 rounded-md" : "opacity-75"}">${dia}</span>
        </div>
        <div class="space-y-1">${itemsHTML}</div>
      </div>
    `;
    grid.appendChild(celda);
  }
}

function cambiarMes(delta) {
  mesCalendario.setMonth(mesCalendario.getMonth() + delta);
  renderizar();
}

function renderizarMatrizCompleta(cronograma, contenedor) {
  const tabla = document.createElement("div");
  tabla.className = "bujo-card rounded-2xl border overflow-x-auto shadow-xs";
  tabla.innerHTML = `
    <table class="w-full text-left border-collapse text-xs">
      <thead>
        <tr class="border-b border-black/10 text-[11px] uppercase opacity-65">
          <th class="py-3 px-4">Proyecto / Líder / Tarea</th>
          <th class="py-3 px-4">Avance</th>
          <th class="py-3 px-4">Compromiso</th>
          <th class="py-3 px-4">Proyectada</th>
          <th class="py-3 px-4">Estatus</th>
          <th class="py-3 px-4 text-right">Acciones</th>
        </tr>
      </thead>
      <tbody class="divide-y divide-black/10">
        ${cronograma.map(t => `
          <tr class="hover:bg-black/5 ${t.congelada ? "opacity-55" : ""}">
            <td class="py-3 px-4">
              <div class="text-[11px] opacity-65 font-semibold">${t.proyectoNombre} • 👤 ${t.liderNombre}</div>
              <div class="font-bold text-sm mt-0.5">${t.nombre}</div>
              ${t.bloqueadaPor && !t.congelada ? `<div class="text-[11px] text-amber-700 mt-0.5">↳ Depende de: <strong>${t.bloqueadaPor}</strong></div>` : ""}
            </td>
            <td class="py-3 px-4 min-w-[130px]">
              <div class="flex justify-between mb-1">
                <span>${t.pasos ? `${t.pasos.filter(p=>p.hecho).length}/${t.pasos.length}` : "-"}</span>
                <span class="font-bold">${t.porcentaje}%</span>
              </div>
              <div class="w-full bg-black/10 h-1.5 rounded-full overflow-hidden">
                <div class="bujo-btn-primary h-full" style="width: ${t.porcentaje}%"></div>
              </div>
            </td>
            <td class="py-3 px-4">${t.finBase}</td>
            <td class="py-3 px-4 font-bold ${t.diasRetrasoTotal > 0 && !t.congelada ? "text-red-600" : ""}">${t.finProyectado}</td>
            <td class="py-3 px-4">${obtenerBadgeRetraso(t)}</td>
            <td class="py-3 px-4 text-right space-x-2">
              <button onclick="editarTarea('${t.id}')" class="underline font-semibold">Editar</button>
              <button onclick="eliminarTarea('${t.id}')" class="text-red-500">Eliminar</button>
            </td>
          </tr>
        `).join("")}
      </tbody>
    </table>
  `;
  contenedor.appendChild(tabla);
}

// =========================================================
// 7. TARJETA DE TAREA BULLET JOURNAL CON CHECKLIST
// =========================================================
function crearTarjetaTareaHTML(t) {
  let bordeClase = "";
  if (t.congelada) bordeClase = "opacity-65 bg-black/5";
  else if (t.estado === "completada") bordeClase = "border-emerald-300 bg-emerald-50/30";
  else if (t.diasRetrasoPropio > 0) bordeClase = "border-red-400 alerta-retraso";
  else if (t.diasRetrasoHeredado > 0) bordeClase = "border-amber-400";

  const listaPasosHTML = (t.pasos && t.pasos.length > 0) ? `
    <div class="mt-2.5 pt-2 border-t border-black/10 space-y-1">
      ${t.pasos.map((paso, idx) => `
        <label class="flex items-start gap-2 text-xs cursor-pointer select-none">
          <input type="checkbox" ${paso.hecho ? "checked" : ""} ${t.congelada ? "disabled" : ""}
            onchange="togglePasoDirecto('${t.id}', ${idx})"
            class="mt-0.5 rounded">
          <span class="${paso.hecho ? "line-through opacity-50" : ""}">${paso.texto}</span>
        </label>
      `).join("")}
    </div>
  ` : "";

  return `
    <div class="task-card bujo-card border rounded-xl p-3.5 shadow-xs ${bordeClase}">
      <div class="flex justify-between items-start gap-2">
        <span class="text-[10px] font-bold uppercase tracking-wider opacity-65">
          ${t.proyectoNombre} • 👤 ${t.liderNombre}
        </span>
        ${obtenerBadgeRetraso(t)}
      </div>
      
      <h4 class="font-bold text-sm mt-1 ${t.estado === "completada" ? "line-through opacity-55" : ""}">${t.nombre}</h4>
      
      <div class="mt-2">
        <div class="flex justify-between text-[11px] opacity-70 mb-1">
          <span>Avance paso a paso</span>
          <span class="font-bold">${t.porcentaje}%</span>
        </div>
        <div class="w-full bg-black/10 h-1.5 rounded-full overflow-hidden">
          <div class="${t.estado === "completada" ? "bg-emerald-600" : "bujo-btn-primary"} h-full progress-fill" style="width: ${t.porcentaje}%"></div>
        </div>
      </div>

      ${listaPasosHTML}

      ${t.bloqueadaPor && t.estado !== "completada" && !t.congelada ? `
        <p class="text-[11px] text-amber-900 bg-amber-100/80 px-2.5 py-1 rounded-lg mt-2">
          ⚠️ Empujada por: <strong>${t.bloqueadaPor}</strong>
        </p>
      ` : ""}

      <div class="mt-3 pt-2 border-t border-black/10 flex items-center justify-between text-[11px] opacity-75">
        <div>
          <span>Base: ${t.finBase}</span>
          ${t.finBase !== t.finProyectado && !t.congelada ? `<span class="block text-red-600 font-bold">Nueva: ${t.finProyectado}</span>` : ""}
        </div>
        <div class="flex items-center gap-1.5">
          <button onclick="editarTarea('${t.id}')" class="px-2.5 py-1 rounded-lg bujo-pill font-semibold">Editar</button>
          ${t.estado !== "completada" && !t.congelada ? `
            <button onclick="cambiarEstadoRapido('${t.id}', 'completada')" title="Completar" class="px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-bold">✓</button>
          ` : ""}
        </div>
      </div>
    </div>
  `;
}

function togglePasoDirecto(tareaId, pasoIndex) {
  const tarea = tareas.find(t => t.id === tareaId);
  if (!tarea || !tarea.pasos[pasoIndex]) return;
  tarea.pasos[pasoIndex].hecho = !tarea.pasos[pasoIndex].hecho;

  const total = tarea.pasos.length;
  const hechos = tarea.pasos.filter(p => p.hecho).length;
  if (hechos === total && total > 0) tarea.estado = "completada";
  else if (hechos > 0 && tarea.estado === "pendiente") tarea.estado = "en_progreso";
  else if (hechos < total && tarea.estado === "completada") tarea.estado = "en_progreso";

  renderizar();
}

function obtenerBadgeRetraso(t) {
  if (t.congelada) return `<span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-200 text-slate-600">Congelada</span>`;
  if (t.estado === "completada") return `<span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">Lista</span>`;
  if (t.diasRetrasoPropio > 0) return `<span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-100 text-red-700">+${t.diasRetrasoPropio}d Retraso</span>`;
  if (t.diasRetrasoHeredado > 0) return `<span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">+${t.diasRetrasoHeredado}d Cascada</span>`;
  return `<span class="text-[10px] font-semibold px-2 py-0.5 rounded-full bujo-pill">En tiempo</span>`;
}

function obtenerEtiquetaSemana(fechaStr) {
  const d = new Date(fechaStr + "T00:00:00");
  const inicio = new Date(d);
  inicio.setDate(d.getDate() - d.getDay() + 1);
  const fin = new Date(inicio);
  fin.setDate(inicio.getDate() + 6);
  return `Semana del ${inicio.toISOString().split("T")[0]} al ${fin.toISOString().split("T")[0]}`;
}

// =========================================================
// 8. MODALES: USUARIOS/LÍDERES, PROYECTOS Y TAREAS
// =========================================================
function abrirModalUsuarios() {
  renderizarListaUsuariosModal();
  document.getElementById("modal-usuarios").classList.remove("hidden");
  document.getElementById("modal-usuarios").classList.add("flex");
}

function cerrarModalUsuarios() {
  document.getElementById("modal-usuarios").classList.add("hidden");
  document.getElementById("modal-usuarios").classList.remove("flex");
  renderizar();
}

function crearUsuario(e) {
  e.preventDefault();
  const nombre = document.getElementById("nuevo-usuario-nombre").value.trim();
  const rol = document.getElementById("nuevo-usuario-rol").value.trim();
  if (!nombre) return;

  usuarios.push({ id: "u-" + Date.now(), nombre, rol: rol || "Líder de Proyecto" });
  document.getElementById("nuevo-usuario-nombre").value = "";
  document.getElementById("nuevo-usuario-rol").value = "";
  guardarPersistencia();
  renderizarListaUsuariosModal();
}

function eliminarUsuario(id) {
  if (!confirm("¿Eliminar este usuario/líder? Sus proyectos quedarán sin líder asignado.")) return;
  usuarios = usuarios.filter(u => u.id !== id);
  proyectos = proyectos.map(p => p.liderId === id ? { ...p, liderId: "" } : p);
  guardarPersistencia();
  renderizarListaUsuariosModal();
}

function renderizarListaUsuariosModal() {
  const cont = document.getElementById("lista-usuarios-modal");
  cont.innerHTML = usuarios.map(u => {
    const proysLider = proyectos.filter(p => p.liderId === u.id).length;
    return `
      <div class="flex items-center justify-between p-3 rounded-xl border border-slate-200 bg-slate-50/60">
        <div>
          <div class="font-bold text-sm text-slate-900">👤 ${u.nombre}</div>
          <div class="text-xs text-slate-500">${u.rol} • ${proysLider} proyecto(s) asignado(s)</div>
        </div>
        <button onclick="eliminarUsuario('${u.id}')" class="text-xs text-red-500 hover:underline">Quitar</button>
      </div>
    `;
  }).join("");
}

function abrirModalProyectos() {
  const selectLider = document.getElementById("nuevo-proyecto-lider");
  selectLider.innerHTML = `<option value="">-- Sin Líder Asignado --</option>`;
  usuarios.forEach(u => {
    selectLider.innerHTML += `<option value="${u.id}">👤 ${u.nombre}</option>`;
  });

  renderizarListaProyectosModal();
  document.getElementById("modal-proyectos").classList.remove("hidden");
  document.getElementById("modal-proyectos").classList.add("flex");
}

function cerrarModalProyectos() {
  document.getElementById("modal-proyectos").classList.add("hidden");
  document.getElementById("modal-proyectos").classList.remove("flex");
  renderizar();
}

function crearProyecto(e) {
  e.preventDefault();
  const nombre = document.getElementById("nuevo-proyecto-nombre").value.trim();
  const liderId = document.getElementById("nuevo-proyecto-lider").value;
  if (!nombre) return;

  proyectos.push({
    id: "p-" + Date.now(),
    nombre,
    liderId,
    activo: true,
    fechaAlta: obtenerHoy(),
    fechaBaja: null
  });

  document.getElementById("nuevo-proyecto-nombre").value = "";
  guardarPersistencia();
  renderizarListaProyectosModal();
}

function cambiarLiderProyecto(proyectoId, nuevoLiderId) {
  const p = proyectos.find(item => item.id === proyectoId);
  if (p) {
    p.liderId = nuevoLiderId;
    guardarPersistencia();
  }
}

function toggleEstadoProyecto(proyectoId) {
  const p = proyectos.find(item => item.id === proyectoId);
  if (!p) return;
  p.activo = !p.activo;
  p.fechaBaja = p.activo ? null : obtenerHoy();
  guardarPersistencia();
  renderizarListaProyectosModal();
}

function renderizarListaProyectosModal() {
  const cont = document.getElementById("lista-proyectos-modal");
  cont.innerHTML = proyectos.map(p => {
    const tareasProy = tareas.filter(t => t.proyectoId === p.id);
    const completadas = tareasProy.filter(t => t.estado === "completada").length;
    const pendientes = tareasProy.length - completadas;

    const opcionesLider = `<option value="">Sin líder</option>` + usuarios.map(u =>
      `<option value="${u.id}" ${p.liderId === u.id ? "selected" : ""}>👤 ${u.nombre}</option>`
    ).join("");

    return `
      <div class="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl border ${p.activo ? "border-slate-200 bg-white" : "border-slate-200 bg-slate-50"}">
        <div>
          <div class="flex items-center gap-2">
            <span class="font-bold text-sm text-slate-900">${p.nombre}</span>
            <span class="text-[10px] font-bold px-2 py-0.5 rounded-full ${p.activo ? "bg-emerald-100 text-emerald-800" : "bg-slate-200 text-slate-600"}">
              ${p.activo ? "ACTIVO" : "BAJA"}
            </span>
          </div>
          <p class="text-[11px] text-slate-500 mt-0.5">${completadas} listas • ${pendientes} ${p.activo ? "activas" : "congeladas"}</p>
        </div>

        <div class="flex items-center gap-2">
          <select onchange="cambiarLiderProyecto('${p.id}', this.value)" class="text-xs border border-slate-200 rounded-lg px-2 py-1 bg-white">
            ${opcionesLider}
          </select>
          <button onclick="toggleEstadoProyecto('${p.id}')" class="text-xs font-semibold px-3 py-1.5 rounded-lg border ${p.activo ? "border-red-200 text-red-600 hover:bg-red-50" : "border-emerald-200 text-emerald-700 hover:bg-emerald-50"}">
            ${p.activo ? "Dar de Baja" : "Reactivar"}
          </button>
        </div>
      </div>
    `;
  }).join("");
}

function cambiarVista(vista) {
  vistaActual = vista;
  ["dia", "semana", "mes", "lista"].forEach(v => {
    const btn = document.getElementById(`btn-vista-${v}`);
    if (v === vista) btn.className = "px-3 py-1.5 rounded-lg bujo-btn-primary shadow-xs transition";
    else btn.className = "px-3 py-1.5 rounded-lg hover:bg-black/5 opacity-75 transition";
  });
  renderizar();
}

function llenarSelectorProyectosModal(proyectoSeleccionadoId = null) {
  const select = document.getElementById("tarea-proyecto");
  select.innerHTML = "";
  proyectos.forEach(p => {
    if (p.activo || p.id === proyectoSeleccionadoId) {
      select.innerHTML += `<option value="${p.id}">${p.nombre} ${!p.activo ? "(Baja)" : ""}</option>`;
    }
  });
}

function abrirModalNuevaTarea() {
  if (proyectos.filter(p => p.activo).length === 0) {
    alert("Primero da de alta un proyecto activo.");
    abrirModalProyectos();
    return;
  }

  document.getElementById("modal-titulo").innerText = "Nueva Tarea";
  document.getElementById("form-tarea").reset();
  document.getElementById("tarea-id").value = "";
  document.getElementById("tarea-inicio").value = obtenerHoy();
  document.getElementById("tarea-fin").value = offsetFecha(2);
  
  llenarSelectorProyectosModal();
  actualizarSelectorDependencias();
  pasosTemporalesModal = [];
  renderizarPasosModal();

  document.getElementById("modal-tarea").classList.remove("hidden");
  document.getElementById("modal-tarea").classList.add("flex");
}

function editarTarea(id) {
  const t = tareas.find(item => item.id === id);
  if (!t) return;

  document.getElementById("modal-titulo").innerText = "Editar Tarea & Pasos";
  document.getElementById("tarea-id").value = t.id;
  document.getElementById("tarea-nombre").value = t.nombre;
  document.getElementById("tarea-inicio").value = t.inicioBase;
  document.getElementById("tarea-fin").value = t.finBase;
  document.getElementById("tarea-estado").value = t.estado;
  document.getElementById("tarea-responsable").value = t.responsable || "";

  llenarSelectorProyectosModal(t.proyectoId);
  document.getElementById("tarea-proyecto").value = t.proyectoId;

  actualizarSelectorDependencias(t.id);
  document.getElementById("tarea-dependencia").value = t.dependenciaId || "";

  pasosTemporalesModal = t.pasos ? JSON.parse(JSON.stringify(t.pasos)) : [];
  renderizarPasosModal();

  document.getElementById("modal-tarea").classList.remove("hidden");
  document.getElementById("modal-tarea").classList.add("flex");
}

function agregarPasoModal() {
  const input = document.getElementById("input-nuevo-paso");
  const texto = input.value.trim();
  if (!texto) return;
  pasosTemporalesModal.push({ id: "s-" + Date.now() + Math.random(), texto, hecho: false });
  input.value = "";
  renderizarPasosModal();
}

function eliminarPasoModal(index) {
  pasosTemporalesModal.splice(index, 1);
  renderizarPasosModal();
}

function togglePasoModal(index) {
  pasosTemporalesModal[index].hecho = !pasosTemporalesModal[index].hecho;
  renderizarPasosModal();
}

function renderizarPasosModal() {
  const ul = document.getElementById("lista-pasos-modal");
  if (pasosTemporalesModal.length === 0) {
    ul.innerHTML = `<li class="text-xs text-slate-400 italic py-1">Añade pasos para medir el avance detallado.</li>`;
    return;
  }
  ul.innerHTML = pasosTemporalesModal.map((p, idx) => `
    <li class="flex items-center justify-between bg-white px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs">
      <label class="flex items-center gap-2 cursor-pointer flex-1">
        <input type="checkbox" ${p.hecho ? "checked" : ""} onchange="togglePasoModal(${idx})" class="rounded">
        <span class="${p.hecho ? "line-through text-slate-400" : "text-slate-800"}">${p.texto}</span>
      </label>
      <button type="button" onclick="eliminarPasoModal(${idx})" class="text-red-400 hover:text-red-600 ml-2 font-bold">×</button>
    </li>
  `).join("");
}

function cerrarModal() {
  document.getElementById("modal-tarea").classList.add("hidden");
  document.getElementById("modal-tarea").classList.remove("flex");
}

function actualizarSelectorDependencias(excluirId = null) {
  const select = document.getElementById("tarea-dependencia");
  select.innerHTML = `<option value="">-- Ninguna (Independiente) --</option>`;
  tareas.forEach(t => {
    const proy = proyectos.find(p => p.id === t.proyectoId);
    if (t.id !== excluirId && proy && proy.activo) {
      select.innerHTML += `<option value="${t.id}">[${proy.nombre}] ${t.nombre} (Fin: ${t.finBase})</option>`;
    }
  });
}

function guardarTarea(e) {
  e.preventDefault();
  const idExistente = document.getElementById("tarea-id").value;
  let estadoSeleccionado = document.getElementById("tarea-estado").value;

  if (pasosTemporalesModal.length > 0) {
    const todosHechos = pasosTemporalesModal.every(p => p.hecho);
    const algunoHecho = pasosTemporalesModal.some(p => p.hecho);
    if (todosHechos) estadoSeleccionado = "completada";
    else if (algunoHecho && estadoSeleccionado === "pendiente") estadoSeleccionado = "en_progreso";
  }

  const nuevaData = {
    id: idExistente || "t-" + Date.now(),
    proyectoId: document.getElementById("tarea-proyecto").value,
    nombre: document.getElementById("tarea-nombre").value.trim(),
    inicioBase: document.getElementById("tarea-inicio").value,
    finBase: document.getElementById("tarea-fin").value,
    dependenciaId: document.getElementById("tarea-dependencia").value,
    estado: estadoSeleccionado,
    responsable: document.getElementById("tarea-responsable").value.trim(),
    pasos: pasosTemporalesModal
  };

  if (idExistente) {
    const idx = tareas.findIndex(t => t.id === idExistente);
    tareas[idx] = nuevaData;
  } else {
    tareas.push(nuevaData);
  }

  cerrarModal();
  renderizar();
}

function cambiarEstadoRapido(id, nuevoEstado) {
  const idx = tareas.findIndex(t => t.id === id);
  if (idx !== -1) {
    tareas[idx].estado = nuevoEstado;
    if (nuevoEstado === "completada" && tareas[idx].pasos) {
      tareas[idx].pasos.forEach(p => p.hecho = true);
    }
    renderizar();
  }
}

function eliminarTarea(id) {
  if (!confirm("¿Eliminar esta tarea permanentemente?")) return;
  tareas = tareas.filter(t => t.id !== id).map(t => t.dependenciaId === id ? { ...t, dependenciaId: "" } : t);
  renderizar();
}

// =========================================================
// 9. EXPORTAR E IMPORTAR JSON
// =========================================================
function exportarJSON() {
  const backup = { usuarios, proyectos, tareas, exportadoEl: obtenerHoy() };
  const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(backup, null, 2));
  const a = document.createElement("a");
  a.setAttribute("href", dataStr);
  a.setAttribute("download", `bujo_proyectos_${obtenerHoy()}.json`);
  document.body.appendChild(a);
  a.click();
  a.remove();
}

function importarJSON(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = function(e) {
    try {
      const data = JSON.parse(e.target.result);
      if (data.proyectos && data.tareas) {
        if (data.usuarios) usuarios = data.usuarios;
        proyectos = data.proyectos;
        tareas = data.tareas;
        renderizar();
      }
    } catch (err) {
      alert("Archivo JSON no válido.");
    }
  };
  reader.readAsText(file);
}

// Inicialización completa
cambiarEstacion(estacionActual);
cambiarVista("dia");
