// Valores base solicitados para iniciar la simulación.
const airbnbCuenca2026_valoresIniciales = {
  diasMes: 30,
  ocupacionBase: 60,
  adicionalNormal: 10,
  adicionalFinSemana: 12.5,
  incrementoFinSemana: 20,
  cantidadFeriados: 0,
  incrementoFeriado: 40,
  distribucionUnaDosPersonas: 100,
  distribucionTresPersonas: 0,
  distribucionCuatroMasPersonas: 0,
  costoLimpieza: 650,
  costoCasa: 50,
  costoOtros: 50,
  departamentos: [
    { nombre: "Departamento 1", capacidad: 5, precioBase: 25, ocupacion: 60 },
    { nombre: "Departamento 2", capacidad: 5, precioBase: 25, ocupacion: 60 },
    { nombre: "Departamento 3", capacidad: 5, precioBase: 25, ocupacion: 60 },
  ],
};

const airbnbCuenca2026_escenariosBase = [
  { nombre: "Conservador", ocupacion: 40 },
  { nombre: "Realista", ocupacion: 60 },
  { nombre: "Bueno", ocupacion: 80 },
  { nombre: "Excelente", ocupacion: 90 },
];

const airbnbCuenca2026_formatoMoneda = new Intl.NumberFormat("es-EC", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
});

const airbnbCuenca2026_estadoGraficos = {
  graficoResultado: null,
  graficoDistribucion: null,
  graficoEscenarios: null,
};

document.addEventListener("DOMContentLoaded", () => {
  airbnbCuenca2026_inicializarAplicacion();
});

function airbnbCuenca2026_inicializarAplicacion() {
  airbnbCuenca2026_mejorarControlesNumericos();
  airbnbCuenca2026_conectarEventos();
  airbnbCuenca2026_conectarAcordeonConfiguracion();
  airbnbCuenca2026_conectarDescargaPdf();
  airbnbCuenca2026_sincronizarIncrementoFinSemanaDesdePorcentaje();
  airbnbCuenca2026_sincronizarIncrementoFeriadoDesdePorcentaje();
  airbnbCuenca2026_actualizarSimulacion();
}

function airbnbCuenca2026_mejorarControlesNumericos() {
  const camposNumericos = document.querySelectorAll("#airbnbCuenca2026_formularioSimulador input[type='number']");

  camposNumericos.forEach((campoNumerico) => {
    if (campoNumerico.closest(".airbnbCuenca2026_stepperNumerico")) {
      return;
    }

    const etiquetaCampo = document.querySelector(`label[for="${campoNumerico.id}"]`)?.textContent.trim() || "valor";
    const controlExistente = airbnbCuenca2026_obtenerControlNumericoExistente(campoNumerico);
    const contenedorStepper = document.createElement("div");
    const botonMenos = airbnbCuenca2026_crearBotonStepper("menos", etiquetaCampo);
    const botonMas = airbnbCuenca2026_crearBotonStepper("mas", etiquetaCampo);

    campoNumerico.inputMode = "decimal";
    contenedorStepper.className = "airbnbCuenca2026_stepperNumerico";
    controlExistente.parentNode.insertBefore(contenedorStepper, controlExistente);
    contenedorStepper.append(botonMenos, controlExistente, botonMas);

    botonMenos.addEventListener("click", () => {
      airbnbCuenca2026_ajustarCampoNumerico(campoNumerico, -1);
    });

    botonMas.addEventListener("click", () => {
      airbnbCuenca2026_ajustarCampoNumerico(campoNumerico, 1);
    });
  });
}

function airbnbCuenca2026_obtenerControlNumericoExistente(campoNumerico) {
  const contenedorActual = campoNumerico.parentElement;
  const usaPrefijoOSufijo =
    contenedorActual.classList.contains("airbnbCuenca2026_controlConPrefijo") ||
    contenedorActual.classList.contains("airbnbCuenca2026_controlConSufijo");

  return usaPrefijoOSufijo ? contenedorActual : campoNumerico;
}

function airbnbCuenca2026_crearBotonStepper(tipo, etiquetaCampo) {
  const boton = document.createElement("button");
  const esIncremento = tipo === "mas";

  boton.type = "button";
  boton.className = `airbnbCuenca2026_botonStepper airbnbCuenca2026_botonStepper${esIncremento ? "Mas" : "Menos"}`;
  boton.textContent = esIncremento ? "+" : "−";
  boton.setAttribute("aria-label", `${esIncremento ? "Aumentar" : "Disminuir"} ${etiquetaCampo}`);

  return boton;
}

function airbnbCuenca2026_ajustarCampoNumerico(campoNumerico, direccion) {
  const paso = airbnbCuenca2026_obtenerPasoStepper(campoNumerico);
  const valorActual = Number.parseFloat(campoNumerico.value || campoNumerico.defaultValue || "0");
  const minimo = Number.parseFloat(campoNumerico.min);
  const maximo = Number.parseFloat(campoNumerico.max);
  const decimales = Math.max(
    airbnbCuenca2026_contarDecimales(paso),
    airbnbCuenca2026_contarDecimalesDesdeTexto(campoNumerico.value),
  );
  let valorSiguiente = valorActual + paso * direccion;

  if (Number.isFinite(minimo)) {
    valorSiguiente = Math.max(minimo, valorSiguiente);
  }

  if (Number.isFinite(maximo)) {
    valorSiguiente = Math.min(maximo, valorSiguiente);
  }

  campoNumerico.value = airbnbCuenca2026_formatearValorInput(valorSiguiente, decimales);
  campoNumerico.dispatchEvent(new Event("input", { bubbles: true }));
}

function airbnbCuenca2026_obtenerPasoStepper(campoNumerico) {
  const pasoDeclarado = Number.parseFloat(campoNumerico.step);

  if (!Number.isFinite(pasoDeclarado) || pasoDeclarado <= 0) {
    return 1;
  }

  return pasoDeclarado < 1 ? 1 : pasoDeclarado;
}

function airbnbCuenca2026_contarDecimales(numero) {
  const textoNumero = String(numero);
  return textoNumero.includes(".") ? textoNumero.split(".")[1].length : 0;
}

function airbnbCuenca2026_contarDecimalesDesdeTexto(texto) {
  return texto.includes(".") ? texto.split(".")[1].length : 0;
}

function airbnbCuenca2026_formatearValorInput(valor, decimales) {
  return decimales > 0 ? valor.toFixed(decimales) : String(Math.round(valor));
}

