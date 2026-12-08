/* Test: ¿Por qué te levantas cansado aunque duermas 8 horas? (palabra clave: la que elija Joan)
   Cada respuesta vale de 0 (bien) a 3 (te quita descanso). Un área cuenta si tiene al menos 2 respuestas.
   Resultado: la causa principal (la que más puntúa) + la calidad del descanso (de 0 a 100, más alto = mejor). */
var AREAS = [
  {id:'cortisol', nombre:'Cortisol alto por la noche'},
  {id:'energia', nombre:'Te quedas sin energía de madrugada'},
  {id:'luz', nombre:'Reloj interno desajustado'},
  {id:'metabolismo', nombre:'Metabolismo en modo ahorro'},
  {id:'cortes', nombre:'Sueño cortado sin que te enteres'}
];
function f(id, area, t, extra){ var o = {id: id, area: area, tipo: 'freq', t: t}; for(var k in extra || {}) o[k] = extra[k]; return o; }
function u(id, area, t, ops, extra){ var o = {id: id, area: area, tipo: 'una', t: t, ops: ops}; for(var k in extra || {}) o[k] = extra[k]; return o; }

var PAGINAS = [
  {titulo: 'Cómo duermes', preguntas: [
    {id:'horas', tipo:'una', t:'¿Cuántas horas pasas en la cama?', ops:[['m7','Menos de 7'],['78','Entre 7 y 8'],['89','Entre 8 y 9'],['9','Más de 9']]},
    {id:'cansado', tipo:'freq', t:'Te levantas cansado, como si no hubieras dormido.'},
    f('ene1', 'energia', 'Te despiertas entre las 2 y las 5 de la madrugada, activado o con el corazón acelerado.'),
    f('ene2', 'energia', 'Te despiertas con sudores, hambre o la boca seca.'),
    f('cor1', 'cortisol', 'Te cuesta dormirte porque la cabeza no para.'),
    u('cort1', 'cortes', '¿Cuántas veces te levantas a orinar por la noche?', [['0','Ninguna'],['1','1 vez'],['2','2 veces'],['3','3 o más']]),
    f('cort2', 'cortes', 'Te despiertas varias veces aunque te vuelvas a dormir enseguida.')
  ]},
  {titulo: 'Tu día', preguntas: [
    u('luz1', 'luz', '¿Te da la luz del sol en la primera hora después de despertarte?', [['0','Sí, casi todos los días'],['1','Algunos días'],['2','Pocas veces'],['3','Casi nunca']]),
    u('luz2', 'luz', '¿A qué hora te sueles acostar?', [['0','Antes de las 23:00'],['1','Entre las 23:00 y las 23:30'],['2','Entre las 23:30 y las 00:30'],['3','Después de las 00:30']]),
    u('luz3', 'luz', 'Entre semana y el fin de semana, ¿cuánto cambia tu hora de despertarte?', [['0','Casi nada'],['1','Menos de 1 hora'],['2','1-2 horas'],['3','Más de 2 horas']]),
    f('luz4', 'luz', 'Usas el móvil, el ordenador o la tele en la última hora antes de dormir.'),
    u('cor2', 'cortisol', '¿Hasta qué hora tomas café o bebidas con cafeína?', [['0','No tomo, o solo por la mañana'],['1','Hasta las 15:00'],['2','Hasta las 18:00'],['3','Después de las 18:00']]),
    f('cor3', 'cortisol', 'Pasas el día con prisas, estrés o sin desconectar del trabajo.'),
    u('cor4', 'cortisol', '¿A qué hora sueles acabar de entrenar?', [['0','Antes de las 18:00'],['1','Entre las 18:00 y las 20:00'],['3','Después de las 20:00'],['nf','No entreno']])
  ]},
  {titulo: 'Lo que comes y tu cuerpo', preguntas: [
    u('ene3', 'energia', '¿Cómo es tu cena normalmente?', [['0','Completa y con hidratos (arroz, patata, fruta…)'],['2','Ligera: ensalada, proteína y poco más'],['3','Casi sin hidratos, o no ceno'],['1','Muy abundante']]),
    u('ene4', 'energia', '¿Haces low carb, keto o ayunos?', [['0','No'],['1','De vez en cuando'],['2','Varias veces por semana'],['3','Casi siempre']]),
    u('cort3', 'cortes', '¿Cuánto tiempo pasa entre que acabas de cenar y te acuestas?', [['0','2 horas o más'],['1','Entre 1 y 2 horas'],['3','Menos de 1 hora']]),
    u('cort4', 'cortes', '¿Bebes alcohol por la noche?', [['0','Nunca o casi nunca'],['1','1-2 noches por semana'],['2','3-4 noches'],['3','Casi todas las noches']]),
    f('cort5', 'cortes', 'Bebes mucha agua o infusiones en las 2 horas antes de dormir.'),
    f('met1', 'metabolismo', 'Tienes las manos o los pies fríos, o frío cuando otros están bien.'),
    u('met2', 'metabolismo', '¿Cuánto tiempo del año pasas a dieta o comiendo poco para no engordar?', [['0','Nunca o casi nunca'],['1','Alguna temporada'],['2','Buena parte del año'],['3','Casi todo el año']]),
    f('met3', 'metabolismo', 'Tienes bajones de energía a media tarde o antojo de dulce por la noche.'),
    {id:'temp', area:'metabolismo', tipo:'una', t:'¿Sabes cuál es tu temperatura al despertar?', ayuda:'Medida con un termómetro, nada más abrir los ojos.', ops:[['3','Sí, por debajo de 36,5 °C'],['0','Sí, 36,5 °C o más']], noSe: true,
      ciego: ['Tu temperatura al despertar', 'Es la señal más clara de si tu metabolismo está en modo ahorro. Un cuerpo frío por la mañana duerme y se recupera peor.', 'mi temperatura al despertar']},
    {id:'ronca', tipo:'una', t:'¿Roncas fuerte o te han dicho que dejas de respirar mientras duermes?', ops:[['no','No'],['poco','Ronco algo'],['si','Sí']], noSe: 'No lo sé, duermo solo',
      ciego: ['Si roncas o dejas de respirar', 'Es una causa de cansancio que ningún hábito arregla. Si te pasa, consúltalo con tu médico.', 'si ronco o dejo de respirar']}
  ]}
];

