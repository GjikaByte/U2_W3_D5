// ===== CONFIG =====
const BASE_URL = "https://striveschool-api.herokuapp.com/api/product/";
const TOKEN =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJfaWQiOiI2OGNkMGYwYzZmMzAyMjAwMTUxMDgwY2YiLCJpYXQiOjE3NTgyNjkxOTYsImV4cCI6MTc1OTQ3ODc5Nn0.xf0TEkCa_mhgvLZfExPxfCBLOw_od57_07JO703YkXg";

// ===== DOM =====
const grid = document.getElementById("grid");
const topBar = document.getElementById("topBar");
const alertArea = document.getElementById("alertArea");

// ===== Helpers =====
const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));

function showAlert(msg, type = "danger") {
  alertArea.innerHTML = `
    <div class="alert alert-${type} alert-dismissible fade show" role="alert">
      ${msg}
      <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    </div>`;
}

function cardCol(p) {
  const image = p.imageUrl || "https://via.placeholder.com/600x400?text=No+Image";
  const short = (p.description || "").slice(0, 110) + (p.description && p.description.length > 110 ? "…" : "");
  return `
    <div class="col">
      <div class="card h-100 shadow-sm">
        <img src="${esc(image)}" alt="${esc(p.name)}" class="card-img-top">
        <div class="card-body d-flex flex-column">
          <h5 class="card-title mb-1">${esc(p.name)}</h5>
          <div class="text-secondary small mb-2">${esc(p.brand)}</div>
          <p class="card-text small flex-grow-1">${esc(short)}</p>
          <div class="d-flex align-items-center justify-content-between">
            <span class="fw-semibold">€ ${Number(p.price).toFixed(2)}</span>
            <div class="btn-group">
              <a class="btn btn-sm btn-outline-primary" href="product.html?id=${esc(p._id)}">Scopri di più</a>
              <a class="btn btn-sm btn-outline-secondary" href="backoffice.html?id=${esc(p._id)}">Modifica</a>
            </div>
          </div>
        </div>
      </div>
    </div>`;
}

// ===== Load list =====
function loadProducts() {
  topBar.classList.remove("d-none");
  fetch(BASE_URL, { headers: { Authorization: "Bearer " + TOKEN } })
    .then((res) => {
      if (!res.ok) throw new Error("Errore HTTP " + res.status);
      return res.json();
    })
    .then((items) => {
      if (!Array.isArray(items) || !items.length) {
        grid.innerHTML = `<div class="col-12"><div class="alert alert-warning">Nessun prodotto disponibile.</div></div>`;
        return;
      }
      grid.innerHTML = items.map(cardCol).join("");
    })
    .catch((err) => {
      grid.innerHTML = "";
      showAlert("Impossibile caricare i prodotti: " + esc(err.message));
    })
    .finally(() => topBar.classList.add("d-none"));
}

loadProducts();
