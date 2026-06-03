const API = "http://localhost:3000/api/zonas";
const token = sessionStorage.getItem("token");
const nombre = sessionStorage.getItem("nombre");

if (!token) {
  window.location.href = "login.html";
}

document.getElementById("nombreUsuario").textContent = nombre || "Usuario";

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

function registrarZona() {
  const nombre = document.getElementById("inputNombre").value.trim();
  const tipo_terreno = document.getElementById("inputTipoTerreno").value.trim();
  const nivel_riesgo = document.getElementById("inputNivelRiesgo").value;
  const coordenadas = document.getElementById("inputCoordenadas").value.trim();
  const descripcion = document.getElementById("inputDescripcion").value.trim();
  const btn = document.getElementById("btnGuardar");

  if (!nombre || !tipo_terreno || !nivel_riesgo || !coordenadas) {
    mostrarAlerta("Nombre, tipo de terreno, nivel de riesgo y coordenadas son obligatorios.", "warning");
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
      nombre,
      tipo_terreno,
      nivel_riesgo,
      coordenadas,
      descripcion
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
        throw new Error(data.mensaje || data.error || "Error al registrar la zona");
      }

      return data;
    })
    .then((data) => {
      if (!data) return;
      mostrarAlerta(data.mensaje || "Zona registrada correctamente.", "success");
      setTimeout(() => {
        window.location.href = "zonas.html";
      }, 1200);
    })
    .catch((error) => {
      console.error(error);
      mostrarAlerta(error.message || "Error al conectar con el servidor.", "danger");
    })
    .finally(() => {
      btn.disabled = false;
      btn.textContent = "Guardar zona";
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