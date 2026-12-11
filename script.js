/*
  Luxe JM — catálogo
  El catálogo se lee desde la base real en data/perfumes.json.
  Configurá tu WhatsApp en WHATSAPP_NUMBER antes de publicar.
*/
const WHATSAPP_NUMBER = "5491123414781";
const CATALOG_SOURCE = "data/perfumes.json";
const grid = document.querySelector("#product-grid");
const searchInput = document.querySelector("#search");
const count = document.querySelector("#result-count");
const emptyState = document.querySelector("#empty-state");
const loadError = document.querySelector("#load-error");

let products = [];
let activeFilter = "todos";

function whatsappUrl(product) {
  const message = `Hola! Quería consultar por ${product.name} de ${product.brand}. ¿Me pasás precio y disponibilidad?`;
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

function renderProducts() {
  const term = searchInput.value.trim().toLocaleLowerCase("es");
  const filtered = products.filter(product => {
    const matchesFilter = activeFilter === "todos" || product.category === activeFilter;
    const searchable = `${product.name || ""} ${product.brand || ""} ${product.description || ""}`.toLocaleLowerCase("es");
    return matchesFilter && searchable.includes(term) && product.available !== false;
  });

  count.textContent = `${filtered.length} ${filtered.length === 1 ? "fragancia" : "fragancias"}`;
  emptyState.hidden = filtered.length > 0;

  grid.innerHTML = filtered.map(product => {
    const image = product.image
      ? `<img src="${product.image}" alt="${escapeHTML(product.brand)} ${escapeHTML(product.name)}" loading="lazy">`
      : `<div class="placeholder">${escapeHTML(product.brand || "LUXE JM")}</div>`;
    const category = product.category === "arabes" ? "Árabe" : "Diseñador";
    const detail = product.presentation || product.description || "Consultanos por esta fragancia.";
    const price = product.price ? escapeHTML(String(product.price)) : "Consultar precio";

    return `
      <div class="col-6 col-md-4 col-xl-3">
        <article class="product-card">
          <div class="product-image">
            ${image}
            <span class="product-tag">${category}</span>
          </div>
          <div class="product-info">
            <div class="product-brand">${escapeHTML(product.brand || "")}</div>
            <h3 class="product-name">${escapeHTML(product.name || "Sin nombre")}</h3>
            <p class="product-detail">${escapeHTML(detail)}</p>
            <div class="product-bottom">
              <span class="product-price">${price}</span>
              <a class="product-link" href="${whatsappUrl(product)}" target="_blank" rel="noopener">Consultar ↗</a>
            </div>
          </div>
        </article>
      </div>`;
  }).join("");
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  })[character]);
}

async function loadProducts() {
  try {
    const response = await fetch(CATALOG_SOURCE);
    if (!response.ok) throw new Error(`No se pudo leer ${CATALOG_SOURCE}`);
    const data = await response.json();
    if (!Array.isArray(data)) throw new Error("La base de perfumes debe contener un array");

    // Adaptamos la base real al contrato visual del catálogo sin perder sus
    // campos originales (id, imagen, género, notas, dupe, destacado, etc.).
    products = data.map(product => ({
      ...product,
      name: product.nombre,
      brand: product.marca,
      category: product.linea,
      image: product.imagen || null,
      available: product.disponible !== false,
      presentation: [product.concentracion, product.ml ? `${product.ml} ml` : ""]
        .filter(Boolean)
        .join(" · "),
      description: product.descripcion || product.genero || ""
    }));
    renderProducts();
  } catch (error) {
    console.error(error);
    count.textContent = "Catálogo no disponible";
    loadError.hidden = false;
  }
}

document.querySelectorAll(".filter").forEach(button => {
  button.addEventListener("click", () => {
    activeFilter = button.dataset.filter;
    document.querySelectorAll(".filter").forEach(item => item.classList.toggle("active", item === button));
    renderProducts();
  });
});
searchInput.addEventListener("input", renderProducts);

const contactLink = document.querySelector("#contact-link");
contactLink.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent("Hola! Quería consultar por los perfumes de Luxe JM.")}`;
document.querySelector("#year").textContent = new Date().getFullYear();

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./service-worker.js")
      .catch(error => console.error("No se pudo registrar el Service Worker:", error));
  });
}

loadProducts();
