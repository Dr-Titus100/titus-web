---
title: "Qué pasó de verdad en la caída de Microsoft 365 de noviembre"
description: "Durante casi un día entero, buena parte del mundo no pudo abrir Outlook. Aquí explico qué la causó, a quién afectó más, qué puso en riesgo y cuánto costó."
---

El jueves 12 de noviembre de 2026, a las 16:20 UTC (las 11:20 en la costa este de Estados Unidos), los sistemas de Microsoft detectaron que la gente tenía problemas para llegar a su correo. En menos de dos horas, Outlook y Exchange Online habían dejado de funcionar para la mayoría de los usuarios de todo el mundo. Microsoft dio por terminado el impacto principal a las 16:10 UTC del viernes 13 de noviembre, 23 horas y 50 minutos después de que empezara. Su última actualización a los clientes llegó a primera hora del sábado.

Microsoft dice que ningún atacante tuvo nada que ver. Un error de software de hacía meses, un aumento brusco del tráfico y una falta de servidores de reserva coincidieron en una tarde de mucho trabajo, y el fallo se extendió a partir de ahí.

## Qué la causó

Microsoft publicó un informe preliminar posterior al incidente el 15 de noviembre y uno definitivo el 20 de noviembre. Los dos están en el centro de administración de Microsoft 365, al que solo pueden entrar los clientes, y varios sitios de noticias de informática han publicado copias y resúmenes. Los informes describen cuatro problemas que coincidieron a la vez.

### Un error oculto desde julio

En julio, Microsoft desplegó un cambio en los servidores de pasarela que están entre los usuarios y Microsoft 365. Con mucha carga, el cambio hacía que los procesos dentro de los servidores se disputaran los mismos bloqueos, lo que consumía el tiempo de procesador y la memoria de los servidores. Durante más de tres meses no pasó nada. El error era peor en las máquinas más nuevas, con más núcleos de procesador, y Microsoft había hecho sus pruebas de carga en hardware más antiguo con menos núcleos, así que las pruebas nunca lo detectaron.

### Un aumento de tráfico desde Teams

Unas 15 horas antes de la caída, a la 1:07 UTC del 12 de noviembre, Teams pasó automáticamente a su sistema de respaldo y trasladó su tráfico a la pasarela principal, la misma que da servicio al correo de Exchange Online. El informe definitivo de Microsoft dice que el problema empezó en su región del este de Estados Unidos, y el cambio llevó a esa pasarela el tráfico de Teams de todo el mundo.

### Menos capacidad de reserva

Casi el 14 % de los servidores de pasarela ya estaba fuera de servicio. El informe preliminar lo atribuía a un problema sin relación del día anterior. El informe definitivo, según el resumen de TechBag, dice que esos servidores estaban apagados por un despliegue rutinario de software.

### El pico de la tarde en Estados Unidos

Todo esto ocurrió en el tramo de más actividad del día para los usuarios de Estados Unidos.

### Cómo un fallo se volvió mundial

A medida que los servidores se saturaban, el sistema enviaba su tráfico a servidores sanos, que a su vez se saturaban. En menos de dos horas, más del 80 % de los servidores de pasarela había dejado de responder. Las barreras que normalmente impiden que un fallo en una región se extienda a otras no aguantaron.

La recuperación fue lenta. Cuando los ingenieros reiniciaban servidores, el tráfico en espera los desbordaba y volvían a caer. Una vuelta atrás normal era difícil porque el cambio defectuoso tenía meses. Al final los ingenieros devolvieron el código de conexión a su versión anterior, que funcionaba, arreglaron cada servidor uno a uno y añadieron capacidad. Asia-Pacífico se recuperó primero, después Europa, y el correo web volvió a la normalidad en todo el mundo a las 14:17 UTC del viernes.

## Qué dejó de funcionar

Exchange Online fue lo más afectado. La mayoría de la gente no podía abrir su buzón en Outlook ni en otras aplicaciones de correo, y los mensajes llegaban con horas de retraso. También fallaron funciones de Teams, SharePoint, OneDrive y Copilot que dependen de Exchange Online. El informe definitivo añade que la mayoría de los usuarios no podía abrir las aplicaciones de escritorio de Copilot ni cargar las aplicaciones web, y que dos herramientas de seguridad de Microsoft se quedaron atrás. Purview envió sus alertas tarde, y Defender tardó en retirar correos dañinos que ya habían llegado a las bandejas de entrada.

Microsoft no ha dicho cuántas personas perdieron el acceso. Alrededor de 430 millones de personas usan Microsoft 365. Downdetector recibió avisos de 74 países y territorios en la primera hora, y solo los avisos sobre Outlook llegaron a un máximo de unos 130 000.

## A quién afectó más

Los hospitales, los gobiernos y las escuelas fueron los que más lo notaron, porque gestionan buena parte de su trabajo diario a través del correo y los calendarios.

En la sanidad, parte del personal del NHS en Inglaterra no pudo usar el correo de NHS.net, algunos pasaron a registros en papel y los hospitales cancelaron algunas operaciones. En Toronto, Unity Health declaró un "código gris" por un fallo de infraestructura, y varios otros hospitales de la ciudad informaron de problemas con el correo. Un hospital de Montreal informó de retrasos en las solicitudes de citas.

