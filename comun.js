/* Motor común de los recursos de Joan García · Fuerte Sin Estrés (v2)
   - Test por páginas (un bloque por página), sin preguntas obligatorias salvo las marcadas.
   - «No lo sé» cuenta como información: sale en «Tus puntos ciegos».
   - Antes del resultado pide el nombre (obligatorio, 1/12/2026) y, opcionales, WhatsApp y correo; después, un único botón de WhatsApp con el diagnóstico escrito.
   - Guarda cada resultado y cada inicio para el resumen diario. */
var JG = (function(){
  var CONFIG = {
    WHATSAPP: '34624993458',                 // tu número de WhatsApp (con prefijo, sin +)
    SUPA_URL: 'https://yrklbjiitlrbapdyvyzc.supabase.co',
    SUPA_KEY: 'sb_publishable_7jJtQUKGTmTiT2xnNefgJA_LVx8WJ8n', // clave pública (solo permite AÑADIR datos)
    AVISO_URL: 'https://telegram-bot.tareas-ccc827.workers.dev/lead' // robot de Telegram: manda a Joan la ficha de cada test (1/12/2026)
  };
  var FREQ = [['0','Nunca'],['1','A veces'],['2','Casi siempre'],['3','Siempre']];
  var NS = 'ns';

  function $(id){ return document.getElementById(id); }
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }

  /* ---------- Envío a la base de datos ---------- */
  function enviar(tabla, cuerpo){
    try{
      return fetch(CONFIG.SUPA_URL + '/rest/v1/' + tabla, {
        method: 'POST', keepalive: true,
        headers: {'apikey': CONFIG.SUPA_KEY, 'Content-Type': 'application/json', 'Prefer': 'return=minimal'},
        body: JSON.stringify(cuerpo)
      }).catch(function(){});
    }catch(e){ return Promise.resolve(); }
  }
  function guardar(d){
    return enviar('recursos_resultados', {
      recurso: String(d.recurso || '').slice(0,60),
      nombre: d.nombre ? String(d.nombre).slice(0,100) : null,
      telefono: d.contacto ? String(d.contacto).slice(0,30) : null,
      resultado: d.resultado ? String(d.resultado).slice(0,300) : null,
      puntuacion: (typeof d.puntuacion === 'number' && isFinite(d.puntuacion)) ? Math.round(d.puntuacion) : null,
      datos: d.datos || {}
    });
  }
  /* Aviso al momento a Telegram (tema «Leads de tests»), con la ficha para el setting.
     text/plain para que el navegador no pida permiso antes (sin «preflight»). Si falla, no pasa nada: ya está guardado. */
  function avisar(d){
    try{
      fetch(CONFIG.AVISO_URL, {method: 'POST', keepalive: true, headers: {'Content-Type': 'text/plain'}, body: JSON.stringify(d)}).catch(function(){});
    }catch(e){}
  }
  function origen(){ try { return (new URLSearchParams(location.search).get('o') || '').slice(0, 20) || null; } catch(e){ return null; } }

  function evento(recurso, ev){ return enviar('recursos_eventos', {recurso: recurso, evento: ev}); }

  function urlWhatsApp(texto){ return 'https://wa.me/' + CONFIG.WHATSAPP + '?text=' + encodeURIComponent(texto); }

  /* Bloque final: un único botón de WhatsApp */
  function cta(o){
    return '<div class="cta"><h3>¿Quieres otro recurso para tu caso?</h3>' +
      '<p>Mándame lo que te ha salido y te paso el que mejor te encaje. Te contesto yo.</p>' +
      '<a class="btn btn-wa" target="_blank" rel="noopener" href="' + urlWhatsApp(o.mensaje) + '">Mándame tu resultado por WhatsApp →</a>' +
      '<small>Se abre WhatsApp con tu resultado ya escrito, así que solo tienes que darle a enviar.</small></div>';
  }

  /* ---------- Motor de tests por páginas ---------- */
  var T = null, R = {}, L = {}, pag = 0, empezado = false;
  try { L = JSON.parse(localStorage.getItem('jg_datos') || '{}') || {}; } catch(e){ L = {}; }

  function iniciar(cfg){ T = cfg; }
  function mostrar(id){ ['intro','quiz','cargando','resultado'].forEach(function(s){ var el = $(s); if(el) el.classList.toggle('oculto', s !== id); }); window.scrollTo({top:0, behavior:'smooth'}); }
  function empezar(){
    pag = 0; R = {}; mostrar('quiz'); pintar();
    if(!empezado){ empezado = true; evento(T.recurso, 'inicio'); }
  }
  function totalPags(){ return T.paginas.length + 1; }
  function visibles(p){ return p.preguntas.filter(function(q){ return !q.soloSi || q.soloSi(R); }); }

  function opcionesHTML(q){
    var ops = q.tipo === 'freq' ? FREQ : q.ops;
    if(q.noSe) ops = ops.concat([[NS, q.noSe === true ? 'No lo sé' : q.noSe]]);
    var multi = q.tipo === 'multi', val = R[q.id] || (multi ? [] : null);
    return '<div class="opciones' + (q.tipo === 'freq' ? ' grid' : '') + '">' + ops.map(function(o){
      var sel = multi ? val.indexOf(o[0]) > -1 : val === o[0];
      return '<button type="button" class="opcion ' + (multi ? 'multi ' : '') + (sel ? 'sel ' : '') + (o[0] === NS ? 'ns' : '') + '" onclick="JG.elegir(\'' + q.id + '\',\'' + o[0] + '\')"><span class="check">' + (sel ? '✓' : '') + '</span>' + o[1] + '</button>';
    }).join('') + '</div>';
  }
  function preguntaHTML(q, n){
    var h = '<div class="preg" id="q_' + q.id + '"><p class="preg-t"><span class="num">' + n + '</span>' + q.t + (q.obligatoria ? ' <span class="oblig">*</span>' : '') + '</p>' + (q.ayuda ? '<p class="ayuda">' + q.ayuda + '</p>' : '');
    if(q.tipo === 'datos'){
      var d = R[q.id] || {};
      h += '<div class="campos">' + q.campos.map(function(c){
        return '<div class="campo' + (c.full ? ' full' : '') + '"><label>' + c.label + '</label><input id="c_' + c.id + '" type="number" inputmode="decimal" placeholder="' + (c.ph || '') + '" value="' + (d[c.id] == null ? '' : d[c.id]) + '" oninput="JG.dato(\'' + q.id + '\',\'' + c.id + '\',this.value)"></div>';
      }).join('') + '</div>';
      if(q.noSe){ var nsSel = R[q.id + '_ns'] === NS; h += '<button type="button" class="opcion ns' + (nsSel ? ' sel' : '') + '" style="margin-top:-6px" onclick="JG.elegir(\'' + q.id + '_ns\',\'' + NS + '\')"><span class="check">' + (nsSel ? '✓' : '') + '</span>' + (q.noSe === true ? 'No lo sé' : q.noSe) + '</button>'; }
    } else { h += opcionesHTML(q); }
    return h + '</div>';
  }

  function pintar(){
    var tot = totalPags();
    $('barra').style.width = ((pag + 1) / tot * 100) + '%';
    $('atras').style.visibility = pag === 0 ? 'hidden' : 'visible';
    $('error').textContent = '';
    if(pag >= T.paginas.length){ return pintarLead(); }
    var p = T.paginas[pag];
    $('paso').textContent = 'Bloque ' + (pag + 1) + ' de ' + T.paginas.length + ' · menos de 2 minutos';
    var n = 0;
    $('pregunta').innerHTML = '<h2>' + p.titulo + '</h2>' + (p.sub ? '<p class="ayuda">' + p.sub + '</p>' : '<p class="ayuda">Contesta lo que sepas, y lo que no, déjalo en blanco (no pasa nada).</p>') +
      visibles(p).map(function(q){ n++; return preguntaHTML(q, n); }).join('');
    $('siguiente').textContent = 'Siguiente →';
  }
  function repintarConScroll(){ var y = window.scrollY; pintar(); window.scrollTo(0, y); }

  function elegir(id, v){
    var q = buscar(id.replace(/_ns$/, ''));
    if(/_ns$/.test(id)){ R[id] = R[id] === NS ? undefined : NS; return repintarConScroll(); }
    if(q && q.tipo === 'multi'){
      var a = R[id] || [];
      if(v === 'ninguna') a = a.indexOf('ninguna') > -1 ? [] : ['ninguna'];
      else { a = a.filter(function(x){ return x !== 'ninguna'; }); a = a.indexOf(v) > -1 ? a.filter(function(x){ return x !== v; }) : a.concat([v]); }
      R[id] = a;
    } else { R[id] = R[id] === v ? undefined : v; }
    repintarConScroll();
  }
  function dato(qid, cid, v){ var d = R[qid] || {}; var n = parseFloat(String(v).replace(',', '.')); d[cid] = isNaN(n) ? null : n; R[qid] = d; }
  function buscar(id){ var r = null; T.paginas.forEach(function(p){ p.preguntas.forEach(function(q){ if(q.id === id) r = q; }); }); return r; }

  function lead(id, v){ L[id] = String(v || '').trim(); try { localStorage.setItem('jg_datos', JSON.stringify(L)); } catch(e){} }
  function siguiente(){
    if(pag >= T.paginas.length){
      if(!L.nombre || L.nombre.length < 2){ $('error').textContent = 'Pon tu nombre y te enseño tu resultado.'; var c = $('l_nombre'); if(c){ c.focus(); c.scrollIntoView({behavior:'smooth', block:'center'}); } return; }
      return verResultado();
    }
    var p = T.paginas[pag], falta = null;
    visibles(p).forEach(function(q){
      if(!q.obligatoria || falta) return;
      if(q.tipo === 'datos'){
        var d = R[q.id] || {};
        q.campos.forEach(function(c){ var n = d[c.id]; if(!(n >= c.min && n <= c.max)) falta = q; });
      } else if(!R[q.id]) falta = q;
    });
    if(falta){ $('error').textContent = falta.errorTxt || 'Sin esta no puedo calcular tu resultado. ¿Me la contestas?'; var el = $('q_' + falta.id); if(el) el.scrollIntoView({behavior:'smooth', block:'center'}); return; }
    pag++; pintar(); window.scrollTo({top:0, behavior:'smooth'});
  }
  function atras(){ if(pag > 0){ pag--; pintar(); window.scrollTo({top:0, behavior:'smooth'}); } }

  function pintarLead(){
    $('paso').textContent = 'Listo';
    $('barra').style.width = '100%';
    var campo = function(id, label, tipo, ph, oblig, modo){
      return '<div class="campo full"><label for="l_' + id + '">' + label + (oblig ? ' <span class="oblig">*</span>' : ' <span class="opc">(opcional)</span>') + '</label>' +
        '<input id="l_' + id + '" type="' + tipo + '"' + (modo ? ' inputmode="' + modo + '"' : '') + ' autocomplete="' + ({nombre:'given-name', contacto:'tel', email:'email'})[id] + '" placeholder="' + ph + '" value="' + esc(L[id] || '') + '" oninput="JG.lead(\'' + id + '\',this.value)"></div>';
    };
    $('pregunta').innerHTML = '<div class="listo"><div class="listo-ico">✓</div><h2>Tu resultado está listo</h2><p class="ayuda" style="margin-top:8px">¿Cómo te llamas? Es para saber que es tuyo si luego me escribes.</p></div>' +
      '<div class="campos lead">' + campo('nombre', 'Tu nombre', 'text', 'Ej.: Carlos', true) + campo('contacto', 'Tu WhatsApp', 'tel', 'Ej.: 612 345 678', false, 'tel') + campo('email', 'Tu correo', 'email', 'Ej.: carlos@gmail.com', false, 'email') + '</div>' +
      '<p class="ayuda" style="font-size:13px">Solo lo uso para tener tu resultado delante si me escribes. No te apunto a nada, tranquilo. <a href="https://joangarciacoaching.com/privacidad/" target="_blank" rel="noopener">Privacidad</a></p>';
    $('siguiente').textContent = 'Ver mi resultado →';
  }

  function verResultado(){
    mostrar('cargando');
    var textos = T.cargando || ['Analizando tus respuestas…', 'Calculando tu resultado…', 'Preparando tu resultado…'];
    var t = 0, iv = setInterval(function(){ t++; if(t < textos.length) $('cargaTxt').textContent = textos[t]; }, 800);
    var res;
    try { res = T.calcular(R); } catch(e){ console.error(e); res = {html: '<p>Vaya, algo ha fallado al calcular tu resultado. Recarga la página y vuelve a intentarlo.</p>', resumen: ''}; }
    if(res.vacio){
      setTimeout(function(){ clearInterval(iv);
        $('resultado').innerHTML = '<div class="res-bloque"><h2>Así no te puedo decir mucho</h2><p>Has dejado casi todas las preguntas en blanco, y con eso no te puedo dar un resultado fiable (sería inventármelo). Contesta las que sepas, no hace falta que sean todas, y en un minuto lo tienes.</p></div><button class="btn btn-rojo" onclick="location.reload()">Volver a empezar →</button>';
        mostrar('resultado'); }, 1200);
      return;
    }
    var ciegos = puntosCiegos();
    avisar({recurso: T.recurso, test: T.nombre, nombre: L.nombre, contacto: L.contacto || null, email: L.email || null, origen: origen(),
      resultado: res.resumen, ciegos: ciegos.map(function(c){ return c[0]; }), respuestas: respuestasTexto(), apertura: apertura(res),
      prueba: location.hostname !== 'recursos.joangarciacoaching.com'});
    guardar({recurso: T.recurso, nombre: L.nombre, contacto: L.contacto || null, resultado: res.resumen, puntuacion: res.puntuacion, datos: {respuestas: R, ciegos: ciegos.map(function(c){ return c[0]; }), extra: res.extra || null, email: L.email || null}});
    var mensaje = 'Hola Joan, soy ' + L.nombre + '. He hecho tu ' + T.nombre + '. ' + res.resumen + (ciegos.length ? ' No sé: ' + ciegos.map(function(c){ return c[2] || c[0].toLowerCase(); }).join(', ') + '.' : '') + ' ¿Qué otro recurso me pasas para mi caso?';
    var html = res.html + (ciegos.length ? bloqueCiegos(ciegos) : '') + cta({mensaje: mensaje});
    setTimeout(function(){
      clearInterval(iv);
      $('resultado').innerHTML = html + '<button class="btn btn-sec" style="margin-top:14px" onclick="location.reload()">↺ Repetir</button>';
      mostrar('resultado');
    }, 2200);
  }

  /* Las respuestas en texto («pregunta → lo que eligió»), para la ficha de Telegram */
  function limpio(t){ return String(t == null ? '' : t).replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim(); }
  function respuestasTexto(){
    var out = [];
    T.paginas.forEach(function(p){ visibles(p).forEach(function(q){
      var v = R[q.id], txt = null;
      if(R[q.id + '_ns'] === NS || v === NS) txt = 'No lo sé';
      else if(q.tipo === 'datos'){
        var d = v || {};
        var partes = q.campos.filter(function(c){ return d[c.id] != null; }).map(function(c){ return limpio(c.label) + ' ' + d[c.id]; });
        txt = partes.length ? partes.join(', ') : null;
      } else if(v != null){
        var ops = q.tipo === 'freq' ? FREQ : (q.ops || []);
        var nombreDe = function(id){ var o = ops.filter(function(x){ return x[0] === id; })[0]; return o ? limpio(o[1]) : id; };
        txt = Array.isArray(v) ? (v.length ? v.map(nombreDe).join('; ') : null) : nombreDe(v);
      }
      if(txt) out.push(limpio(q.t) + ' → ' + txt);
    }); });
    return out;
  }

  /* Primer mensaje para abrirle por Instagram: una sola pregunta de A o B, sin vender (reglas de setting) */
  function apertura(res){
    var n = L.nombre ? ' ' + String(L.nombre).split(' ')[0] : '';
    var peor = res.peor ? String(res.peor).toLowerCase() : null;
    var base = '¡Muy buenas' + n + '! He visto tu ' + T.nombre + '. ';
    var A = {
      'modo-ahorro': (peor ? 'Lo que más te está frenando es ' + peor + '. ' : '') + 'Cuéntame, ¿lo notas más en la energía del día a día o en que la barriga no se mueve?',
      'testosterona': (peor ? 'Lo que más te está bajando la testosterona es ' + peor + '. ' : '') + 'Cuéntame, ¿lo hiciste porque te notas sin energía últimamente o más por curiosidad?',
      'calculadora-metabolismo': 'Cuéntame, ¿la hiciste porque comes poco y aun así no bajas, o más por curiosidad?',
      'despensa': 'Cuéntame, ¿te salieron muchas cosas para cambiar o ibas bastante bien?',
      'entreno': 'Cuéntame, ¿ahora mismo entrenas más días de los que te salen o menos?',
      'barriga': 'Cuéntame, ¿la notas más hinchada al final del día o ya desde que te levantas?',
      'descanso': (peor ? 'Lo que más te quita descanso es: ' + peor + '. ' : '') + 'Cuéntame, ¿te cuesta más dormirte o te despiertas de madrugada?'
    };
    return base + (A[T.recurso] || 'Cuéntame, ¿lo hiciste porque te notas a medio gas últimamente o más por curiosidad?');
  }

  function puntosCiegos(){
    var out = [];
    T.paginas.forEach(function(p){ p.preguntas.forEach(function(q){
      if(q.ciego && (R[q.id] === NS || R[q.id + '_ns'] === NS)) out.push(q.ciego);
    }); });
    return out;
  }
  function bloqueCiegos(c){
    return '<div class="res-bloque"><h3>Tus puntos ciegos</h3><p class="muted" style="margin-bottom:12px">Esto es lo que has marcado como «no lo sé». Y al final, lo que no conoces de tu cuerpo no lo puedes ajustar (es justo lo que trabajo con mis clientes en la Lectura Metabólica).</p>' +
      '<ul class="errores">' + c.map(function(x){ return '<li class="ciego"><b>👁 ' + x[0] + '</b>' + x[1] + '</li>'; }).join('') + '</ul></div>';
  }

  /* ---------- Utilidades de resultado ---------- */
  function val(v){ return v == null || v === NS ? null : parseInt(v, 10); }
  function anillo(valor, color, titulo, etiqueta, unidad){
    return '<div class="score"><div class="anillo" style="background:conic-gradient(' + color + ' ' + (Math.min(100, valor) * 3.6) + 'deg,#2a2a2a 0)"><div class="num"><b>' + valor + '</b><small>' + (unidad || 'de 100') + '</small></div></div>' +
      '<div><div class="etiqueta" style="color:' + color + '">' + etiqueta + '</div><h2>' + titulo + '</h2></div></div>';
  }
  function barra(label, pct, nota, color){
    return '<div class="barra"><div class="l"><span>' + label + '</span><span>' + nota + '</span></div><div class="t"><div style="width:' + Math.max(3, Math.min(100, pct)) + '%;background:' + (color || 'var(--rojo)') + '"></div></div></div>';
  }
  function lista(items){
    if(!items.length) return '<ul class="errores"><li class="bien"><b>✅ No veo errores graves</b>Vas por buen camino, la verdad. Lo que te falta es afinar.</li></ul>';
    return '<ul class="errores">' + items.map(function(e){ return '<li><b>❌ ' + e[0] + '</b>' + e[1] + '</li>'; }).join('') + '</ul>';
  }
  function acciones(items){ return '<ol class="acciones">' + items.map(function(t, k){ return '<li><i>' + (k + 1) + '</i><span>' + t + '</span></li>'; }).join('') + '</ol>'; }

  return {CONFIG: CONFIG, FREQ: FREQ, NS: NS, guardar: guardar, evento: evento, cta: cta, urlWhatsApp: urlWhatsApp,
    iniciar: iniciar, empezar: empezar, lead: lead, elegir: elegir, dato: dato, siguiente: siguiente, atras: atras,
    val: val, anillo: anillo, barra: barra, lista: lista, acciones: acciones, esc: esc};
})();
