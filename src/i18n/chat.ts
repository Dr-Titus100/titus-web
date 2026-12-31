// The chat window's words in each language. The window is in src/components/ChatWidget.astro.
// %privacy% and %contact% become links. The answers themselves come from the Worker in the visitor's language.
import type { Lang } from "./routes";

export type ChatWords = {
  open: string;
  close: string;
  title: string;
  intro: string;
  suggestions: string[];
  label: string;
  placeholder: string;
  send: string;
  thinking: string;
  notice: string;
  you: string;
  bot: string;
  offer: string;
  contactAsk: string;
  contactReply: string;
  contactOffer: string;
  yes: string;
  no: string;
  orForm: string;
  noThanks: string;
  formIntro: string;
  name: string;
  email: string;
  message: string;
  sendMessage: string;
  cancel: string;
  sending: string;
  finishCheck: string;
  missing: string;
  sent: string;
  failed: string;
  captcha: string;
  busy: string;
  offline: string;
  error: string;
  tooLong: string;
  restart: string;
  rateLabel: string;
  helpful: string;
  notHelpful: string;
  thanks: string;
  rateFailed: string;
  bookIntro: string;
  bookLink: string;
  bookHere: string;
  bookBack: string;
  bookTitle: string;
  bookSent: string;
  resize: string;
};