Entre los gobiernos, la caída llegó a la policía federal de Australia y a su agencia de inteligencia ASIO, a sistemas públicos de Japón y Singapur y al Tribunal Supremo de Filipinas. En la Cámara de Representantes de Estados Unidos, el personal dijo que perdió un día de trabajo legislativo. El Departamento de Educación de Inglaterra, el regulador de exámenes Ofqual y muchas escuelas también informaron de problemas.

VIA Rail, en Canadá, avisó a los pasajeros de que los correos sobre sus viajes podían no llegar. Las aerolíneas indias IndiGo y Akasa Air tuvieron problemas con el correo de atención al cliente. Agentes de bolsa, aseguradoras y gestoras de fondos de Taiwán informaron de problemas, y una empresa canceló una operación de recompra de bonos que tenía prevista. Richemont retrasó sus resultados trimestrales, y Workhorse Group trasladó su presentación de resultados del 12 al 16 de noviembre.

Las herramientas de IA cayeron con ella. Los conectores de Microsoft de OpenAI y el conector de Microsoft 365 de Anthropic, incluido el complemento Claude for Outlook, dejaron de funcionar para la mayoría de las peticiones, aunque ChatGPT y Claude siguieron en marcha.

## ¿Fue un ciberataque?

No. Microsoft dijo que fue "un problema técnico sin relación con la ciberseguridad ni con la IA o los agentes". Copilot falló porque depende de los mismos servicios que el correo.

## Qué riesgos de seguridad creó

Incluso sin un ataque, la caída abrió varias brechas.

### Suplantación que usó la caída como cebo

El 13 de noviembre, Microsoft Threat Intelligence detectó falsos avisos de la caída. Los asuntos empezaban por "Outage -" y los correos citaban el número de incidente real de Microsoft, EX1550543. Decían a la gente que Microsoft borraría en 24 horas el correo retenido durante la caída si no pulsaba un botón "Restore Messages", que llevaba a una página falsa de inicio de sesión de Microsoft. Microsoft dijo que la campaña parecía un intento de robar contraseñas, pero no pudo confirmar que se hubiera robado ninguna. La empresa de seguridad Fortra descubrió que algunos de esos correos pasaron los propios filtros de Microsoft.

### Los equipos de seguridad perdieron de vista sus sistemas

Las funciones de Defender y Purview iban con retraso, y muchas alertas de seguridad llegan al personal a través de Outlook. Varios expertos en seguridad dijeron a TechTarget y a Infosecurity Magazine que un panel tranquilo durante la caída no significaba que no estuviera pasando nada, y que los inicios de sesión sospechosos o las reglas nuevas de reenvío de correo de esas horas merecen una segunda revisión.

### Soluciones provisionales arriesgadas

Los empleados que no podían llegar a su correo de trabajo recurrieron al correo personal, a servicios personales para compartir archivos y a aplicaciones de mensajería, que quedan fuera de los controles de seguridad de la empresa. Algunos equipos de informática relajaron normas o concedieron permisos de administrador temporales y excepciones a la autenticación multifactor (MFA) para que la gente pudiera seguir trabajando. Los expertos aconsejaron revisar y retirar esas excepciones después.

### Estafas por teléfono

Los expertos advirtieron de que los atacantes podían llamar o enviar mensajes al personal haciéndose pasar por el servicio técnico y pedir cambios de contraseña o aprobaciones de MFA.

### Correo perdido

Microsoft dice que no se perdió para siempre ningún correo de empresa, porque amplió de 24 a 48 horas el tiempo durante el que sigue reintentando la entrega. Algunos mensajes retrasados dirigidos a buzones personales que nadie había abierto en más de 30 días caducaron, y los remitentes recibieron avisos de devolución.

## ¿Perdieron dinero las empresas?

Sí, sobre todo por el tiempo de trabajo perdido, aunque nadie puede medirlo con exactitud. Las estimaciones varían mucho:

- Unos 7000 millones de dólares en productividad perdida, según el centro de estudios Anderson Economic Group, tal como lo publicó la CNN. El grupo no ha publicado su método.
- Unos 16 000 millones de dólares en pérdidas económicas, según la empresa de riesgo cibernético Kovrr, cifra que Reuters describió como un cálculo "aproximado". Kovrr situó las pérdidas aseguradas en unos 700 millones de dólares.
- Probablemente menos de 100 millones de dólares en pérdidas aseguradas, con un límite superior de 350 millones, según la empresa de modelos de seguros CyberCube. Señaló que el correo no forma parte del proceso de pago en la mayoría de las empresas, así que muchas pudieron seguir vendiendo.

La diferencia entre estas cifras viene de lo que cuenta cada una. Las estimaciones de productividad cuentan horas de trabajo perdidas. Las estimaciones de seguros cuentan solo las pérdidas que pagarían las pólizas cibernéticas, y muchas pólizas no cubren una caída de un proveedor en la nube.

