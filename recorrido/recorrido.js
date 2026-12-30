/* Recorrido del paciente: agenda por WhatsApp → videoconsulta → pruebas virtuales → seguimiento.
   Todo sale de pintar(t): sin estado entre cuadros. Personas y datos ficticios. */
(() => {
  const raiz = document.getElementById('recorrido'); if (!raiz) return;
  const DUR = 18, INI = [0, 5.2, 9.2, 13.6], movil = matchMedia('(max-width: 600px)'), quieto = matchMedia('(prefers-reduced-motion: reduce)');
  const $ = s => raiz.querySelector(s), $$ = s => [...raiz.querySelectorAll(s)];
  const seg = (t, a, d) => Math.max(0, Math.min(1, (t - a) / d));
  const out = k => 1 - Math.pow(1 - k, 4), io = k => k * k * (3 - 2 * k);
  const ver = (e, si) => { e.style.visibility = si ? 'visible' : 'hidden'; };
  const chat = $('.rc-chat'), video = $('.rc-video'), pru = $('.rc-pruebas'), segui = $('.rc-seg');
  const burb = $$('.rc-b'), hoja = $('.rc-hoja'), hora = $('.rc-horas .el'), toque = $('.rc-toque'), lista = $('.rc-lista');
  const oks = $$('.rc-ok'), huesos = $$('.rc-hueso'), puntos = $$('.rc-punto'), notas = $$('.rc-n');
  const pasos = $$('.rc-paso'), avance = $('.rc-avance'), cab = $$('.rc-cabeza'), crono = $('.rc-nombre span'), pausa = $('.rc-pausa');
  pasos.forEach((p, i) => { const li = p.parentElement; const pon = () => { li.style.top = movil.matches ? 0 : i * 108 + 'px'; li.style.left = movil.matches ? i * 25 + '%' : 0; p.style.setProperty('--rc-x', -100 * i + '%'); }; pon(); movil.addEventListener('change', () => { pon(); pintar(t); }); });

  const globo = (e, t, a) => { const k = seg(t, a, .4); ver(e, k > 0); e.style.opacity = k; e.style.transform = `translateY(${(1 - out(k)) * 14}px) scale(${.92 + .08 * out(k)})`; };
  const TOQUES = [[1.95, 118, 196], [3.1, 194, 421], [5.0, 118, 395]];
  const SALTOS = [.3, 2.2, 3.7, 5.4, 9.4, 11.3, 13.8];

  function pintar(t) {
    const paso = INI.reduce((n, a, i) => (t >= a ? i : n), 0);
    pasos.forEach((p, i) => { p.classList.toggle('activo', i === paso); p.classList.toggle('hecho', i <= paso); i === paso ? p.setAttribute('aria-current', 'step') : p.removeAttribute('aria-current'); });
    const av = INI.slice(1).reduce((s, a) => s + io(seg(t, a, .6)), 0) / 3;
    avance.style.transform = movil.matches ? `scaleX(${av})` : `scaleY(${av})`;
    cab.forEach((c, i) => {
      let y = 0, q = 0;
      for (const s of SALTOS) { const u = t - s - i * .1; if (u > 0 && u < .5) y = -30 * 4 * (u / .5) * (1 - u / .5); if (u >= .5 && u < .75) q = Math.sin((u - .5) / .25 * Math.PI) * .16; }
      c.style.transform = `translateY(${y}px) scale(${1 + q}, ${1 - q})`;
    });

    // 1 · chat y elección de la hora
    ver(chat, t < 5.8);
    [.2, 1.0, 3.7, 4.4].forEach((a, i) => globo(burb[i], t, a));
    const h = out(seg(t, 2.2, .45)) - io(seg(t, 3.45, .3)); hoja.style.transform = `translateY(${(1 - h) * 110}%)`; ver(hoja, h > 0);
    hora.classList.toggle('si', t > 3.15);
    let op = 0; for (const [a, x, y] of TOQUES) { const u = seg(t, a, .4); if (u > 0 && u < 1) { op = 1 - u; toque.style.left = x + 'px'; toque.style.top = y + 'px'; toque.style.transform = `scale(${.5 + .7 * out(u)})`; } } toque.style.opacity = op;

    // 2 · la videollamada se abre desde el botón
    const v = io(seg(t, 5.2, .6)); ver(video, v > 0 && t < 9.8);
    video.style.clipPath = v < 1 ? `circle(${v * 640}px at 118px 395px)` : 'none';
    $('.rc-video > img').style.transform = `scale(${1.1 - .06 * seg(t, 5.2, 4.4)})`;
    crono.textContent = '0:0' + Math.floor(Math.max(0, Math.min(4, t - 5.2)));
    const yo = out(seg(t, 6.0, .5)), y = $('.rc-yo'); y.style.opacity = yo; y.style.transform = `translateY(${(1 - yo) * 30}px)`;

    // 3 · pruebas: osteomuscular en vivo y el resto se completa
    const p = out(seg(t, 9.2, .6)); ver(pru, p > 0 && t < 14.2); pru.style.transform = `translateY(${(1 - p) * 100}%)`;
    huesos.forEach((l, i) => { l.style.strokeDashoffset = 1 - io(seg(t, 9.8 + i * .06, .35)); l.style.opacity = t > 9.8 + i * .06 ? 1 : 0; });
    puntos.forEach((c, i) => c.setAttribute('r', 5 * out(seg(t, 9.75 + i * .05, .3))));
    const l = out(seg(t, 11.2, .5)); ver(lista, l > 0 && p > 0 && t < 14.2); lista.style.transform = `translateY(${(1 - l) * 110}%)`;
    oks.forEach((o, i) => { const k = out(seg(t, 11.7 + i * .2, .3)); o.style.transform = `scale(${k})`; });

    // 4 · recordatorios
    const s = out(seg(t, 13.6, .6)); ver(segui, s > 0); segui.style.transform = `translateY(${(1 - s) * 100}%)`;
    notas.forEach((n, i) => { const k = out(seg(t, 14.2 + i * .65, .45)); ver(n, k > 0 && s > 0); n.style.opacity = k; n.style.transform = `translateY(${(1 - k) * -26}px)`; });
    // vuelta al inicio
    $('.rc-pantalla').style.opacity = t > DUR - .35 ? 1 - seg(t, DUR - .35, .3) : seg(t, -.3, .3);
  }

  let t = 0, antes = 0, corre = false, visible = true;
  const cuadro = ahora => { if (!corre || !visible) return; t = (t + Math.min(.1, (ahora - antes) / 1000)) % DUR; antes = ahora; pintar(t); requestAnimationFrame(cuadro); };
  const arranca = () => { antes = performance.now(); requestAnimationFrame(cuadro); };
  const poner = si => { if (si === corre) return; corre = si; pausa.textContent = si ? 'Pausar' : 'Reproducir'; if (si && visible) arranca(); };
  pausa.addEventListener('click', () => poner(!corre));
  // Tocar un paso lo muestra: con la animación en pausa, ya terminado.
  const FIN = [4.95, 7.5, 13.2, 17.2];
  pasos.forEach((b, i) => b.addEventListener('click', () => { t = corre ? INI[i] : FIN[i]; pintar(t); }));
  new IntersectionObserver(([e]) => { const v = e.isIntersecting; if (v && !visible && corre) { visible = v; arranca(); } visible = v; }).observe(raiz);

  window.MOTION = { DURATION: DUR, ready: false, seek: x => { poner(false); t = x; pintar(x); } };
  pintar(quieto.matches ? (t = FIN[0]) : 0);
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => { window.MOTION.ready = true; if (!quieto.matches && !new URLSearchParams(location.search).has('clean')) poner(true); });
})();
