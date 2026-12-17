/*
 * CENPAIF · comportamiento de la página (sin librerías)
 *   1. Menú del celular, submenú de servicios e isla dinámica que se encoge al bajar
 *   2. Fotos de la portada que se alternan cada 5 segundos
 *   3. Carrusel de fotos de "Beneficios"
 *   4. Formulario de contacto: arma el mensaje y abre WhatsApp
 *   Además: ventana de los videos de los talleres, visor de fotos de Alquiler
 */
(function () {
    'use strict';

    var WHATSAPP = '573132712530';
    // Quien pidió menos movimiento en su teléfono o computador no ve fotos que pasan solas
    var sinMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Botón pequeño para pausar o seguir lo que se mueve solo (portada y carrusel)
    var PAUSA = '<svg viewBox="0 0 12 14" aria-hidden="true"><path d="M2 1h3v12H2zM7 1h3v12H7z" fill="currentColor"/></svg>';
    var SEGUIR = '<svg viewBox="0 0 12 14" aria-hidden="true"><path d="M2 1l9 6-9 6z" fill="currentColor"/></svg>';
    function botonPausa(contenedor, nombre, alCambiar) {
        var boton = document.createElement('button');
        boton.type = 'button';
        boton.className = 'pausa';
        var pausado = false;
        var pintar = function () {
            boton.innerHTML = pausado ? SEGUIR : PAUSA;
            boton.setAttribute('aria-label', (pausado ? 'Seguir pasando ' : 'Pausar ') + nombre);
        };
        boton.addEventListener('click', function () {
            pausado = !pausado;
            pintar();
            alCambiar(pausado);
        });
        pintar();
        contenedor.appendChild(boton);
    }

    // ---------- 1. Menú ----------
    // Hasta 1024 px el menú abre en pantalla completa
    var menuMovil = window.matchMedia('(max-width: 1024px)');
    var abrir = document.querySelector('.menu__abrir');
    var panel = document.getElementById('menu-panel');
    var cerrar = document.querySelector('.menu__cerrar');

    function mostrarPanel(si) {
        if (!panel) return;
        panel.classList.toggle('abierto', si);
        abrir.setAttribute('aria-expanded', si ? 'true' : 'false');
        document.documentElement.style.overflow = si ? 'hidden' : '';
    }
    if (abrir && panel) {
        abrir.addEventListener('click', function () { mostrarPanel(true); });
        cerrar.addEventListener('click', function () { mostrarPanel(false); });
        panel.addEventListener('click', function (e) {
            var enlace = e.target.closest('a');
            if (enlace && !enlace.classList.contains('menu__padre')) mostrarPanel(false);
        });
        menuMovil.addEventListener('change', function (m) { if (!m.matches) mostrarPanel(false); });
    }

    document.querySelectorAll('.menu__padre').forEach(function (padre) {
        var sub = padre.nextElementSibling;
        padre.addEventListener('click', function (e) {
            e.preventDefault();
            if (!menuMovil.matches) return;
            var abierto = sub.classList.toggle('abierto');
            padre.setAttribute('aria-expanded', abierto ? 'true' : 'false');
        });
    });

    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && panel && panel.classList.contains('abierto')) {
            mostrarPanel(false);
            abrir.focus();
        }
    });

    // Isla dinámica: al bajar un poco la cápsula del encabezado se encoge
    var isla = document.querySelector('[data-isla]');
    if (isla) {
        // En celular el encabezado se queda quieto: no se encoge al bajar
        var compactar = function () { isla.classList.toggle('isla--compacta', window.scrollY > 40 && !window.matchMedia('(max-width: 767px)').matches); };
        window.addEventListener('scroll', compactar, { passive: true });
        compactar();
    }

    // ---------- 2. Portada ----------
    document.querySelectorAll('[data-alternar]').forEach(function (seccion) {
        var fotos = seccion.querySelectorAll('.portada__foto');
        if (fotos.length < 2 || sinMovimiento) return;
        var actual = 0;
        var detenida = false;
        botonPausa(seccion, 'las fotos de la portada', function (p) { detenida = p; });
        setInterval(function () {
            if (detenida || document.hidden) return;
            fotos[actual].classList.remove('activa');
            actual = (actual + 1) % fotos.length;
            fotos[actual].classList.add('activa');
        }, 5000);
    });

    // ---------- 3. Carrusel ----------
    document.querySelectorAll('[data-carrusel]').forEach(function (carrusel) {
        var pista = carrusel.querySelector('.carrusel__pista');
        var total = pista.children.length;
        // Copia de la primera foto al final: así el carrusel sigue avanzando sin devolverse
        var copia = pista.firstElementChild.cloneNode(true);
        copia.setAttribute('aria-hidden', 'true');
        pista.appendChild(copia);
        var indice = 0;
        var pausa = false;
        var detenido = false;
        carrusel.addEventListener('mouseenter', function () { pausa = true; });
        carrusel.addEventListener('mouseleave', function () { pausa = false; });
        if (sinMovimiento) return;
        botonPausa(carrusel, 'las fotos', function (p) { detenido = p; });
        pista.addEventListener('transitionend', function () {
            if (indice === total) {
                pista.style.transition = 'none';
                indice = 0;
                pista.style.transform = 'translateX(0)';
                pista.offsetHeight; // aplica el salto sin animación
                pista.style.transition = '';
            }
        });
        setInterval(function () {
            if (pausa || detenido || document.hidden) return;
            indice += 1;
            pista.style.transform = 'translateX(' + (-100 * indice) + '%)';
        }, 5000);
    });

    // ---------- 4. Formulario de contacto ----------
    document.querySelectorAll('[data-formulario-whatsapp]').forEach(function (form) {
        form.addEventListener('submit', function (e) {
            e.preventDefault();
            var datos = new FormData(form);
            var nombre = String(datos.get('nombre') || '').trim();
            var correo = String(datos.get('email') || '').trim();
            var mensaje = String(datos.get('mensaje') || '').trim();
            var lineas = ['Hola, soy ' + (nombre || 'una persona interesada') + '.'];
            if (correo) lineas.push('Mi correo: ' + correo);
            if (mensaje) lineas.push(mensaje);
            window.open('https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(lineas.join('\n')), '_blank', 'noopener');
        });
    });

    // ---------- Videos de los talleres ----------
    var ventana = document.getElementById('video-ventana');
    if (ventana) {
        var video = ventana.querySelector('video');
        document.querySelectorAll('[data-video]').forEach(function (boton) {
            boton.addEventListener('click', function () {
                video.src = boton.getAttribute('data-video');
                ventana.showModal();
                video.play().catch(function () {});
            });
        });
        ventana.querySelector('.video-ventana__cerrar').addEventListener('click', function () { ventana.close(); });
        ventana.addEventListener('click', function (e) { if (e.target === ventana) ventana.close(); });
        ventana.addEventListener('close', function () { video.pause(); video.removeAttribute('src'); video.load(); });
    }

    // ---------- Visor de fotos de las galerías (Alquiler) ----------
    var visor = document.getElementById('visor');
    if (visor) {
        var visorImg = visor.querySelector('.visor__img');
        var visorCuenta = visor.querySelector('.visor__cuenta');
        var visorMinis = visor.querySelector('.visor__miniaturas');
        var visorPlay = visor.querySelector('.visor__play');
        var fotos = [];
        var actual = 0;
        var pase = null;

        var mostrarFoto = function (i) {
            actual = (i + fotos.length) % fotos.length;
            visor.classList.remove('visor--ampliado');
            visorImg.src = fotos[actual].grande;
            visorCuenta.textContent = (actual + 1) + '/' + fotos.length;
            Array.prototype.forEach.call(visorMinis.children, function (b, j) {
                b.classList.toggle('activa', j === actual);
            });
        };
        var pararPase = function () {
            clearInterval(pase);
            pase = null;
            visorPlay.classList.remove('activo');
            visorPlay.setAttribute('aria-label', 'Pasar las fotos solas');
        };

        document.querySelectorAll('[data-visor]').forEach(function (galeria) {
            var enlaces = galeria.querySelectorAll('.galeria__ampliar');
            enlaces.forEach(function (enlace, i) {
                enlace.addEventListener('click', function (e) {
                    e.preventDefault();
                    fotos = Array.prototype.map.call(enlaces, function (a) {
                        return { grande: a.href, mini: a.getAttribute('data-miniatura') };
                    });
                    visorMinis.textContent = '';
                    fotos.forEach(function (f, j) {
                        var b = document.createElement('button');
                        var mini = document.createElement('img');
                        b.type = 'button';
                        b.setAttribute('aria-label', 'Foto ' + (j + 1));
                        mini.src = f.mini;
                        mini.alt = '';
                        b.appendChild(mini);
                        b.addEventListener('click', function () { pararPase(); mostrarFoto(j); });
                        visorMinis.appendChild(b);
                    });
                    mostrarFoto(i);
                    visor.showModal();
                });
            });
        });

        visor.querySelectorAll('[data-ir]').forEach(function (b) {
            b.addEventListener('click', function () {
                pararPase();
                mostrarFoto(actual + Number(b.getAttribute('data-ir')));
            });
        });
        // Pasar las fotos solas cada 5 segundos, como en la original
        visorPlay.addEventListener('click', function () {
            if (pase) { pararPase(); return; }
            visorPlay.classList.add('activo');
            visorPlay.setAttribute('aria-label', 'Detener');
            pase = setInterval(function () { mostrarFoto(actual + 1); }, 5000);
        });
        visor.querySelector('.visor__expandir').addEventListener('click', function () {
            visor.classList.toggle('visor--ampliado');
        });
        // El botón de tamaño real solo aparece si la foto se achicó para caber en la pantalla
        visorImg.addEventListener('load', function () {
            visor.classList.toggle('visor--achicada', visorImg.naturalWidth > visorImg.clientWidth + 1);
        });
        visor.querySelector('.visor__cerrar').addEventListener('click', function () { visor.close(); });
        visor.addEventListener('click', function (e) { if (e.target === visor) visor.close(); });
        visor.addEventListener('keydown', function (e) {
            if (e.key === 'ArrowLeft') { pararPase(); mostrarFoto(actual - 1); }
            if (e.key === 'ArrowRight') { pararPase(); mostrarFoto(actual + 1); }
        });
        visor.addEventListener('close', pararPase);
    }
})();