function airbnbCuenca2026_conectarEventos() {
  const formulario = document.getElementById("airbnbCuenca2026_formularioSimulador");

  formulario.addEventListener("input", (evento) => {
    const idCampoEditado = evento.target.id;

    if (idCampoEditado === "airbnbCuenca2026_ocupacionBase") {
      airbnbCuenca2026_aplicarOcupacionBaseADepartamentos();
    }

    if (/^airbnbCuenca2026_ocupacionDepa[1-3]$/.test(idCampoEditado)) {
      airbnbCuenca2026_sincronizarOcupacionGeneralDesdeDepartamentos();
    }

    if (idCampoEditado === "airbnbCuenca2026_incrementoFinSemanaDolares") {
      airbnbCuenca2026_sincronizarIncrementoFinSemanaDesdeDolares();
    }

    if (
      idCampoEditado === "airbnbCuenca2026_incrementoFinSemana" ||
      /^airbnbCuenca2026_precioDepa[1-3]$/.test(idCampoEditado)
    ) {
      airbnbCuenca2026_sincronizarIncrementoFinSemanaDesdePorcentaje();
    }

    if (idCampoEditado === "airbnbCuenca2026_incrementoFeriadoDolares") {
      airbnbCuenca2026_sincronizarIncrementoFeriadoDesdeDolares();
    }

    if (
      idCampoEditado === "airbnbCuenca2026_incrementoFeriado" ||
      /^airbnbCuenca2026_precioDepa[1-3]$/.test(idCampoEditado)
    ) {
      airbnbCuenca2026_sincronizarIncrementoFeriadoDesdePorcentaje();
    }

    airbnbCuenca2026_actualizarSimulacion();
  });
}

function airbnbCuenca2026_conectarDescargaPdf() {
  const encabezadoPdf = document.getElementById("airbnbCuenca2026_encabezadoDescargaPdf");

  encabezadoPdf.addEventListener("click", () => {
    airbnbCuenca2026_descargarPdfResumen();
  });

  encabezadoPdf.addEventListener("keydown", (evento) => {
    if (evento.key === "Enter" || evento.key === " ") {
      evento.preventDefault();
      airbnbCuenca2026_descargarPdfResumen();
    }
  });
}

function airbnbCuenca2026_aplicarOcupacionBaseADepartamentos() {
  const ocupacionBase = airbnbCuenca2026_leerNumero("airbnbCuenca2026_ocupacionBase", 60);

  [1, 2, 3].forEach((numeroDepartamento) => {
    airbnbCuenca2026_asignarValor(`airbnbCuenca2026_ocupacionDepa${numeroDepartamento}`, ocupacionBase);
  });
}

function airbnbCuenca2026_sincronizarOcupacionGeneralDesdeDepartamentos() {
  const ocupaciones = [1, 2, 3].map((numeroDepartamento) =>
    airbnbCuenca2026_limitar(
      airbnbCuenca2026_leerNumero(`airbnbCuenca2026_ocupacionDepa${numeroDepartamento}`, 0),
      0,
      100,
    ),
  );
  const ocupacionPromedio = ocupaciones.reduce((total, ocupacion) => total + ocupacion, 0) / ocupaciones.length;

  airbnbCuenca2026_asignarValor(
    "airbnbCuenca2026_ocupacionBase",
    airbnbCuenca2026_formatearValorOcupacionPromedio(ocupacionPromedio),
  );
}

function airbnbCuenca2026_formatearValorOcupacionPromedio(valor) {
  return Number.isInteger(valor) ? String(valor) : valor.toFixed(1);
}

function airbnbCuenca2026_sincronizarIncrementoFinSemanaDesdePorcentaje() {
  const precioBasePromedio = airbnbCuenca2026_obtenerPrecioBasePromedio();
  const porcentajeFinSemana = Math.max(0, airbnbCuenca2026_leerNumero("airbnbCuenca2026_incrementoFinSemana", 0));
  const aumentoDolares = precioBasePromedio * (porcentajeFinSemana / 100);

  airbnbCuenca2026_asignarValor(
    "airbnbCuenca2026_incrementoFinSemanaDolares",
    airbnbCuenca2026_formatearValorDecimalCompacto(aumentoDolares, 2),
  );
}

function airbnbCuenca2026_sincronizarIncrementoFinSemanaDesdeDolares() {
  const precioBasePromedio = airbnbCuenca2026_obtenerPrecioBasePromedio();
  const aumentoDolares = Math.max(0, airbnbCuenca2026_leerNumero("airbnbCuenca2026_incrementoFinSemanaDolares", 0));
  const porcentajeFinSemana = precioBasePromedio > 0 ? (aumentoDolares / precioBasePromedio) * 100 : 0;

  airbnbCuenca2026_asignarValor(
    "airbnbCuenca2026_incrementoFinSemana",
    airbnbCuenca2026_formatearValorDecimalCompacto(porcentajeFinSemana, 1),
  );
}

function airbnbCuenca2026_sincronizarIncrementoFeriadoDesdePorcentaje() {
  const precioBasePromedio = airbnbCuenca2026_obtenerPrecioBasePromedio();
  const porcentajeFeriado = Math.max(0, airbnbCuenca2026_leerNumero("airbnbCuenca2026_incrementoFeriado", 0));
  const aumentoDolares = precioBasePromedio * (porcentajeFeriado / 100);

  airbnbCuenca2026_asignarValor(
    "airbnbCuenca2026_incrementoFeriadoDolares",
    airbnbCuenca2026_formatearValorDecimalCompacto(aumentoDolares, 2),
  );
}

function airbnbCuenca2026_sincronizarIncrementoFeriadoDesdeDolares() {
  const precioBasePromedio = airbnbCuenca2026_obtenerPrecioBasePromedio();
  const aumentoDolares = Math.max(0, airbnbCuenca2026_leerNumero("airbnbCuenca2026_incrementoFeriadoDolares", 0));
  const porcentajeFeriado = precioBasePromedio > 0 ? (aumentoDolares / precioBasePromedio) * 100 : 0;

  airbnbCuenca2026_asignarValor(
    "airbnbCuenca2026_incrementoFeriado",
    airbnbCuenca2026_formatearValorDecimalCompacto(porcentajeFeriado, 1),
  );
}

function airbnbCuenca2026_obtenerPrecioBasePromedio() {
  const preciosBase = [1, 2, 3].map((numeroDepartamento) =>
    Math.max(0, airbnbCuenca2026_leerNumero(`airbnbCuenca2026_precioDepa${numeroDepartamento}`, 0)),
  );

  return preciosBase.reduce((total, precioBase) => total + precioBase, 0) / preciosBase.length;
}

function airbnbCuenca2026_formatearValorDecimalCompacto(valor, maximoDecimales) {
  return valor.toFixed(maximoDecimales).replace(/\.?0+$/, "");
}

function airbnbCuenca2026_conectarAcordeonConfiguracion() {
  const seccionesAcordeon = document.querySelectorAll(".airbnbCuenca2026_acordeonConfiguracion");

  seccionesAcordeon.forEach((seccionActiva) => {
    seccionActiva.addEventListener("toggle", () => {
      if (!seccionActiva.open) {
        return;
      }

      seccionesAcordeon.forEach((seccion) => {
        if (seccion !== seccionActiva) {
          seccion.open = false;
        }
      });
    });
  });
}

