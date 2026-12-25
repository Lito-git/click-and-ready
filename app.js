import * as L from './logica.js';
import { TOGGLES } from './config.js';

const $ = id => document.getElementById(id);
const leer = k => JSON.parse(sessionStorage.getItem(k) || '{}');
const guardar = (k, v) => sessionStorage.setItem(k, JSON.stringify(v));
const avisar = t => $('mensaje').textContent = t;
const productos = await (await fetch('catalogo.json')).json();

async function cifrar(t) {
  const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t));
  return [...new Uint8Array(h)].join('-');
}
function elemento(texto, ...hijos) {
  const li = document.createElement('li');
  li.append(texto, ...hijos);
  return li;
}
function boton(texto, accion, inactivo = false) {
  const b = document.createElement('button');
  b.textContent = texto; b.onclick = accion; b.disabled = inactivo;
  return b;
}
function actualizar(carrito) { guardar('carrito', carrito); pintar(); }

function pintar() {
  const dentro = !!sessionStorage.getItem('sesion');
  $('tienda').hidden = !dentro; $('acceso').hidden = dentro;
  const lista = L.buscar(productos, { texto: $('texto').value, marca: $('marca').value, precioMax: Number($('precio').value) });
  $('resultados').replaceChildren(...lista.map(p => elemento(`${p.nombre} - ${p.marca} - $${p.precio} `,
    boton(p.stock ? 'Agregar' : 'Sin stock', () => actualizar(L.agregar(leer('carrito'), p)), !p.stock))));
  if (!lista.length) $('resultados').append(elemento('No hay resultados'));
  const carrito = leer('carrito');
  $('carrito').replaceChildren(...Object.entries(carrito).map(([id, n]) => {
    const p = productos.find(x => x.id === id);
    const cantidad = Object.assign(document.createElement('input'), { type: 'number', min: 0, max: p.stock, value: n });
    cantidad.onchange = () => actualizar(L.cambiarCantidad(carrito, p, Number(cantidad.value)));
    return elemento(`${p.nombre} `, cantidad, boton('Eliminar', () => actualizar(L.cambiarCantidad(carrito, p, 0))));
  }));
  $('total').textContent = `Total: $${L.total(carrito, productos)}`;
}

$('registrar').onclick = async () => {
  const email = $('email').value, clave = $('clave').value, usuarios = leer('usuarios');
  if (!L.emailValido(email)) return avisar('Email no válido');
  if (!L.claveValida(clave)) return avisar('Mínimo 8 caracteres, con letras y números');
  if (usuarios[email]) return avisar('El email ya está registrado');
  usuarios[email] = await cifrar(clave); guardar('usuarios', usuarios);
  avisar('Registro exitoso');
};
$('entrar').onclick = async () => {
  if (leer('usuarios')[$('email').value] !== await cifrar($('clave').value)) return avisar('Credenciales incorrectas');
  sessionStorage.setItem('sesion', $('email').value); avisar(''); pintar();
};
$('salir').onclick = () => { sessionStorage.removeItem('sesion'); pintar(); };
$('recuperar').onclick = () => avisar(L.emailValido($('email').value)
  ? 'Envío de recuperación simulado' : 'Ingrese un email válido');
$('recuperar').hidden = !TOGGLES.recuperarClave;
$('filtros').hidden = !TOGGLES.filtros;
[...new Set(productos.map(p => p.marca))].forEach(m => $('marca').add(new Option(m)));
$('texto').oninput = () => {
  $('opciones').replaceChildren(...L.sugerencias(productos, $('texto').value).map(n => new Option(n)));
  pintar();
};
$('marca').onchange = $('precio').oninput = pintar;
pintar();