// Portada del inicio: empieza siempre en la foto real y se turna con la ilustración cada 6 segundos.
// Si la persona elige una con los botones, el turno automático se detiene.
(function () {
    var caja = document.querySelector('[data-cambio]');
    if (!caja) return;
    var capas = caja.querySelectorAll('.cambio__capa');
    var botones = caja.querySelectorAll('[data-ver]');
    var turno = null;

    function ver(cual) {
        capas.forEach(function (c) { c.classList.toggle('cambio__capa--activa', c.dataset.capa === cual); });
        botones.forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.ver === cual ? 'true' : 'false'); });
    }
    function siguiente() {
        var activa = caja.querySelector('.cambio__capa--activa');
        ver(activa && activa.dataset.capa === 'real' ? 'animada' : 'real');
    }
    function parar() { clearInterval(turno); turno = null; }
    function arrancar() {
        if (turno || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        turno = setInterval(siguiente, 6000);
    }

    var elegido = false;
    botones.forEach(function (b) {
        b.addEventListener('click', function () { elegido = true; parar(); ver(b.dataset.ver); });
    });
    document.addEventListener('visibilitychange', function () {
        if (document.hidden) parar(); else if (!elegido) arrancar();
    });
    arrancar();
})();

// Bloques que entran al llegar a la pantalla ([data-aparece]) y línea que se llena con el scroll ([data-linea]).
(function () {
    var bloques = document.querySelectorAll('[data-aparece]');
    var lineas = document.querySelectorAll('[data-linea]');
    if (!bloques.length && !lineas.length) return;
    if (!('IntersectionObserver' in window)) return;
    document.documentElement.classList.add('con-movimiento');

    var ojo = new IntersectionObserver(function (entradas) {
        entradas.forEach(function (e) {
            if (e.isIntersecting) { e.target.classList.add('visto'); ojo.unobserve(e.target); }
        });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.15 });
    bloques.forEach(function (b) { ojo.observe(b); });

    if (!lineas.length) return;
    var pendiente = false;
    function medir() {
        pendiente = false;
        var alto = window.innerHeight;
        lineas.forEach(function (l) {
            var r = l.getBoundingClientRect();
            var avance = (alto * 0.7 - r.top) / r.height;
            l.style.setProperty('--avance', Math.max(0, Math.min(1, avance)).toFixed(3));
        });
    }
    window.addEventListener('scroll', function () {
        if (!pendiente) { pendiente = true; requestAnimationFrame(medir); }
    }, { passive: true });
    window.addEventListener('resize', medir);
    medir();
})();

