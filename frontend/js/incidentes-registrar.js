const API = "http://localhost:3000/api/incidentes";
const token = sessionStorage.getItem("token");

if (!token) {
  window.location.href = "login.html";
}

function mostrarAlerta(mensaje, tipo = "info") {
  const alerta = document.getElementById("alerta");
  if (!alerta) return;

  alerta.innerHTML = `
    <div class="alert alert-${tipo} alert-dismissible fade show" role="alert">
      ${mensaje}
      <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    </div>
  `;
}

function registrarIncidente() {
  const id_zona = document.getElementById("inputIdZona").value.trim();
  const titulo = document.getElementById("inputTitulo").value.trim();
  const descripcion = document.getElementById("inputDescripcion").value.trim();
  const estado = document.getElementById("inputEstado").value.trim();
  const fecha_incidente = document.getElementById("inputFecha").value;
  const ubicacion = document.getElementById("inputUbicacion").value.trim();
  const btn = document.getElementById("btnGuardar");

  if (!titulo || !descripcion || !estado) {
    mostrarAlerta("Título, descripción y estado son obligatorios.", "warning");
    return;
  }

  btn.disabled = true;
  btn.textContent = "Guardando...";

  fetch(API, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({
      id_zona: id_zona ? Number(id_zona) : null,
      titulo,
      descripcion,
      estado,
      fecha_incidente: fecha_incidente ? new Date(fecha_incidente).toISOString().slice(0, 19).replace("T", " ") : null,
      ubicacion
    })
  })
    .then(async (res) => {
      if (res.status === 401) {
        sessionStorage.clear();
        window.location.href = "login.html";
        return null;
      }

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.mensaje || data.error || "No se pudo registrar el incidente");
      }

      return data;
    })
    .then((data) => {
      if (!data) return;

      mostrarAlerta(data.mensaje || "Incidente registrado correctamente.", "success");
      setTimeout(() => {
        window.location.href = "incidentes.html";
      }, 1200);
    })
    .catch((error) => {
      console.error("Error al registrar incidente:", error);
      mostrarAlerta(error.message || "Error al registrar el incidente.", "danger");
    })
    .finally(() => {
      btn.disabled = false;
      btn.textContent = "Guardar";
    });
}