function airbnbCuenca2026_actualizarSimulacion() {
  const configuracion = airbnbCuenca2026_obtenerConfiguracionActual();
  const resultado = airbnbCuenca2026_calcularTotales(configuracion);
  const escenarios = airbnbCuenca2026_calcularEscenarios(configuracion);

  airbnbCuenca2026_pintarResumen(resultado, configuracion);
  airbnbCuenca2026_pintarTablas(resultado, escenarios);
  airbnbCuenca2026_pintarGraficos(resultado, escenarios);
}

// Lee todos los controles del formulario y normaliza límites básicos.
function airbnbCuenca2026_obtenerConfiguracionActual() {
  const departamentos = [1, 2, 3].map((numeroDepartamento) => ({
    nombre: airbnbCuenca2026_valoresIniciales.departamentos[numeroDepartamento - 1].nombre,
    capacidad: airbnbCuenca2026_limitar(airbnbCuenca2026_leerNumero(`airbnbCuenca2026_capacidadDepa${numeroDepartamento}`, 2), 2, 40),
    precioBase: Math.max(0, airbnbCuenca2026_leerNumero(`airbnbCuenca2026_precioDepa${numeroDepartamento}`, 0)),
    ocupacion: airbnbCuenca2026_limitar(airbnbCuenca2026_leerNumero(`airbnbCuenca2026_ocupacionDepa${numeroDepartamento}`, 0), 0, 100),
  }));

  return {
    diasMes: airbnbCuenca2026_limitar(airbnbCuenca2026_leerNumero("airbnbCuenca2026_diasMes", 30), 1, 31),
    adicionalNormal: Math.max(0, airbnbCuenca2026_leerNumero("airbnbCuenca2026_adicionalNormal", 0)),
    adicionalFinSemana: Math.max(0, airbnbCuenca2026_leerNumero("airbnbCuenca2026_adicionalFinSemana", 0)),
    incrementoFinSemana: Math.max(0, airbnbCuenca2026_leerNumero("airbnbCuenca2026_incrementoFinSemana", 0)) / 100,
    cantidadFeriados: Math.max(0, airbnbCuenca2026_leerNumero("airbnbCuenca2026_cantidadFeriados", 0)),
    incrementoFeriado: Math.max(0, airbnbCuenca2026_leerNumero("airbnbCuenca2026_incrementoFeriado", 0)) / 100,
    distribucion: airbnbCuenca2026_obtenerDistribucionClientes(),
    costos: {
      limpieza: Math.max(0, airbnbCuenca2026_leerNumero("airbnbCuenca2026_costoLimpieza", 0)),
      casa: Math.max(0, airbnbCuenca2026_leerNumero("airbnbCuenca2026_costoCasa", 0)),
      otros: Math.max(0, airbnbCuenca2026_leerNumero("airbnbCuenca2026_costoOtros", 0)),
    },
    departamentos,
  };
}

// Si los porcentajes no suman 100, se normalizan para conservar proporciones.
function airbnbCuenca2026_obtenerDistribucionClientes() {
  const unaDosPersonas = Math.max(
    0,
    airbnbCuenca2026_leerNumero(
      "airbnbCuenca2026_distribucionUnaDosPersonas",
      airbnbCuenca2026_valoresIniciales.distribucionUnaDosPersonas,
    ),
  );
  const tresPersonas = Math.max(
    0,
    airbnbCuenca2026_leerNumero(
      "airbnbCuenca2026_distribucionTresPersonas",
      airbnbCuenca2026_valoresIniciales.distribucionTresPersonas,
    ),
  );
  const cuatroMasPersonas = Math.max(
    0,
    airbnbCuenca2026_leerNumero(
      "airbnbCuenca2026_distribucionCuatroMasPersonas",
      airbnbCuenca2026_valoresIniciales.distribucionCuatroMasPersonas,
    ),
  );
  const total = unaDosPersonas + tresPersonas + cuatroMasPersonas;

  if (total <= 0) {
    return {
      unaDosPersonas: 1,
      tresPersonas: 0,
      cuatroMasPersonas: 0,
      totalPorcentaje: 100,
      normalizada: true,
    };
  }

  return {
    unaDosPersonas: unaDosPersonas / total,
    tresPersonas: tresPersonas / total,
    cuatroMasPersonas: cuatroMasPersonas / total,
    totalPorcentaje: total,
    normalizada: total !== 100,
  };
}

// Calcula totales mensuales. La ocupación forzada se usa solo para escenarios.
function airbnbCuenca2026_calcularTotales(configuracion, ocupacionForzada = null) {
  const diasMes = configuracion.diasMes;
  const diasFinSemana = Math.min(diasMes, Math.round((diasMes * 2) / 7));
  const diasFeriados = airbnbCuenca2026_limitar(configuracion.cantidadFeriados, 0, diasMes);
  const costosMensuales = configuracion.costos.limpieza + configuracion.costos.casa + configuracion.costos.otros;

  const departamentos = configuracion.departamentos.map((departamento) =>
    airbnbCuenca2026_calcularDepartamento(departamento, configuracion, diasFinSemana, diasFeriados, ocupacionForzada),
  );

  const ingresoAlojamiento = airbnbCuenca2026_sumar(departamentos, "ingresoAlojamiento");
  const ingresoExtras = airbnbCuenca2026_sumar(departamentos, "ingresoExtras");
  const ingresoFeriados = airbnbCuenca2026_sumar(departamentos, "ingresoFeriados");
  const ingresoTotal = ingresoAlojamiento + ingresoExtras + ingresoFeriados;
  const utilidadMensual = ingresoTotal - costosMensuales;
  const nochesDisponibles = configuracion.departamentos.length * diasMes;
  const nochesOcupadas = airbnbCuenca2026_sumar(departamentos, "nochesOcupadas");
  const ocupacionReal = nochesDisponibles > 0 ? (nochesOcupadas / nochesDisponibles) * 100 : 0;
  const margen = ingresoTotal > 0 ? (utilidadMensual / ingresoTotal) * 100 : 0;

  return {
    ingresoAlojamiento,
    ingresoExtras,
    ingresoFeriados,
    ingresoTotal,
    costosMensuales,
    utilidadMensual,
    margen,
    nochesDisponibles,
    nochesOcupadas,
    ocupacionReal,
    ingresoPromedioDepartamento: ingresoTotal / configuracion.departamentos.length,
    ingresoDiarioPromedio: ingresoTotal / diasMes,
    utilidadAnualProyectada: utilidadMensual * 12,
    diasFinSemana,
    diasFeriados,
    departamentos,
  };
}