// Recorrido horizontal ([data-recorrido]): en computador la sección queda fija y la fila de paneles
// avanza de derecha a izquierda al bajar. El movimiento se suaviza cuadro a cuadro (no salta con la rueda).
(function () {
    var seccion = document.querySelector('[data-recorrido]');
    if (!seccion) return;
    var pista = seccion.querySelector('.recorrido__pista');
    var ventana = seccion.querySelector('.recorrido__ventana');
    var barra = seccion.querySelector('.recorrido__barra span');
    var ancho = window.matchMedia('(min-width: 1025px) and (min-height: 620px)');
    var quieto = window.matchMedia('(prefers-reduced-motion: reduce)');
    var largo = 0, meta = 0, actual = 0, cuadro = null, activo = false;

    function preparar() {
        activo = ancho.matches && !quieto.matches;
        document.documentElement.classList.toggle('con-recorrido', activo);
        if (!activo) {
            pista.style.transform = '';
            seccion.style.removeProperty('--largo');
            return;
        }
        largo = Math.max(0, pista.scrollWidth - ventana.clientWidth);
        seccion.style.setProperty('--largo', largo + 'px');
        leer();
        actual = meta;
        pintar();
    }
    function leer() {
        var tope = seccion.getBoundingClientRect().top;
        meta = Math.max(0, Math.min(1, largo ? -tope / largo : 0));
    }
    function pintar() {
        pista.style.transform = 'translate3d(' + (-actual * largo).toFixed(1) + 'px,0,0)';
        if (barra) barra.style.transform = 'scaleX(' + actual.toFixed(4) + ')';
    }
    function animar() {
        actual += (meta - actual) * 0.12;
        if (Math.abs(meta - actual) < 0.0004) { actual = meta; pintar(); cuadro = null; return; }
        pintar();
        cuadro = requestAnimationFrame(animar);
    }
    window.addEventListener('scroll', function () {
        if (!activo) return;
        leer();
        if (!cuadro) cuadro = requestAnimationFrame(animar);
    }, { passive: true });
    window.addEventListener('resize', preparar);
    window.addEventListener('load', preparar);
    preparar();
})();