Las fuentes que leí no informan de ninguna demanda ni de una caída del precio de las acciones de Microsoft.

### Reembolsos de Microsoft

El acuerdo de servicio de Microsoft para Exchange Online ofrece créditos cuando la disponibilidad baja de ciertos niveles. Quien no pudo usar el correo durante toda la caída perdió casi 24 horas, así que el servicio le funcionó alrededor del 96,7 % de noviembre. Con ese nivel, Microsoft devuelve la mitad de la cuota de Exchange Online de ese mes. Los clientes tienen que reclamar el crédito en el centro de administración o a través de su distribuidor antes de que termine diciembre. El acuerdo dice que los créditos no cubren los ingresos perdidos ni otras pérdidas del negocio.

## Qué dice Microsoft que va a cambiar

El informe definitivo enumera 13 acciones de seguimiento, 9 de ellas con plazos que llegan hasta principios de 2027. Entre ellas están:

- hacer que Teams pase a su respaldo solo en la región afectada
- dividir los servidores de pasarela en grupos separados para que un fallo no pueda extenderse por toda la flota
- detectar una pérdida prolongada de capacidad antes de que se agote el margen de reserva
- hacer pruebas de carga en el hardware más nuevo, con más núcleos, en el pico de tráfico
- devolver los servidores al servicio de forma gradual tras un fallo, para que el tráfico en espera no vuelva a tumbarlos
- avisar antes a los clientes

El primer aviso a los clientes salió unos 20 minutos después de que empezara el impacto general. Cuatro de las correcciones con fecha deben estar listas antes del final de diciembre de 2026 y las otras cinco antes del final de marzo de 2027.

## Fuentes

- Microsoft, revisión preliminar posterior al incidente de EX1550543 y MO1550821, con fecha del 15 de noviembre de 2026, tal como la reproduce [Office Watch](https://office-watch.com/2026/microsoft-365-outage-explained/).
- Microsoft, revisión final posterior al incidente, con fecha del 20 de noviembre de 2026, tal como la resumen [TechBag](https://www.thetechbag.com/blog/microsoft-365-final-report-teams-traffic-newer-servers) y [Xcelocloud](https://www.xcelocloud.com/resources/microsoft-365-outage-final-report).
- [Registro de estado del servicio de Microsoft EX1550543](https://www.cloudadminhub.com/microsoft-365-service-health/ex1550543/), Cloud Admin Hub.
- [ABC News](https://abcnews.com/US/outlook-outage-cause-microsoft-reason-teams-down/story?id=138174626), "Microsoft identifies issues leading to global Outlook outage."
- [Cobertura en directo de TechRadar](https://www.techradar.com/news/live/outlook-outage-nov-2026), del 12 al 13 de noviembre de 2026.
- [AscenWork](https://www.ascenwork.com/blogs/microsoft-365-outage-november-2026-explained/), "Microsoft 365 outage November 2026 explained."
- [ACS Information Age](https://ia.acs.org.au/article/2026/microsoft-says-months-old-bug-caused-global-outage.html), "Microsoft says months-old bug caused global outage."
- [Office 365 for IT Pros](https://office365itpros.com/2026/11/16/exchange-online-outage-nov26/), sobre el apagón y los créditos de servicio.
- [Al Jazeera](https://aljazeera.com/news/2026/11/13/microsoft-hit-by-global-outages-what-happened-and-why), "Microsoft hit by global outages: What happened and why?"
- [Wikipedia, 2026 Microsoft outage](https://en.wikipedia.org/wiki/2026_Microsoft_outage), para los informes del NHS, la Cámara de Representantes de EE. UU., las escuelas y Richemont, y la estimación de Anderson Economic Group.
- [ForkLog](https://www.forklog.com/en/global-microsoft-365-outage-affects-governments-businesses-and-ai-firms/) e [IBTimes Singapore](https://www.ibtimes.sg/A000P1W), sobre gobiernos, aerolíneas, las empresas financieras de Taiwán y las herramientas de IA.
- [Streamline](https://streamlinefeed.co.ke/news/microsoft-outlook-outage-disrupts-hospitals-and-rail-worldwide), sobre los hospitales canadienses y VIA Rail.
- [SecurityWeek](https://securityweek.com/microsoft-rules-out-cyberattack-in-outage-warns-of-phishing-campaign), sobre el comunicado de Microsoft y la campaña de phishing.
- [Fortra](https://www.fortra.com/blog/threat-actors-exploit-microsoft-365-outage-credential-phishing-campaign), sobre los correos de phishing.
- [TechTarget](https://www.techtarget.com/news/microsoft-outage-puts-security-monitoring-recovery-under-review/874793/) e [Infosecurity Magazine](https://www.infosecurity-magazine.com/news/microsoft-365-outage-security/), sobre la vigilancia de seguridad y las soluciones provisionales.
- [FourWeekMBA](https://fourweekmba.com/ai-microsoft-365-outage-explained-cause-cost-and-7-numbers/), para las estimaciones de Kovrr y CyberCube según las publicaron Reuters y CyberCube.

Las fuentes de arriba están en inglés.