function airbnbCuenca2026_calcularDepartamento(departamento, configuracion, diasFinSemana, diasFeriados, ocupacionForzada) {
  const ocupacion = ocupacionForzada ?? departamento.ocupacion;
  const tasaOcupacion = airbnbCuenca2026_limitar(ocupacion, 0, 100) / 100;
  const nochesDisponibles = configuracion.diasMes;
  const nochesOcupadas = nochesDisponibles * tasaOcupacion;
  const proporcionFinSemana = diasFinSemana / configuracion.diasMes;
  const proporcionFeriados = diasFeriados / configuracion.diasMes;
  const nochesFinSemana = nochesOcupadas * proporcionFinSemana;
  const nochesNormales = Math.max(0, nochesOcupadas - nochesFinSemana);
  const nochesFeriadas = nochesOcupadas * proporcionFeriados;

  // 1 y 2 huéspedes pagan el mismo precio base. Los extras empiezan desde la tercera persona.
  const extrasTresPersonas = Math.max(0, Math.min(3, departamento.capacidad) - 2);
  const extrasCuatroMasPersonas = Math.max(0, departamento.capacidad - 2);
  const promedioHuespedesExtra =
    configuracion.distribucion.tresPersonas * extrasTresPersonas +
    configuracion.distribucion.cuatroMasPersonas * extrasCuatroMasPersonas;

  const ingresoBase = nochesOcupadas * departamento.precioBase;
  const incrementoBaseFinSemana = nochesFinSemana * departamento.precioBase * configuracion.incrementoFinSemana;
  const ingresoAlojamiento = ingresoBase + incrementoBaseFinSemana;
  const ingresoExtras =
    nochesNormales * promedioHuespedesExtra * configuracion.adicionalNormal +
    nochesFinSemana * promedioHuespedesExtra * configuracion.adicionalFinSemana;
  const ingresoFeriados = nochesFeriadas * departamento.precioBase * configuracion.incrementoFeriado;
  const ingresoTotalDepartamento = ingresoAlojamiento + ingresoExtras + ingresoFeriados;

  return {
    nombre: departamento.nombre,
    capacidad: departamento.capacidad,
    ocupacion,
    nochesOcupadas,
    ingresoAlojamiento,
    ingresoExtras,
    ingresoFeriados,
    ingresoTotalDepartamento,
  };
}

// Escenarios automáticos con los precios y costos actualmente configurados.
function airbnbCuenca2026_calcularEscenarios(configuracion) {
  return airbnbCuenca2026_escenariosBase.map((escenario) => {
    const resultadoEscenario = airbnbCuenca2026_calcularTotales(configuracion, escenario.ocupacion);
    return {
      ...escenario,
      ingresos: resultadoEscenario.ingresoTotal,
      costos: resultadoEscenario.costosMensuales,
      utilidad: resultadoEscenario.utilidadMensual,
      margen: resultadoEscenario.margen,
    };
  });
}

// Actualiza KPIs y métricas secundarias.
function airbnbCuenca2026_pintarResumen(resultado, configuracion) {
  const ocupacionMedia =
    configuracion.departamentos.reduce((total, departamento) => total + departamento.ocupacion, 0) /
    configuracion.departamentos.length;

  airbnbCuenca2026_escribirTexto("airbnbCuenca2026_ocupacionEncabezado", airbnbCuenca2026_formatearPorcentaje(ocupacionMedia));
  airbnbCuenca2026_escribirTexto("airbnbCuenca2026_periodoResultado", `${configuracion.diasMes} días`);
  airbnbCuenca2026_escribirTexto("airbnbCuenca2026_ingresoMensual", airbnbCuenca2026_formatearMoneda(resultado.ingresoTotal));
  airbnbCuenca2026_escribirTexto("airbnbCuenca2026_costosMensuales", airbnbCuenca2026_formatearMoneda(resultado.costosMensuales));
  airbnbCuenca2026_escribirTexto("airbnbCuenca2026_utilidadMensual", airbnbCuenca2026_formatearMoneda(resultado.utilidadMensual));
  airbnbCuenca2026_escribirTexto("airbnbCuenca2026_margenMensual", airbnbCuenca2026_formatearPorcentaje(resultado.margen));
  airbnbCuenca2026_escribirTexto("airbnbCuenca2026_ingresoAlojamiento", airbnbCuenca2026_formatearMoneda(resultado.ingresoAlojamiento));
  airbnbCuenca2026_escribirTexto("airbnbCuenca2026_ingresoExtras", airbnbCuenca2026_formatearMoneda(resultado.ingresoExtras));
  airbnbCuenca2026_escribirTexto("airbnbCuenca2026_ingresoFeriados", airbnbCuenca2026_formatearMoneda(resultado.ingresoFeriados));
  airbnbCuenca2026_escribirTexto("airbnbCuenca2026_costoTotalDetalle", airbnbCuenca2026_formatearMoneda(resultado.costosMensuales));
  airbnbCuenca2026_escribirTexto("airbnbCuenca2026_nochesDisponibles", airbnbCuenca2026_formatearNumero(resultado.nochesDisponibles));
  airbnbCuenca2026_escribirTexto("airbnbCuenca2026_nochesOcupadas", airbnbCuenca2026_formatearNumero(resultado.nochesOcupadas));
  airbnbCuenca2026_escribirTexto("airbnbCuenca2026_ocupacionReal", airbnbCuenca2026_formatearPorcentaje(resultado.ocupacionReal));
  airbnbCuenca2026_escribirTexto("airbnbCuenca2026_ingresoPromedioDepartamento", airbnbCuenca2026_formatearMoneda(resultado.ingresoPromedioDepartamento));
  airbnbCuenca2026_escribirTexto("airbnbCuenca2026_ingresoDiarioPromedio", airbnbCuenca2026_formatearMoneda(resultado.ingresoDiarioPromedio));
  airbnbCuenca2026_escribirTexto("airbnbCuenca2026_utilidadAnualProyectada", airbnbCuenca2026_formatearMoneda(resultado.utilidadAnualProyectada));
  airbnbCuenca2026_escribirTexto("airbnbCuenca2026_diasFinSemanaEstimados", `${resultado.diasFinSemana} días vie/sáb`);
  airbnbCuenca2026_actualizarEstadoDistribucion(configuracion.distribucion);
}

function airbnbCuenca2026_actualizarEstadoDistribucion(distribucion) {
  const chipDistribucion = document.getElementById("airbnbCuenca2026_estadoDistribucion");
  chipDistribucion.textContent = `${airbnbCuenca2026_formatearNumero(distribucion.totalPorcentaje)}%`;
  chipDistribucion.classList.toggle("airbnbCuenca2026_chipEstadoCorrecto", !distribucion.normalizada);
  chipDistribucion.classList.toggle("airbnbCuenca2026_chipEstadoAlerta", distribucion.normalizada);
  chipDistribucion.title = distribucion.normalizada
    ? "Los porcentajes se normalizan automáticamente para el cálculo."
    : "La distribución suma 100%.";
}