/* Por qué te quita descanso cada causa */
var EXPLICA = {
  cortisol: 'Tu cuerpo llega a la noche en modo alerta. El cortisol (la hormona del estrés) debería estar alto por la mañana y bajo por la noche, pero con prisas, café por la tarde o entrenos tarde se queda arriba. Duermes, pero en un sueño superficial: tu cuerpo no baja la guardia y no se recupera.',
  energia: 'Tu cuerpo se queda sin combustible a media noche. Cuando cenas poco, sin hidratos, o haces low carb o ayunos, tu reserva de energía del hígado se vacía de madrugada. Para no quedarse sin azúcar, tu cuerpo tira de adrenalina y cortisol: por eso te despiertas a las 3-4 activado, sudando o con hambre. No es falta de horas: es falta de energía.',
  luz: 'Tu reloj interno no sabe qué hora es. Sin luz del sol por la mañana, con pantallas hasta tarde y con horarios que cambian cada fin de semana, la melatonina sale tarde y floja. Puedes estar 9 horas en la cama, pero tu cuerpo no hace bien las fases de sueño profundo.',
  metabolismo: 'Tu cuerpo está en modo ahorro. Tras mucho tiempo comiendo poco o a dieta, tu metabolismo baja: menos calor, menos energía y peor recuperación por la noche. Un cuerpo que ahorra no tiene energía de sobra para repararse mientras duermes, por eso te levantas igual de cansado.',
  cortes: 'Tu sueño se corta muchas veces sin que te des cuenta. Levantarte a orinar, cenar tarde o pesado, beber mucho antes de dormir o el alcohol fragmentan el sueño: no llegas o no te quedas en el sueño profundo, que es el que de verdad descansa. Muchas veces ni recuerdas haberte despertado.'
};
var MEJOR = {
  cortisol: 'Llegas a la noche bastante tranquilo: es tu punto fuerte.',
  energia: 'Le das a tu cuerpo suficiente energía para la noche: es tu punto fuerte.',
  luz: 'Tu reloj interno está bien ajustado: es tu punto fuerte.',
  metabolismo: 'Tu metabolismo responde bien: es tu punto fuerte.',
  cortes: 'Tu sueño apenas se corta: es tu punto fuerte.'
};
var ACCIONES = {
  cortisol: ['Último café antes de las 15:00. Si puedes, cámbialo por té verde a granel.', 'Desactiva las notificaciones (sobre todo las del trabajo) 2 horas antes de dormir.', 'Si entrenas, que acabe antes de las 20:00, aunque sean 45 minutos.'],
  energia: ['Cena con hidratos: 300-450 g de patata, boniato o arroz bien cocido, y 2-3 piezas de fruta con miel de postre.', 'Aparca el low carb y los ayunos mientras arreglas el descanso.', 'Si te sigues despertando de madrugada, prueba un vaso de leche con miel antes de acostarte.'],
  luz: ['Nada más despertar, 5-10 minutos a la luz del sol, sin gafas (mejor entre las 8:00 y las 12:30).', 'Acuéstate y levántate a la misma hora todos los días, también el fin de semana (máximo 1 hora de diferencia).', 'Al atardecer, luces cálidas y bajas. Y en vez de scroll en la cama, un audiolibro o podcast con duración fija.'],
  metabolismo: ['Deja de recortar: come suficiente en cada comida, también en la cena.', 'Mírate la temperatura nada más despertar unos días: si sube, tu cuerpo está saliendo del modo ahorro.'],
  cortes: ['Termina de cenar 2 horas antes de acostarte, y deja de beber 2 horas antes.', 'No te pases con la sal en la cena y quita las infusiones de la noche: te hacen levantarte a orinar.', 'Si bebes alcohol por la noche, quítalo 2 semanas y fíjate en cómo te levantas.']
};
var HIDRATOS = '<b>Los hidratos son la base de un buen descanso</b>: fruta, miel y arroz o patata en la cena le dan a tu cuerpo la energía que necesita para repararse por la noche sin tirar de cortisol. Añade comida rica en magnesio y glicina (caldo de huesos, vísceras).';

