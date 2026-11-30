# Field Guide

🇬🇧 [English](README.md) · 🇫🇷 [Français](README.fr.md)

Una guía de campo para un código que no conoces: su jerga relacionada con el vocabulario estándar del área, diagramas de cómo funciona, su historia y hacia dónde va, en una sola página con definiciones al pasar el cursor, actualizada a medida que cambia el código.

## Instalación

En Claude Code, agrega una vez el marketplace de tinwright y luego instala el plugin:

```text
/plugin marketplace add tinwright/ai-apprentice
/plugin install field-guide@tinwright
```

## Cómo usarlo

En el repositorio, escribe `/field-guide` seguido del tema de la guía, por ejemplo
`/field-guide el servicio de pagos, en este repositorio y owner/web`. Si `/field-guide` no
aparece en la lista, escribe `/field-guide:field-guide`.

Primero, Claude acuerda contigo el tema: qué repositorios, qué wiki, gestor de tareas y chat
puede leer, y con qué vocabulario relacionarlo. Es el vocabulario estándar del área: el de
Anthropic para un agente de IA, DORA y la entrega continua para CI/CD, el diseño guiado por el
dominio para un servicio de negocio, POSIX para un shell, etc. Después investiga en paralelo (el
código, su historial de git, la documentación del equipo y la web) y escribe una sola página:

- la versión corta, y los nombres que se confunden;
- un diagrama interactivo de las partes, y un cambio seguido de principio a fin;
- una tabla con la jerga del equipo junto a los términos del área, y las palabras que conviene dejar;
- cómo se llegó hasta aquí: las etapas, las decisiones entre ellas y quién las tomó;
- hacia dónde va, y cómo se compara con sistemas parecidos;
- por dónde empezar: los archivos que leer primero y los comandos que ejecutar;
- un glosario, y una ficha al pasar el cursor sobre cada término del texto.

Cada afirmación enlaza a su evidencia: un archivo, un commit, un ticket o una fuente. Una
herramienta `check_page` revisa la página antes de publicarla, y un segundo Claude la revisa
frente a la investigación.

Con los Artifacts de claude.ai se publica como una página privada que puedes compartir; si no,
es un único archivo HTML. Vuelve a ejecutar `/field-guide` con el enlace de la página para
actualizarla: Claude lee solo lo que cambió desde la última vez, y puede hacerlo de forma
programada.

Solo lee: nunca publica, comenta ni edita nada en las fuentes, deja fuera los chats privados y
nunca usa nombres en clave internos en búsquedas web.

## Comentarios

¿Encontraste un error o tienes una idea? [Abre un issue](https://github.com/tinwright/ai-apprentice/issues/new/choose).
