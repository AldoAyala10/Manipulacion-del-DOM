// ---------------------------
// Selección de elementos
// ---------------------------
const titulo = document.querySelector("#titulo");
const nota = document.querySelector("#nota");
const texto = document.querySelector(".nota__texto");
const idInterno = document.querySelector("#idInterno");
const imgNota = document.querySelector("#imgNota");

const btnCambiarTitulo = document.querySelector("#btnCambiarTitulo");
const btnToggleDestacado = document.querySelector("#btnToggleDestacado");
const btnCambiarImagen = document.querySelector("#btnCambiarImagen");

const formAdd = document.querySelector("#formAdd");
const inpTitulo = document.querySelector("#inpTitulo");
const inpTag = document.querySelector("#inpTag");
const lista = document.querySelector("#lista");

const inpBuscar = document.querySelector("#inpBuscar");
const btnLimpiarFiltro = document.querySelector("#btnLimpiarFiltro");

// ---------------------------
// Inicialización / lectura
// ---------------------------
idInterno.textContent = nota.dataset.id; // lee data-id
console.log("Título actual:", titulo.textContent);
console.log("Clase actual nota:", nota.className);

// ---------------------------
// Manejo botones Parte A
// ---------------------------
btnCambiarTitulo.addEventListener("click", () => {
  titulo.textContent = "Panel de Noticias (Actualizado)";
});

btnToggleDestacado.addEventListener("click", () => {
  nota.classList.toggle("destacada");
});

btnCambiarImagen.addEventListener("click", () => {
  const nueva = "https://upload.wikimedia.org/wikipedia/commons/4/43/The_Earth_seen_from_Apollo_17_with_transparent_background.png";
  imgNota.setAttribute("src", nueva);
  texto.textContent = "La imagen y el texto fueron actualizados desde el DOM.";
});

// ---------------------------
// Persistencia (localStorage) - Parte C seleccionada
// ---------------------------
const STORAGE_KEY = "domlab_items_v1";

// Leer lista desde localStorage (o devolver [])
function cargarItems() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch (err) {
    console.error("Error leyendo localStorage:", err);
    return [];
  }
}

function guardarItems(items) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch (err) {
    console.error("Error guardando en localStorage:", err);
  }
}

// ---------------------------
// Crear nodo de item (sin innerHTML para seguridad)
// ---------------------------
function crearItemNodo(itemObj) {
  // itemObj: { id, titulo, tag, creado, destacada }
  const li = document.createElement("li");
  li.className = "item";
  if (itemObj.destacada) li.classList.add("destacada");
  li.dataset.id = itemObj.id;

  // izquierda (contenido)
  const left = document.createElement("div");

  const strong = document.createElement("strong");
  strong.className = "item__title";
  strong.textContent = itemObj.titulo;

  const meta = document.createElement("div");
  meta.className = "item__meta";

  const pill = document.createElement("span");
  pill.className = "pill";
  pill.textContent = itemObj.tag;

  const muted = document.createElement("span");
  muted.className = "muted";
  muted.textContent = `Creado: ${new Date(itemObj.creado).toLocaleString()}`;

  meta.appendChild(pill);
  meta.appendChild(muted);

  left.appendChild(strong);
  left.appendChild(meta);

  // derecha (acciones)
  const actions = document.createElement("div");
  actions.className = "actions";

  const btnToggle = document.createElement("button");
  btnToggle.type = "button";
  btnToggle.dataset.action = "toggle";
  btnToggle.textContent = itemObj.destacada ? "Quitar destaque" : "Destacar";

  const btnDelete = document.createElement("button");
  btnDelete.type = "button";
  btnDelete.dataset.action = "delete";
  btnDelete.textContent = "Eliminar";

  actions.appendChild(btnToggle);
  actions.appendChild(btnDelete);

  li.appendChild(left);
  li.appendChild(actions);

  return li;
}

// ---------------------------
// Renderizar lista (filtrado opcional)
// ---------------------------
function renderizarLista(items, filtro = "") {
  lista.innerHTML = ""; // limpiar (solo HTML de contenedor)
  const q = String(filtro || "").trim().toLowerCase();

  const itemsFiltrados = items.filter(it => {
    if (!q) return true;
    return it.titulo.toLowerCase().includes(q) || it.tag.toLowerCase().includes(q);
  });

  itemsFiltrados.forEach(it => {
    const nodo = crearItemNodo(it);
    lista.appendChild(nodo);
  });
}

// ---------------------------
// Operaciones sobre items
// ---------------------------
function agregarItem(tituloVal, tagVal) {
  const items = cargarItems();
  const nuevo = {
    id: `item-${Date.now()}`,
    titulo: tituloVal,
    tag: tagVal,
    creado: new Date().toISOString(),
    destacada: false
  };
  items.unshift(nuevo); // agregar al inicio
  guardarItems(items);
  renderizarLista(items, inpBuscar.value);
}

function eliminarItemPorId(id) {
  let items = cargarItems();
  items = items.filter(it => it.id !== id);
  guardarItems(items);
  renderizarLista(items, inpBuscar.value);
}

function toggleDestacadoPorId(id) {
  const items = cargarItems().map(it => {
    if (it.id === id) {
      return { ...it, destacada: !it.destacada };
    }
    return it;
  });
  guardarItems(items);
  renderizarLista(items, inpBuscar.value);
}

// ---------------------------
// Eventos: formulario agregar
// ---------------------------
formAdd.addEventListener("submit", (e) => {
  e.preventDefault();
  const tituloVal = inpTitulo.value.trim();
  const tagVal = inpTag.value.trim();
  if (!tituloVal || !tagVal) return;
  agregarItem(tituloVal, tagVal);
  formAdd.reset();
  inpTitulo.focus();
});

// ---------------------------
// Delegación de eventos en la lista (Eliminar / Toggle)
// ---------------------------
lista.addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;
  const li = btn.closest(".item");
  if (!li) return;
  const action = btn.dataset.action;
  const id = li.dataset.id;
  if (action === "delete") {
    // confirm opcional
    if (confirm("¿Eliminar esta noticia?")) {
      eliminarItemPorId(id);
    }
  } else if (action === "toggle") {
    toggleDestacadoPorId(id);
  }
});

// ---------------------------
// Buscar (filtrado local) - Opción C: filtro incluido
// ---------------------------
inpBuscar.addEventListener("input", () => {
  const items = cargarItems();
  renderizarLista(items, inpBuscar.value);
});
btnLimpiarFiltro.addEventListener("click", () => {
  inpBuscar.value = "";
  const items = cargarItems();
  renderizarLista(items, "");
  inpBuscar.focus();
});

// ---------------------------
// Cargar inicial
// ---------------------------
(function inicializar() {
  const items = cargarItems();
  renderizarLista(items);
})();