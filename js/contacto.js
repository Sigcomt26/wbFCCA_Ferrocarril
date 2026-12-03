/* =========================================================
   contacto.js → formulario de Contáctenos (FC-09)
   - Validación en vivo (al salir de cada campo y al enviar)
   - Tipo de consulta precargado desde la URL (?tipo=carga)
   - Contador de caracteres del mensaje
   - Verificación anti-spam simple (suma aleatoria)
   - Envío simulado → confirmación en pantalla
     (en producción: POST al API, correo al destinatario de A-14
      y registro en la bandeja de mensajes A-15)
   - Indicador “Abierto ahora / Cerrado” según la hora de Lima
   ========================================================= */
(function () {
  'use strict';

  const $ = (s) => document.querySelector(s);
  const form = $('#contactForm');
  if (!form) return;

  /* ---------- Reglas de validación por campo ---------- */
  const RULES = {
    cNombres:   (v) => v.trim().length >= 2 || 'Ingresa tus nombres.',
    cApellidos: (v) => v.trim().length >= 2 || 'Ingresa tus apellidos.',
    cCorreo:    (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || 'Ingresa un correo válido (ej. nombre@empresa.com).',
    cTelefono:  (v) => /^\+?[\d\s-]{7,15}$/.test(v.trim()) || 'Ingresa un teléfono válido (solo números, mínimo 7).',
    cTipo:      (v) => !!v || 'Selecciona el tipo de consulta.',
    cMensaje:   (v) => v.trim().length >= 10 || 'Cuéntanos tu consulta (mínimo 10 caracteres).'
  };

  /** Muestra u oculta el error de un campo; devuelve true si es válido */
  function check(id) {
    const el = document.getElementById(id);
    const field = el.closest('.field');
    const res = RULES[id](el.value);
    const ok = res === true;
    field.classList.toggle('is-error', !ok);
    field.classList.toggle('is-ok', ok && el.value.trim() !== '');
    field.querySelector('.field__err').textContent = ok ? '' : res;
    el.setAttribute('aria-invalid', !ok);
    return ok;
  }

  // Valida al salir del campo; si ya tenía error, revalida mientras escribe
  Object.keys(RULES).forEach((id) => {
    const el = document.getElementById(id);
    el.addEventListener('blur', () => check(id));
    el.addEventListener('input', () => { if (el.closest('.field').classList.contains('is-error')) check(id); });
    el.addEventListener('change', () => check(id));
  });

  // Teléfono: solo números, espacios, + y -
  $('#cTelefono').addEventListener('input', (e) => { e.target.value = e.target.value.replace(/[^\d\s+-]/g, ''); });

  // Contador de caracteres
  const msg = $('#cMensaje'), counter = $('#cCount');
  msg.addEventListener('input', () => { counter.textContent = msg.value.length; });

  // Tipo de consulta desde la URL (?tipo=carga desde Servicios Corporativos)
  const tipo = new URLSearchParams(location.search).get('tipo');
  if (tipo && $('#cTipo option[value="' + tipo + '"]')) $('#cTipo').value = tipo;

  /* ---------- Anti-spam: suma aleatoria ---------- */
  let capAnswer = 0;
  function newCaptcha() {
    const a = 1 + Math.floor(Math.random() * 8), b = 1 + Math.floor(Math.random() * 8);
    capAnswer = a + b;
    $('#capQ').textContent = a + ' + ' + b;
    $('#cCaptcha').value = '';
  }
  newCaptcha();
  function checkCaptcha() {
    const ok = parseInt($('#cCaptcha').value, 10) === capAnswer;
    $('.captcha').classList.toggle('is-error', !ok);
    $('.captcha').classList.toggle('is-ok', ok);
    $('#capErr').textContent = ok ? '' : 'Resultado incorrecto.';
    return ok;
  }
  $('#cCaptcha').addEventListener('input', (e) => {
    e.target.value = e.target.value.replace(/\D/g, '');
    if (e.target.value.length) checkCaptcha();
  });

  function checkPriv() {
    const ok = $('#cPriv').checked;
    $('#privErr').textContent = ok ? '' : 'Debes aceptar la Política de privacidad.';
    $('.check').classList.toggle('is-error', !ok);
    return ok;
  }
  $('#cPriv').addEventListener('change', checkPriv);

  /* ---------- Envío ---------- */
  const send = $('#cSend');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const results = Object.keys(RULES).map(check);
    const allOk = results.every(Boolean) & checkCaptcha() & checkPriv();
    if (!allOk) {
      // Lleva al primer campo con error
      const first = form.querySelector('.is-error input, .is-error select, .is-error textarea');
      if (first) first.focus();
      form.classList.remove('shake'); void form.offsetWidth; form.classList.add('shake');
      return;
    }
    // Simulación del envío (≈ 1.4 s)
    send.classList.add('is-loading');
    send.disabled = true;
    setTimeout(() => {
      $('#sentName').textContent = $('#cNombres').value.trim().split(' ')[0];
      form.hidden = true;
      const ok = $('#contactSent');
      ok.hidden = false;
      ok.focus();
      send.classList.remove('is-loading');
      send.disabled = false;
    }, 1400);
  });

  // Enviar otro mensaje: limpia el formulario
  $('#contactAgain').addEventListener('click', () => {
    form.reset();
    counter.textContent = '0';
    form.querySelectorAll('.is-ok, .is-error').forEach((el) => el.classList.remove('is-ok', 'is-error'));
    newCaptcha();
    $('#contactSent').hidden = true;
    form.hidden = false;
    $('#cNombres').focus();
  });

  /* ---------- Abierto / cerrado (Lun–Vie 8:30–17:30, hora de Lima) ---------- */
  const status = $('#openStatus');
  if (status) {
    const now = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Lima' }));
    const mins = now.getHours() * 60 + now.getMinutes();
    const open = now.getDay() >= 1 && now.getDay() <= 5 && mins >= 510 && mins < 1050;
    status.classList.add(open ? 'is-open' : 'is-closed');
    status.innerHTML = '<i></i>' + (open ? 'Abierto ahora · te atendemos hasta las 17:30' : 'Cerrado ahora · escríbenos y te respondemos el siguiente día hábil');
  }
})();