// Las tablas se regeneran completas para evitar estados visuales desactualizados.
function airbnbCuenca2026_pintarTablas(resultado, escenarios) {
  airbnbCuenca2026_pintarTablaEscenarios(escenarios);
  airbnbCuenca2026_pintarTablaDepartamentos(resultado.departamentos);
}

function airbnbCuenca2026_pintarTablaEscenarios(escenarios) {
  const cuerpoTabla = document.getElementById("airbnbCuenca2026_cuerpoTablaEscenarios");
  cuerpoTabla.innerHTML = "";

  escenarios.forEach((escenario) => {
    const fila = document.createElement("tr");
    fila.innerHTML = `
      <td>${escenario.nombre} (${escenario.ocupacion}%)</td>
      <td>${airbnbCuenca2026_formatearMoneda(escenario.ingresos)}</td>
      <td>${airbnbCuenca2026_formatearMoneda(escenario.costos)}</td>
      <td class="${escenario.utilidad >= 0 ? "airbnbCuenca2026_textoPositivo" : "airbnbCuenca2026_textoNegativo"}">${airbnbCuenca2026_formatearMoneda(escenario.utilidad)}</td>
      <td>${airbnbCuenca2026_formatearPorcentaje(escenario.margen)}</td>
    `;
    cuerpoTabla.appendChild(fila);
  });
}

function airbnbCuenca2026_pintarTablaDepartamentos(departamentos) {
  const cuerpoTabla = document.getElementById("airbnbCuenca2026_cuerpoTablaDepartamentos");
  cuerpoTabla.innerHTML = "";

  departamentos.forEach((departamento) => {
    const fila = document.createElement("tr");
    fila.innerHTML = `
      <td>${airbnbCuenca2026_escaparHtml(departamento.nombre)}</td>
      <td>${airbnbCuenca2026_formatearNumero(departamento.nochesOcupadas)}</td>
      <td>${airbnbCuenca2026_formatearMoneda(departamento.ingresoAlojamiento)}</td>
      <td>${airbnbCuenca2026_formatearMoneda(departamento.ingresoExtras)}</td>
      <td>${airbnbCuenca2026_formatearMoneda(departamento.ingresoFeriados)}</td>
      <td>${airbnbCuenca2026_formatearMoneda(departamento.ingresoTotalDepartamento)}</td>
    `;
    cuerpoTabla.appendChild(fila);
  });
}

// Chart.js se usa solo si el CDN está disponible al abrir el archivo.
function airbnbCuenca2026_pintarGraficos(resultado, escenarios) {
  const avisoGraficos = document.getElementById("airbnbCuenca2026_avisoGraficos");

  if (!window.Chart) {
    avisoGraficos.hidden = false;
    return;
  }

  Chart.defaults.font.family = "Poppins, sans-serif";
  Chart.defaults.font.size = 10;
  Chart.defaults.color = "rgb(83, 97, 118)";
  avisoGraficos.hidden = true;
  airbnbCuenca2026_pintarGraficoResultado(resultado);
  airbnbCuenca2026_pintarGraficoDistribucion(resultado);
  airbnbCuenca2026_pintarGraficoEscenarios(escenarios);
}

function airbnbCuenca2026_pintarGraficoResultado(resultado) {
  const contexto = document.getElementById("airbnbCuenca2026_graficoIngresosCostosUtilidad");
  const datos = [resultado.ingresoTotal, resultado.costosMensuales, resultado.utilidadMensual];
  const colores = [
    "rgb(79, 70, 229)",
    "rgb(244, 63, 94)",
    resultado.utilidadMensual >= 0 ? "rgb(16, 185, 129)" : "rgb(244, 63, 94)",
  ];

  if (!airbnbCuenca2026_estadoGraficos.graficoResultado) {
    airbnbCuenca2026_estadoGraficos.graficoResultado = new Chart(contexto, {
      type: "bar",
      data: {
        labels: ["Ingresos", "Costos", "Utilidad"],
        datasets: [
          {
            label: "USD",
            data: datos,
            backgroundColor: colores,
            borderRadius: 14,
          },
        ],
      },
      options: airbnbCuenca2026_opcionesGraficoBase(false),
    });
    return;
  }

  airbnbCuenca2026_estadoGraficos.graficoResultado.data.datasets[0].data = datos;
  airbnbCuenca2026_estadoGraficos.graficoResultado.data.datasets[0].backgroundColor = colores;
  airbnbCuenca2026_estadoGraficos.graficoResultado.update();
}

function airbnbCuenca2026_pintarGraficoDistribucion(resultado) {
  const contexto = document.getElementById("airbnbCuenca2026_graficoDistribucionIngresos");
  const valores = [resultado.ingresoAlojamiento, resultado.ingresoExtras, resultado.ingresoFeriados];
  const valoresGraficos = valores.some((valor) => valor > 0) ? valores : [1, 0, 0];

  if (!airbnbCuenca2026_estadoGraficos.graficoDistribucion) {
    airbnbCuenca2026_estadoGraficos.graficoDistribucion = new Chart(contexto, {
      type: "doughnut",
      data: {
        labels: ["Alojamiento", "Extras huéspedes", "Feriados"],
        datasets: [
          {
            data: valoresGraficos,
            backgroundColor: ["rgb(79, 70, 229)", "rgb(14, 165, 233)", "rgb(245, 158, 11)"],
            borderColor: "rgb(250, 252, 255)",
            borderWidth: 4,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: "62%",
        plugins: {
          legend: {
            position: "bottom",
            labels: {
              boxWidth: 12,
              color: "rgb(83, 97, 118)",
              font: { family: "Poppins, sans-serif", size: 11, weight: "600" },
            },
          },
          tooltip: {
            callbacks: {
              label: (contextoTooltip) => `${contextoTooltip.label}: ${airbnbCuenca2026_formatearMoneda(valores[contextoTooltip.dataIndex] || 0)}`,
            },
          },
        },
      },
    });
    return;
  }

  airbnbCuenca2026_estadoGraficos.graficoDistribucion.data.datasets[0].data = valoresGraficos;
  airbnbCuenca2026_estadoGraficos.graficoDistribucion.update();
}

function airbnbCuenca2026_pintarGraficoEscenarios(escenarios) {
  const contexto = document.getElementById("airbnbCuenca2026_graficoComparacionEscenarios");
  const etiquetas = escenarios.map((escenario) => `${escenario.ocupacion}%`);
  const ingresos = escenarios.map((escenario) => escenario.ingresos);
  const utilidades = escenarios.map((escenario) => escenario.utilidad);

  if (!airbnbCuenca2026_estadoGraficos.graficoEscenarios) {
    airbnbCuenca2026_estadoGraficos.graficoEscenarios = new Chart(contexto, {
      type: "bar",
      data: {
        labels: etiquetas,
        datasets: [
          {
            label: "Ingresos",
            data: ingresos,
            backgroundColor: "rgb(79, 70, 229)",
            borderRadius: 14,
          },
          {
            label: "Utilidad",
            data: utilidades,
            backgroundColor: "rgb(16, 185, 129)",
            borderRadius: 14,
          },
        ],
      },
      options: airbnbCuenca2026_opcionesGraficoBase(true),
    });
    return;
  }

  airbnbCuenca2026_estadoGraficos.graficoEscenarios.data.labels = etiquetas;
  airbnbCuenca2026_estadoGraficos.graficoEscenarios.data.datasets[0].data = ingresos;
  airbnbCuenca2026_estadoGraficos.graficoEscenarios.data.datasets[1].data = utilidades;
  airbnbCuenca2026_estadoGraficos.graficoEscenarios.update();
}

function airbnbCuenca2026_opcionesGraficoBase(mostrarLeyenda) {
  return {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: mostrarLeyenda,
        labels: {
          color: "rgb(83, 97, 118)",
          font: { family: "Poppins, sans-serif", size: 11, weight: "600" },
        },
      },
      tooltip: {
        callbacks: {
          label: (contextoTooltip) => `${contextoTooltip.dataset.label}: ${airbnbCuenca2026_formatearMoneda(contextoTooltip.raw)}`,
        },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: "rgb(83, 97, 118)", font: { family: "Poppins, sans-serif", size: 10, weight: "600" } },
      },
      y: {
        beginAtZero: true,
        grid: { color: "rgb(226, 232, 240)" },
        ticks: {
          color: "rgb(83, 97, 118)",
          font: { family: "Poppins, sans-serif", size: 10, weight: "500" },
          callback: (valor) => airbnbCuenca2026_formatearMoneda(valor),
        },
      },
    },
  };
}

