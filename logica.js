const limpiar = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
export const emailValido = e => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
export const claveValida = c => c.length >= 8 && /[a-z]/i.test(c) && /\d/.test(c);
export function buscar(productos, { texto = '', marca = '', precioMax = 0 } = {}) {
  const t = limpiar(texto);
  return productos.filter(p =>
    (t.length < 3 || limpiar(p.nombre).includes(t) || limpiar(p.categoria).includes(t)) &&
    (!marca || p.marca === marca) && (!precioMax || p.precio <= precioMax));
}
export const sugerencias = (productos, texto) =>
  limpiar(texto).length < 3 ? [] : buscar(productos, { texto }).map(p => p.nombre);
export function cambiarCantidad(carrito, producto, cantidad) {
  const nuevo = { ...carrito };
  const final = Math.min(Math.floor(cantidad), producto.stock);
  if (final > 0) nuevo[producto.id] = final; else delete nuevo[producto.id];
  return nuevo;
}
export const agregar = (carrito, producto) =>
  cambiarCantidad(carrito, producto, (carrito[producto.id] || 0) + 1);
export const total = (carrito, productos) => Object.entries(carrito)
  .reduce((suma, [id, n]) => suma + productos.find(p => p.id === id).precio * n, 0);
