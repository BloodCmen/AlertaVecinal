// Preguntas frecuentes revisadas. Editar aquí: pregunta, respuesta, palabras clave y fuentes (claves de prepare/content.js).
export const FAQ = [
  {
    id: 'mochila', question: '¿Qué debo preparar antes de una lluvia intensa?',
    answer: 'Prepara una mochila para emergencias con agua, alimentos no perecibles, linterna, radio a pilas, botiquín, medicamentos personales y documentos protegidos. Acuerda con tu familia un plan y un punto de reunión.',
    keywords: ['preparar', 'mochila', 'antes', 'kit', 'lluvia', 'prevenir', 'plan', 'familia'], sources: ['indeci', 'pcm'],
  },
  {
    id: 'inundacion', question: '¿Qué hago si mi vivienda se inunda?',
    answer: 'Ve a un lugar alto y seguro. Corta la electricidad solo si puedes hacerlo estando seco y sin riesgo. No camines por agua en movimiento. Si hay personas en peligro, llama a los servicios de emergencia.',
    keywords: ['inunda', 'inundacion', 'agua', 'casa', 'vivienda', 'entra', 'electricidad', 'luz'], sources: ['indeci'],
  },
  {
    id: 'huaico', question: '¿Qué debo hacer ante un huaico?',
    answer: 'Aléjate de inmediato del cauce hacia una zona segura, por las rutas que indiquen las autoridades, y lleva tu mochila para emergencias. No intentes cruzar el cauce ni regresar por tus pertenencias.',
    keywords: ['huaico', 'aluvion', 'quebrada', 'lodo', 'barro', 'deslizamiento', 'cauce', 'rio'], sources: ['pcm'],
  },
  {
    id: 'evacuar', question: '¿Cuándo y a dónde debo evacuar?',
    answer: 'Sigue las indicaciones de Defensa Civil y de tu municipalidad: ellas definen las rutas de evacuación y las zonas seguras. Esta aplicación no tiene rutas validadas por una autoridad.',
    keywords: ['evacuar', 'evacuacion', 'ruta', 'rutas', 'zona segura', 'donde ir', 'refugio', 'albergue'], sources: ['pcm', 'indeci'],
  },
  {
    id: 'salud', question: '¿Cómo evito enfermedades después de una inundación?',
    answer: 'Consume agua segura, lávate las manos con frecuencia, evita el agua estancada y desecha los alimentos que estuvieron en contacto con la inundación. Si tienes síntomas, acude a un establecimiento de salud: este asistente no puede darte un diagnóstico.',
    keywords: ['enfermedad', 'enfermedades', 'salud', 'despues', 'diarrea', 'fiebre', 'sintoma', 'sintomas', 'dengue', 'zancudo', 'agua segura'], sources: ['minsa'],
  },
  {
    id: 'medicinas', question: '¿Qué hago con mis medicamentos durante la emergencia?',
    answer: 'Lleva en tu mochila tus medicamentos de uso diario y una copia de tus recetas. Si se te acaban o se dañaron, consulta en un establecimiento de salud. No te automediques.',
    keywords: ['medicina', 'medicinas', 'medicamento', 'medicamentos', 'receta', 'pastillas', 'tratamiento'], sources: ['minsa'],
  },
  {
    id: 'reportar', question: '¿Cómo reporto una calle bloqueada?',
    answer: 'Entra a "Reportar", elige "Calle o carretera bloqueada", describe el problema y marca el punto en el mapa. Hazlo solo desde un lugar seguro. El reporte se revisa antes de publicarse y no avisa a los servicios de emergencia.',
    keywords: ['reportar', 'reporte', 'calle', 'bloqueada', 'carretera', 'pista', 'avisar', 'denunciar'], sources: [],
  },
  {
    id: 'alertas', question: '¿De dónde salen las alertas de esta aplicación?',
    answer: 'Cada alerta muestra su procedencia: oficial (con enlace al aviso original), ingreso manual del equipo o ejemplo de demostración. La aplicación no verifica las alertas automáticamente. Consulta siempre a SENAMHI y a Defensa Civil.',
    keywords: ['alerta', 'alertas', 'aviso', 'oficial', 'senamhi', 'fuente', 'confiable', 'nivel'], sources: ['senamhi'],
  },
  {
    id: 'despues', question: '¿Cuándo puedo volver a mi casa?',
    answer: 'Solo cuando las autoridades lo indiquen. Al regresar, no toques cables ni equipos eléctricos mojados y evita transitar por donde pasó el huaico o la inundación.',
    keywords: ['volver', 'regresar', 'casa', 'despues', 'retornar', 'cables'], sources: ['pcm'],
  },
]

// Palabras que indican una posible emergencia: se muestran primero los números de emergencia.
export const EMERGENCY_WORDS = ['emergencia', 'herido', 'herida', 'atrapado', 'atrapada', 'sangre', 'no respira', 'inconsciente', 'auxilio', 'socorro', 'me ahogo', 'arrastr', 'desaparecid', 'urgente', 'peligro ahora']
