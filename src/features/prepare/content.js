// Contenido editable de preparación. Cada sección indica sus fuentes de referencia.
export const SOURCES = {
  pcm: { name: 'Plataforma del Estado Peruano (gob.pe) – Recomendaciones para prepararte de huaicos y aluviones', url: 'https://www.gob.pe/37566-recomendaciones-para-prepararte-de-huaicos-y-aluviones' },
  indeci: { name: 'INDECI – Medidas de preparación ante lluvias intensas y peligros asociados', url: 'https://www.gob.pe/institucion/indeci/noticias/838989-indeci-recomienda-medidas-de-preparacion-ante-lluvias-intensas-y-peligros-asociados' },
  senamhi: { name: 'SENAMHI – Servicio Nacional de Meteorología e Hidrología', url: 'https://www.senamhi.gob.pe/' },
  minsa: { name: 'Ministerio de Salud (MINSA)', url: 'https://www.gob.pe/minsa' },
}

export const GUIDES = [
  {
    id: 'antes', title: 'Antes', subtitle: 'Prepárate con tu familia',
    items: [
      'Elabora tu Plan Familiar de Emergencia: acuerden un punto de reunión y cómo se comunicarán.',
      'Prepara tu mochila para emergencias con agua, alimentos no perecibles, linterna, radio a pilas y botiquín.',
      'Infórmate sobre las zonas más vulnerables de tu comunidad y las rutas de evacuación que indiquen las autoridades.',
      'Mantén limpios de basura los canales y desagües cercanos. Limpia techos solo si es seguro hacerlo.',
      'Sigue los avisos oficiales de SENAMHI y de Defensa Civil.',
    ],
    sources: ['indeci', 'pcm', 'senamhi'],
  },
  {
    id: 'durante', title: 'Durante', subtitle: 'Protege tu vida',
    items: [
      'Sigue las indicaciones de las autoridades y de los equipos de primera respuesta.',
      'Si debes evacuar, ve a una zona segura por las rutas indicadas y lleva tu mochila para emergencias.',
      'Aléjate de ríos y quebradas. No cruces agua o barro en movimiento, ni a pie ni en vehículo.',
      'No regreses por tus pertenencias.',
    ],
    sources: ['pcm', 'indeci'],
  },
  {
    id: 'despues', title: 'Después', subtitle: 'Regresa con cuidado',
    items: [
      'Vuelve a casa solo cuando las autoridades lo indiquen.',
      'Evita transitar por las zonas por donde pasó el huaico o la inundación.',
      'No toques cables ni equipos eléctricos mojados.',
      'No consumas agua ni alimentos que estuvieron en contacto con el agua de la inundación. Ante síntomas, acude a un establecimiento de salud.',
    ],
    sources: ['pcm', 'minsa'],
  },
]

// IDs estables: el progreso guardado no se pierde si cambia el texto.
export const CHECKLIST = [
  { id: 'agua', label: 'Agua potable' },
  { id: 'alimentos', label: 'Alimentos no perecibles' },
  { id: 'linterna', label: 'Linterna y pilas' },
  { id: 'radio', label: 'Radio a pilas' },
  { id: 'botiquin', label: 'Botiquín y medicamentos personales' },
  { id: 'documentos', label: 'Documentos protegidos en bolsa impermeable' },
  { id: 'contactos', label: 'Contactos de emergencia anotados en papel' },
  { id: 'plan', label: 'Plan familiar y punto de reunión acordados' },
]