function airbnbCuenca2026_leerNumero(idElemento, valorFallback) {
  const elemento = document.getElementById(idElemento);
  const valor = Number.parseFloat(elemento.value);
  return Number.isFinite(valor) ? valor : valorFallback;
}

function airbnbCuenca2026_leerTexto(idElemento, valorFallback) {
  const elemento = document.getElementById(idElemento);
  const valor = elemento.value.trim();
  return valor.length > 0 ? valor : valorFallback;
}

function airbnbCuenca2026_asignarValor(idElemento, valor) {
  document.getElementById(idElemento).value = valor;
}

function airbnbCuenca2026_escribirTexto(idElemento, texto) {
  document.getElementById(idElemento).textContent = texto;
}

function airbnbCuenca2026_sumar(lista, propiedad) {
  return lista.reduce((total, item) => total + item[propiedad], 0);
}

function airbnbCuenca2026_limitar(valor, minimo, maximo) {
  return Math.min(maximo, Math.max(minimo, valor));
}

function airbnbCuenca2026_formatearMoneda(valor) {
  return airbnbCuenca2026_formatoMoneda.format(valor);
}

function airbnbCuenca2026_formatearPorcentaje(valor) {
  return `${airbnbCuenca2026_formatearNumero(valor)}%`;
}

function airbnbCuenca2026_formatearNumero(valor) {
  return new Intl.NumberFormat("es-EC", {
    maximumFractionDigits: valor >= 100 ? 0 : 1,
  }).format(valor);
}

function airbnbCuenca2026_escaparHtml(texto) {
  const elementoTemporal = document.createElement("span");
  elementoTemporal.textContent = texto;
  return elementoTemporal.innerHTML;
}

function airbnbCuenca2026_descargarPdfResumen() {
  const configuracion = airbnbCuenca2026_obtenerConfiguracionActual();
  const resultado = airbnbCuenca2026_calcularTotales(configuracion);
  const escenarios = airbnbCuenca2026_calcularEscenarios(configuracion);
  const contenidoPdf = airbnbCuenca2026_generarPdfResumenDisenado(configuracion, resultado, escenarios);
  const blobPdf = new Blob([contenidoPdf], { type: "application/pdf" });
  const enlacePdf = document.createElement("a");
  const urlPdf = URL.createObjectURL(blobPdf);

  enlacePdf.href = urlPdf;
  enlacePdf.download = `resumen-airbnb-cuenca-${airbnbCuenca2026_obtenerFechaArchivo()}.pdf`;
  document.body.appendChild(enlacePdf);
  enlacePdf.click();
  enlacePdf.remove();
  URL.revokeObjectURL(urlPdf);
}

