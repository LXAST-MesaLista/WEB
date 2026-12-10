// MesaLista · marca <html> con la clase «js» (los botones que solo hacen falta
// sin JavaScript se ocultan). Se carga en <head>, antes de pintar la página.
// El diseño tiene un solo tema, el claro.
(function () {
  var raiz = document.documentElement;
  raiz.classList.add('js');
  raiz.setAttribute('data-bs-theme', 'light');
})();
