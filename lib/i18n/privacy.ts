import type { Dict } from "./rich";

/** Privacy policy. The Spanish version is the aviso de privacidad a Mexican
 *  reader expects, not a translation of the English headings. */

const address = "San Antonio de las Minas, Final de Calle Plata S/N, Ensenada, Baja California, 22766, México";

const en = {
  meta: {
    title: "Privacy Policy",
    description:
      "How Cardon Digital handles personal information: what we collect, what we never collect, and the rights you have.",
  },
  eyebrow: "Legal",
  title: "Privacy Policy",
  effective: "Effective 2026-12-19. Applies to cardondigital.com.",
  intro:
    `Daniel Hack operates Cardon Digital as a persona física con actividad empresarial and is the data controller for this website. His business address is ${address}.`,
  notH: "What this site does not do",
  notList: [
    "No data resale of any kind, and no sharing of your details for marketing.",
    "No accounts, and no form on this site feeds a marketing database.",
    "No Google script loads before you have said yes to it, and if you say no, none loads at all.",
  ],
  measureH: "Measurement, and the question we ask first",
  measureBody:
    "When measurement is switched on, this site can load two Google products: Google Analytics 4, which tells us which pages people read, and Google Ads conversion measurement, which tells us which ads brought them here. Neither one loads until you accept. Before you answer, the pages you receive carry no Google script at all, not even one that would decide for itself not to run. While measurement is switched off entirely, you are asked nothing and nothing from Google is loaded. Where enabled, Vercel Web Analytics counts visits without cookies, seeing only the page, the source mark on the link you followed, the site that sent you, your country, your device type, browser and operating system, and nothing that identifies you, so it needs no consent.",
  measureList: [
    "The pages you open on this site, and how you arrived at them.",
    "Your approximate location from your IP address, and your device and browser type.",
    "Three actions we count as conversions: writing to us, counted when the contact form delivers your message or when a contact link opens your email client; opening WhatsApp; and opening the booking link.",
    "Google sets its own cookies to do this. We never sell what is collected.",
  ],
  measureWithdraw:
    "Your answer is kept in one first-party cookie named cardon-consent, which holds nothing but the word granted or denied for six months and is what stops us asking again on every page. To change your answer, clear this site's cookies in your browser: cardon-consent goes with them, nothing from Google loads on your next visit, and we ask you again.",
  deviceH: "What is stored on your device",
  deviceBody:
    "Three things, all of them ours and all of them small. Your light-or-dark display preference, kept in your browser's local storage. A cardon-locale cookie holding es or en for a year, written only if you switch language. And, once measurement is switched on and you have answered, the cardon-consent cookie described above. If you accept measurement, Google also sets its own cookies through the tag. You can clear any of them at any time through your browser settings.",
  contactH: "What we receive if you contact us",
  contactBody:
    "There is always a written way to reach us, and it has two shapes: the contact form where this site can deliver mail itself, and a plain link that opens your own email client where it cannot. Only one of them is ever on the page. WhatsApp and the booking link, when the page shows them, hand you over to those services under their own policies. Through the form you give us your name, your email address and your message, plus your winery or business and your WhatsApp number if you choose to fill them in, and the services you ticked if you built a package, and it reaches our own inbox through the service that delivers mail for this site, which handles it only in order to deliver it. The form sends two things you did not type: the page you were on when you wrote, and whatever marks that page's own address was carrying, which is how we learn which of our own pages and links start conversations. Those marks are read from the address of the page you write us from and from nowhere else, so if you arrived on a marked link and then read a while before writing, there is no mark left to send. If you reached this site from an answer in an AI assistant (ChatGPT, Perplexity, Gemini, Copilot or Claude), the form also sends that assistant's name, taken from the mark on the link you followed or from the site your browser reports as the one that sent you here; nothing else about that page or your conversation there is sent. For each message we also write one line to our server log, holding the time, your language, the winery or business name if you gave one and two of those marks, the click identifier and the lane, plus the assistant's name if you came from one, and never your name, your address or what you wrote; if a message cannot be delivered, that line also carries the first letter of your name, the domain of your address and how long your message was in characters, so a failure is visible without keeping a second copy of your message. If you write by email instead, we receive your address and whatever you choose to tell us; the subject line we prepare carries that same lane in brackets, which you can read and delete before you send, and the WhatsApp and booking links carry it the same way. Either way we use it to reply and, if we end up working together, to deliver the work. We keep correspondence as ordinary business records, writing to us does not put you on any mailing list, and we never sell or share your details for marketing.",
  outreachH: "Business outreach",
  outreachBody:
    "We also write to businesses that have not contacted us, to offer them our web and software services. The business contact details we use (business name, line of business, address, and published phone and email) come from public sources: INEGI’s National Statistical Directory of Economic Units (DENUE), Google Maps, and the business’s own website or social pages. Daniel Hack, the data controller named at the top of this policy, at the address given there, uses them only to make that offer and to handle the answer. To stop these messages, reply “no” to ours or write to the contact address below. You do not need to give a reason or send documents. We honour the request within 48 hours and keep your address on a do-not-contact list so that we do not write again.",
  hostingH: "Hosting and server logs",
  hostingBody:
    "This site is served by a hosting provider that, like all hosts, processes standard technical logs (IP address, browser type, pages requested) for security and reliability. We do not use these logs to profile visitors.",
  clientH: "Client data",
  clientBody:
    "In client engagements we routinely work inside business systems that contain personal data (for example customer or applicant records). That data is processed under the client's instructions and our written agreement with them: access is limited to the people doing the work, it is used only to deliver the engagement, and it is never extracted for any other purpose. Where an engagement runs a system for a client, our written agreement keeps that system's data, and every backup of it, in accounts in the client's own name: a backup each day where the system runs, kept for the period that provider's plan gives, and a copy each week with a second storage provider, also in the client's name, kept thirty days, so no single provider's failure can lose the record. We hold no rolling copy of a client's data ourselves, and none of it is data this website collects or touches: everything above about forms, logs and cookies is about this site alone. Questions about a specific company's data should go to that company; we support our clients in answering them.",
  rightsH: "Your rights",
  rightsBody:
    "Under Mexico's Federal Law on Protection of Personal Data (LFPDPPP) you have the rights of access, rectification, cancellation, and objection (ARCO). If you are in the European Economic Area or the United Kingdom, the GDPR gives you similar rights of access, correction, deletion, restriction, portability, and objection; where we process correspondence, we do so on the basis of legitimate interest in responding to you, where we measure with Google, we do so on the basis of the consent you give, and the cookieless visit count rests on our legitimate interest in knowing how many people reach the site and from where. California residents: we do not sell or share personal information as those terms are defined in the CCPA. If you disagree with our response to an ARCO request or receive no response in time, you may seek protection from the Secretaría Anticorrupción y Buen Gobierno.",
  procedureH: "How to exercise your ARCO rights",
  procedure: "Email the contact below with your name, a reply address and the right you wish to exercise. Include documents proving your identity and, if someone represents you, their identity and authority. Describe the data concerned (optional for access). For a correction, specify the change and include supporting documents. You can use the same contact to withdraw consent or limit use or disclosure.",
  timing: "We will communicate our decision within 20 business days of receiving your request. If granted, we will act within 15 business days after our response. When justified, either period may be extended once by the same length.",
  tracking: "This site does not respond to your browser’s Do Not Track signal. You can decline optional Google measurement and still contact us. If you accept it, Google may associate your activity across sites.",
  transfersH: "Service providers and disclosures",
  transfers: "Cloudflare processes technical data to deliver and protect the site. Resend handles contact form messages on our behalf for delivery. We do not sell contact details or transfer them for third-party marketing. We may disclose data when required by law. Please leave sensitive personal information out of your message.",
  contactHeading: "Contact",
  note: "If we change what this site collects, this policy is updated first and the change is visible here, with a new effective date.",
};

