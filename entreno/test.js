/* Test: ¿Cuántos días deberías entrenar? (palabra clave ENTRENO)
   Basado en el enfoque de Joan: 3-4 días, unos 6-7 ejercicios a 2 series, series cerca del fallo técnico,
   descansos completos, energía alrededor del entreno (fruta/miel) y enfoque global, no un músculo al día. */
function si(R){ return R.dias !== '0'; }
var PAGINAS = [
  {titulo: 'Tu entreno ahora', preguntas: [
    {id:'objetivo', tipo:'una', t:'¿Qué quieres conseguir?', ops:[['barriga','Perder barriga y definir'],['musculo','Ganar músculo y verme más fuerte'],['ambos','Las dos cosas']]},
    {id:'dias', tipo:'una', t:'¿Cuántos días entrenas a la semana?', ops:[['0','Ninguno'],['2','1-2'],['3','3'],['4','4'],['5','5'],['6','6 o más']]},
    {id:'duracion', tipo:'una', t:'¿Cuánto dura cada sesión?', soloSi: si, ops:[['45','Menos de 45 min'],['60','45-60 min'],['90','60-90 min'],['120','Más de 90 min']]},
    {id:'rutina', tipo:'una', t:'¿Cómo organizas tu rutina?', soloSi: si, ops:[['weider','Un músculo o dos por día'],['global','Cuerpo completo o torso-pierna'],['libre','Sin estructura: lo que me apetece'],['clases','Clases, crossfit o sobre todo cardio']]},
    {id:'ejercicios', tipo:'una', t:'¿Cuántos ejercicios haces por sesión?', soloSi: function(R){ return si(R) && R.rutina !== 'clases'; }, ops:[['4','4 o menos'],['6','5-7'],['9','8-10'],['11','Más de 10']], noSe: true,
      ciego: ['Lo que haces en cada sesión', 'Si no tienes claro cuántos ejercicios y series haces, es imposible saber qué ajustar para progresar.', 'lo que hago en cada sesión']},
    {id:'intensidad', tipo:'una', t:'¿Llegas cerca del fallo en tus series (que no podrías hacer 1-2 repeticiones más)?', soloSi: si, ops:[['baja','Casi nunca'],['media','En algunas series'],['alta','En casi todas']], noSe: true,
      ciego: ['Lo cerca del fallo que entrenas', 'Si no sabes cuánto te queda en cada serie, tampoco sabes si le estás dando a tu cuerpo el estímulo que necesita para cambiar.', 'lo cerca del fallo que entreno']},
    {id:'progreso', tipo:'una', t:'¿Estás progresando?', soloSi: si, ops:[['sube','Sí, subo pesos o repeticiones'],['estanca','Llevo meses estancado'],['baja','Voy a peor']], noSe: 'No lo apunto',
      ciego: ['Si estás progresando', 'Si no apuntas pesos y repeticiones, vas a ciegas: no sabes si avanzas. Y sin progresión, tu cuerpo no tiene motivo para cambiar.', 'si estoy progresando']}
  ]},
  {titulo: 'Tu recuperación', preguntas: [
    {id:'recupera', tipo:'una', t:'¿Cómo te recuperas entre entrenos?', soloSi: si, ops:[['bien','Bien, llego con ganas'],['regular','Regular'],['mal','Mal: agujetas, cansancio o molestias']]},
    {id:'energia', tipo:'una', t:'¿Cómo llegas a entrenar?', soloSi: si, ops:[['energia','Con energía'],['cafe','Tirando de café o pre-entreno'],['arrastras','Arrastrándome']]},
    {id:'sueno', tipo:'una', t:'¿Cuántas horas duermes?', ops:[['s1','Menos de 6'],['s2','6-7'],['s3','7 o más']]},
    {id:'comer', tipo:'multi', t:'¿Haces alguna de estas cosas ahora?', ayuda:'Marca solo las que hagas.', ops:[['dieta','Estoy a dieta o comiendo menos para perder grasa'],['ayuno','Hago ayunos'],['entayunas','Entreno en ayunas'],['hidratos','Como pocos hidratos'],['ninguna','Ninguna']]},
    {id:'habitos', tipo:'multi', t:'¿Haces alguno de estos hábitos?', ayuda:'Marca solo los que hagas.', ops:[['sauna','Sauna'],['frio','Duchas frías o baños de hielo'],['madrugar','Me levanto muy temprano (antes de las 6:00)'],['ninguna','Ninguno']]},
    {id:'cardio', tipo:'una', t:'¿Cuánto cardio sueles hacer?', ops:[['diario','Casi a diario'],['3','3-4 veces por semana'],['2','1-2 veces por semana'],['nada','Nada o solo caminar']]},
    {id:'disponible', tipo:'una', t:'Siendo realista, ¿cuántos días podrías entrenar sin agobiarte?', ops:[['2','2'],['3','3'],['4','4'],['5','5 o más']]}
  ]}
];

