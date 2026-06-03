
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

function registrar() {
  const titulo = document.getElementById('titulo').value.trim();
  const fecha_generacion = document.getElementById('fecha_generacion').value;
  const resumen = document.getElementById('resumen').value.trim();
  const prioridad = document.getElementById('prioridad').value;
  const mision_id = parseInt(document.getElementById('mision_id').value);
  const btn = document.getElementById('btnGuardar');

  if (!titulo || !fecha_generacion || !resumen || !prioridad || !mision_id) {
    mostrarAlerta('Todos los campos son obligatorios.', 'warning'); return;
  }

  btn.disabled = true; btn.textContent = 'Guardando...';

  fetch(`${API}/reportes`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
    body: JSON.stringify({ titulo, fecha_generacion, resumen, prioridad, mision_id })
  })
  .then(res => { if (res.status === 401) { manejar401(); return null; } return res.json(); })
  .then(data => {
    if (!data) return;
    if (data.mensaje?.includes('obligatorio')) { mostrarAlerta(data.mensaje, 'danger'); return; }
    mostrarAlerta('Reporte creado correctamente. Redirigiendo...', 'success');
    setTimeout(() => { window.location.href = 'reportes.html'; }, 1500);
  })
  .catch(() => mostrarAlerta('Error al guardar.', 'danger'))
  .finally(() => { btn.disabled = false; btn.textContent = 'Guardar'; });
}
