const API = "http://localhost:3000/api/incidentes";
const token = sessionStorage.getItem("token");
const params = new URLSearchParams(window.location.search);
const id = params.get("id");

if (!token) {
  window.location.href = "login.html";
}

if (!id) {
  window.location.href = "incidentes.html";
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

function manejar401(res) {
  if (res.status === 401) {
    sessionStorage.clear();
    window.location.href = "login.html";
    return true;
  }
  return false;
}

function mostrarFormulario() {
  document.getElementById("spinnerCarga").classList.add("d-none");
  document.getElementById("contenedorFormulario").classList.remove("d-none");
}

function cargarIncidente() {
  fetch(`${API}/${id}`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`
    }
  })
    .then(async (res) => {
      if (manejar401(res)) return null;

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.mensaje || data.error || "No se pudo cargar el incidente");
      }

      return data;
    })
    .then((data) => {
      if (!data) return;

      document.getElementById("inputIdZona").value = data.id_zona ?? "";
      document.getElementById("inputTitulo").value = data.titulo ?? "";
      document.getElementById("inputDescripcion").value = data.descripcion ?? "";
      document.getElementById("inputEstado").value = data.estado ?? "";
      document.getElementById("inputUbicacion").value = data.ubicacion ?? "";

      if (data.fecha_incidente) {
        const fecha = new Date(data.fecha_incidente);
        const isoLocal = new Date(fecha.getTime() - fecha.getTimezoneOffset() * 60000)
          .toISOString()
          .slice(0, 16);
        document.getElementById("inputFecha").value = isoLocal;
      }

      mostrarFormulario();
    })
    .catch((error) => {
      console.error("Error al cargar incidente:", error);
      document.getElementById("spinnerCarga").classList.add("d-none");
      mostrarAlerta(error.message || "Error al cargar el incidente.", "danger");
    });
}

function actualizarIncidente() {
  const id_zona = document.getElementById("inputIdZona").value.trim();
  const titulo = document.getElementById("inputTitulo").value.trim();
  const descripcion = document.getElementById("inputDescripcion").value.trim();
  const estado = document.getElementById("inputEstado").value.trim();
  const fecha_incidente = document.getElementById("inputFecha").value;
  const ubicacion = document.getElementById("inputUbicacion").value.trim();
  const btn = document.getElementById("btnActualizar");

  if (!titulo || !descripcion || !estado) {
    mostrarAlerta("Título, descripción y estado son obligatorios.", "warning");
    return;
  }

  btn.disabled = true;
  btn.textContent = "Guardando...";

  fetch(`${API}/${id}`, {
    method: "PUT",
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
      if (manejar401(res)) return null;

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.mensaje || data.error || "No se pudo actualizar el incidente");
      }

      return data;
    })
    .then((data) => {
      if (!data) return;

      mostrarAlerta(data.mensaje || "Incidente actualizado correctamente.", "success");
      setTimeout(() => {
        window.location.href = "incidentes.html";
      }, 1200);
    })
    .catch((error) => {
      console.error("Error al actualizar incidente:", error);
      mostrarAlerta(error.message || "Error al actualizar el incidente.", "danger");
    })
    .finally(() => {
      btn.disabled = false;
      btn.textContent = "Guardar cambios";
    });
}

cargarIncidente();