export const chatWords: Record<Lang, ChatWords> = {
  en: {
    open: "Ask a question",
    close: "Close the chat",
    title: "Ask about Titus and this site",
    intro: "Hi, I am Kojo. I answer questions about Titus, his work and experience, the tools and game on this site, and how to book a call or get in touch.",
    suggestions: ["What does Titus do?", "How do I book a call?", "What is titus-humanizer?", "What is titus-scraper?", "What is Sankofa Snake?"],
    label: "Your question",
    placeholder: "Type your question",
    send: "Send",
    thinking: "Writing an answer...",
    notice: "The site saves your questions and the chatbot's answers so Titus can make the answers more accurate. Please leave out private details. The %privacy% has more.",
    you: "You",
    bot: "Kojo",
    offer: "Would you like to send Titus a message about this from here?",
    contactAsk: "Send Titus a message",
    contactReply: "You can write to Titus here in the chat, and he replies by email.",
    contactOffer: "Would you like to fill in the message form here?",
    yes: "Yes, write to Titus",
    no: "No, thanks",
    orForm: "You can also use the %contact%.",
    noThanks: "No problem. Ask me something else whenever you like.",
    formIntro: "Titus replies by email.",
    name: "Your name",
    email: "Your email",
    message: "Your message",
    sendMessage: "Send the message",
    cancel: "Cancel",
    sending: "Sending...",
    finishCheck: "Please finish the spam check first.",
    missing: "Please fill in your name, a valid email address and a message.",
    sent: "Your message is on its way to Titus. He'll reply by email.",
    failed: "The message didn't send. Please try again, or use the %contact%.",
    captcha: "The spam check didn't pass. Please try it again.",
    busy: "Too many messages came from here in a short time. Please wait a minute and try again.",
    offline: "You seem to be offline. Check your connection and try again.",
    error: "The chatbot couldn't answer just now. Please try again in a moment, or use the %contact%.",
    tooLong: "Please keep your question under 500 characters.",
    restart: "Start over",
    rateLabel: "Was this helpful?",
    helpful: "Yes",
    notHelpful: "No",
    thanks: "Thanks. Titus will see this.",
    rateFailed: "That didn't save. Please try again.",
    bookIntro: "You can book a call on the booking page, or fill in the form here.",
    bookLink: "Book a call",
    bookHere: "Fill in the form here",
    bookBack: "Back to the chat",
    bookTitle: "Book a call with Titus",
    bookSent: "Your booking request is in. Titus will look at it soon.",
    resize: "Drag to resize the chat window, or use the arrow keys. Double-click to reset.",
  },
  es: {
    open: "Haz una pregunta",
    close: "Cerrar el chat",
    title: "Pregunta sobre Titus y este sitio",
    intro: "Hola, soy Kojo. Respondo preguntas sobre Titus, su trabajo y su experiencia, las herramientas y el juego de este sitio, y cómo reservar una llamada o ponerte en contacto.",
    suggestions: ["¿A qué se dedica Titus?", "¿Cómo reservo una llamada?", "¿Qué es titus-humanizer?", "¿Qué es titus-scraper?", "¿Qué es Sankofa Snake?"],
    label: "Tu pregunta",
    placeholder: "Escribe tu pregunta",
    send: "Enviar",
    thinking: "Escribiendo una respuesta...",
    notice: "El sitio guarda tus preguntas y las respuestas del chatbot para que Titus pueda hacerlas más precisas. Por favor, no incluyas datos privados. La %privacy% tiene más detalles.",
    you: "Tú",
    bot: "Kojo",
    offer: "¿Quieres enviarle a Titus un mensaje sobre esto desde aquí?",
    contactAsk: "Enviar un mensaje a Titus",
    contactReply: "Puedes escribirle a Titus aquí en el chat, y él responde por correo.",
    contactOffer: "¿Quieres rellenar el formulario de mensaje aquí?",
    yes: "Sí, escribir a Titus",
    no: "No, gracias",
    orForm: "También puedes usar el %contact%.",
    noThanks: "De acuerdo. Pregúntame otra cosa cuando quieras.",
    formIntro: "Titus responde por correo.",
    name: "Tu nombre",
    email: "Tu correo",
    message: "Tu mensaje",
    sendMessage: "Enviar el mensaje",
    cancel: "Cancelar",
    sending: "Enviando...",
    finishCheck: "Primero completa la verificación contra el spam.",
    missing: "Escribe tu nombre, un correo válido y un mensaje.",
    sent: "Tu mensaje va de camino a Titus. Te responderá por correo.",
    failed: "El mensaje no se envió. Vuelve a intentarlo o usa el %contact%.",
    captcha: "La verificación contra el spam no se completó. Vuelve a intentarlo.",
    busy: "Llegaron demasiados mensajes desde aquí en poco tiempo. Espera un minuto y vuelve a intentarlo.",
    offline: "Parece que no tienes conexión. Revísala y vuelve a intentarlo.",
    error: "El chatbot no pudo responder ahora. Vuelve a intentarlo en un momento o usa el %contact%.",
    tooLong: "Escribe una pregunta de menos de 500 caracteres.",
    restart: "Empezar de nuevo",
    rateLabel: "¿Te sirvió?",
    helpful: "Sí",
    notHelpful: "No",
    thanks: "Gracias. Titus lo verá.",
    rateFailed: "No se guardó. Inténtalo de nuevo.",
    bookIntro: "Puedes reservar una llamada en la página de reservas o llenar el formulario aquí.",
    bookLink: "Reservar una llamada",
    bookHere: "Llenar el formulario aquí",
    bookBack: "Volver al chat",
    bookTitle: "Reserva una llamada con Titus",
    bookSent: "Tu solicitud de reserva llegó. Titus la revisará pronto.",
    resize: "Arrastra para cambiar el tamaño del chat, o usa las flechas. Haz doble clic para volver al tamaño normal.",
  },
  fr: {
    open: "Poser une question",
    close: "Fermer le chat",
    title: "Questions sur Titus et ce site",
    intro: "Bonjour, je suis Kojo. Je réponds aux questions sur Titus, son travail et son expérience, les outils et le jeu de ce site, et sur la façon de réserver un appel ou de le contacter.",
    suggestions: ["Que fait Titus ?", "Comment réserver un appel ?", "Qu'est-ce que titus-humanizer ?", "Qu'est-ce que titus-scraper ?", "Qu'est-ce que Sankofa Snake ?"],
    label: "Votre question",
    placeholder: "Écrivez votre question",
    send: "Envoyer",
    thinking: "Rédaction de la réponse...",
    notice: "Le site enregistre vos questions et les réponses du chatbot pour que Titus puisse les rendre plus justes. Merci de ne pas donner de détails privés. La %privacy% en dit plus.",
    you: "Vous",
    bot: "Kojo",
    offer: "Voulez-vous envoyer un message à Titus à ce sujet depuis ici ?",
    contactAsk: "Envoyer un message à Titus",
    contactReply: "Vous pouvez écrire à Titus ici, dans le chat, et il répond par e-mail.",
    contactOffer: "Voulez-vous remplir le formulaire de message ici ?",
    yes: "Oui, écrire à Titus",
    no: "Non, merci",
    orForm: "Vous pouvez aussi utiliser le %contact%.",
    noThanks: "Entendu. Posez-moi une autre question quand vous voulez.",
    formIntro: "Titus répond par e-mail.",
    name: "Votre nom",
    email: "Votre e-mail",
    message: "Votre message",
    sendMessage: "Envoyer le message",
    cancel: "Annuler",
    sending: "Envoi...",
    finishCheck: "Terminez d'abord la vérification anti-spam.",
    missing: "Indiquez votre nom, une adresse e-mail valide et un message.",
    sent: "Votre message est en route vers Titus. Il vous répondra par e-mail.",
    failed: "Le message n'est pas parti. Réessayez ou utilisez le %contact%.",
    captcha: "La vérification anti-spam n'a pas abouti. Réessayez.",
    busy: "Trop de messages sont partis d'ici en peu de temps. Attendez une minute et réessayez.",
    offline: "Vous semblez hors ligne. Vérifiez votre connexion et réessayez.",
    error: "Le chatbot n'a pas pu répondre pour le moment. Réessayez dans un instant ou utilisez le %contact%.",
    tooLong: "Écrivez une question de moins de 500 caractères.",
    restart: "Recommencer",
    rateLabel: "Cette réponse vous a aidé ?",
    helpful: "Oui",
    notHelpful: "Non",
    thanks: "Merci. Titus le verra.",
    rateFailed: "Ce n'est pas enregistré. Réessayez.",
    bookIntro: "Vous pouvez réserver un appel sur la page de réservation ou remplir le formulaire ici.",
    bookLink: "Réserver un appel",
    bookHere: "Remplir le formulaire ici",
    bookBack: "Retour au chat",
    bookTitle: "Réserver un appel avec Titus",
    bookSent: "Votre demande de réservation est bien arrivée. Titus l'examinera bientôt.",
    resize: "Faites glisser pour redimensionner le chat, ou utilisez les flèches. Double-cliquez pour revenir à la taille normale.",
  },
};

// The link words for %privacy% and %contact%.
export const chatLinks: Record<Lang, { privacy: string; contact: string }> = {
  en: { privacy: "privacy page", contact: "contact form" },
  es: { privacy: "página de privacidad", contact: "formulario de contacto" },
  fr: { privacy: "page de confidentialité", contact: "formulaire de contact" },
};
