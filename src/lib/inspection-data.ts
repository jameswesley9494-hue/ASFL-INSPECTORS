import type { Standard } from './types';

export const standards: Standard[] = [
  {
    id: 'cumplimiento',
    name: 'Cumplimiento',
    weight: 0.1,
    criteria: [
      {
        id: 'A',
        text: 'Registro Nacional de Incorporación (RNI)',
        dimension: 'Requisitos Indispensables',
        description: 'Registro de la Procuraduría General de la República en el que se asienta la documentación constitutiva de las ASFL.',
        verification: 'Certificado de incorporación, en físico y/o en el SIGASFL.',
        notes: 'Verificar antes de la visita si están cargados en el SIGASFL y solicitar que los carguen en caso de que no lo estén.',
        nonScoring: true
      },
      {
        id: 'B',
        text: 'Resolución de Incorporación',
        dimension: 'Requisitos Indispensables',
        description: 'Documento definitivo de incorporación emitido por la Procuraduría General de la República.',
        verification: 'Documento: Resolución de Incorporación. En los casos de modificación estatutaria, debe presentar la Resolución de Aprobación a la modificación.',
        nonScoring: true
      },
      {
        id: 'C',
        text: 'Estatutos sociales',
        dimension: 'Requisitos Indispensables',
        description: 'Normas que regulan la constitución y funcionamiento de una organización. Estos deben estar en cumplimiento del artículo 4 de la Ley 122-05.',
        verification: 'Documento: Estatutos Sociales, firmado y sellado por el Registro Civil y Conservaduría de Hipotecas del Ayuntamiento y la Procuraduría General de la República o Corte de Apelación correspondiente.',
        nonScoring: true
      },
      {
        id: 'D',
        text: 'Registro Nacional de Contribuyente (RNC) activo',
        dimension: 'Requisitos Indispensables',
        description: 'Código único y permanente de identificación asignado a la organización por la Dirección General de Impuestos Internos (DGII) en el momento de su inscripción.',
        verification: 'Documento impreso o en digital que muestre la consulta del RNC en la página web de la DGII.\nNota: Para estar en cumplimiento, el RNC debe estar activo.\nEnlace de consulta: https://dgii.gov.do/herramientas/consultas/Paginas/RNC.aspx',
        nonScoring: true
      },
      {
        id: '1_1_1',
        text: 'Registro de la Oficina Nacional de la Propiedad Industrial (ONAPI) vigente',
        dimension: '1.1 Requisitos constitutivos',
        description: 'Certificación emitida por la Oficina Nacional de la Propiedad Industrial (ONAPI) para proteger el nombre, denominación, designación o abreviatura que identifica a una organización. Es válida por un período de 10 años.',
        verification: 'Certificación del ONAPI',
      },
      {
        id: '1_1_2',
        text: 'Habilitación sectorial vigente',
        dimension: '1.1 Requisitos constitutivos',
        description: 'Permiso para operar otorgado por el organismo sectorial competente. La Ley 122-05, artículo 35, establece que "La habilitación es de carácter voluntario para las asociaciones de beneficio mutuo, asociaciones mixtas y los órganos interasociativos de asociaciones sin fines de lucro que no desarrollen programas de servicios a terceras personas".\nSi la ASFL se encuentra en proceso de Registro y si no posee programas o proyectos de beneficio público a terceras personas, seleccionar "No aplica".',
        verification: 'Certificado de habilitación en físico o en el SIGASFL',
      },
      {
        id: '1_1_3',
        text: 'Acta de asamblea eleccionaria vigente',
        dimension: '1.1 Requisitos constitutivos',
        description: 'Acta de Asamblea que designa o ratifica la Junta Directiva o Consejo de Administración, vigente al momento de la visita.',
        verification: 'Acta de Asamblea que designa o ratifica la Junta Directiva o Consejo de Administración',
      },
      {
        id: '1_1_4',
        text: 'Relación de membresía actualizada',
        dimension: '1.1 Requisitos constitutivos',
        description: 'Listado de miembros que contiene los cambios realizados a su membresía, según lo establecido en el Artículo Núm. 3 de la Ley 122-05.',
        verification: 'Relación de membresía con los datos generales (nombres, nacionalidad, profesión, estado civil, número de la cédula de identidad y electoral o pasaporte y dirección domiciliaria).',
      },
      {
        id: '1_1_5',
        text: 'Licencias y/o permisos aplicables a su actividad',
        dimension: '1.1 Requisitos constitutivos',
        description: 'Requerimientos especiales para operar. Entran en esta categoría los permisos de salud, medioambientales, agrícolas, industriales, comerciales y mineros.',
        verification: 'Certificado correspondiente, en físico.',
      },
      {
        id: '1_1_6',
        text: 'Los miembros de la directiva no reciben remuneración',
        dimension: '1.1 Requisitos constitutivos',
        description: 'Se verifica si los miembros de la directiva son personas voluntarias, es decir, que no son remunerados por el desempeño de su función, en cumplimiento con el artículo 9 de la Ley 122-05. Se les puede compensar por gastos de dietas, viáticos, hoteles y transporte para su participación en actividades, conforme a lo establecido en el artículo 13 del Decreto Núm. 40-08.',
        verification: '1- Nómina de la asociación.\n2- Listado y/o nómina de la TSS.',
      },
      {
        id: '1_1_7',
        text: 'Domicilio conforme a lo establecido en sus estatutos y actas',
        dimension: '1.1 Requisitos constitutivos',
        description: 'Domicilio expresado detalladamente, conforme a lo establecido en el artículo 36 del Decreto Núm. 40-08. Deberá estar en los estatutos y/o actas de asamblea, así como en el SIGASFL.\nNota: Si nos encontramos ante el escenario de varios domicilios, según sus ejecuciones de proyectos, debe estar documentado para que este aspecto esté en cumplimiento.',
        verification: '1- Estatutos.\n2- Actas de asamblea.\n3- SIGASFL.',
      },
      {
        id: '1_2_1',
        text: 'Contabilidad organizada',
        dimension: '1.2 Requisitos financieros',
        description: 'Se verifica si tienen una contabilidad organizada, con indicación exacta de la procedencia de los ingresos, los gastos y las inversiones, en cumplimiento con el artículo 46 de la Ley 122-05.\nAsociaciones de menos de 12 meses de incorporadas: Lleva registro de su movimiento contable o tiene definida la manera en que registrará su movimiento contable. Explique en los comentarios.\nMicro - pequeña: se espera que tengan registros manuales o digitales.\nMediana - Grande: se espera que tengan registros digitales o un sistema con soportes de los ingresos, gastos e inversiones.',
        verification: '1- Registros manuales o digitales.\n2- Sistema contable en funcionamiento (solo para medianas y grandes).\n3- Metodología contable en definición validada por entrevista a los miembros y/o documento descriptivo en las asociaciones de menos de 12 meses de incorporadas.',
      },
      {
        id: '1_2_2',
        text: 'Poseen los estados financieros correspondientes al último año fiscal',
        dimension: '1.2 Requisitos financieros',
        description: 'Reportes que dan cuenta de la situación financiera de la organización en un año determinado. Si la organización recibe fondos públicos, estos estados deben estar auditados si recibe montos mayores a RD$3,000,000.00, según lo establecido en el artículo 32 de la Ley 122-05 y en las resoluciones aplicables emitidas por el CASFL.',
        verification: '1- Estados financieros (para todas las categorizaciones).\n2- Estados financieros auditados (si recibe fondos públicos por encima de RD$3,000,000.00).\n3- Declaración Jurada.',
      },
      {
        id: '1_3_1',
        text: 'Poseen la Declaración Jurada Informativa ante la DGII del último año fiscal y es coincidente con los estados financieros',
        dimension: '1.3 Requisitos fiscales',
        description: 'Documento en el que se declaran los ingresos o beneficios de las actividades obtenidas, dando constancia de los bienes y servicios prestados por su actividad económica, así como de su patrimonio al cierre del ejercicio fiscal, conforme a lo establecido en el artículo 51 de la Ley 122-05.',
        verification: 'Declaración Jurada Informativa ante la DGII del último año fiscal.',
      },
      {
        id: '1_3_2',
        text: 'Certificación del cumplimiento de las obligaciones fiscales',
        dimension: '1.3 Requisitos fiscales',
        description: 'Certificado de la Dirección General de Impuestos Internos (DGII), correspondiente al último período fiscal, que indica que la organización está al día con sus obligaciones tributarias.',
        verification: 'Certificado de la Dirección General de Impuestos Internos (DGII) correspondiente al último periodo fiscal.',
      },
      {
        id: '1_3_3',
        text: 'Balance al día en la Tesorería de la Seguridad Social (TSS)',
        dimension: '1.3 Requisitos fiscales',
        description: 'Documento que emite la Tesorería de la Seguridad Social (TSS) a petición de la parte interesada, certificando el estatus o condición del solicitante en la base de datos de la TSS.',
        verification: '1- Certificación de balance al día de la TSS con sus anexos, según aplique, emitida el día de la visita o en los últimos 30 días, con independencia de si tiene empleados o no.',
      },
    ],
  },
  {
    id: 'gobernanza',
    name: 'Gobernanza',
    weight: 0.3,
    criteria: [
      {
        id: '2_1_1',
        text: 'Misión, valores y objetivos correctamente definidos, conocidos y coherentes con su naturaleza',
        dimension: '2.1 Aspectos organizacionales',
        description: 'Se valida que la organización tenga una misión, valores y objetivos definidos, coherentes con su naturaleza y que sean conocidos por los miembros.',
        verification: '1- Entrevista con miembros de la ASFL.\n2- Estatutos Sociales.\n3- Listado de actividades / POA.'
      },
      {
        id: '2_1_2',
        text: 'Misión, valores y objetivos publicados',
        dimension: '2.1 Aspectos organizacionales',
        description: 'Se revisa que la misión, valores y objetivos estén visibles en el local, en la página web y/o en las redes sociales.',
        verification: '1- Página web de la organización.\n2- Redes Sociales.\n3- Local ASFL.'
      },
      {
        id: '2_1_3',
        text: 'Estructura organizacional aprobada, con perfiles y descripciones de puestos',
        dimension: '2.1 Aspectos organizacionales',
        description: 'La organización debe tener una estructura organizacional aprobada, perfiles y descripciones de puestos.',
        verification: '1- Organigrama aprobado.\n2- Perfiles de puestos.\n3- Descripción de puestos.\n4- Repositorio de Recursos Humanos.\n5- Estatutos Sociales.'
      },
      {
        id: '2_1_4',
        text: 'Los miembros de la Junta Directiva ejercen sus funciones de acuerdo a lo estipulado en los estatutos',
        dimension: '2.1 Aspectos organizacionales',
        description: 'Los miembros de la Junta Directiva tienen sus funciones claras, conocidas por todos los miembros y acordes a los estatutos.',
        verification: 'Estatutos Sociales.'
      },
      {
        id: '2_1_5',
        text: 'Celebración de asambleas conforme a lo establecido en los estatutos',
        dimension: '2.1 Aspectos organizacionales',
        description: 'Se valida la celebración de asambleas ordinarias, eleccionarias y extraordinarias conforme a lo establecido en sus estatutos.',
        verification: 'Últimas 3 actas de asamblea registradas en físico o en el SIGASFL.'
      },
      {
        id: '2_1_6',
        text: 'Cumplimiento de los mecanismos de gobierno definidos en los estatutos',
        dimension: '2.1 Aspectos organizacionales',
        description: 'Mide la capacidad y oportunidad que tienen los miembros de ostentar cargos en la junta directiva, respetando la normativa de elección que establecen los estatutos.',
        verification: 'Últimas actas de asambleas eleccionarias, según corresponda.'
      },
      {
        id: '2_2_1',
        text: 'Se evalúa el desempeño del equipo de dirección, colaboradores y personal contratado',
        dimension: '2.2 Aspectos gerenciales',
        description: 'Consiste en evaluar el rendimiento del equipo de la alta dirección, colaboradores y equipo contratado.',
        verification: '1- Evaluación de desempeño.\n2- Mecanismos de control de calidad.\n3- Encuestas a los beneficiarios o al personal.\n4- Actas de asamblea.\n5- Minutas de reuniones.'
      },
      {
        id: '2_2_2',
        text: 'Se capacita a los miembros y al personal de forma continua',
        dimension: '2.2 Aspectos gerenciales',
        description: 'Los miembros de la junta directiva y el personal se capacitan en áreas y temas afines a la naturaleza de su organización, de forma continua.',
        verification: '1- Certificados.\n2- Plataforma de aprendizaje o correos electrónicos.'
      },
      {
        id: '2_2_3',
        text: 'Se toman decisiones basadas en información disponible',
        dimension: '2.2 Aspectos gerenciales',
        description: 'Se verifica si la junta directiva toma decisiones fundamentadas en evidencia (datos, estudios, indicadores de la organización, etc.).',
        verification: '1- Resultados de encuestas.\n2- Evidencias de evaluaciones.\n3- Indicadores de eficiencia, calidad, productividad, etc.\n4- Otros reportes analizados por la ASFL.'
      },
      {
        id: '2_3_1',
        text: 'Planificación vigente y coherente con la naturaleza de la ASFL',
        dimension: '2.3 Planificación',
        description: 'Se verifica si las actividades son coherentes con la naturaleza, la misión y los objetivos de la asociación, según sus estatutos.',
        verification: '1- Plan Operativo Anual.\n2- Plan Estratégico Institucional.\n3- Listado de actividades.'
      },
      {
        id: '2_3_2',
        text: 'Proyectos, programas y actividades definidos',
        dimension: '2.3 Planificación',
        description: 'Se valida si cuentan con planes de proyectos, según sus descripciones de las actividades y programas de la organización.',
        verification: '1- Portafolio de proyectos.\n2- Plan Estratégico Institucional.\n3- Términos de referencia de proyectos.'
      },
      {
        id: '2_3_3',
        text: 'Proyectos, programas y actividades frecuentes',
        dimension: '2.3 Planificación',
        description: 'La organización desarrolla actividades de forma frecuente durante el año, mostrando operatividad constante.',
        verification: '1- Plan Operativo Anual.\n2- Reporte de actividades y/o memorias.\n3- Horarios de operaciones publicados.'
      },
      {
        id: '2_3_4',
        text: 'Existe un mecanismo o sistema de seguimiento periódico de las actividades',
        dimension: '2.3 Planificación',
        description: 'Se verifica si poseen un mecanismo de monitoreo de la ejecución de las actividades para evaluar su cumplimiento.',
        verification: '1- Minutas de reuniones.\n2- Reportes periódicos de ejecución.'
      },
      {
        id: '2_3_5',
        text: 'Presenta evidencias del cumplimiento de las actividades incluidas en su planificación',
        dimension: '2.3 Planificación',
        description: 'La organización posee evidencias del cumplimiento de las actividades descritas en su planificación.',
        verification: '1- Fotografías.\n2- Listas/registros de asistencia.\n3- Informes técnicos.\n4- Publicaciones en medios digitales.'
      },
      {
        id: '2_3_6',
        text: 'Identifica y evalúa periódicamente los riesgos internos y externos que pudieran afectar su estabilidad financiera y operativa',
        dimension: '2.3 Planificación',
        description: 'Se mide si la organización posee mecanismos para la identificación, control y evaluación de aspectos que pudieran evitar que cumpla sus objetivos.',
        verification: '1- Plan Estratégico Institucional.\n2- Plan Operativo Anual.\n3- Matriz de riesgos.'
      },
      {
        id: '2_4_1',
        text: 'Posee un inventario de todos los bienes muebles e inmuebles pertenecientes a la asociación',
        dimension: '2.4 Mecanismos de control',
        description: 'Si la organización posee activos, se verifica que exista un inventario.',
        verification: 'Inventario de activos.'
      },
      {
        id: '2_4_2',
        text: 'Maneja una nómina de empleados con información detallada',
        dimension: '2.4 Mecanismos de control',
        description: 'Se verifica si la nómina de empleados contiene nombres, salarios y todos los descuentos aplicados.',
        verification: '1- Nómina interna.\n2- Nómina de la TSS.'
      },
      {
        id: '2_4_3',
        text: 'Posee mecanismos de gestión de información de su población beneficiaria, orientados a salvaguardar la identidad e integridad de estos',
        dimension: '2.4 Mecanismos de control',
        description: 'Se verifica que la organización tenga mecanismos para gestionar la información personal de la población beneficiaria.',
        verification: 'Documentos para el resguardo de datos personales.'
      },
      {
        id: '2_4_4',
        text: 'Cuenta con mecanismos establecidos para prevenir conflictos de intereses',
        dimension: '2.4 Mecanismos de control',
        description: 'Se verifica si la organización cuenta con mecanismos para abordar los posibles conflictos de intereses.',
        verification: '1- Política de conflictos de intereses.\n2- Lineamientos establecidos.'
      },
      {
        id: '2_4_5',
        text: 'Cuenta con documento donde establece criterios de recepción y validación de donaciones',
        dimension: '2.4 Mecanismos de control',
        description: 'Se valida si la organización cuenta con un documento con criterios específicos sobre recepción de donaciones.',
        verification: '1- Política de donaciones.\n2- Registro de donaciones recibidas.'
      },
      {
        id: '2_4_6',
        text: 'Existe un código de conducta conocido por los miembros, colaboradores y el personal contratado',
        dimension: '2.4 Mecanismos de control',
        description: 'Se verifica si la organización dispone de un código de conducta que oriente las normas de comportamiento.',
        verification: '1- Estatutos.\n2- Código de conducta.'
      },
      {
        id: '2_4_7',
        text: 'Cuenta con mecanismos y/o sistemas de registro de quejas y denuncias',
        dimension: '2.4 Mecanismos de control',
        description: 'Se verifica si la organización tiene mecanismos de registro de quejas y un plan de respuesta.',
        verification: '1- Buzones o canales de denuncia.\n2- Encuestas de satisfacción.'
      },
      {
        id: '2_5_1',
        text: 'Infraestructura adecuada para la eficacia de sus procesos',
        dimension: '2.5 Infraestructura',
        description: 'Se observa la condición de la infraestructura, considerando que sea adecuada para cumplir con su misión.',
        verification: '1- Observación directa.\n2- Fotografías.'
      },
      {
        id: '2_5_2',
        text: 'Se evidencian medidas de seguridad en la infraestructura',
        dimension: '2.5 Infraestructura',
        description: 'Se observa si el local cuenta con medidas de seguridad contra incendios, accidentes y desastres naturales.',
        verification: '1- Observación directa.\n2- Fotografías.'
      },
      {
        id: '2_6_1',
        text: 'Tiene prácticas para promover la sostenibilidad ambiental en sus operaciones y actividades',
        dimension: '2.6 Sostenibilidad',
        description: 'Se verifica si la organización toma medidas para proteger el medioambiente.',
        verification: '1- Observación directa.\n2- Evidencias aportadas por la ASFL.'
      },
      {
        id: '2_6_2',
        text: 'Evidencia acciones de sostenibilidad financiera para garantizar la continuidad de sus programas en el tiempo',
        dimension: '2.6 Sostenibilidad',
        description: 'Se verifica la diversidad de las fuentes de ingresos y resultados positivos en los estados financieros.',
        verification: '1- Estados financieros.\n2- Sistema contable.'
      }
    ],
  },
  {
    id: 'transparencia',
    name: 'Transparencia',
    weight: 0.4,
    criteria: [
      {
        id: '3_1_1',
        text: 'Maneja productos bancarios a nombre de la organización',
        dimension: '3.1 Manejo de fondos',
        description: 'Se valida si la organización posee cuenta bancaria u otro producto financiero a su nombre.',
        verification: '1- Comprobante de depósito o retiro reciente.\n2- Estado de cuenta o certificación bancaria.'
      },
      {
        id: '3_1_2',
        text: 'Realiza movimientos de fondos principalmente por medio de transferencias bancarias',
        dimension: '3.1 Manejo de fondos',
        description: 'Se valida en qué medida la organización realiza transacciones a través de productos bancarios, evitando el efectivo.',
        verification: 'Movimientos de cuentas bancarias.'
      },
      {
        id: '3_1_3',
        text: 'Los servicios generales figuran a nombre de la organización',
        dimension: '3.1 Manejo de fondos',
        description: 'Se verifica que las facturas de servicios (luz, agua, teléfono) estén a nombre de la organización.',
        verification: '1- Facturas de servicios.\n2- Contrato de alquiler.'
      },
      {
        id: '3_1_4',
        text: 'Los ingresos están desglosados por fuente de financiamiento',
        dimension: '3.1 Manejo de fondos',
        description: 'Se verifica que esté identificado el origen de los ingresos, detallando financiador e importe.',
        verification: '1- Sistema contable.\n2- Estados financieros.'
      },
      {
        id: '3_1_5',
        text: 'Cuenta con un registro de las exoneraciones fiscales recibidas',
        dimension: '3.1 Manejo de fondos',
        description: 'Se verifica que la organización lleve un control de expedientes de exoneraciones fiscales recibidas.',
        verification: 'Registro de exoneraciones fiscales.'
      },
      {
        id: '3_2_1',
        text: 'Posee procedimientos definidos para la realización de las compras',
        dimension: '3.2 Adquisiciones',
        description: 'Documento que especifique los procedimientos de compras, presupuestos y autorizaciones.',
        verification: '1- Procedimiento de compras documentado.\n2- Evidencias de compras.'
      },
      {
        id: '3_2_2',
        text: 'Las compras se corresponden con la naturaleza de las actividades',
        dimension: '3.2 Adquisiciones',
        description: 'Se verifica que las compras realizadas coincidan con los fines institucionales de la organización.',
        verification: 'Muestra de facturas con valor fiscal.'
      },
      {
        id: '3_2_3',
        text: 'Tiene mecanismos para evaluar al proveedor cuando entregue el bien, servicio u obra',
        dimension: '3.2 Adquisiciones',
        description: 'Se verifica si existen criterios para evaluar la calidad del servicio o bien recibido.',
        verification: 'Documento de evaluación de proveedores.'
      },
      {
        id: '3_2_4',
        text: 'Se contratan proveedores que no están vinculados a algún miembro de la asociación',
        dimension: '3.2 Adquisiciones',
        description: 'Se verifica que no existan conflictos de intereses en la contratación de proveedores.',
        verification: 'Verificación de una muestra de proveedores.'
      },
      {
        id: '3_2_5',
        text: 'Mantiene una base de datos de proveedores aprobados',
        dimension: '3.2 Adquisiciones',
        description: 'Se verifica si la organización posee un registro de proveedores confiables.',
        verification: 'Registro de proveedores (físico o digital).'
      },
      {
        id: '3_3_1',
        text: 'Rendición de cuentas al día en el SIGASFL',
        dimension: '3.3 Rendición de cuentas',
        description: 'Se valida que la rendición de cuentas en el SIGASFL tenga máximo 3 meses de antigüedad.',
        verification: 'Consulta en el portal SIGASFL.'
      },
      {
        id: '3_4_1',
        text: 'Maneja canales de comunicación',
        dimension: '3.4 Apertura al público',
        description: 'Cuenta con medios de contacto actualizados (email, redes sociales, sitio web).',
        verification: '1- Correo institucional.\n2- Redes sociales activas.\n3- Portal web.'
      },
      {
        id: '3_4_3',
        text: 'Practica la rendición de cuentas abierta',
        dimension: '3.4 Apertura al público',
        description: 'Se verifica si comparte información sobre su gestión y finanzas de forma pública.',
        verification: '1- Memoria anual.\n2- Resumen ejecutivo.\n3- Publicaciones digitales.'
      }
    ],
  },
  {
    id: 'enfoque',
    name: 'Enfoque Programático',
    weight: 0.2,
    criteria: [
      {
        id: '4_1_1',
        text: 'Posee programas y proyectos alineados con las prioridades estatales',
        dimension: '4.1 Diseño de los programas y proyectos',
        description: 'Se verifica que las actividades respondan a necesidades sectoriales establecidas por el organismo rector.',
        verification: '1- Plan operativo anual.\n2- Perfiles de proyectos.'
      },
      {
        id: '4_1_2',
        text: 'Sus actividades, programas y proyectos están focalizados',
        dimension: '4.1 Diseño de los programas y proyectos',
        description: 'Se valida la coherencia entre las actividades y la misión de la organización.',
        verification: '1- Plan operativo.\n2- Estatutos Sociales.'
      },
      {
        id: '4_1_3',
        text: 'Los programas y proyectos se diseñan considerando su escalabilidad y replicabilidad',
        dimension: '4.1 Diseño de los programas y proyectos',
        description: 'Se valida si los programas pueden ampliarse o replicarse en otros contextos.',
        verification: '1- Perfiles de proyectos.\n2- Acuerdos de colaboración.'
      },
      {
        id: '4_1_4',
        text: 'Sus actividades están orientadas al desarrollo de la población beneficiaria',
        dimension: '4.1 Diseño de los programas y proyectos',
        description: 'Se valida un enfoque de desarrollo integral, evitando el asistencialismo puro.',
        verification: '1- Plan operativo.\n2- Reportes de actividades.'
      },
      {
        id: '4_2_1',
        text: 'Cuenta con criterios de selección de la población beneficiaria',
        dimension: '4.2 Beneficiarios',
        description: 'Se valida que existan criterios de selección de beneficiarios definidos y documentados.',
        verification: '1- Perfiles de proyectos.\n2- Planificación estratégica.'
      },
      {
        id: '4_2_2',
        text: 'Evalúa la experiencia de sus beneficiarios',
        dimension: '4.2 Beneficiarios',
        description: 'Se verifica si aplican encuestas de satisfacción u otros instrumentos de escucha.',
        verification: 'Encuestas de satisfacción o registros de diálogo.'
      },
      {
        id: '4_2_3',
        text: 'Conserva registros e indicadores de la población beneficiaria',
        dimension: '4.2 Beneficiarios',
        description: 'Se verifica si posee información demográfica y registros de sus beneficiarios.',
        verification: '1- Listados de beneficiarios.\n2- Base de datos institucional.'
      },
      {
        id: '4_3_1',
        text: 'Tiene mecanismos para evaluar el impacto de sus programas',
        dimension: '4.3 Impacto de los programas y proyectos',
        description: 'Se verifica si miden indicadores de efecto o realizan evaluaciones de impacto a largo plazo.',
        verification: 'Estudios, reportes de impacto o memorias técnicas.'
      },
      {
        id: '4_4_1',
        text: 'Tiene acuerdos de colaboración y alianzas estratégicas interinstitucionales',
        dimension: '4.4 Establecimiento de alianzas',
        description: 'Se verifica si la organización tiene acuerdos formales con otras instituciones.',
        verification: '1- Acuerdos firmados.\n2- Publicaciones de acciones conjuntas.'
      },
      {
        id: '4_5_1',
        text: 'Promueve el voluntariado',
        dimension: '4.5 Voluntariado',
        description: 'Se verifica si cuenta con voluntarios capacitados, según la Ley 61-13.',
        verification: '1- Política de voluntariado.\n2- Registro interno de voluntarios.'
      },
      {
        id: '4_6_1',
        text: 'Realiza incidencia en espacios públicos y de toma de decisiones',
        dimension: '4.6 Incidencia en políticas públicas',
        description: 'Se verifica si la organización participa en diálogos comunitarios o veeduría social.',
        verification: '1- Reportes de actividades.\n2- Fotografías y publicaciones.'
      }
    ],
  },
];