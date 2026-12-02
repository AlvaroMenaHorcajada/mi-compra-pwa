"use strict";

/* ============================================================
   Mi compra · lógica de la aplicación
   ------------------------------------------------------------
   La lista se guarda en localStorage como un array de objetos:
   { id, nombre, cantidad, comprado }
   ============================================================ */

// Clave con la que guardamos la lista. Si cambia el formato de
// los datos, conviene cambiar también la versión (v1, v2...).
const CLAVE_ALMACEN = "mi-compra.lista.v1";

// Cantidad máxima permitida, para que la fila no se desborde.
const CANTIDAD_MAXIMA = 999;

// Icono de papelera (SVG en línea). Es una constante escrita por
// nosotros, así que usarla con innerHTML no supone ningún riesgo.
const ICONO_PAPELERA = `
  <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24"
       fill="none" stroke="currentColor" stroke-width="2"
       stroke-linecap="round" stroke-linejoin="round"
       aria-hidden="true" focusable="false">
    <path d="M3 6h18"></path>
    <path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2"></path>
    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path>
    <path d="M10 11v6"></path>
    <path d="M14 11v6"></path>
  </svg>
`;

// Estado en memoria: array de productos.
let productos = [];

// Referencias a los elementos del HTML que usamos desde JavaScript.
const formulario = document.getElementById("formulario");
const campoNombre = document.getElementById("nombre");
const campoCantidad = document.getElementById("cantidad");
const mensajeError = document.getElementById("error");
const lista = document.getElementById("lista");
const listaVacia = document.getElementById("lista-vacia");
const contador = document.getElementById("contador");
const botonBorrarComprados = document.getElementById("borrar-comprados");

/* ============================================================
   1. Utilidades
   ============================================================ */

/**
 * Devuelve un identificador único para un producto.
 * crypto.randomUUID solo existe en contextos seguros (https o
 * localhost), así que dejamos una alternativa por si acaso.
 */
function crearId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8);
}

/**
 * Convierte cualquier valor en una cantidad válida:
 * entero, como mínimo 1 y como máximo CANTIDAD_MAXIMA.
 */
function normalizarCantidad(valor) {
  if (valor === "" || valor === null || valor === undefined) return 1;
  const numero = Number(valor);
  if (!Number.isInteger(numero) || numero < 1) return 1;
  return Math.min(numero, CANTIDAD_MAXIMA);
}

/**
 * Lee la cantidad escrita en el formulario.
 * Devuelve null si lo escrito no es un entero mayor o igual que 1.
 * Si el campo está vacío, se usa 1, porque la cantidad es opcional.
 */
function leerCantidadDelFormulario() {
  const texto = campoCantidad.value.trim();
  if (texto === "") return 1;

  const numero = Number(texto);
  if (!Number.isInteger(numero) || numero < 1) return null;

  return Math.min(numero, CANTIDAD_MAXIMA);
}

/* ============================================================
   2. Persistencia (localStorage)
   ============================================================ */

/**
 * Lee la lista guardada y descarta los datos que no tengan el
 * formato esperado. Si algo falla, devuelve una lista vacía.
 */
function cargar() {
  try {
    const guardado = localStorage.getItem(CLAVE_ALMACEN);
    if (!guardado) return [];

    const datos = JSON.parse(guardado);
    if (!Array.isArray(datos)) return [];

    return datos
      .filter((producto) =>
        producto &&
        typeof producto === "object" &&
        typeof producto.nombre === "string" &&
        producto.nombre.trim() !== ""
      )
      .map((producto) => ({
        id: typeof producto.id === "string" && producto.id !== "" ? producto.id : crearId(),
        nombre: producto.nombre.trim(),
        cantidad: normalizarCantidad(producto.cantidad),
        comprado: producto.comprado === true,
      }));
  } catch (error) {
    // JSON corrupto o localStorage no disponible (modo privado).
    console.warn("No se pudo leer la lista guardada:", error);
    return [];
  }
}

/**
 * Guarda la lista actual en localStorage.
 * Si el navegador no lo permite, la app sigue funcionando en memoria.
 */
function guardar() {
  try {
    localStorage.setItem(CLAVE_ALMACEN, JSON.stringify(productos));
  } catch (error) {
    console.warn("No se pudo guardar la lista:", error);
  }
}

/* ============================================================
   3. Acciones sobre la lista
   ============================================================ */

/**
 * Añade un producto nuevo al final del array.
 * El orden de pintado se encarga de mostrar los más recientes arriba.
 */
function anadir(nombre, cantidad) {
  productos.push({
    id: crearId(),
    nombre: nombre,
    cantidad: normalizarCantidad(cantidad),
    comprado: false,
  });

  guardar();
  render();
}

/** Cambia un producto entre pendiente y comprado. */
function alternar(id) {
  const producto = productos.find((p) => p.id === id);
  if (!producto) return;

  producto.comprado = !producto.comprado;
  guardar();
  render();
}

/** Elimina un producto concreto. */
function borrar(id) {
  productos = productos.filter((p) => p.id !== id);
  guardar();
  render();
}

/** Elimina de golpe todos los productos marcados como comprados. */
function borrarComprados() {
  productos = productos.filter((p) => !p.comprado);
  guardar();
  render();
}

/* ============================================================
   4. Interfaz (render)
   ============================================================ */

/**
 * Crea el <li> de un producto.
 * Usamos textContent para los datos del usuario: así un nombre
 * como "<b>hola</b>" se muestra como texto y no como HTML.
 */
