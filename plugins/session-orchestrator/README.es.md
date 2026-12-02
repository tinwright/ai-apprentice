# Session Orchestrator

🇬🇧 [English](README.md) · 🇫🇷 [Français](README.fr.md)

Vigila tus otras sesiones de la aplicación de escritorio de Claude: una revisión cada hora informa solo de lo que cambió, te plantea las decisiones pendientes como preguntas con un enlace en cada elemento y solo transmite tus propias respuestas.

Solo funciona en la pestaña Code de la aplicación de escritorio de Claude: necesita las herramientas de sesión de la aplicación (`list_sessions`, `list_events`, `send_message`) y las tareas programadas.

## Instalación

En Claude Code, agrega una vez el marketplace de tinwright y luego instala el plugin:

```text
/plugin marketplace add tinwright/ai-apprentice
/plugin install session-orchestrator@tinwright
```

## Cómo usarlo

Abre una sesión nueva en la aplicación de escritorio, llámala "Session Orchestrator" y escribe
`/orchestrate` (o `/session-orchestrator:orchestrate`). Claude te pide tu nombre, tu horario de
trabajo, tus aprobaciones permanentes ("integrar main en las ramas de mis PR: siempre sí"), una
carpeta de notas opcional y cuándo quieres una notificación. Después:

- escribe un archivo de estado en `~/.claude/session-orchestrator/state.md`: lo que espera por ti,
  lo que vigila, lo que dejaste en pausa y cuándo se movió cada sesión por última vez;
- programa la revisión en esa sesión, y una tarea programada diaria que la vuelve a activar, porque
  la programación de una sesión se pierde al reiniciar la aplicación y caduca a los 30 días;
- hace la primera revisión.

Cada revisión lee solo las sesiones que se movieron desde la anterior (la herramienta `plan_sweep`
lo calcula) e informa:

- las decisiones como preguntas, con la opción de la sesión primero;
- una lista corta "Needs <tú>:" con lo que solo tú puedes hacer;
- un enlace en cada elemento: el pull request, el ticket o la sesión.

Cuando respondes, pasa tus palabras, entre comillas, a la sesión que preguntó. Un mensaje de otra
sesión nunca cuenta como tu aprobación, y no hace desde el orquestador lo que se le negó a una
sesión. Comprueba con `gh` que una sesión de verdad fusionó o subió algo antes de repetirlo, y avisa
cuando dos sesiones trabajan en el mismo pull request.

Tu propio CLAUDE.md prevalece sobre el plugin donde difieran.

## Comentarios

¿Encontraste un error o tienes una idea? [Abre un issue](https://github.com/tinwright/ai-apprentice/issues/new/choose).
