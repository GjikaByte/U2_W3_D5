// ======= CONFIG =======
const BASE_URL = "https://striveschool-api.herokuapp.com/api/product/";
const TOKEN =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJfaWQiOiI2OGNkMGYwYzZmMzAyMjAwMTUxMDgwY2YiLCJpYXQiOjE3NTgyNjkxOTYsImV4cCI6MTc1OTQ3ODc5Nn0.xf0TEkCa_mhgvLZfExPxfCBLOw_od57_07JO703YkXg";
const HOME_URL = "index.html"; // redirect after DELETE

// ======= DOM =======
const form = document.getElementById("productForm");
const saveBtn = document.getElementById("saveBtn");
const resetBtn = document.getElementById("resetBtn");
const delBtn = document.getElementById("deleteBtn");
const title = document.getElementById("formTitle");
const badge = document.getElementById("prodIdBadge");
const alertBox = document.getElementById("alertArea");
const preview = document.getElementById("preview");
const imageUrl = document.getElementById("imageUrl");

// helpers
const params = new URLSearchParams(location.search);
const editingId = params.get("id"); // if present => edit mode

function showAlert(message, type = "success") {
  alertBox.innerHTML = `
    <div class="alert alert-${type} alert-dismissible fade show" role="alert">
      ${message}
      <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
    </div>`;
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function setPreview(url) {
  if (url) {
    preview.src = url;
    preview.classList.remove("d-none");
  } else {
    preview.classList.add("d-none");
  }
}

// live preview
imageUrl.addEventListener("input", (e) => setPreview(e.target.value.trim()));

// ======= LOAD if editing =======
if (editingId) {
  title.textContent = "Modifica prodotto";
  badge.textContent = editingId;
  badge.classList.remove("d-none");
  delBtn.classList.remove("d-none");
  saveBtn.textContent = "Aggiorna";

  fetch(BASE_URL + editingId, {
    headers: { Authorization: "Bearer " + TOKEN },
  })
    .then((res) => {
      if (!res.ok) throw new Error("Impossibile caricare il prodotto.");
      return res.json();
    })
    .then((p) => {
      form.name.value = p.name || "";
      form.brand.value = p.brand || "";
      form.description.value = p.description || "";
      form.imageUrl.value = p.imageUrl || "";
      form.price.value = p.price ?? "";
      setPreview(p.imageUrl);
    })
    .catch((err) => showAlert(err.message, "danger"));
}

// ======= SAVE / UPDATE =======
form.addEventListener("submit", (e) => {
  e.preventDefault();

  if (!form.reportValidity()) {
    showAlert("Compila correttamente tutti i campi obbligatori.", "warning");
    return;
  }

  const product = {
    name: form.name.value.trim(),
    description: form.description.value.trim(),
    brand: form.brand.value.trim(),
    imageUrl: form.imageUrl.value.trim(),
    price: Number(form.price.value),
  };

  const method = editingId ? "PUT" : "POST";
  const url = editingId ? BASE_URL + editingId : BASE_URL;

  fetch(url, {
    method,
    headers: {
      Authorization: "Bearer " + TOKEN,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(product),
  })
    .then((res) => {
      if (!res.ok) throw new Error("Operazione non riuscita (HTTP " + res.status + ").");
      return res.json();
    })
    .then((saved) => {
      if (!editingId) {
        history.replaceState(null, "", "?id=" + saved._id);
        showAlert("Prodotto creato con successo. ID: <b>" + saved._id + "</b>");
        location.reload(); // enter edit mode
      } else {
        showAlert("Prodotto aggiornato correttamente.");
      }
    })
    .catch((err) => showAlert(err.message, "danger"));
});

// ======= RESET =======
resetBtn.addEventListener("click", () => {
  form.reset();
  setPreview("");
  showAlert("Campi ripristinati.", "secondary");
});

// ======= DELETE =======
delBtn.addEventListener("click", () => {
  if (!editingId) return;
  if (!confirm("Eliminare definitivamente questo prodotto?")) return;

  fetch(BASE_URL + editingId, {
    method: "DELETE",
    headers: { Authorization: "Bearer " + TOKEN },
  })
    .then((res) => {
      if (!res.ok) throw new Error("Eliminazione non riuscita.");
    })
    .then(() => {
      showAlert("Prodotto eliminato. Verrai reindirizzato…", "warning");
      setTimeout(() => (location.href = HOME_URL), 1200);
    })
    .catch((err) => showAlert(err.message, "danger"));
});