function airbnbCuenca2026_generarPdfResumenDisenado(configuracion, resultado, escenarios) {
  const promedioOcupacion =
    configuracion.departamentos.reduce((total, departamento) => total + departamento.ocupacion, 0) /
    configuracion.departamentos.length;
  const precioBasePromedio =
    configuracion.departamentos.reduce((total, departamento) => total + departamento.precioBase, 0) /
    configuracion.departamentos.length;
  const aumentoFinSemanaDolares = precioBasePromedio * configuracion.incrementoFinSemana;
  const aumentoFeriadoDolares = precioBasePromedio * configuracion.incrementoFeriado;
  const aplicaFinSemana = resultado.nochesOcupadas > 0 && resultado.diasFinSemana > 0 && aumentoFinSemanaDolares > 0;
  const aplicaFeriados = resultado.ingresoFeriados > 0;
  const aplicaExtrasHuespedes = resultado.ingresoExtras > 0;
  const comandos = [];
  const colores = {
    fondo: [0.97, 0.98, 1],
    tinta: [0.09, 0.14, 0.2],
    suave: [0.31, 0.38, 0.47],
    linea: [0.82, 0.87, 0.92],
    azul: [0.31, 0.27, 0.9],
    azulSuave: [0.9, 0.94, 1],
    rojo: [0.95, 0.25, 0.37],
    rojoSuave: [1, 0.92, 0.93],
    verde: [0.06, 0.72, 0.51],
    verdeSuave: [0.9, 0.98, 0.94],
    grisSuave: [0.95, 0.97, 0.99],
    ambarSuave: [1, 0.96, 0.86],
  };

  airbnbCuenca2026_pdfRect(comandos, 0, 0, 612, 792, colores.fondo);
  airbnbCuenca2026_pdfRect(comandos, 38, 712, 536, 48, [0.92, 0.95, 1], colores.linea);
  airbnbCuenca2026_pdfTexto(comandos, "SIMULADOR AIRBNB CUENCA", 54, 742, 9, "F2", colores.azul);
  airbnbCuenca2026_pdfTexto(comandos, "Resumen financiero para 3 departamentos", 54, 724, 17, "F2", colores.tinta);
  airbnbCuenca2026_pdfTexto(comandos, airbnbCuenca2026_obtenerFechaLegible(), 430, 742, 9, "F1", colores.suave);

  const tarjetas = [
    ["Ingreso mensual", airbnbCuenca2026_formatearMoneda(resultado.ingresoTotal), colores.azulSuave, colores.azul],
    ["Costos mensuales", airbnbCuenca2026_formatearMoneda(resultado.costosMensuales), colores.rojoSuave, colores.rojo],
    ["Utilidad mensual", airbnbCuenca2026_formatearMoneda(resultado.utilidadMensual), colores.verdeSuave, colores.verde],
    ["Margen", airbnbCuenca2026_formatearPorcentaje(resultado.margen), colores.grisSuave, colores.suave],
  ];

  tarjetas.forEach((tarjeta, indice) => {
    const x = 38 + indice * 134;
    airbnbCuenca2026_pdfRect(comandos, x, 636, 124, 54, tarjeta[2], colores.linea);
    airbnbCuenca2026_pdfRect(comandos, x, 686, 124, 4, tarjeta[3]);
    airbnbCuenca2026_pdfTexto(comandos, tarjeta[0], x + 10, 672, 8, "F2", colores.suave);
    airbnbCuenca2026_pdfTexto(comandos, tarjeta[1], x + 10, 650, 14, "F2", colores.tinta);
  });

  airbnbCuenca2026_pdfTituloSeccion(comandos, "Desglose mensual", 38, 608, colores);
  const desglose = [
    ["Alojamiento", airbnbCuenca2026_formatearMoneda(resultado.ingresoAlojamiento)],
    [
      airbnbCuenca2026_pdfEtiquetaSegunEfecto("Extras huespedes", aplicaExtrasHuespedes),
      airbnbCuenca2026_formatearMoneda(resultado.ingresoExtras),
    ],
    [
      airbnbCuenca2026_pdfEtiquetaSegunEfecto("Feriados", aplicaFeriados),
      airbnbCuenca2026_formatearMoneda(resultado.ingresoFeriados),
    ],
    ["Costo total", airbnbCuenca2026_formatearMoneda(resultado.costosMensuales)],
  ];
  airbnbCuenca2026_pdfTablaSimple(comandos, desglose, 38, 568, 252, colores);

  airbnbCuenca2026_pdfTituloSeccion(comandos, "Valores ingresados", 320, 608, colores);
  const valores = [
    ["Dias del mes", airbnbCuenca2026_formatearNumero(configuracion.diasMes)],
    ["Ocupacion media", airbnbCuenca2026_formatearPorcentaje(promedioOcupacion)],
    [
      airbnbCuenca2026_pdfEtiquetaSegunEfecto("Fin de semana", aplicaFinSemana),
      `${airbnbCuenca2026_formatearMoneda(aumentoFinSemanaDolares)} (${airbnbCuenca2026_formatearPorcentaje(configuracion.incrementoFinSemana * 100)})`,
    ],
    [
      airbnbCuenca2026_pdfEtiquetaSegunEfecto("Feriados", aplicaFeriados),
      `${airbnbCuenca2026_formatearNumero(configuracion.cantidadFeriados)} dias`,
    ],
    [
      airbnbCuenca2026_pdfEtiquetaSegunEfecto("Recargo feriado", aplicaFeriados),
      `${airbnbCuenca2026_formatearMoneda(aumentoFeriadoDolares)} (${airbnbCuenca2026_formatearPorcentaje(configuracion.incrementoFeriado * 100)})`,
    ],
  ];
  airbnbCuenca2026_pdfTablaSimple(comandos, valores, 320, 568, 254, colores);

  airbnbCuenca2026_pdfTituloSeccion(comandos, "Departamentos", 38, 472, colores);
  airbnbCuenca2026_pdfTablaEncabezada(
    comandos,
    ["Depto", "Cap.", "Precio", "Ocup."],
    configuracion.departamentos.map((departamento, indice) => [
      `Dpto ${indice + 1}`,
      String(departamento.capacidad),
      airbnbCuenca2026_formatearMoneda(departamento.precioBase),
      airbnbCuenca2026_formatearPorcentaje(departamento.ocupacion),
    ]),
    [38, 214, 318, 446],
    432,
    colores,
    536,
  );

  airbnbCuenca2026_pdfTituloSeccion(comandos, "Precios y costos", 38, 330, colores);
  const preciosCostos = [
    [
      airbnbCuenca2026_pdfEtiquetaSegunEfecto("Adicional normal", aplicaExtrasHuespedes),
      airbnbCuenca2026_formatearMoneda(configuracion.adicionalNormal),
    ],
    [
      airbnbCuenca2026_pdfEtiquetaSegunEfecto("Adicional vie/sab", aplicaExtrasHuespedes),
      airbnbCuenca2026_formatearMoneda(configuracion.adicionalFinSemana),
    ],
    ["Limpieza", airbnbCuenca2026_formatearMoneda(configuracion.costos.limpieza)],
    ["Casa + otros", airbnbCuenca2026_formatearMoneda(configuracion.costos.casa + configuracion.costos.otros)],
  ];
  airbnbCuenca2026_pdfTablaSimple(comandos, preciosCostos, 38, 290, 252, colores);

  airbnbCuenca2026_pdfTituloSeccion(comandos, "Indicadores operativos", 320, 330, colores);
  const indicadores = [
    ["Noches disponibles", airbnbCuenca2026_formatearNumero(resultado.nochesDisponibles)],
    ["Noches ocupadas", airbnbCuenca2026_formatearNumero(resultado.nochesOcupadas)],
    ["Ingreso diario", airbnbCuenca2026_formatearMoneda(resultado.ingresoDiarioPromedio)],
    ["Utilidad anual", airbnbCuenca2026_formatearMoneda(resultado.utilidadAnualProyectada)],
  ];
  airbnbCuenca2026_pdfTablaSimple(comandos, indicadores, 320, 290, 254, colores);

  airbnbCuenca2026_pdfTituloSeccion(comandos, "Escenarios", 38, 190, colores, 536);
  airbnbCuenca2026_pdfTablaEscenarios(comandos, escenarios, 38, 150, colores);

  airbnbCuenca2026_pdfTexto(comandos, "(sin efecto) indica un valor configurado que no cambia el calculo actual.", 38, 40, 8, "F1", colores.suave);
  airbnbCuenca2026_pdfTexto(comandos, "Nota: simulacion referencial. Los resultados dependen de ocupacion, precios y costos ingresados.", 38, 26, 8, "F1", colores.suave);

  return airbnbCuenca2026_generarPdfDesdeContenido(comandos.join(""));
}

function airbnbCuenca2026_pdfEtiquetaSegunEfecto(etiqueta, tieneEfecto) {
  return tieneEfecto ? etiqueta : `${etiqueta} (sin efecto)`;
}

function airbnbCuenca2026_pdfTituloSeccion(comandos, texto, x, y, colores, anchoLinea = 254) {
  airbnbCuenca2026_pdfTexto(comandos, texto, x, y, 12, "F2", colores.tinta);
  airbnbCuenca2026_pdfLinea(comandos, x, y - 8, x + anchoLinea, y - 8, colores.linea);
}

