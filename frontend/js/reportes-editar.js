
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

const params = new URLSearchParams(window.location.search);
const id = params.get('id');
if (!id) window.location.href = 'reportes.html';

function cargarReporte() {
  fetch(`${API}/reportes/${id}`)
  .then(res => res.json())
  .then(r => {
    document.getElementById('titulo').value = r.titulo;
    document.getElementById('fecha_generacion').value = r.fecha_generacion ? r.fecha_generacion.substring(0,10) : '';
    document.getElementById('resumen').value = r.resumen;
    document.getElementById('prioridad').value = r.prioridad;
    document.getElementById('mision_id').value = r.mision_id;
  })
  .catch(() => mostrarAlerta('Error al cargar los datos.', 'danger'));
}

function actualizar() {
  const titulo = document.getElementById('titulo').value.trim();
  const fecha_generacion = document.getElementById('fecha_generacion').value;
  const resumen = document.getElementById('resumen').value.trim();
  const prioridad = document.getElementById('prioridad').value;
  const mision_id = parseInt(document.getElementById('mision_id').value);
  const btn = document.getElementById('btnActualizar');

  if (!titulo || !fecha_generacion || !resumen || !prioridad || !mision_id) {
    mostrarAlerta('Todos los campos son obligatorios.', 'warning'); return;
  }

  btn.disabled = true; btn.textContent = 'Actualizando...';

  fetch(`${API}/reportes/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
    body: JSON.stringify({ titulo, fecha_generacion, resumen, prioridad, mision_id })
  })
  .then(res => { if (res.status === 401) { manejar401(); return null; } return res.json(); })
  .then(data => {
    if (!data) return;
    mostrarAlerta('Reporte actualizado correctamente. Redirigiendo...', 'success');
    setTimeout(() => { window.location.href = 'reportes.html'; }, 1500);
  })
  .catch(() => mostrarAlerta('Error al actualizar.', 'danger'))
  .finally(() => { btn.disabled = false; btn.textContent = 'Actualizar'; });
}

cargarReporte();
