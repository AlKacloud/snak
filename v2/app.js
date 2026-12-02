/* Snak v2 · собственный код страницы (3D-значки живут отдельно, в marks.js).
   Движок scrollcraft.js не трогаем. Здесь:
   1) переключатель языка EN / ES;
   2) щит над домом в сцене приватности (рисуется от прокрутки);
   3) фирменный приём: солнце-ползунок в сцене энергии;
   4) короткий ролик с навесом в ленте сценариев;
   5) форма записи на аудит.
   Все сцены читают прогресс своей секции сами, по getBoundingClientRect,
   поэтому не зависят от внутренностей движка. */
(function () {
  'use strict';

  // Куда уходит заявка. Пока пусто: страница честно говорит, что форма
  // ещё не подключена. Номер WhatsApp в международном формате без «+», почта — обычной строкой.
  var CONTACT = { whatsapp: '34605250033', email: '' };   // номер владельца, 02.12.2026

  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------ */
  /* 1. Тексты                                                           */
  /* ------------------------------------------------------------------ */
  var T = {
    en: {
      'title': 'Snak · Five technologies for the villa you already own',
      'desc': 'Snak turns the villa you live in into a private smart home, without the cloud and without builders. Turnkey from 14 days, with a local AI concierge.',
      'cta': 'Book a home audit',
      'hero.h': 'The house you already own, finally awake.',
      'hero.p': 'Snak turns the villa you live in into a private smart home, without the cloud and without builders.',
      'hero.later': 'Five technologies came on with the light. Here they are, one at a time.',
      'v.h': 'Your data never leaves the house.',
      'z.h': 'No renovation. Your walls stay as they are.',
      'cl.inc': 'Every Snak home includes',
      'priv.1': 'Most smart homes report to a server you will never see.',
      'priv.2': 'Snak keeps the brain inside the house.',
      'priv.3': 'Away from home, you reach it through your own encrypted VPN. Cameras record to a drive in your utility room.',
      'priv.4': 'If the internet goes down, the house keeps working.',
      'cur.h': 'Sunset closes the curtains for you.',
      'cur.p': 'The light settles at the level you like, and the bedroom is ready before you are.',
      'reno.h': 'No renovation. Your walls stay as they are.',
      'reno.p': 'Small wireless modules fit behind the switches you already have. Nobody chases cables through your walls or moves into your house for months.',
      'reno.s1': 'Audit', 'reno.s2': 'Plan and quote', 'reno.s3': 'Installation', 'reno.s4': 'Handover',
      'reno.from': 'From', 'reno.days': 'days, turnkey',
      'reno.before': 'The usual way', 'reno.after': 'The Snak way',
      'en.h': 'Your roof, your car and your pool, on one schedule.',
      'en.p': 'The house learns when your panels produce the most and moves the heavy jobs into those hours: charging the car and heating the pool.',
      'en.hint': 'Drag the sun to move through the day.',
      'en.n.solar': 'Solar panels', 'en.n.grid': 'Grid', 'en.n.home': 'House',
      'en.n.ev': 'Car charger', 'en.n.pool': 'Pool heating',
      'en.l.ev': 'Car charging', 'en.l.pool': 'Pool heating', 'en.l.sun': 'Sun on the panels', 'en.l.old': 'Usual time',
      'en.sky': 'Hour of the day',
      'st.before': 'Usually the car charges after work and the pool heats in the evening, both from the grid.',
      'st.night': 'Night. The heavy jobs were done in daylight.',
      'st.morning': 'Morning. The panels are waking up.',
      'st.midday': 'Midday. The sun charges the car and warms the pool.',
      'st.afternoon': 'Afternoon. The car is charged and the pool is warm.',
      'st.evening': 'Evening. The sun is gone, and so are the big jobs.',
      'con.h': 'A concierge that lives in the house.',
      'con.p': 'Talk to it like a person. It runs on a local AI, so it works offline and keeps what it hears to itself.',
      'con.1': 'Movie night.',
      'con.2': 'Closing the curtains. Lights at twenty percent. Enjoy the film.',
      'con.3': 'Did I leave the garage open?',
      'con.4': 'It closed at 18:42, right after you parked.',
      'con.5': 'Who else hears this?',
      'con.6': 'Only you. I live in a small box in your utility room, not in a data center.',
      'sc.h': 'Real people on call, and routines for everything else.',
      'sc.p': 'Support answers day and night. If you can describe a routine, we can automate it. A few we set up most often:',
      'sc.rain.h': 'Rain starts', 'sc.rain.p': 'The awning rolls in before the cushions get wet.',
      'sc.leak.h': 'A drop under the sink', 'sc.leak.p': 'The water valve closes and your phone gets one calm message.',
      'sc.away.h': 'A week away', 'sc.away.p': 'Lights come and go as if someone is home.',
      'sc.sun.h': 'Morning', 'sc.sun.p': 'The curtains open slowly with the daylight, ten minutes before your alarm.',
      'sc.heat.h': 'A heatwave', 'sc.heat.p': 'The shades come down before noon, so the air conditioning is not fighting the sun all afternoon.',
      'sc.garden.h': 'Rain in the forecast', 'sc.garden.p': 'The garden skips tonight’s watering.',
      'sc.night.h': '3 a.m., a glass of water', 'sc.night.p': 'A low line of light shows the way. Nothing else in the house wakes up.',
      'cl.h': 'Let’s walk through your house.',
      'cl.p': 'On the audit we look at what you already have and show you what Snak would change, before any work starts.',
      'cl.f1': 'Support from real people, 24/7', 'cl.f2': 'Your data stays in the house', 'cl.f3': 'Turnkey from 14 days',
      'f.name': 'Name', 'f.phone': 'Phone or WhatsApp', 'f.area': 'Area or urbanization',
      'f.need': 'Please add your name and a phone number.',
      'f.wa': 'WhatsApp is opening with your request. Press send there and we will reply.',
      'f.mail': 'Your mail app is opening with your request. Press send there and we will reply.',
      'f.off': 'Booking opens soon. This form is not connected yet, so nothing was sent.',
      'f.msg': 'Hello Snak, I would like to book a home audit. [web v2]',
      'foot': 'Private smart homes for existing villas. Madrid.'
    },
    es: {
      'title': 'Snak · Cinco tecnologías para la villa que ya tienes',
      'desc': 'Snak convierte la villa en la que vives en una casa inteligente privada, sin nube y sin obras. Llave en mano desde 14 días, con un conserje de IA local.',
      'cta': 'Reserva tu auditoría',
      'hero.h': 'La casa que ya tienes, por fin despierta.',
      'hero.p': 'Snak convierte la villa en la que vives en una casa inteligente privada, sin nube y sin obras.',
      'hero.later': 'Con la luz se encendieron cinco tecnologías. Aquí están, una por una.',
      'v.h': 'Tus datos no salen de casa.',
      'z.h': 'Sin obras. Tus paredes se quedan como están.',
      'cl.inc': 'Toda casa Snak incluye',
      'priv.1': 'Casi todas las casas inteligentes envían datos a un servidor que nunca verás.',
      'priv.2': 'Snak deja el cerebro dentro de casa.',
      'priv.3': 'Fuera de casa entras por tu propia VPN cifrada. Las cámaras graban en un disco de tu cuarto técnico.',
      'priv.4': 'Si se cae internet, la casa sigue funcionando.',
      'cur.h': 'Al atardecer, las cortinas se cierran solas.',
      'cur.p': 'La luz baja hasta el nivel que te gusta y el dormitorio está listo antes que tú.',
      'reno.h': 'Sin obras. Tus paredes se quedan como están.',
      'reno.p': 'Pequeños módulos inalámbricos van detrás de los interruptores que ya tienes. Nadie abre rozas ni se instala en tu casa durante meses.',
      'reno.s1': 'Auditoría', 'reno.s2': 'Plan y presupuesto', 'reno.s3': 'Instalación', 'reno.s4': 'Entrega',
      'reno.from': 'Desde', 'reno.days': 'días, llave en mano',
      'reno.before': 'Lo habitual', 'reno.after': 'Con Snak',
      'en.h': 'Tu tejado, tu coche y tu piscina, con un solo horario.',
      'en.p': 'La casa aprende a qué horas producen más tus placas y mueve ahí lo que más consume: cargar el coche y calentar la piscina.',
      'en.hint': 'Arrastra el sol para recorrer el día.',
      'en.n.solar': 'Placas solares', 'en.n.grid': 'Red', 'en.n.home': 'Casa',
      'en.n.ev': 'Cargador', 'en.n.pool': 'Piscina',
      'en.l.ev': 'Carga del coche', 'en.l.pool': 'Calentar la piscina', 'en.l.sun': 'Sol en las placas', 'en.l.old': 'Horario habitual',
      'en.sky': 'Hora del día',
      'st.before': 'Lo normal: el coche se carga al volver del trabajo y la piscina se calienta por la tarde, todo con la red.',
      'st.night': 'Noche. Lo que más consume ya se hizo con sol.',
      'st.morning': 'Mañana. Las placas empiezan a producir.',
      'st.midday': 'Mediodía. El sol carga el coche y calienta la piscina.',
      'st.afternoon': 'Tarde. El coche está cargado y la piscina, templada.',
      'st.evening': 'Anochece. Se fue el sol, y las tareas grandes ya están hechas.',
      'con.h': 'Un conserje que vive en tu casa.',
      'con.p': 'Háblale como a una persona. Funciona con una IA local: sin internet también responde, y lo que oye no sale de casa.',
      'con.1': 'Noche de cine.',
      'con.2': 'Cierro las cortinas. Luces al veinte por ciento. Que disfrutes la película.',
      'con.3': '¿Me he dejado el garaje abierto?',
      'con.4': 'Se cerró a las 18:42, justo después de aparcar.',
      'con.5': '¿Quién más escucha esto?',
      'con.6': 'Solo tú. Vivo en una cajita de tu cuarto técnico, no en un centro de datos.',
      'sc.h': 'Personas reales de guardia y rutinas para todo lo demás.',
      'sc.p': 'El soporte responde de día y de noche. Si puedes describir una rutina, la automatizamos. Estas son las que más montamos:',
      'sc.rain.h': 'Empieza a llover', 'sc.rain.p': 'El toldo se recoge antes de que se mojen los cojines.',
      'sc.leak.h': 'Una gota bajo el fregadero', 'sc.leak.p': 'Se cierra la llave del agua y te llega un solo aviso, tranquilo.',
      'sc.away.h': 'Una semana fuera', 'sc.away.p': 'Las luces se encienden y se apagan como si hubiera alguien.',
      'sc.sun.h': 'Por la mañana', 'sc.sun.p': 'Las cortinas se abren despacio con la luz, diez minutos antes del despertador.',
      'sc.heat.h': 'Ola de calor', 'sc.heat.p': 'Los toldos bajan antes del mediodía y el aire acondicionado no pelea con el sol toda la tarde.',
      'sc.garden.h': 'Lluvia en la previsión', 'sc.garden.p': 'El jardín se salta el riego de esta noche.',
      'sc.night.h': 'Las 3 de la mañana, un vaso de agua', 'sc.night.p': 'Una línea de luz baja marca el camino. El resto de la casa sigue dormida.',
      'cl.h': 'Recorramos juntos tu casa.',
      'cl.p': 'En la auditoría vemos lo que ya tienes y te enseñamos qué cambiaría Snak, antes de empezar ninguna obra.',
      'cl.f1': 'Soporte de personas reales, 24/7', 'cl.f2': 'Tus datos se quedan en casa', 'cl.f3': 'Llave en mano desde 14 días',
      'f.name': 'Nombre', 'f.phone': 'Teléfono o WhatsApp', 'f.area': 'Zona o urbanización',
      'f.need': 'Escribe tu nombre y un teléfono, por favor.',
      'f.wa': 'Se abre WhatsApp con tu solicitud. Pulsa enviar allí y te respondemos.',
      'f.mail': 'Se abre tu correo con la solicitud. Pulsa enviar allí y te respondemos.',
      'f.off': 'Las reservas abren pronto. El formulario aún no está conectado, así que no se ha enviado nada.',
      'f.msg': 'Hola Snak, quiero reservar una auditoría de mi casa. [web v2]',
      'foot': 'Casas inteligentes y privadas para villas ya construidas. Madrid.'
    }
  };

  var lang = pickLang();
  var sc = null;            // экземпляр движка, нужен для пересборки разбитого на слова текста
  var statusKey = null;     // текущая строка состояния в сцене энергии

  function pickLang() {
    var q = new URLSearchParams(location.search).get('lang');
    if (q === 'en' || q === 'es') return q;
    try { var s = localStorage.getItem('snak-lang'); if (s === 'en' || s === 'es') return s; } catch (e) {}
    return /^es\b/i.test(navigator.language || '') ? 'es' : 'en';
  }
  function t(key) { return (T[lang] && T[lang][key]) || T.en[key] || ''; }

  function applyLang() {
    document.documentElement.lang = lang;
    document.title = t('title');
    var d = document.querySelector('meta[name="description"]');
    if (d) d.setAttribute('content', t('desc'));
    var els = document.querySelectorAll('[data-i18n]');
    for (var i = 0; i < els.length; i++) els[i].textContent = t(els[i].getAttribute('data-i18n'));
    var sky = document.querySelector('.sun');
    if (sky) sky.setAttribute('aria-label', t('en.sky'));
    var btns = document.querySelectorAll('[data-lang]');
    for (var b = 0; b < btns.length; b++) btns[b].setAttribute('aria-pressed', String(btns[b].getAttribute('data-lang') === lang));
    if (statusKey) setStatus(statusKey, true);
  }

  // Текст, разбитый движком на слова, после смены языка нужно разбить заново.
  function resplit() {
    if (!sc || !sc.acts) return;
    sc.acts.forEach(function (a) {
      (a.cues || []).forEach(function (q) { if (q.kinetic) { q.el.__scSplit = null; q.units = null; } });
    });
    // движок перерисовывает подписи, только когда меняется прокрутка: подталкиваем его вручную
    if (sc.layout) sc.layout();
    window.dispatchEvent(new Event('scroll'));
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-lang]');
    if (!b) return;
    var next = b.getAttribute('data-lang');
    if (next === lang) return;
    lang = next;
    try { localStorage.setItem('snak-lang', lang); } catch (err) {}
    var u = new URL(location.href); u.searchParams.set('lang', lang);
    history.replaceState(null, '', u);
    applyLang();
    resplit();
  });

  /* Какую версию видео грузить. Движок берёт вертикальную телефонную версию
     на любом сенсорном экране и на любом окне уже 860px, то есть и на iPad,
     и на телефоне, повёрнутом горизонтально. Вертикальная версия хороша только
     на телефоне в портретном положении, поэтому в остальных случаях подставляем
     в её атрибут горизонтальную 1080p. Клипы грузятся лениво, при подходе к сцене,
     так что выбор обновляется и после поворота экрана. */
  var phoneMQ = matchMedia('(max-width: 599px) and (orientation: portrait)');
  function chooseClips() {
    var portraitPhone = phoneMQ.matches;
    var vids = document.querySelectorAll('video[data-sc-scrub]');
    for (var i = 0; i < vids.length; i++) {
      var v = vids[i];
      if (!v.hasAttribute('data-m')) v.setAttribute('data-m', v.getAttribute('data-sc-src-mobile') || '');
      var m = v.getAttribute('data-m');
      v.setAttribute('data-sc-src-mobile', portraitPhone && m ? m : v.getAttribute('data-sc-src'));
    }
  }
  chooseClips();
  addEventListener('resize', chooseClips, { passive: true });
  if (phoneMQ.addEventListener) phoneMQ.addEventListener('change', chooseClips);

  applyLang();
  sc = window.ScrollCraft ? window.ScrollCraft.mount(document.body) : null;

  /* ------------------------------------------------------------------ */
  /* Общее: прогресс закреплённой секции 0..1                             */
  /* ------------------------------------------------------------------ */
  function pinProgress(section) {
    var r = section.getBoundingClientRect();
    var travel = r.height - innerHeight;
    if (travel <= 0) return r.top <= 0 ? 1 : 0;
    return Math.min(1, Math.max(0, -r.top / travel));
  }
  function onScreen(section) {
    var r = section.getBoundingClientRect();
    return r.bottom > 0 && r.top < innerHeight;
  }
  function smooth(a, b, x) {
    var k = Math.min(1, Math.max(0, (x - a) / (b - a)));
    return k * k * (3 - 2 * k);
  }
  var SVGNS = 'http://www.w3.org/2000/svg';

  /* ------------------------------------------------------------------ */
  /* 2. Щит приватности                                                   */
  /* Сначала точки-данные уходят из дома вверх, «в облако». По мере       */
  /* прокрутки над домом смыкается купол, и точки остаются под ним.       */
  /* ------------------------------------------------------------------ */
  var privacy = document.querySelector('.act-privacy');
  var shield = document.querySelector('.shield');
  var packets = [];
  if (privacy && shield) {
    var g = shield.querySelector('.packets');
    var cloud = document.createElementNS(SVGNS, 'path');
    cloud.setAttribute('d', 'M748 92a26 26 0 0 1 46-14a21 21 0 0 1 35 16a16 16 0 0 1-5 32h-72a18 18 0 0 1-4-34z');
    cloud.setAttribute('class', 'shield__cloud');
    cloud.setAttribute('fill', 'none');
    cloud.setAttribute('stroke', 'rgba(243,235,224,0.55)');
    cloud.setAttribute('stroke-width', '2');
    shield.appendChild(cloud);
    for (var i = 0; i < 18; i++) {
      var c = document.createElementNS(SVGNS, 'circle');
      c.setAttribute('r', (2.4 + Math.random() * 2.6).toFixed(1));
      g.appendChild(c);
      packets.push({ el: c, x: 0, y: 0, v: 0, life: 0, spawn: true });
    }
  }
  function domeY(x) {
    var u = (x - 780) / 700;                     // купол: центр 780, основание 640, радиусы 700 × 600
    return 640 - 600 * Math.sqrt(Math.max(0, 1 - u * u));
  }
  function tickPrivacy(dt) {
    var p = pinProgress(privacy);
    var draw = smooth(0.2, 0.52, p);
    var fill = smooth(0.46, 0.72, p);
    shield.style.setProperty('--draw', draw.toFixed(3));
    shield.style.setProperty('--fill', fill.toFixed(3));
    var cloud = shield.querySelector('.shield__cloud');
    if (cloud) cloud.style.opacity = (1 - draw).toFixed(3);
    if (reduce) { for (var r = 0; r < packets.length; r++) packets[r].el.style.opacity = '0'; return; }
    var closed = draw > 0.92;
    for (var k = 0; k < packets.length; k++) {
      var q = packets[k];
      if (q.spawn) {
        q.x = 470 + Math.random() * 640; q.y = 380 + Math.random() * 160;
        q.v = 90 + Math.random() * 130; q.spawn = false; q.life = 0;
      }
      q.life += dt;
      // до замыкания щита точки летят к облаку и наклоняются к нему
      if (!closed) { q.x += (790 - q.x) * 0.9 * dt; }
      q.y -= q.v * dt;
      var limit = closed ? domeY(q.x) + 14 : 110;
      var op = Math.min(1, q.life * 3);
      if (q.y < limit + 60) op *= Math.max(0, (q.y - limit) / 60);
      if (q.y <= limit) q.spawn = true;
      q.el.setAttribute('cx', q.x.toFixed(1));
      q.el.setAttribute('cy', q.y.toFixed(1));
      q.el.style.opacity = (op * 0.9).toFixed(3);
    }
  }

  /* ------------------------------------------------------------------ */
  /* 3. Энергия: солнце-ползунок                                          */
  /* Прокрутка ведёт солнце от утра к вечеру; перетаскивание солнца       */
  /* перехватывает управление. Кто двигал последним, тот и ведёт.         */
  /* Цифр экономии нет намеренно: подтверждённых данных нет.              */
  /* ------------------------------------------------------------------ */
  function DX(h) { return 20 + h * (560 / 24); }   // ось часов на графике
  // Окна нагрузки: «как обычно» → «как планирует дом».
  var EV_OLD = [19, 23.5], EV_NEW = [10.5, 15];
  var POOL_OLD = [17.5, 21.5], POOL_NEW = [12, 16.5];
  var energy = document.querySelector('[data-chapter="sunshift"]');
  var E = null;
  if (energy) {
    E = {
      sec: energy,
      stage: energy.querySelector('.energy'),
      sky: energy.querySelector('.sky'),
      sun: energy.querySelector('.sun'),
      clock: energy.querySelector('.sky__clock'),
      solar: energy.querySelector('.day__solar'),
      ev: energy.querySelector('.load--ev'),
      pool: energy.querySelector('.load--pool'),
      now: energy.querySelector('.day__now'),
      status: energy.querySelector('.status'),
      flows: {},
      nodes: {
        solar: energy.querySelector('.node--solar'),
        grid: energy.querySelector('.node--grid'),
        ev: energy.querySelector('.node--ev'),
        pool: energy.querySelector('.node--pool')
      },
      hour: 8, target: 8, lastP: -1, dragging: false
    };
    energy.querySelectorAll('[data-flow]').forEach(function (f) { E.flows[f.getAttribute('data-flow')] = f; });
    // marks.js читает отсюда час и выработку, чтобы 3D-солнце SUNSHIFT стояло там же, где солнце на схеме,
    // и может само двигать час, когда посетитель тянет 3D-солнце
    window.SNAK = window.SNAK || {};
    window.SNAK.energy = {
      get hour() { return E.hour; },
      get solar() { return solarAt(E.hour); },
      setHour: function (h) {
        E.target = E.hour = Math.min(22, Math.max(6, h));
        E.lastP = pinProgress(E.sec);
      }
    };
    buildDay();
    bindSun();
  }

  // Выработка панелей по часу, 0..1 (условная кривая ясного летнего дня в Мадриде).
  function solarAt(h) {
    if (h <= 7 || h >= 21) return 0;
    return Math.pow(Math.sin(Math.PI * (h - 7) / 14), 1.3);
  }

  function buildDay() {
    var svg = E.sec.querySelector('.day');
    var d = 'M' + DX(7) + ' 62';
    for (var h = 7; h <= 21; h += 0.25) d += ' L' + DX(h).toFixed(1) + ' ' + (62 - solarAt(h) * 54).toFixed(1);
    d += ' L' + DX(21) + ' 62 Z';
    E.solar.setAttribute('d', d);
    // «призраки» прежнего времени нагрузки
    [[EV_OLD, 70], [POOL_OLD, 92]].forEach(function (w) {
      var r = document.createElementNS(SVGNS, 'rect');
      r.setAttribute('x', DX(w[0][0])); r.setAttribute('width', DX(w[0][1]) - DX(w[0][0]));
      r.setAttribute('y', w[1]); r.setAttribute('height', 16); r.setAttribute('rx', 6);
      r.setAttribute('class', 'load--ghost');
      svg.insertBefore(r, E.ev);
    });
    var ticks = svg.querySelector('.day__ticks');
    [0, 6, 12, 18, 24].forEach(function (h) {
      var l = document.createElementNS(SVGNS, 'line');
      l.setAttribute('x1', DX(h)); l.setAttribute('x2', DX(h)); l.setAttribute('y1', 6); l.setAttribute('y2', 110);
      ticks.appendChild(l);
      var tx = document.createElementNS(SVGNS, 'text');
      tx.setAttribute('x', DX(h)); tx.setAttribute('y', 124); tx.setAttribute('text-anchor', 'middle');
      tx.textContent = (h < 10 ? '0' : '') + h + ':00';
      ticks.appendChild(tx);
    });
  }

  function sunXY(h) {
    var u = (h - 6) / 16;                      // дуга неба: 06:00 слева, 22:00 справа
    return [40 + 520 * u, 200 - 520 * u + 520 * u * u];
  }

  function bindSun() {
    function hourFromEvent(ev) {
      var pt = E.sky.createSVGPoint();
      pt.x = ev.clientX; pt.y = ev.clientY;
      var m = E.sky.getScreenCTM();
      if (!m) return E.hour;
      var loc = pt.matrixTransform(m.inverse());
      return Math.min(22, Math.max(6, 6 + (loc.x - 40) / 520 * 16));
    }
    E.sky.addEventListener('pointerdown', function (ev) {
      E.dragging = true;
      E.sky.setPointerCapture && E.sky.setPointerCapture(ev.pointerId);
      E.target = E.hour = hourFromEvent(ev);
      E.lastP = pinProgress(E.sec);
      ev.preventDefault();
    });
    E.sky.addEventListener('pointermove', function (ev) {
      if (!E.dragging) return;
      E.target = E.hour = hourFromEvent(ev);
      E.lastP = pinProgress(E.sec);
    });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (n) {
      E.sky.addEventListener(n, function () { E.dragging = false; });
    });
    E.sun.addEventListener('keydown', function (ev) {
      var step = { ArrowRight: 0.5, ArrowUp: 0.5, ArrowLeft: -0.5, ArrowDown: -0.5, PageUp: 2, PageDown: -2 }[ev.key];
      if (ev.key === 'Home') step = 6 - E.target;
      if (ev.key === 'End') step = 22 - E.target;
      if (step === undefined) return;
      ev.preventDefault();
      E.target = Math.min(22, Math.max(6, E.target + step));
      E.lastP = pinProgress(E.sec);
    });
  }

  function setStatus(key, force) {
    if (key === statusKey && !force) return;
    statusKey = key;
    E.status.textContent = t(key);
  }

  function within(h, w) { return h >= w[0] && h < w[1]; }
  function mixWin(a, b, s) { return [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s]; }

  function tickEnergy() {
    var p = pinProgress(E.sec);
    // прокрутка: сначала дом «перекладывает» нагрузку, потом солнце идёт по небу
    var shift = smooth(0.06, 0.3, p);
    if (Math.abs(p - E.lastP) > 0.0015) {
      E.target = 8 + 13.5 * smooth(0.32, 0.96, p);
      E.lastP = p;
    }
    if (!E.dragging) E.hour += (E.target - E.hour) * (reduce ? 1 : 0.16);
    var h = E.hour;
    var S = solarAt(h);

    // солнце и часы
    var xy = sunXY(h);
    E.sun.setAttribute('transform', 'translate(' + xy[0].toFixed(1) + ' ' + xy[1].toFixed(1) + ')');
    var warm = Math.min(1, S * 1.4);
    var col = S > 0.02
      ? 'rgb(255,' + Math.round(150 + 80 * warm) + ',' + Math.round(90 + 80 * warm) + ')'
      : 'rgb(150,165,200)';
    E.sun.style.setProperty('--sun-c', col);
    var hh = Math.floor(h), mm = Math.round((h - hh) * 60 / 15) * 15;
    if (mm === 60) { hh += 1; mm = 0; }
    E.clock.textContent = (hh < 10 ? '0' : '') + hh + ':' + (mm < 10 ? '0' : '') + mm;
    E.sun.setAttribute('aria-valuenow', h.toFixed(1));
    E.sun.setAttribute('aria-valuetext', E.clock.textContent);
    E.stage.style.setProperty('--night', Math.min(1, Math.max(0, 1 - S * 1.7)).toFixed(3));

    // окна нагрузки
    var ev = mixWin(EV_OLD, EV_NEW, shift), pool = mixWin(POOL_OLD, POOL_NEW, shift);
    E.ev.setAttribute('x', DX(ev[0]).toFixed(1)); E.ev.setAttribute('width', (DX(ev[1]) - DX(ev[0])).toFixed(1));
    E.pool.setAttribute('x', DX(pool[0]).toFixed(1)); E.pool.setAttribute('width', (DX(pool[1]) - DX(pool[0])).toFixed(1));
    E.now.setAttribute('x1', DX(h).toFixed(1)); E.now.setAttribute('x2', DX(h).toFixed(1));

    // потоки
    var evOn = within(h, ev), poolOn = within(h, pool);
    var sunny = S > 0.15;
    flow('solar-home', S > 0.04, 0.35 + 0.65 * S);
    flow('grid-home', S < 0.3 || ((evOn || poolOn) && !sunny), 0.9);
    flow('home-ev', evOn, 1, !sunny);
    flow('home-pool', poolOn, 1, !sunny);
    node('solar', S > 0.04);
    node('grid', S < 0.3 || ((evOn || poolOn) && !sunny));
    node('ev', evOn);
    node('pool', poolOn);

    // строка состояния
    var key;
    if (shift < 0.98) key = 'st.before';
    else if (h < 7.5 || h >= 21) key = 'st.night';
    else if (h < 10.5) key = 'st.morning';
    else if (h < 16.5) key = 'st.midday';
    else if (h < 19.5) key = 'st.afternoon';
    else key = 'st.evening';
    setStatus(key);
  }
  function flow(id, on, k, fromGrid) {
    var f = E.flows[id];
    if (!f) return;
    f.classList.toggle('is-on', !!on);
    if (fromGrid !== undefined) f.classList.toggle('flow--grid', !!fromGrid);
    f.style.setProperty('--k', k.toFixed(2));
  }
  function node(id, on) { if (E.nodes[id]) E.nodes[id].classList.toggle('is-on', !!on); }

  /* ------------------------------------------------------------------ */
  /* 3б. Объём в ленте сценариев. Наклон от мыши (data-sc-tilt) движок     */
  /* включает только при мыши. Чтобы 3D было и на телефоне и планшете,     */
  /* каждая карточка поворачивается от своего места на экране, как в       */
  /* карусели: в центре смотрит прямо, к краям уходит вглубь.             */
  /* ------------------------------------------------------------------ */
  var scenesAct = document.querySelector('[data-chapter="care"]');
  var cards = scenesAct ? [].slice.call(scenesAct.querySelectorAll('.scene')) : [];
  function tickCards() {
    var mid = innerWidth / 2;
    for (var i = 0; i < cards.length; i++) {
      var r = cards[i].getBoundingClientRect();
      var d = ((r.left + r.width / 2) - mid) / (innerWidth * 0.62);
      d = Math.max(-1.4, Math.min(1.4, d));
      var a = Math.abs(d);
      cards[i].style.transform = 'perspective(1100px) rotateY(' + (-d * 24).toFixed(2) + 'deg) translateZ(' +
        (-a * 70).toFixed(1) + 'px) scale(' + (1 - a * 0.06).toFixed(3) + ')';
      cards[i].style.opacity = (1 - Math.max(0, a - 0.9) * 0.9).toFixed(3);
    }
  }

  /* ------------------------------------------------------------------ */
  /* Панель энергии должна целиком помещаться в экран на любом устройстве: */
  /* на телефоне в горизонтальном положении высоты мало, панель сжимается. */
  /* ------------------------------------------------------------------ */
  var panel = document.querySelector('.panel');
  function fitPanel() {
    if (!panel) return;
    panel.style.setProperty('--fit', '1');
    var h = panel.offsetHeight;                 // высота без масштаба (transform её не меняет)
    var copy = document.querySelector('.energy__copy');
    var stacked = getComputedStyle(panel).top === 'auto';   // телефон: панель снизу, текст сверху
    var room = stacked && copy ? innerHeight - (copy.offsetTop + copy.offsetHeight) - 24 : innerHeight - 88;
    var k = Math.max(0.5, Math.min(1, room / h));
    panel.style.setProperty('--fit', k.toFixed(3));
  }
  fitPanel();
  addEventListener('resize', fitPanel, { passive: true });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitPanel);

  /* ------------------------------------------------------------------ */
  /* Цикл кадров для своих сцен                                           */
  /* ------------------------------------------------------------------ */
  var last = performance.now();
  function loop(now) {
    var dt = Math.min(0.05, (now - last) / 1000); last = now;
    try {
      if (privacy && shield && onScreen(privacy)) tickPrivacy(dt);
      if (E && onScreen(energy)) tickEnergy();
      if (cards.length && !reduce && onScreen(scenesAct)) tickCards();
    } catch (err) {
      // ошибка своей сцены не должна ронять остальную страницу
      if (window.console) console.error('[snak]', err);
    }
    requestAnimationFrame(loop);
  }
  if (privacy && shield) tickPrivacy(0);
  if (E) tickEnergy();
  requestAnimationFrame(loop);

  /* ------------------------------------------------------------------ */
  /* 4. Ролик с навесом в ленте: при появлении проигрывается один раз     */
  /* и замирает на последнем кадре (навес убран); при уходе — в начало.   */
  /* ------------------------------------------------------------------ */
  var loopVid = document.querySelector('.scene__loop');
  if (loopVid && !reduce && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          loopVid.preload = 'auto';
          if (loopVid.ended) return;
          var pr = loopVid.play(); if (pr && pr.catch) pr.catch(function () {});
        } else {
          loopVid.pause();
          try { loopVid.currentTime = 0; } catch (err) {}
        }
      });
    }, { threshold: 0.35 }).observe(loopVid);
  }

  /* ------------------------------------------------------------------ */
  /* 5. Форма аудита                                                      */
  /* GitHub Pages не принимает формы, поэтому заявка уходит через         */
  /* WhatsApp или почту владельца, когда контакт задан в CONTACT.         */
  /* ------------------------------------------------------------------ */
  var form = document.querySelector('.audit');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var msg = form.querySelector('.audit__msg');
      var name = form.name.value.trim(), phone = form.phone.value.trim(), area = form.area.value.trim();
      if (!name || phone.replace(/\D/g, '').length < 6) {
        msg.textContent = t('f.need');
        (name ? form.phone : form.name).focus();
        return;
      }
      var body = t('f.msg') + '\n' + t('f.name') + ': ' + name + '\n' + t('f.phone') + ': ' + phone +
        (area ? '\n' + t('f.area') + ': ' + area : '');
      if (CONTACT.whatsapp) {
        msg.textContent = t('f.wa');
        window.open('https://wa.me/' + CONTACT.whatsapp + '?text=' + encodeURIComponent(body), '_blank', 'noopener');
      } else if (CONTACT.email) {
        msg.textContent = t('f.mail');
        location.href = 'mailto:' + CONTACT.email + '?subject=' + encodeURIComponent(t('cta')) + '&body=' + encodeURIComponent(body);
      } else {
        msg.textContent = t('f.off');
      }
    });
  }
})();