function crearFila(producto) {
  const fila = document.createElement("li");
  fila.className = "fila";
  fila.dataset.id = producto.id;

  if (producto.comprado) {
    fila.classList.add("comprado");
  }

  // Botón que ocupa la fila y alterna entre pendiente y comprado.
  const botonTitulo = document.createElement("button");
  botonTitulo.type = "button";
  botonTitulo.className = "fila-titulo";
  botonTitulo.dataset.accion = "alternar";
  botonTitulo.setAttribute("aria-pressed", String(producto.comprado));

  const spanNombre = document.createElement("span");
  spanNombre.className = "nombre-producto";
  spanNombre.textContent = producto.nombre;

  const spanCantidad = document.createElement("span");
  spanCantidad.className = "cantidad";
  spanCantidad.textContent = "×" + producto.cantidad;

  botonTitulo.append(spanNombre, spanCantidad);

  // Botón de papelera. Como solo lleva un icono, necesita una
  // etiqueta accesible que diga qué producto borra.
  const botonBorrar = document.createElement("button");
  botonBorrar.type = "button";
  botonBorrar.className = "borrar";
  botonBorrar.dataset.accion = "borrar";
  botonBorrar.setAttribute("aria-label", "Borrar " + producto.nombre);
  botonBorrar.innerHTML = ICONO_PAPELERA;

  fila.append(botonTitulo, botonBorrar);
  return fila;
}

/**
 * Vuelve a pintar la lista completa, el contador, el mensaje de
 * lista vacía y el estado del botón «Borrar comprados».
 */
function render() {
  // Recorremos los arrays al revés para que lo más reciente
  // aparezca primero. filter() ya devuelve una copia, así que
  // reverse() no modifica el array original.
  const pendientes = productos.filter((p) => !p.comprado).reverse();
  const comprados = productos.filter((p) => p.comprado).reverse();

  lista.replaceChildren();
  pendientes.forEach((producto) => lista.appendChild(crearFila(producto)));
  comprados.forEach((producto) => lista.appendChild(crearFila(producto)));

  const hayProductos = productos.length > 0;
  lista.hidden = !hayProductos;
  listaVacia.hidden = hayProductos;

  actualizarContador(pendientes.length);
  botonBorrarComprados.disabled = comprados.length === 0;
}

/** Muestra «1 pendiente» o «N pendientes». */
function actualizarContador(pendientes) {
  contador.textContent = pendientes === 1 ? "1 pendiente" : pendientes + " pendientes";
}

/* ============================================================
   5. Mensajes de error del formulario
   ============================================================ */

function mostrarError(texto, campo) {
  mensajeError.textContent = texto;
  mensajeError.hidden = false;

  // Quitamos el aviso del campo anterior, si lo había.
  [campoNombre, campoCantidad].forEach((otro) => {
    otro.removeAttribute("aria-invalid");
    otro.removeAttribute("aria-describedby");
  });

  if (campo) {
    campo.setAttribute("aria-invalid", "true");
    campo.setAttribute("aria-describedby", "error");
  }
}

function ocultarError() {
  if (mensajeError.hidden) return;

  mensajeError.hidden = true;
  mensajeError.textContent = "";

  [campoNombre, campoCantidad].forEach((campo) => {
    campo.removeAttribute("aria-invalid");
    campo.removeAttribute("aria-describedby");
  });
}

/* ============================================================
   6. Eventos
   ============================================================ */

/** Se ejecuta al pulsar «Añadir» o al pulsar Intro. */
function manejarAlta(evento) {
  evento.preventDefault();

  const nombre = campoNombre.value.trim();
  if (nombre === "") {
    mostrarError("Escribe un nombre para el producto.", campoNombre);
    campoNombre.focus();
    return;
  }

  const cantidad = leerCantidadDelFormulario();
  if (cantidad === null) {
    mostrarError("La cantidad debe ser un número entero mayor o igual que 1.", campoCantidad);
    campoCantidad.focus();
    return;
  }

  anadir(nombre, cantidad);

  // Dejamos el formulario listo para el siguiente producto.
  campoNombre.value = "";
  campoCantidad.value = "1";
  ocultarError();
  campoNombre.focus();
}

/**
 * Un único listener para toda la lista (delegación de eventos).
 * Así no hay que añadir listeners cada vez que se pinta una fila.
 */
function manejarClicLista(evento) {
  const boton = evento.target.closest("button[data-accion]");
  if (!boton) return;

  const fila = boton.closest("li[data-id]");
  if (!fila) return;

  const id = fila.dataset.id;

  if (boton.dataset.accion === "alternar") {
    alternar(id);
  } else if (boton.dataset.accion === "borrar") {
    borrar(id);
  }
}

/* ============================================================
   7. Arranque
   ============================================================ */

/** Registra el service worker (solo en http/https). */
function registrarServiceWorker() {
  if (!("serviceWorker" in navigator)) return;

  if (location.protocol === "file:") {
    console.info(
      "El modo sin conexión necesita abrir la app con un servidor local o en HTTPS."
    );
    return;
  }

  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch((error) => {
      console.warn("No se pudo registrar el service worker:", error);
    });
  });
}

formulario.addEventListener("submit", manejarAlta);
lista.addEventListener("click", manejarClicLista);
botonBorrarComprados.addEventListener("click", borrarComprados);

// Si el usuario corrige lo escrito, quitamos el mensaje de error.
campoNombre.addEventListener("input", ocultarError);
campoCantidad.addEventListener("input", ocultarError);

// Cargamos los datos guardados y pintamos la pantalla por primera vez.
productos = cargar();
render();
registrarServiceWorker();