JG.iniciar({
  recurso: 'entreno',
  nombre: 'test de los días de entreno',
  paginas: PAGINAS,
  cargando: ['Analizando tu entreno…', 'Calculando tu recuperación…', 'Eligiendo tus días ideales…'],
  calcular: function(R){
    var dias = R.dias != null ? parseInt(R.dias, 10) : null;
    var dur = parseInt(R.duracion || '0', 10), ej = R.ejercicios && R.ejercicios !== JG.NS ? parseInt(R.ejercicios, 10) : 0;
    var disp = R.disponible ? parseInt(R.disponible, 10) : 3;
    var comer = (R.comer || []).filter(function(x){ return x !== 'ninguna'; });
    var restringe = comer.length > 0;
    var habitos = (R.habitos || []).filter(function(x){ return x !== 'ninguna'; });
    var cardioAlto = R.cardio === 'diario' || (R.cardio === '3' && restringe);
    var recBuena = (R.recupera === 'bien' || dias === 0) && R.sueno === 's3' && !restringe && !cardioAlto && !habitos.length && R.energia !== 'arrastras';
    var rec = disp <= 2 ? 2 : (recBuena && disp >= 4 ? 4 : 3);
    var ahorro = R.energia === 'cafe' || R.energia === 'arrastras';
    var intDesconocida = R.intensidad === JG.NS || R.intensidad === 'baja';

    var E = [], ef = 100;
    if(dias >= 5){ E.push(['Entrenas más días de los que puedes recuperar', 'El músculo se construye (y la grasa se pierde) cuando descansas, no mientras entrenas. Con 3-4 días bien hechos avanzarías más, la verdad.']); ef -= dias >= 6 ? 22 : 15; }
    if(dur >= 120){ E.push(['Sesiones de más de hora y media', 'Con descansos completos y pocas series bien hechas, casi todo cabe en menos tiempo. Si se te va a tanto, normalmente es por ejercicios o series de relleno.']); ef -= 10; }
    else if(dur >= 90 && intDesconocida){ E.push(['Mucho tiempo sin saber cuánto aprietas', 'Más de una hora entrenando sin llegar cerca del fallo (o sin saber si llegas) es tiempo que al final no se convierte en estímulo.']); ef -= 8; }
    if(ej >= 9){ E.push(['Demasiados ejercicios', 'Con 8 o más por sesión es imposible darlo todo en cada uno. Mejor 6-7 como mucho, bien elegidos y apretando de verdad.']); ef -= 10; }
    if(R.rutina === 'weider'){ E.push(['Un músculo al día', 'La rutina de culturista te obliga a ir muchos días para tocar cada músculo una sola vez. Si quieres un buen físico sin vivir en el gimnasio, te funciona mejor un enfoque global.']); ef -= 10; }
    if(R.rutina === 'libre'){ E.push(['Sin estructura', 'Si cada día haces lo que te apetece, no hay progresión. Y sin progresión, tu cuerpo no tiene ningún motivo para cambiar.']); ef -= 12; }
    if(R.rutina === 'clases'){ E.push(['Mucho cansancio, poco estímulo', 'Las clases y el cardio te dejan reventado, pero no le dan a tu cuerpo la señal de construir músculo.']); ef -= 15; }
    if(R.intensidad === 'baja'){ E.push(['Te quedas lejos del fallo', 'Si acabas las series pudiendo hacer muchas más, tu cuerpo no tiene por qué adaptarse. Mejor pocas series, pero de verdad.']); ef -= 15; }
    if(R.progreso === 'estanca' || R.progreso === 'baja'){ E.push([R.progreso === 'baja' ? 'Vas a peor' : 'Llevas meses estancado', 'Es la señal más clara de que tu cuerpo no está asimilando lo que entrenas. Algo falla, ya sea el estímulo, la energía que le das o el descanso (y muchas veces es más de una cosa a la vez).']); ef -= R.progreso === 'baja' ? 15 : 10; }
    if(R.recupera === 'mal'){ E.push(['No te recuperas', 'Ahora mismo le estás pidiendo a tu cuerpo más de lo que puede asimilar.']); ef -= 10; }
    if(ahorro){ E.push([R.energia === 'cafe' ? 'Entrenas tirando de estimulantes' : 'Llegas a entrenar sin energía', 'Si necesitas café o pre-entreno para rendir, o llegas arrastrándote, puede que tu cuerpo esté en modo ahorro. Y eso no se arregla entrenando más: primero hay que recuperar la energía.']); ef -= 10; }
    if(restringe){ E.push(['Entrenas con poca energía disponible', 'Querer perder grasa no significa comer poco. Si entrenas a dieta, con ayunos o con pocos hidratos, tu cuerpo no tiene con qué recuperarse y acaba ahorrando (yo lo viví en mis años de keto y ayunos). En mi método se pierde grasa comiendo más, no menos, y los hidratos son lo primero.']); ef -= 10; }
    if(cardioAlto){ E.push([R.cardio === 'diario' ? 'Cardio casi a diario' : 'Cardio frecuente con poca comida', 'Le quita recursos a tu recuperación y, si encima vas justo de energía, tu cuerpo lo compensa gastando menos el resto del día. Caminar te da casi todo lo bueno sin ese peaje.']); ef -= 8; }
    if(habitos.length){ E.push(['Estrés extra encima del entreno', 'Sauna, frío o madrugar mucho también son estrés para tu cuerpo. Con buena energía pueden sumar, pero si ya te cuesta recuperarte, restan (y bastante).']); ef -= 6; }
    if(R.sueno === 's1'){ E.push(['Duermes muy poco', 'Con menos de 6 horas, por muy bien que entrenes, tu cuerpo no llega a recuperarse.']); ef -= 8; }
    if(dias === 0){ E.push(['Ahora mismo no entrenas', 'Sin fuerza, tu cuerpo no tiene motivo para mantener ni ganar músculo. Empezar con ' + rec + ' días bien hechos ya marca muchísima diferencia.']); ef = Math.min(ef, 40); }
    else if(dias != null && dias <= 2 && rec >= 3){ E.push(['Te falta un día', 'Con 1-2 días cuesta estimular todo el cuerpo lo suficiente. Con uno más ya lo notarías.']); ef -= 8; }
    ef = Math.max(10, Math.min(98, ef));

    var diag, color;
    if(dias === 0){ diag = 'Toca empezar'; color = '#f0a020'; }
    else if((dias != null && dias > rec) || dur >= 120 || ej >= 9 || R.recupera === 'mal' || cardioAlto){ diag = 'Estás entrenando de más'; color = '#d70438'; }
    else if((dias != null && dias < rec) || R.intensidad === 'baja'){ diag = 'Te falta estímulo'; color = '#f0a020'; }
    else if(ef >= 75){ diag = 'Tu entreno va bien encaminado'; color = '#7fb36e'; }
    else { diag = 'Tu entreno se puede optimizar'; color = '#f0a020'; }
    var texto = diag === 'Estás entrenando de más' ? 'Le estás pidiendo a tu cuerpo más de lo que puede recuperar, y por eso, aunque le metas ganas, tu físico no cambia como debería. Sé que cuesta creérselo, pero vas a avanzar más entrenando menos y mejor.'
      : diag === 'Te falta estímulo' ? 'Entrenas poco, o sin la intensidad suficiente como para que tu cuerpo tenga que cambiar. No hace falta vivir en el gimnasio, pero sí que cada serie cuente.'
      : diag === 'Toca empezar' ? 'Mucho mejor empezar con pocos días bien hechos que lanzarte a entrenar todos los días y dejarlo al mes (que es justo lo que le pasa a casi todo el mundo).'
      : 'Tienes una buena base, la verdad. Ahora se trata de pulir detalles para que cada sesión te rinda al máximo.';

    var acc0 = ['<b>' + rec + ' días de fuerza a la semana</b>, con un enfoque global en lugar de un músculo al día. Cómo repartirlos depende de tu caso: es justo lo que ajusto con cada cliente.',
      '<b>Pocos ejercicios bien elegidos</b> (unos 6-7) y <b>2 series de trabajo</b> por ejercicio, descansando lo necesario entre series.',
      'Cada serie de trabajo, <b>cerca del fallo técnico</b>: hasta la última repetición que sale con buena técnica.',
      '<b>Prioriza los hidratos</b>, sobre todo alrededor del entreno: patata, arroz o pan antes, y algo rápido durante (por ejemplo, miel en el agua). Es lo que te da energía para rendir y recuperarte.'];
    var acc = [acc0[3], acc0[0], acc0[1], acc0[2]];
    if(R.progreso !== 'sube') acc.push('Apunta pesos y repeticiones para saber si progresas de una semana a otra.');
    if(cardioAlto) acc.push('Cambia parte del cardio por <b>caminar</b>, y muévete 10-15 minutos después de cada comida.');

    var resumen = 'Me salen ' + rec + ' días a la semana. Diagnóstico: ' + diag + ' (eficiencia ' + ef + '/100).' + (dias != null ? ' Ahora entreno ' + (dias === 2 ? '1-2' : dias === 6 ? '6 o más' : dias) + ' días.' : '') + (ahorro ? ' Llego a entrenar ' + (R.energia === 'cafe' ? 'tirando de café' : 'sin energía') + '.' : '');
    var html =
      '<div class="res-bloque"><div class="score"><div class="anillo" style="background:conic-gradient(' + color + ' 360deg,#2a2a2a 0)"><div class="num"><b>' + rec + '</b><small>días/semana</small></div></div>' +
      '<div><div class="etiqueta" style="color:' + color + '">Tus días ideales</div><h2>' + diag + '</h2></div></div><p>' + texto + '</p></div>' +
      '<div class="res-bloque"><h3>La eficiencia de tu entreno</h3><div class="barras">' + JG.barra('Resultados por hora de gimnasio', ef, ef + '/100', ef >= 75 ? '#7fb36e' : ef >= 50 ? '#f0a020' : '#d70438') + '</div></div>' +
      '<div class="res-bloque"><h3>Lo que estás haciendo de más (o de menos)</h3>' + JG.lista(E.slice(0, 6)) + '</div>' +
      '<div class="res-bloque"><h3>Por dónde empezar con tu entreno</h3>' + JG.acciones(acc) + '</div>';
    return {html: html, resumen: resumen, puntuacion: ef, extra: {recomendados: rec, diagnostico: diag, comer: comer}};
  }
});