function airbnbCuenca2026_pdfTablaSimple(comandos, filas, x, y, ancho, colores) {
  filas.forEach((fila, indice) => {
    const filaY = y - indice * 24;
    const fondo = indice % 2 === 0 ? colores.grisSuave : [1, 1, 1];
    airbnbCuenca2026_pdfRect(comandos, x, filaY - 13, ancho, 22, fondo, colores.linea);
    airbnbCuenca2026_pdfTexto(comandos, fila[0], x + 8, filaY - 1, 8, "F1", colores.suave);
    airbnbCuenca2026_pdfTexto(comandos, fila[1], x + ancho - 92, filaY - 1, 9, "F2", colores.tinta);
  });
}

function airbnbCuenca2026_pdfTablaEncabezada(comandos, encabezados, filas, columnasX, y, colores, anchoTabla = 254) {
  const altoFila = 22;
  airbnbCuenca2026_pdfRect(comandos, columnasX[0], y - 13, anchoTabla, altoFila, colores.azulSuave, colores.linea);

  encabezados.forEach((encabezado, indice) => {
    airbnbCuenca2026_pdfTexto(comandos, encabezado, columnasX[indice] + 4, y - 1, 7, "F2", colores.suave);
  });

  filas.forEach((fila, indiceFila) => {
    const filaY = y - (indiceFila + 1) * altoFila;
    const fondo = indiceFila % 2 === 0 ? colores.grisSuave : [1, 1, 1];
    airbnbCuenca2026_pdfRect(comandos, columnasX[0], filaY - 13, anchoTabla, altoFila, fondo, colores.linea);

    fila.forEach((celda, indiceCelda) => {
      airbnbCuenca2026_pdfTexto(comandos, celda, columnasX[indiceCelda] + 4, filaY - 1, 7, indiceCelda === 0 ? "F2" : "F1", colores.tinta);
    });
  });
}

function airbnbCuenca2026_pdfTablaEscenarios(comandos, escenarios, x, y, colores) {
  const columnasX = [x, x + 122, x + 188, x + 306, x + 424];
  const anchoTabla = 536;
  const altoFila = 20;
  const encabezados = ["Escenario", "Ocup.", "Ingresos", "Utilidad", "Margen"];

  airbnbCuenca2026_pdfRect(comandos, x, y - 12, anchoTabla, altoFila, colores.azulSuave, colores.linea);

  encabezados.forEach((encabezado, indice) => {
    airbnbCuenca2026_pdfTexto(comandos, encabezado, columnasX[indice] + 6, y, 7, "F2", colores.suave);
  });

  escenarios.forEach((escenario, indiceFila) => {
    const filaY = y - (indiceFila + 1) * altoFila;
    const fondo = indiceFila % 2 === 0 ? colores.grisSuave : [1, 1, 1];

    airbnbCuenca2026_pdfRect(comandos, x, filaY - 12, anchoTabla, altoFila, fondo, colores.linea);
    airbnbCuenca2026_pdfTexto(comandos, escenario.nombre, columnasX[0] + 6, filaY, 8, "F2", colores.tinta);
    airbnbCuenca2026_pdfTexto(comandos, `${escenario.ocupacion}%`, columnasX[1] + 6, filaY, 8, "F1", colores.tinta);
    airbnbCuenca2026_pdfTexto(comandos, airbnbCuenca2026_formatearMoneda(escenario.ingresos), columnasX[2] + 6, filaY, 8, "F1", colores.tinta);
    airbnbCuenca2026_pdfTexto(comandos, airbnbCuenca2026_formatearMoneda(escenario.utilidad), columnasX[3] + 6, filaY, 8, "F1", colores.tinta);
    airbnbCuenca2026_pdfTexto(comandos, airbnbCuenca2026_formatearPorcentaje(escenario.margen), columnasX[4] + 6, filaY, 8, "F1", colores.tinta);
  });
}

function airbnbCuenca2026_pdfTexto(comandos, texto, x, y, tamano, fuente, color) {
  comandos.push(`${airbnbCuenca2026_pdfColorTexto(color)} BT /${fuente} ${tamano} Tf ${x} ${y} Td (${airbnbCuenca2026_prepararTextoPdf(texto)}) Tj ET\n`);
}

function airbnbCuenca2026_pdfRect(comandos, x, y, ancho, alto, relleno, borde = null) {
  comandos.push(`${airbnbCuenca2026_pdfColorRelleno(relleno)} ${x} ${y} ${ancho} ${alto} re f\n`);

  if (borde) {
    comandos.push(`${airbnbCuenca2026_pdfColorBorde(borde)} 0.8 w ${x} ${y} ${ancho} ${alto} re S\n`);
  }
}

function airbnbCuenca2026_pdfLinea(comandos, x1, y1, x2, y2, color) {
  comandos.push(`${airbnbCuenca2026_pdfColorBorde(color)} 0.8 w ${x1} ${y1} m ${x2} ${y2} l S\n`);
}

function airbnbCuenca2026_pdfColorTexto(color) {
  return `${color[0]} ${color[1]} ${color[2]} rg`;
}

function airbnbCuenca2026_pdfColorRelleno(color) {
  return `${color[0]} ${color[1]} ${color[2]} rg`;
}

function airbnbCuenca2026_pdfColorBorde(color) {
  return `${color[0]} ${color[1]} ${color[2]} RG`;
}

function airbnbCuenca2026_generarPdfDesdeContenido(contenido) {
  const objetosPdf = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [5 0 R] /Count 1 >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents 6 0 R >>",
    `<< /Length ${contenido.length} >>\nstream\n${contenido}\nendstream`,
  ];

  let pdf = "%PDF-1.4\n";
  const offsets = [0];

  objetosPdf.forEach((objeto, indice) => {
    offsets.push(pdf.length);
    pdf += `${indice + 1} 0 obj\n${objeto}\nendobj\n`;
  });

  const inicioXref = pdf.length;
  pdf += `xref\n0 ${objetosPdf.length + 1}\n`;
  pdf += "0000000000 65535 f \n";

  offsets.slice(1).forEach((offset) => {
    pdf += `${String(offset).padStart(10, "0")} 00000 n \n`;
  });

  pdf += `trailer\n<< /Size ${objetosPdf.length + 1} /Root 1 0 R >>\nstartxref\n${inicioXref}\n%%EOF`;

  return pdf;
}

function airbnbCuenca2026_prepararTextoPdf(texto) {
  return String(texto)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\x20-\x7E]/g, "")
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)");
}

function airbnbCuenca2026_obtenerFechaArchivo() {
  const fecha = new Date();
  const anio = fecha.getFullYear();
  const mes = String(fecha.getMonth() + 1).padStart(2, "0");
  const dia = String(fecha.getDate()).padStart(2, "0");

  return `${anio}-${mes}-${dia}`;
}

function airbnbCuenca2026_obtenerFechaLegible() {
  return new Intl.DateTimeFormat("es-EC", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(new Date());
}
