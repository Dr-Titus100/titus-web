---
title: "Los agentes de IA necesitan un idioma común"
description: "La próxima etapa de la IA puede depender menos de un modelo brillante y más de que distintos agentes, herramientas y servicios puedan trabajar juntos con seguridad."
---

Imagina que contratas a un asistente capaz que no puede abrir tu calendario, no puede leer los archivos que compartes con él y no puede hablar con nadie fuera de la oficina. La inteligencia por sí sola no haría muy útil a ese asistente.

Los agentes de IA tienen el mismo problema. Un modelo puede razonar bien sobre una tarea, pero también necesita formas estructuradas de llegar a los datos, usar herramientas, encontrar a otros agentes y demostrar qué tiene permitido hacer. Por eso aparecen una y otra vez en las conversaciones sobre IA estándares técnicos con nombres como MCP, A2A y Agent Skills.

## Las tuberías detrás de un agente de IA

El Model Context Protocol, o MCP, da a las aplicaciones de IA una forma común de conectarse con herramientas e información. Anthropic lo publicó como código abierto en noviembre de 2024. Una conexión MCP podría permitir a un asistente buscar en una biblioteca de documentos aprobada, consultar una base de datos o trabajar dentro de un entorno de desarrollo de software.

Agent2Agent, que suele llamarse A2A, cumple otra función: la comunicación entre agentes independientes. Google lo creó y más tarde lo donó a la Linux Foundation. Agent Skills, que también empezó Anthropic, reúne instrucciones de tareas, scripts y recursos en una carpeta que un agente carga solo cuando una tarea lo requiere.

La mayoría de la gente nunca verá estos detalles. Aun así, el beneficio le resultará familiar. Los estándares compartidos de la web y del correo electrónico permiten a las personas comunicarse entre dispositivos y empresas. Los estándares para agentes podrían hacer algo parecido con la IA, de modo que una organización pudiera cambiar de modelo sin reconstruir cada conexión desde cero.

## La compatibilidad no crea confianza

Un conector universal plantea también una pregunta de seguridad universal. Si un agente puede llegar a una bandeja de entrada, a una base de datos de clientes o a un sistema de pagos, una instrucción maliciosa escondida en un documento podría intentar abusar de ese acceso. Los investigadores de seguridad llaman a esto inyección de instrucciones (prompt injection). Un agente mal diseñado podría filtrar información o realizar una acción que su usuario nunca quiso.

Así que los estándares necesitan identidad, permisos, consentimiento y registros además de compatibilidad. Un agente debería recibir el acceso mínimo que exige una tarea. Las acciones delicadas deberían requerir la confirmación de una persona. Y una organización debería poder ver qué agente pidió una acción, qué herramientas usó y qué ocurrió.

## Por qué importa la carrera de los estándares

Sin estándares compartidos, las empresas pueden quedar atadas a los productos de un solo proveedor de IA. Con demasiados estándares en competencia, los desarrolladores se enfrentan a un mosaico confuso. Una respuesta ha sido entregar los proyectos principales a un hogar neutral.

En diciembre de 2025, la Linux Foundation creó la Agentic AI Foundation (AAIF) con tres proyectos fundadores: MCP de Anthropic, goose de Block y AGENTS.md de OpenAI. Amazon Web Services, Google, Microsoft, Bloomberg y Cloudflare se unieron como miembros de primer nivel. En octubre de 2026 la fundación acogía diez proyectos, entre ellos A2A y Agent Skills, así que los principales protocolos de empresas rivales están ahora bajo el mismo techo.

Los estándares que se impongan decidirán quién controla el mercado de los agentes de IA. Decidirán si la gente puede llevar sus flujos de trabajo de un servicio a otro, si los desarrolladores pequeños pueden competir y si las reglas de seguridad forman parte de la base desde el primer día o se añaden después de que algo salga mal.

Estos protocolos discretos ayudarán a decidir el futuro de la IA tanto como los modelos, porque fijan a qué pueden llegar los modelos, con quién pueden hablar y cuándo deben detenerse a pedir permiso a una persona.

## Para leer más

- [Model Context Protocol](https://modelcontextprotocol.io/)
- [Agent2Agent Protocol](https://a2a-protocol.org/)
- [Linux Foundation: Formation of the Agentic AI Foundation (December 2025)](https://www.linuxfoundation.org/press/linux-foundation-announces-the-formation-of-the-agentic-ai-foundation)
- [Linux Foundation: Agent Skills and three other projects join the AAIF (October 2026)](https://www.linuxfoundation.org/press/agentic-ai-foundation-announces-four-new-projects-agent-skills-open-responses-openenv-and-opensandbox)
- [Agentic AI Foundation](https://aaif.io/)

Las fuentes de arriba están en inglés.
