import type { SiteCopy } from './copy.en';

export const COPY_ES = {
  nav: { services: 'Servicios', team: 'Abogados', trust: 'Reconocimientos', contact: 'Contacto' },
  localeSwitch: { label: 'View in English' },
  skipLink: { label: 'Saltar al contenido' },
  demoBanner: {
    body: 'Demo de plantilla. Alvarez & Roure es un despacho ficticio.',
    cta: 'Bravely Templates',
  },
  hero: {
    credential: 'Colegiados · Derecho migratorio · Familias y empleadores desde 2009',
    title: 'Asesoría migratoria, en su idioma.',
    body: 'Diecisiete años representando a familias y empleadores ante USCIS y las cortes de inmigración.',
    cta: 'Solicite una consulta',
  },
  services: { title: 'Áreas de práctica', body: 'Trabajo enfocado en los casos que atendemos cada semana.' },
  team: {
    title: 'Abogados',
    body: 'Usted trabajará directamente con uno de nosotros, no con un gestor de casos.',
    members: [
      {
        name: 'Daniela Alvarez',
        role: 'Socia fundadora',
        bio: 'Representa a familias en trámites consulares y ajuste de estatus.',
        image: '/team/alvarez.jpg',
        alt: 'Daniela Alvarez, socia fundadora',
      },
      {
        name: 'Tomás Roure',
        role: 'Socio',
        bio: 'Atiende peticiones por empleo y defensa contra la deportación.',
        image: '/team/roure.jpg',
        alt: 'Tomás Roure, socio',
      },
    ],
  },
  trust: {
    title: 'Reconocimientos',
    logoAlts: ['Asociación de abogados de inmigración', 'Colegio de abogados estatal', 'Reconocimiento entre colegas'],
    quotes: [
      { quote: 'Nos explicaron cada paso en español y lo presentaron en inglés. Mi madre ya está aquí.', name: 'R. Medina', detail: 'Petición familiar' },
      { quote: 'Nuestras transferencias H-1B se han aprobado sin un solo RFE.', name: 'K. Osei', detail: 'Empleador' },
    ],
  },
  contact: {
    title: 'Solicite una consulta',
    body: 'Indíquenos cómo comunicarnos con usted y de qué se trata el caso. Respondemos en un día hábil.',
    labels: { name: 'Nombre completo', email: 'Correo electrónico', phone: 'Teléfono (opcional)', topic: 'Asunto', message: 'Descripción breve' },
    messageHint: 'Una o dos frases son suficientes — por favor no incluya detalles del caso, documentos ni información médica.',
    disclaimer:
      'El envío de este formulario no establece una relación abogado-cliente. Por favor no envíe información confidencial ni urgente hasta que hayamos confirmado la representación.',
    submit: 'Enviar',
    topicPlaceholder: 'Seleccione un asunto',
  },
  thanks: {
    title: 'Gracias — hemos recibido su mensaje.',
    body: 'Respondemos en un día hábil. Si su caso es urgente, llame a la oficina.',
    back: 'Volver al inicio',
    demoNotice: {
      label: 'Aviso de la plantilla',
      body: 'Este formulario está en modo de demostración: no se envió nada y ningún mensaje llegó a nadie. Configure intake.action en src/config/site.ts con el endpoint de su proveedor — consulte docs/integrations.md.',
    },
  },
  notFound: { title: 'Página no encontrada', body: 'Esa página no existe.', back: 'Volver al inicio' },
  footer: { rights: 'Todos los derechos reservados.', attorneyAdvertising: 'Publicidad de abogados. Los resultados anteriores no garantizan un resultado similar.' },
  meta: {
    title: 'Alvarez & Roure — Asesoría migratoria en inglés y español',
    description: 'Despacho de inmigración en Florida que representa a familias y empleadores ante USCIS y las cortes de inmigración.',
  },
} satisfies SiteCopy;
