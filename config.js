const ENTORNOS = {
  staging: { recuperarClave: true, filtros: true },
  produccion: { recuperarClave: false, filtros: true }
};
export const TOGGLES = ENTORNOS.staging;
