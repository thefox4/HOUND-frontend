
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
if (!id) window.location.href = 'victimas.html';

function cargarVictima() {
  fetch(`${API}/victimas/${id}`)
  .then(res => res.json())
  .then(v => {
    document.getElementById('nombre').value = v.nombre;
    document.getElementById('edad').value = v.edad;
    document.getElementById('estado_salud').value = v.estado_salud;
    document.getElementById('ubicacion_detectada').value = v.ubicacion_detectada;
    document.getElementById('mision_id').value = v.mision_id;
  })
  .catch(() => mostrarAlerta('Error al cargar los datos.', 'danger'));
}

function actualizar() {
  const nombre = document.getElementById('nombre').value.trim();
  const edad = parseInt(document.getElementById('edad').value);
  const estado_salud = document.getElementById('estado_salud').value;
  const ubicacion_detectada = document.getElementById('ubicacion_detectada').value.trim();
  const mision_id = parseInt(document.getElementById('mision_id').value);
  const btn = document.getElementById('btnActualizar');

  if (!nombre || !edad || !estado_salud || !ubicacion_detectada || !mision_id) {
    mostrarAlerta('Todos los campos son obligatorios.', 'warning'); return;
  }

  btn.disabled = true; btn.textContent = 'Actualizando...';

  fetch(`${API}/victimas/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
    body: JSON.stringify({ nombre, edad, estado_salud, ubicacion_detectada, mision_id })
  })
  .then(res => { if (res.status === 401) { manejar401(); return null; } return res.json(); })
  .then(data => {
    if (!data) return;
    mostrarAlerta('Víctima actualizada correctamente. Redirigiendo...', 'success');
    setTimeout(() => { window.location.href = 'victimas.html'; }, 1500);
  })
  .catch(() => mostrarAlerta('Error al actualizar.', 'danger'))
  .finally(() => { btn.disabled = false; btn.textContent = 'Actualizar'; });
}

cargarVictima();