JG.iniciar({
  recurso: 'descanso',
  nombre: 'test del descanso',
  paginas: PAGINAS,
  cargando: ['Analizando tus respuestas…', 'Revisando tu día y tus noches…', 'Buscando qué te quita el descanso…'],
  calcular: function(R){
    var pts = AREAS.map(function(a){ return {id: a.id, nombre: a.nombre, s: 0, n: 0}; });
    var porId = {}; pts.forEach(function(p){ porId[p.id] = p; });
    PAGINAS.forEach(function(p){ p.preguntas.forEach(function(q){
      if(!q.area) return;
      var v = R[q.id]; if(v == null || v === JG.NS) return;
      var n = parseInt(v, 10); if(isNaN(n)) return;
      porId[q.area].s += n; porId[q.area].n++;
    }); });
    pts.forEach(function(p){ p.pct = p.n ? p.s / (p.n * 3) : null; });
    var conDatos = pts.filter(function(p){ return p.n >= 2; });
    if(!conDatos.length) return {vacio: true};

    var media = conDatos.reduce(function(x, p){ return x + p.pct; }, 0) / conDatos.length;
    var cans = R.cansado != null ? parseInt(R.cansado, 10) / 3 : null;
    var malo = cans == null ? media : media * .7 + cans * .3;
    var calidad = Math.max(5, Math.min(97, Math.round(100 - malo * 100)));
    var orden = conDatos.slice().sort(function(a, b){ return b.pct - a.pct; });
    var peor = orden[0], mejor = orden[orden.length - 1];
    var muchas = R.horas === '89' || R.horas === '9';

    var titulo, color, texto;
    if(calidad < 40){ titulo = 'Duermes, pero no descansas'; color = '#d70438'; texto = (muchas ? 'Pasas muchas horas en la cama, pero tu cuerpo apenas se recupera. ' : 'Tu cuerpo apenas se recupera por la noche. ') + 'Por eso te levantas igual o más cansado de lo que te acostaste. No necesitas dormir más: necesitas que tu sueño vuelva a ser reparador.'; }
    else if(calidad < 60){ titulo = 'Tu descanso está a medio gas'; color = '#ff2d5c'; texto = 'Tu cuerpo descansa, pero bastante menos de lo que debería' + (muchas ? ' para todas las horas que duermes' : '') + '. Hay cosas concretas que le están quitando calidad a tu sueño, y se pueden corregir.'; }
    else if(calidad < 80){ titulo = 'Descansas bien, pero puedes afinar'; color = '#f0a020'; texto = 'Tu sueño es bastante bueno. Hay un par de detalles que, si los corriges, van a notarse en tu energía de la mañana.'; }
    else { titulo = 'Tu descanso es bueno'; color = '#7fb36e'; texto = 'Tu sueño es reparador. Si aun así te notas cansado, puede que la causa esté en otra parte (comida, entreno, hormonas): ahí es donde miraría.'; }

    var barras = pts.slice().sort(function(a, b){ return (b.pct == null ? -1 : b.pct) - (a.pct == null ? -1 : a.pct); }).map(function(p){
      if(p.n < 2) return JG.barra(p.nombre, 3, 'Sin datos suficientes', '#555');
      var c = p.pct >= .55 ? '#d70438' : p.pct >= .3 ? '#f0a020' : '#7fb36e';
      return JG.barra(p.nombre, p.pct * 100, p.pct >= .55 ? 'Te quita descanso' : p.pct >= .3 ? 'Mejorable' : 'Bien', c);
    }).join('');

    var foco = orden.filter(function(p){ return p.pct >= .3; }).slice(0, 2);
    if(!foco.length) foco = [peor];
    var acc = [HIDRATOS];
    foco.forEach(function(p, i){ acc = acc.concat(i === 0 ? ACCIONES[p.id] : ACCIONES[p.id].slice(0, 2)); });

    var hayMejor = mejor && peor && mejor.id !== peor.id && mejor.pct < .3;
    var ronca = R.ronca === 'si';
    var horasTxt = {m7:'menos de 7 h', '78':'7-8 h', '89':'8-9 h', '9':'más de 9 h'}[R.horas];
    var resumen = 'Calidad de mi descanso: ' + calidad + '/100 (' + titulo + ').' + (horasTxt ? ' Duermo ' + horasTxt + '.' : '') + ' Lo que más me quita descanso: ' + peor.nombre + '.' + (hayMejor ? ' Lo que mejor llevo: ' + mejor.nombre + '.' : '') + (ronca ? ' Ronco fuerte o dejo de respirar.' : '');
    var html =
      '<div class="res-bloque">' + JG.anillo(calidad, color, titulo, 'La calidad de tu descanso', 'de 100') + '<p>' + texto + '</p></div>' +
      '<div class="res-bloque"><h3>Qué te quita descanso, de más a menos</h3><div class="barras">' + barras + '</div>' +
      '<div class="destacado" style="margin-top:16px">Tu causa principal: <b>' + peor.nombre + '</b>.<br>' + EXPLICA[peor.id] + '</div>' +
      (hayMejor ? '<p class="muted" style="margin-top:12px;font-size:15px">Lo que mejor llevas: <b style="color:var(--texto)">' + mejor.nombre + '</b>. ' + MEJOR[mejor.id] + '</p>' : '') + '</div>' +
      (ronca ? '<div class="res-bloque"><h3>Ojo con los ronquidos</h3><p class="muted">Roncar fuerte o dejar de respirar mientras duermes puede ser apnea del sueño, y eso te quita descanso aunque hagas todo lo demás bien. Coméntaselo a tu médico: tiene solución.</p></div>' : '') +
      '<div class="res-bloque"><h3>Por dónde empezar</h3>' + JG.acciones(acc) +
      '<p class="muted" style="margin-top:12px;font-size:15px">¿Quieres el protocolo completo? <a href="https://docs.google.com/document/d/1EVq0GAdR4msfPABdZkdKIE_HZAp8p59ABGbXJJF3YZ8/view" target="_blank" rel="noopener" style="color:var(--rojo);font-weight:600">Aquí tienes mi guía del sueño con vídeo →</a></p></div>';
    return {html: html, resumen: resumen, puntuacion: calidad, peor: peor.nombre, extra: {areas: pts, horas: R.horas || null, ronca: R.ronca || null}};
  }
});
