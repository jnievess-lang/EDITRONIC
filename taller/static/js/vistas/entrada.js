// El formulario se valida y autentica en el servidor, no con claves de JavaScript.
const formulario = document.querySelector('#entrada');
const clave = document.querySelector('#clave');
const boton = document.querySelector('#ver-clave');
formulario.addEventListener('input', () => {
  document.querySelector('#error-clave').textContent = '';
});
boton.addEventListener('click', () => {
  const mostrar = clave.type === 'password';
  clave.type = mostrar ? 'text' : 'password';
  boton.setAttribute('aria-pressed', String(mostrar));
  boton.setAttribute('aria-label', mostrar ? 'Ocultar contraseña' : 'Mostrar contraseña');
  const iconos = new URL('../../assets/iconos/iconos.svg', import.meta.url);
  boton.innerHTML = `<svg class="icono" aria-hidden="true"><use href="${iconos}#${mostrar ? 'ojo-tachado' : 'ojo'}"/></svg>`;
});
const enviar = formulario.querySelector('button[type="submit"]');
const texto = enviar.textContent.trim();
enviar.setAttribute('aria-label', texto);
enviar.innerHTML = `<span class="rodante" style="--total: ${texto.length}" aria-hidden="true">${[...texto].map((letra, i) => `<span class="letra" style="--i: ${i}" data-letra="${letra}">${letra}</span>`).join('')}</span>`;
