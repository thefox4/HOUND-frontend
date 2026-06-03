const API = "http://localhost:3000/api/incidentes";
const token = sessionStorage.getItem("token");

let incidentesOriginales = [];

if (!token) {
  window.location.href = "login.html";
}

const tablaBody = document.getElementById("tablaRegistros");
const inputBuscar = document.getElementById("inputBuscar");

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

function renderizarTabla(registros) {
  if (!tablaBody) return;

  tablaBody.innerHTML = "";

  if (!registros || registros.length === 0) {
    tablaBody.innerHTML = `
      <tr>
        <td colspan="5" class="text-center text-muted py-4">
          No hay incidentes registrados.
        </td>
      </tr>
    `;
    return;
  }

  registros.forEach((item) => {
    tablaBody.innerHTML += `
      <tr>
        <td>${item.id ?? ""}</td>
        <td>${item.titulo ?? ""}</td>
        <td>${item.descripcion ?? ""}</td>
        <td>${item.estado ?? ""}</td>
        <td>
          <div class="d-flex gap-2 flex-wrap">
            <a href="incidentes-editar.html?id=${item.id}" class="btn btn-sm btn-warning">
              Editar
            </a>
            <button class="btn btn-sm btn-danger" onclick="eliminarIncidente(${item.id})">
              Eliminar
            </button>
          </div>
        </td>
      </tr>
    `;
  });
}

function cargarIncidentes() {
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
      if (res.status === 401) {
        sessionStorage.clear();
        window.location.href = "login.html";
        return null;
      }

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.mensaje || data.error || "Error al cargar incidentes");
      }

      return data;
    })
    .then((data) => {
      if (!data) return;

      incidentesOriginales = Array.isArray(data) ? data : [];
      renderizarTabla(incidentesOriginales);

      if (spinner) spinner.classList.add("d-none");
      if (contenedorTabla) contenedorTabla.classList.remove("d-none");
    })
    .catch((error) => {
      console.error("Error en incidentes:", error);

      if (spinner) spinner.classList.add("d-none");
      if (contenedorTabla) contenedorTabla.classList.remove("d-none");

      mostrarAlerta(error.message || "No se pudieron cargar los incidentes", "danger");
      renderizarTabla([]);
    });
}

function filtrarIncidentes() {
  const texto = (inputBuscar?.value || "").trim().toLowerCase();

  const filtrados = incidentesOriginales.filter((item) => {
    return (
      String(item.id ?? "").toLowerCase().includes(texto) ||
      String(item.titulo ?? "").toLowerCase().includes(texto) ||
      String(item.descripcion ?? "").toLowerCase().includes(texto) ||
      String(item.estado ?? "").toLowerCase().includes(texto)
    );
  });

  renderizarTabla(filtrados);
}

function eliminarIncidente(id) {
  if (!confirm("¿Seguro que deseas eliminar este incidente?")) return;

  fetch(`${API}/${id}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`
    }
  })
    .then(async (res) => {
      if (res.status === 401) {
        sessionStorage.clear();
        window.location.href = "login.html";
        return null;
      }

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.mensaje || data.error || "No se pudo eliminar el incidente");
      }

      return data;
    })
    .then((data) => {
      if (!data) return;

      mostrarAlerta(data.mensaje || "Incidente eliminado correctamente.", "success");
      cargarIncidentes();
    })
    .catch((error) => {
      console.error("Error al eliminar incidente:", error);
      mostrarAlerta(error.message || "Error al eliminar el incidente.", "danger");
    });
}

if (inputBuscar) {
  inputBuscar.addEventListener("input", filtrarIncidentes);
}

cargarIncidentes();