// ---------- Celular: barra de abajo, hoja de servicios y puntitos de las filas deslizables ----------
(function () {

    // Contacto plegable: en celular empieza cerrado y se abre al tocar el título o al llegar con #contacto
    var contacto = document.getElementById('contacto');
    var plegar = contacto && contacto.querySelector('.contacto__plegar');
    if (plegar) {
        var chico = window.matchMedia('(max-width: 767px)');
        var poner = function (abierto) {
            contacto.classList.toggle('plegada', !abierto);
            plegar.setAttribute('aria-expanded', abierto ? 'true' : 'false');
        };
        var acomodar = function () { poner(!chico.matches || location.hash === '#contacto'); };
        plegar.addEventListener('click', function () { if (chico.matches) poner(contacto.classList.contains('plegada')); });
        window.addEventListener('hashchange', function () { if (location.hash === '#contacto') poner(true); });
        document.querySelectorAll('a[href$="#contacto"]').forEach(function (a) { a.addEventListener('click', function () { poner(true); }); });
        if (chico.addEventListener) chico.addEventListener('change', acomodar);
        acomodar();
    }

    // Hoja que sube desde abajo
    function cerrarHoja(hoja) {
        hoja.classList.remove('abierta');
        document.documentElement.style.overflow = '';
        setTimeout(function () { hoja.hidden = true; }, 380);
    }
    document.querySelectorAll('[data-abrir-hoja]').forEach(function (boton) {
        var hoja = document.getElementById(boton.getAttribute('data-abrir-hoja'));
        if (!hoja) return;
        boton.addEventListener('click', function () {
            hoja.hidden = false;
            document.documentElement.style.overflow = 'hidden';
            requestAnimationFrame(function () { requestAnimationFrame(function () { hoja.classList.add('abierta'); }); });
        });
        hoja.querySelectorAll('[data-cerrar-hoja]').forEach(function (c) {
            c.addEventListener('click', function () { cerrarHoja(hoja); });
        });
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && !hoja.hidden) cerrarHoja(hoja);
        });
    });

    // Puntitos: uno por tarjeta, y se marca la que está a la vista
    var celular = window.matchMedia('(max-width: 767px)');
    if (!celular.matches) return;
    var filas = document.querySelectorAll('.servicios__lista, .por-que__lista, .tarjetas, .talleres, .fotos-espacio, .pasos--tres');
    filas.forEach(function (fila) {
        var hijos = fila.children;
        if (hijos.length < 2) return;
        var puntos = document.createElement('div');
        puntos.className = 'puntos';
        puntos.setAttribute('aria-hidden', 'true');
        for (var i = 0; i < hijos.length; i++) puntos.appendChild(document.createElement('span'));
        fila.insertAdjacentElement('afterend', puntos);
        var espera = null;
        function marcar() {
            espera = null;
            var paso = hijos[1].offsetLeft - hijos[0].offsetLeft;
            var cual = Math.round(fila.scrollLeft / paso);
            if (fila.scrollLeft + fila.clientWidth >= fila.scrollWidth - 4) cual = hijos.length - 1;
            for (var k = 0; k < puntos.children.length; k++) puntos.children[k].classList.toggle('activo', k === cual);
        }
        fila.addEventListener('scroll', function () { if (!espera) espera = requestAnimationFrame(marcar); }, { passive: true });
        marcar();
    });
})();