const es: typeof en = {
  meta: {
    title: "Aviso de Privacidad",
    description:
      "Cómo trata Cardon Digital los datos personales: qué recabamos, qué nunca recabamos y los derechos que usted tiene.",
  },
  eyebrow: "Legal",
  title: "Aviso de Privacidad",
  effective:
    "Vigente desde el 19 de diciembre de 2026. Aplica a cardondigital.com.",
  intro:
    `Daniel Hack, persona física con actividad empresarial que opera Cardon Digital, es el responsable del tratamiento de sus datos personales en este sitio. Su domicilio es ${address}.`,
  notH: "Lo que este sitio no hace",
  notList: [
    "Sin reventa de datos de ningún tipo, y sin compartir sus datos con fines de mercadotecnia.",
    "Sin cuentas, y ningún formulario de este sitio alimenta una base de datos de mercadotecnia.",
    "Ningún script de Google se carga antes de que usted lo acepte, y si usted dice que no, no se carga ninguno.",
  ],
  measureH: "La medición y la pregunta que le hacemos antes",
  measureBody:
    "Cuando la medición está activa, este sitio puede cargar dos productos de Google: Google Analytics 4, que nos dice qué páginas se leen, y la medición de conversiones de Google Ads, que nos dice qué anuncios trajeron a quien las leyó. Ninguno se carga hasta que usted acepte. Antes de que usted responda, las páginas que recibe no traen ningún script de Google, ni siquiera uno que decidiera por su cuenta no ejecutarse. Mientras la medición está apagada por completo, no se le pregunta nada y no se carga nada de Google. Cuando está activo, Vercel Web Analytics cuenta las visitas sin cookies, y solo registra la página, la marca de origen del enlace que siguió, el sitio desde el que llegó, su país, su tipo de dispositivo, su navegador y su sistema operativo, nada que lo identifique, por lo que no necesita su consentimiento.",
  measureList: [
    "Las páginas que abre en este sitio y cómo llegó a ellas.",
    "Su ubicación aproximada a partir de su dirección IP, y el tipo de dispositivo y de navegador.",
    "Tres acciones que contamos como conversiones: escribirnos, que se cuenta cuando el formulario entrega su mensaje o cuando un enlace de contacto abre su programa de correo; abrir WhatsApp; y abrir el enlace de agenda.",
    "Google pone sus propias cookies para lograrlo. Nunca vendemos lo que se recaba.",
  ],
  measureWithdraw:
    "Su respuesta se guarda en una sola cookie propia llamada cardon-consent, que no contiene más que la palabra granted o denied durante seis meses y es lo que evita que le preguntemos en cada página. Para cambiar su respuesta, borre las cookies de este sitio desde su navegador: cardon-consent se va con ellas, en su siguiente visita no se carga nada de Google y le volvemos a preguntar.",
  deviceH: "Lo que se guarda en su dispositivo",
  deviceBody:
    "Tres cosas, todas nuestras y todas pequeñas. Su preferencia de modo claro u oscuro, guardada en el almacenamiento local de su navegador. Una cookie cardon-locale con es o en durante un año, que se escribe solo si usted cambia de idioma. Y, una vez que la medición está activa y usted ya respondió, la cookie cardon-consent descrita arriba. Si acepta la medición, Google también pone sus propias cookies a través de la etiqueta. Puede borrar cualquiera de ellas cuando quiera desde la configuración de su navegador.",
  contactH: "Lo que recibimos si usted nos escribe",
  contactBody:
    "Siempre hay una manera escrita de contactarnos, y tiene dos formas: el formulario de contacto cuando este sitio puede entregar correo por su cuenta, y un enlace simple que abre su propio programa de correo cuando no puede. Solo una de las dos está en la página. WhatsApp y el enlace de agenda, cuando la página los muestra, lo llevan a esos servicios bajo las políticas de ellos. Por el formulario usted nos da su nombre, su correo y su mensaje, más su bodega o empresa y su WhatsApp si decide llenarlos, y los servicios que marcó si armó un paquete, y llega a nuestro propio buzón a través del servicio que entrega el correo de este sitio, que lo trata solo para entregarlo. El formulario manda dos cosas que usted no escribió: la página en la que estaba al escribirnos y las marcas que trajera la dirección de esa misma página, que es como sabemos cuáles de nuestras páginas y enlaces inician conversaciones. Esas marcas se leen de la dirección de la página desde la que nos escribe y de ningún otro lado, así que si llegó por un enlace marcado y luego leyó un rato antes de escribir, ya no queda marca que mandar. Si llegó a este sitio desde una respuesta de un asistente de inteligencia artificial (ChatGPT, Perplexity, Gemini, Copilot o Claude), el formulario manda también el nombre de ese asistente, tomado de la marca del enlace que siguió o del sitio que su navegador reporta como el que lo trajo aquí; no se manda nada más de esa página ni de su conversación ahí. Por cada mensaje escribimos además una línea en el registro de nuestro servidor, con la hora, su idioma, el nombre de la bodega o empresa si lo dio y dos de esas marcas, el identificador del clic y el carril, más el nombre del asistente si llegó desde uno, y nunca su nombre, su correo ni lo que escribió; si un mensaje no se logra entregar, esa línea lleva también la primera letra de su nombre, el dominio de su correo y cuántos caracteres medía su mensaje, para que la falla se vea sin guardar una segunda copia de su mensaje. Si nos escribe por correo, recibimos su dirección y lo que usted decida contarnos; el asunto que le preparamos lleva entre corchetes ese mismo carril, que usted puede leer y borrar antes de enviar, y los enlaces de WhatsApp y de agenda lo llevan igual. En cualquier caso lo usamos para responderle y, si terminamos trabajando juntos, para entregar el trabajo. Guardamos la correspondencia como registros ordinarios del negocio, escribirnos no lo da de alta en ninguna lista de correo, y nunca vendemos ni compartimos sus datos con fines de mercadotecnia.",
  outreachH: "Contacto comercial con negocios",
  outreachBody:
    "También escribimos a negocios que no nos han contactado, para ofrecerles nuestros servicios web y de software. Los datos de contacto del negocio que usamos (nombre comercial, giro, domicilio, y teléfono y correo publicados) provienen de fuentes públicas: el Directorio Estadístico Nacional de Unidades Económicas (DENUE) del INEGI, Google Maps y el sitio web o las redes sociales del propio negocio. Daniel Hack, el responsable identificado al inicio de este aviso, con el domicilio que ahí se indica, los usa solo para hacer esa oferta y atender la respuesta. Para dejar de recibir estos mensajes, responda «no» al nuestro o escriba al correo de contacto que aparece abajo. No necesita dar un motivo ni enviar documentos. Atendemos la baja en un máximo de 48 horas y conservamos su dirección en una lista de exclusión para no volver a escribirle.",
  hostingH: "Alojamiento y registros del servidor",
  hostingBody:
    "Este sitio lo sirve un proveedor de alojamiento que, como todos, procesa registros técnicos estándar (dirección IP, tipo de navegador, páginas solicitadas) por seguridad y estabilidad. No usamos esos registros para perfilar visitantes.",
  clientH: "Datos de clientes",
  clientBody:
    "En los trabajos con clientes entramos de forma habitual a sistemas del negocio que contienen datos personales (por ejemplo registros de clientes o de candidatos). Esos datos se tratan bajo las instrucciones del cliente y nuestro acuerdo escrito con él: el acceso se limita a quien hace el trabajo, se usa solo para entregar el proyecto y nunca se extrae para otro fin. Cuando un trabajo opera un sistema para un cliente, nuestro acuerdo escrito mantiene los datos de ese sistema, y cada respaldo de ellos, en cuentas a nombre del propio cliente: un respaldo diario donde corre el sistema, guardado por el periodo que dé el plan de ese proveedor, y una copia semanal con un segundo proveedor de almacenamiento, también a nombre del cliente, guardada treinta días, para que la falla de un solo proveedor no pueda perder el registro. Nosotros no guardamos ninguna copia continua de los datos de un cliente, y nada de eso son datos que este sitio recabe ni toque: todo lo anterior sobre formularios, registros y cookies es de este sitio solamente. Las preguntas sobre los datos de una empresa en particular van dirigidas a esa empresa; nosotros la apoyamos para responderlas.",
  rightsH: "Sus derechos",
  rightsBody:
    "Conforme a la Ley Federal de Protección de Datos Personales en Posesión de los Particulares (LFPDPPP), usted tiene los derechos de acceso, rectificación, cancelación y oposición (derechos ARCO). Si usted se encuentra en el Espacio Económico Europeo o en el Reino Unido, el RGPD le da derechos parecidos de acceso, corrección, supresión, limitación, portabilidad y oposición; cuando tratamos correspondencia, lo hacemos con base en el interés legítimo de responderle, cuando medimos con Google, lo hacemos con base en el consentimiento que usted otorga, y el conteo de visitas sin cookies se basa en nuestro interés legítimo en saber cuántas personas llegan al sitio y desde dónde. Residentes de California: no vendemos ni compartimos datos personales en el sentido que la CCPA da a esos términos. Si no está conforme con nuestra respuesta a su solicitud ARCO o vence el plazo sin respuesta, puede solicitar la protección de sus derechos ante la Secretaría Anticorrupción y Buen Gobierno.",
  procedureH: "Cómo ejercer sus derechos ARCO",
  procedure: "Escriba al correo de contacto que aparece abajo. Indique su nombre, dónde desea recibir la respuesta y qué derecho quiere ejercer. Adjunte documentos que acrediten su identidad y, si actúa mediante representante, la identidad y las facultades de esa persona. Describa los datos de que se trata (opcional para el acceso). Para una rectificación, indique el cambio y adjunte los documentos que lo sustenten. Por el mismo medio puede revocar el consentimiento o solicitar que limitemos el uso o la divulgación de sus datos.",
  timing: "Le comunicaremos nuestra decisión dentro de los 20 días hábiles siguientes a la recepción de su solicitud. Si procede, la haremos efectiva dentro de los 15 días hábiles siguientes a la respuesta. Cuando exista justificación, cada plazo podrá ampliarse una sola vez por un periodo igual.",
  tracking: "Este sitio no responde a la señal Do Not Track de su navegador. Puede rechazar la medición opcional de Google y seguir en contacto con nosotros. Si la acepta, Google puede asociar su actividad entre sitios.",
  transfersH: "Proveedores y comunicación de datos",
  transfers: "Cloudflare trata datos técnicos para servir y proteger el sitio. Resend trata por nuestra cuenta los mensajes del formulario para entregarlos. No vendemos sus datos de contacto ni los transferimos para mercadotecnia de terceros. Podemos comunicarlos cuando la ley nos obligue. Evite incluir datos personales sensibles en su mensaje.",
  contactHeading: "Contacto",
  note: "Si cambiamos lo que este sitio recaba, primero se actualiza este aviso y el cambio se ve aquí, con una nueva fecha de vigencia.",
};

export type PrivacyDict = typeof en;
export const privacy: Dict<PrivacyDict> = { en, es };
