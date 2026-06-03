const API = "http://localhost:3000/api/zonas";
const token = sessionStorage.getItem("token");
const nombreUsuario = sessionStorage.getItem("nombre");
const params = new URLSearchParams(window.location.search);
const id = params.get("id");

if (!token) {
  window.location.href = "login.html";
}

if (!id) {
  window.location.href = "zonas.html";
}

document.getElementById("nombreUsuario").textContent = nombreUsuario || "Usuario";

function toggleProfileMenu() {
  document.getElementById("profileMenu").classList.toggle("show");
}

function cerrarSesion() {
  if (!confirm("¿Seguro que deseas cerrar sesión?")) return;
  sessionStorage.clear();
  window.location.href = "login.html";
}

function mostrarAlerta(mensaje, tipo) {
  document.getElementById("alerta").innerHTML = `
    <div class="alert alert-${tipo} alert-dismissible fade show" role="alert">
      ${mensaje}
      <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    </div>
  `;
}

function cargarFecha() {
  document.getElementById("fechaHora").textContent =
    new Date().toLocaleString("es-MX", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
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

function cargarZona() {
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
        throw new Error(data.mensaje || data.error || "No se pudo cargar la zona");
      }

      return data;
    })
    .then((data) => {
      if (!data) return;

      document.getElementById("inputNombre").value = data.nombre || "";
      document.getElementById("inputTipoTerreno").value = data.tipo_terreno || "";
      document.getElementById("inputNivelRiesgo").value = data.nivel_riesgo || "";
      document.getElementById("inputCoordenadas").value = data.coordenadas || "";
      document.getElementById("inputDescripcion").value = data.descripcion || "";

      mostrarFormulario();
    })
    .catch((error) => {
      console.error(error);
      document.getElementById("spinnerCarga").classList.add("d-none");
      mostrarAlerta(error.message || "Error al cargar la zona.", "danger");
    });
}

function actualizarZona() {
  const nombre = document.getElementById("inputNombre").value.trim();
  const tipo_terreno = document.getElementById("inputTipoTerreno").value.trim();
  const nivel_riesgo = document.getElementById("inputNivelRiesgo").value;
  const coordenadas = document.getElementById("inputCoordenadas").value.trim();
  const descripcion = document.getElementById("inputDescripcion").value.trim();
  const btn = document.getElementById("btnActualizar");

  if (!nombre || !tipo_terreno || !nivel_riesgo || !coordenadas) {
    mostrarAlerta("Nombre, tipo de terreno, nivel de riesgo y coordenadas son obligatorios.", "warning");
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
      nombre,
      tipo_terreno,
      nivel_riesgo,
      coordenadas,
      descripcion
    })
  })
    .then(async (res) => {
      if (manejar401(res)) return null;

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.mensaje || data.error || "No se pudo actualizar la zona");
      }

      return data;
    })
    .then((data) => {
      if (!data) return;

      mostrarAlerta(data.mensaje || "Zona actualizada correctamente.", "success");

      setTimeout(() => {
        window.location.href = "zonas.html";
      }, 1200);
    })
    .catch((error) => {
      console.error(error);
      mostrarAlerta(error.message || "Error al actualizar la zona.", "danger");
    })
    .finally(() => {
      btn.disabled = false;
      btn.textContent = "Guardar cambios";
    });
}

window.addEventListener("click", function (e) {
  const menu = document.getElementById("profileMenu");
  const button = document.querySelector(".profile-btn");

  if (menu && button && !menu.contains(e.target) && !button.contains(e.target)) {
    menu.classList.remove("show");
  }
});

cargarFecha();
cargarZona();