// ---------- Celular: los elementos entran suave al ir bajando ----------
(function () {
    if (!window.matchMedia('(max-width: 767px)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!('IntersectionObserver' in window)) return;
    var piezas = document.querySelectorAll(
        'main h2, main .quienes__entrada, main .ideas > li, main .quienes__foto, main .servicios__lista > li, ' +
        'main .por-que__lista > li, main .resenas__lista > li, main .resenas__google, main .boton-envoltura, ' +
        'main .e-seccion p, main .tarjetas > li, main .planes > li, main .pasos > li, .pie__caja > *'
    );
    if (!piezas.length) return;
    document.documentElement.classList.add('con-entrada');
    // Las que comparten contenedor entran una tras otra
    var cuenta = new Map();
    piezas.forEach(function (el) {
        var padre = el.parentElement;
        var n = cuenta.get(padre) || 0;
        cuenta.set(padre, n + 1);
        el.setAttribute('data-entra', '');
        el.style.setProperty('--orden', Math.min(n, 5));
    });
    var ojo = new IntersectionObserver(function (entradas) {
        entradas.forEach(function (e) {
            if (e.isIntersecting) { e.target.classList.add('entro'); ojo.unobserve(e.target); }
        });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    piezas.forEach(function (el) {
        // Lo que ya está a la vista al abrir la página no se esconde
        var r = el.getBoundingClientRect();
        if (r.top < window.innerHeight * 0.92) { el.classList.add('entro'); return; }
        ojo.observe(el);
    });
})();

/* Planes y precios de la oficina: los pone la doctora en su panel */
(function () {
    var lista = document.querySelector('[data-precios]');
    if (!lista) return;
    var extra = document.querySelector('.planes__extra');
    function el(tag, clase, texto) { var e = document.createElement(tag); if (clase) e.className = clase; if (texto) e.textContent = texto; return e; }
    function pintar(d) {
        lista.textContent = '';
        d.planes.forEach(function (p) {
            var li = el('li', 'plan' + (p.destacado ? ' plan--destacado' : ''));
            li.appendChild(el('h3', 'plan__nombre', p.nombre));
            var precio = el('p', 'plan__precio', '$' + Number(p.precio).toLocaleString('es-CO') + ' ');
            if (p.unidad) precio.appendChild(el('span', '', p.unidad));
            li.appendChild(precio);
            if (p.nota) li.appendChild(el('p', 'plan__nota', p.nota));
            if (p.incluye && p.incluye.length) {
                var ul = el('ul', 'plan__lista');
                p.incluye.forEach(function (x) { ul.appendChild(el('li', '', x)); });
                li.appendChild(ul);
            }
            lista.appendChild(li);
        });
        if (extra && d.extra) { extra.textContent = d.extra; extra.hidden = false; }
        lista.removeAttribute('aria-busy');
    }
    fetch(lista.getAttribute('data-precios'))
        .then(function (r) { if (!r.ok) throw new Error(); return r.json(); })
        .then(pintar)
        .catch(function () {
            lista.textContent = '';
            lista.removeAttribute('aria-busy');
            var li = el('li', 'plan');
            li.appendChild(el('h3', 'plan__nombre', 'Consulta los planes'));
            li.appendChild(el('p', 'plan__nota', 'Escríbenos por WhatsApp y te contamos los precios vigentes.'));
            lista.appendChild(li);
        });
})();

/* Interruptor Virtual / Presencial */
(function () {
    document.querySelectorAll('[data-mod]').forEach(function (caja) {
        caja.querySelectorAll('[data-mod-btn]').forEach(function (b) {
            b.addEventListener('click', function () {
                var n = b.getAttribute('data-mod-btn');
                caja.querySelectorAll('[data-mod-btn]').forEach(function (x) { x.setAttribute('aria-selected', String(x === b)); });
                caja.querySelectorAll('[data-mod-txt]').forEach(function (t) { t.hidden = t.getAttribute('data-mod-txt') !== n; });
            });
        });
    });
})();

// En celular, al llegar al pie: el fondo de fuera de la página (detrás de la barra del navegador
// y al estirar de más) pasa al color del pie; al subir vuelve a blanco.
(() => {
    const pie = document.querySelector('.pie'), tema = document.querySelector('meta[name="theme-color"]');
    if (!pie || !('IntersectionObserver' in window)) return;
    const noche = getComputedStyle(document.documentElement).getPropertyValue('--indigo-noche').trim() || '#1d1b45';
    new IntersectionObserver(([e]) => {
        const alFinal = e.isIntersecting && matchMedia('(max-width: 767px)').matches;
        document.documentElement.classList.toggle('al-final', alFinal);
        if (tema) tema.setAttribute('content', alFinal ? noche : '#ffffff');
    }, { rootMargin: '0px 0px -35% 0px' }).observe(pie);
})();
