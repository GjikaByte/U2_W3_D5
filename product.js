// ===== CONFIG =====
const BASE_URL = "https://striveschool-api.herokuapp.com/api/product/";
const TOKEN =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJfaWQiOiI2OGNkMGYwYzZmMzAyMjAwMTUxMDgwY2YiLCJpYXQiOjE3NTgyNjkxOTYsImV4cCI6MTc1OTQ3ODc5Nn0.xf0TEkCa_mhgvLZfExPxfCBLOw_od57_07JO703YkXg";

// ===== DOM =====
const wrap = document.getElementById("wrap");
const alertArea = document.getElementById("alertArea");
const editLink = document.getElementById("editLink");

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

function buildDetail(p) {
  const image = p.imageUrl || "https://via.placeholder.com/800x600?text=No+Image";
  return `
    <div class="col-12 col-lg-6">
      <img class="prod-img shadow-sm" src="${esc(image)}" alt="${esc(p.name)}">
    </div>

    <div class="col-12 col-lg-6">
      <h2 class="mb-1">${esc(p.name)}</h2>
      <div class="text-secondary mb-3">${esc(p.brand)}</div>
      <p class="lead">${esc(p.description)}</p>
      <div class="h4 my-3">€ ${Number(p.price).toFixed(2)}</div>

      <div class="d-grid d-sm-flex gap-2">
        <button class="btn btn-primary btn-lg" type="button" disabled>
          Aggiungi al carrello
        </button>
        <a class="btn btn-outline-secondary" href="index.html">Torna allo shop</a>
      </div>
    </div>`;
}

// ===== Load detail =====
const id = new URLSearchParams(location.search).get("id");

if (!id) {
  showAlert("ID prodotto mancante nella URL.");
} else {
  wrap.innerHTML = `<div class="col-12 text-center py-5"><div class="spinner-border"></div></div>`;

  fetch(BASE_URL + id, { headers: { Authorization: "Bearer " + TOKEN } })
    .then((res) => {
      if (!res.ok) throw new Error("Prodotto non trovato (HTTP " + res.status + ")");
      return res.json();
    })
    .then((p) => {
      wrap.innerHTML = buildDetail(p);
      editLink.href = "backoffice.html?id=" + esc(p._id);
      editLink.classList.remove("d-none");
      document.title = p.name + " – Dettaglio Prodotto";
    })
    .catch((err) => {
      wrap.innerHTML = "";
      showAlert("Errore nel caricamento del prodotto: " + esc(err.message));
    });
}
