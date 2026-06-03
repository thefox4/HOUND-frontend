
function mostrarAlerta(mensaje, tipo) {
  document.getElementById('alerta').innerHTML = `
    <div class="alert alert-${tipo} alert-dismissible fade show">
      ${mensaje}
      <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    </div>`;
}

function verificarSesion() {
  const token = sessionStorage.getItem('token');
  if (!token) { window.location.href = 'login.html'; return null; }
  return token;
}

function manejar401() {
  sessionStorage.clear();
  window.location.href = 'login.html';
}

function cerrarSesion() {
  if (!confirm('¿Seguro que deseas cerrar sesión?')) return;
  sessionStorage.clear();
  window.location.href = 'login.html';
}

const API = 'http://localhost:3000/api';
const token = verificarSesion();
const nombre = sessionStorage.getItem('nombre');
if (document.getElementById('nombreUsuario')) document.getElementById('nombreUsuario').textContent = nombre || '';

let registros = [];

function cargarReportes() {
  fetch(`${API}/reportes`)
  .then(res => res.json())
  .then(data => {
    registros = data;
    document.getElementById('spinner').classList.add('d-none');
    document.getElementById('tablaContenedor').classList.remove('d-none');
    renderTabla(registros);
  })
  .catch(() => mostrarAlerta('Error al cargar reportes.', 'danger'));
}

function renderTabla(data) {
  const body = document.getElementById('tablaBody');
  if (!data.length) {
    body.innerHTML = '<tr><td colspan="7" class="text-center text-muted py-3">No hay registros</td></tr>';
    return;
  }
  const colorPrioridad = { alta: 'danger', media: 'warning text-dark', baja: 'secondary' };
  body.innerHTML = data.map(r => `
    <tr>
      <td>${r.id}</td>
      <td>${r.titulo}</td>
      <td>${r.fecha_generacion ? r.fecha_generacion.substring(0,10) : ''}</td>
      <td>${r.resumen.length > 40 ? r.resumen.substring(0,40) + '...' : r.resumen}</td>
      <td><span class="badge bg-${colorPrioridad[r.prioridad] || 'secondary'}">${r.prioridad}</span></td>
      <td>${r.mision_id}</td>
      <td>
        <a href="reportes-editar.html?id=${r.id}" class="btn btn-sm btn-outline-dark me-1">✏️ Editar</a>
        <button class="btn btn-sm btn-outline-danger" onclick="eliminar(${r.id})">🗑️ Eliminar</button>
      </td>
    </tr>`).join('');
}

function filtrar() {
  const q = document.getElementById('buscador').value.toLowerCase();
  renderTabla(registros.filter(r => r.titulo.toLowerCase().includes(q)));
}

function eliminar(id) {
  if (!confirm('¿Confirmas eliminar este reporte?')) return;
  fetch(`${API}/reportes/${id}`, {
    method: 'DELETE',
    headers: { 'Authorization': `Bearer ${token}` }
  })
  .then(res => { if (res.status === 401) { manejar401(); return null; } return res.json(); })
  .then(data => { if (!data) return; mostrarAlerta('Reporte eliminado correctamente.', 'success'); cargarReportes(); })
  .catch(() => mostrarAlerta('Error al eliminar.', 'danger'));
}

cargarReportes();
