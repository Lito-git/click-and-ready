import test from 'node:test';
import assert from 'node:assert';
import * as L from '../logica.js';
import catalogo from '../catalogo.json' with { type: 'json' };

test('valida email y contraseña', () => {
  assert.ok(L.emailValido('ana@correo.cl'));
  assert.ok(!L.emailValido('ana'));
  assert.ok(L.claveValida('clave1234'));
  assert.ok(!L.claveValida('clave'));
});
test('busca, sugiere y filtra', () => {
  assert.equal(L.buscar(catalogo, { texto: 'lacteos' }).length, 2);
  assert.equal(L.buscar(catalogo, { marca: 'Colun', precioMax: 2000 }).length, 1);
  assert.equal(L.sugerencias(catalogo, 'le').length, 0);
  assert.equal(L.sugerencias(catalogo, 'lec').length, 1);
});
test('flujo principal del carrito', () => {
  const [leche, yogur] = catalogo;
  let carrito = L.agregar(L.agregar({}, leche), leche);
  assert.equal(L.total(carrito, catalogo), 2180);
  assert.deepEqual(L.agregar(carrito, yogur), carrito);
  assert.deepEqual(L.cambiarCantidad(carrito, leche, 0), {});
});
