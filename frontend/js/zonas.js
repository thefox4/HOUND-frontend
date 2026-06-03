const API = "http://localhost:3000/api/zonas";
const token = sessionStorage.getItem("token");
const nombreUsuario = sessionStorage.getItem("nombre");

let zonasOriginales = [];

if (!token) {
  window.location.href = "login.html";
}

const nombreUsuarioEl = document.getElementById("nombreUsuario");
const tablaBody = document.getElementById("tablaZonas");
const inputBuscar = document.getElementById("inputBuscar");
const contadorRegistros = document.getElementById("contadorRegistros");

if (nombreUsuarioEl) {
  nombreUsuarioEl.textContent = nombreUsuario || "Usuario";
}

function toggleProfileMenu() {
  const menu = document.getElementById("profileMenu");
  if (menu) {
    menu.classList.toggle("show");
  }
}

function cerrarSesion() {
  if (!confirm("¿Seguro que deseas cerrar sesión?")) return;
  sessionStorage.clear();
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

function manejar401(res) {
  if (res.status === 401) {
    sessionStorage.clear();
    window.location.href = "login.html";
    return true;
  }
  return false;
}

function obtenerClaseRiesgo(nivel) {
  const valor = (nivel || "").toLowerCase();

  if (valor === "alto") return "danger";
  if (valor === "medio") return "warning";
  if (valor === "bajo") return "success";
  return "secondary";
}

function renderizarTabla(registros) {
  if (!tablaBody) return;

  tablaBody.innerHTML = "";

  if (!registros.length) {
    tablaBody.innerHTML = `
      <tr>
        <td colspan="7" class="text-center py-4 text-muted">
          No se encontraron zonas registradas.
        </td>
      </tr>
    `;
    if (contadorRegistros) {
      contadorRegistros.textContent = "0 zonas";
    }
    return;
  }

  registros.forEach((zona) => {
    tablaBody.innerHTML += `
      <tr>
        <td>${zona.id ?? ""}</td>
        <td>${zona.nombre ?? ""}</td>
        <td>${zona.tipo_terreno ?? ""}</td>
        <td>
          <span class="badge text-bg-${obtenerClaseRiesgo(zona.nivel_riesgo)}">
            ${zona.nivel_riesgo ?? ""}
          </span>
        </td>
        <td>${zona.coordenadas ?? ""}</td>
        <td>${zona.descripcion ?? "Sin descripción"}</td>
        <td>
          <div class="d-flex gap-2 flex-wrap">
            <a href="zonas-editar.html?id=${zona.id}" class="btn btn-sm btn-warning">
              Editar
            </a>
            <button class="btn btn-sm btn-danger" onclick="eliminarZona(${zona.id})">
              Eliminar
            </button>
          </div>
        </td>
      </tr>
    `;
  });

  if (contadorRegistros) {
    contadorRegistros.textContent = `${registros.length} zona(s)`;
  }
}

function cargarZonas() {
  const spinner = document.getElementById("spinnerCarga");
  const contenedorTabla = document.getElementById("contenedorTabla");

  if (spinner) spinner.classList.remove("d-none");
  if (contenedorTabla) contenedorTabla.classList.add("d-none");

  fetch(API, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`
    }
  })
    .then(async (res) => {
      if (manejar401(res)) return null;

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.mensaje || data.error || "No se pudieron cargar las zonas");
      }

      return data;
    })
    .then((data) => {
      if (!data) return;

      zonasOriginales = Array.isArray(data) ? data : [];
      renderizarTabla(zonasOriginales);

      if (spinner) spinner.classList.add("d-none");
      if (contenedorTabla) contenedorTabla.classList.remove("d-none");
    })
    .catch((error) => {
      console.error(error);

      if (spinner) spinner.classList.add("d-none");
      if (contenedorTabla) contenedorTabla.classList.remove("d-none");

      mostrarAlerta(error.message || "Error al cargar las zonas.", "danger");
      renderizarTabla([]);
    });
}

function filtrarZonas() {
  const texto = (inputBuscar?.value || "").trim().toLowerCase();

  const filtradas = zonasOriginales.filter((zona) => {
    return (
      String(zona.id ?? "").toLowerCase().includes(texto) ||
      String(zona.nombre ?? "").toLowerCase().includes(texto) ||
      String(zona.tipo_terreno ?? "").toLowerCase().includes(texto) ||
      String(zona.nivel_riesgo ?? "").toLowerCase().includes(texto) ||
      String(zona.coordenadas ?? "").toLowerCase().includes(texto) ||
      String(zona.descripcion ?? "").toLowerCase().includes(texto)
    );
  });

  renderizarTabla(filtradas);
}

function eliminarZona(id) {
  if (!confirm("¿Seguro que deseas eliminar esta zona?")) return;

  fetch(`${API}/${id}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`
    }
  })
    .then(async (res) => {
      if (manejar401(res)) return null;

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.mensaje || data.error || "No se pudo eliminar la zona");
      }

      return data;
    })
    .then((data) => {
      if (!data) return;

      mostrarAlerta(data.mensaje || "Zona eliminada correctamente.", "success");
      cargarZonas();
    })
    .catch((error) => {
      console.error(error);
      mostrarAlerta(error.message || "Error al eliminar la zona.", "danger");
    });
}

if (inputBuscar) {
  inputBuscar.addEventListener("input", filtrarZonas);
}

window.addEventListener("click", function (e) {
  const menu = document.getElementById("profileMenu");
  const button = document.querySelector(".profile-btn");

  if (menu && button && !menu.contains(e.target) && !button.contains(e.target)) {
    menu.classList.remove("show");
  }
});

cargarZonas();