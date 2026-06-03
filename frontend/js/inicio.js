const API = "http://localhost:3000/api";
const token = sessionStorage.getItem("token");
const nombre = sessionStorage.getItem("nombre");

if (!token) {
  window.location.href = "login.html";
}

document.getElementById("nombreUsuario").textContent = nombre || "Usuario";

function mostrarAlerta(mensaje, tipo) {
  document.getElementById("alerta").innerHTML = `
    <div class="alert alert-${tipo} alert-dismissible fade show">
      ${mensaje}
      <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    </div>
  `;
}

function cerrarSesion() {
  if (!confirm("¿Seguro que deseas cerrar sesión?")) return;
  sessionStorage.clear();
  window.location.href = "login.html";
}

function cargarInicio() {
  fetch(`${API}/inicio`, {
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
        throw new Error(data.mensaje || data.error || "Error al cargar inicio");
      }

      return data;
    })
    .then((data) => {
      if (!data) return;

      document.getElementById("spinner").classList.add("d-none");
      document.getElementById("contenido").classList.remove("d-none");

      document.getElementById("tituloBienvenida").textContent =
        `Bienvenido, ${nombre}`;

      document.getElementById("fechaHora").textContent =
        new Date(data.fecha).toLocaleDateString("es-MX", {
          weekday: "long",
          year: "numeric",
          month: "long",
          day: "numeric"
        });

      const contenedor = document.getElementById("tarjetasModulos");
      contenedor.innerHTML = "";

      data.modulos.forEach((modulo) => {
        contenedor.innerHTML += `
          <div class="col-md-4">
            <div class="card shadow-sm h-100">
              <div class="card-body">
                <h5 class="card-title fw-bold text-capitalize">${modulo}</h5>
                <a href="${modulo}.html" class="btn btn-primary btn-sm">Ir al módulo</a>
              </div>
            </div>
          </div>
        `;
      });

      if (data.resumen) {
        Object.keys(data.resumen).forEach((key) => {
          contenedor.innerHTML += `
            <div class="col-md-4">
              <div class="card border-primary shadow-sm h-100">
                <div class="card-body text-center">
                  <h1 class="display-4 fw-bold text-primary">${data.resumen[key]}</h1>
                  <p class="text-muted text-capitalize">${key.replace(/_/g, " ")}</p>
                </div>
              </div>
            </div>
          `;
        });
      }
    })
    .catch((error) => {
      document.getElementById("spinner").classList.add("d-none");
      mostrarAlerta(error.message || "Error al cargar. Verifica que el servidor esté corriendo.", "danger");
    });
}

cargarInicio();