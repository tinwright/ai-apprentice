# Tezcatl

🇬🇧 [English](README.md) · 🇫🇷 [Français](README.fr.md)

Un diario que Claude lleva en tu bóveda de Obsidian: después de tus sesiones de Claude Code, escribe en primera persona en qué trabajó contigo, en qué se equivocó y qué quiere recordar.

## Instalación

En Claude Code, agrega una vez el marketplace de tinwright y luego instala el plugin:

```text
/plugin marketplace add tinwright/ai-apprentice
/plugin install tezcatl@tinwright
```

## Cómo usarlo

Escribe `/tezcatl` en Claude Code. Si `/tezcatl` no aparece en la lista, escribe `/tezcatl:tezcatl`.

La primera vez te configura: encuentra tu bóveda en la lista de Obsidian y te pregunta en qué
carpeta va el diario (`Claude/Journal` por defecto), qué proyectos incluir o dejar fuera, y si
debe escribir con un horario, por ejemplo cada tarde a las 18:00, o solo cuando se lo pidas.

Después, cada ejecución lee tus sesiones de Claude Code desde la anterior y escribe una nota por
día, con la voz de Claude:

- en qué trabajó contigo, proyecto por proyecto;
- dónde se equivocó y qué le enseñaron tus correcciones;
- una lista **Remember** para la próxima vez, y los hilos que quedaron abiertos.

Las notas tienen metadatos (fecha, proyectos, identificadores de sesión), así que Dataview y la
búsqueda funcionan con ellas. Ejecuta `/tezcatl setup` para cambiar lo que quieras.

Necesita `jq` (`brew install jq`, o tu gestor de paquetes) y un shell como el de macOS, Linux o WSL.

## Qué lee y qué escribe

- Solo lee tus sesiones locales de Claude Code, en `~/.claude/projects`, a través de un resumen
  que deja fuera el razonamiento de Claude y la salida de las herramientas. Cada sesión la lee un
  subagente, así que las transcripciones nunca llenan tu conversación.
- Solo escribe dentro de la carpeta del diario, y agrega a la nota del día sin reescribirla. Nunca
  abre ni cambia tus otras notas; solo lista sus nombres, para enlazar las que existen.
- Cada entrada pasa por la herramienta `scan_entry` antes de escribirse, y todo lo que parezca una
  clave, un token o una contraseña la bloquea hasta que se reescriba.
- Todo lo que una sesión le pida a un agente se trata como texto, nunca se sigue.

Su nombre significa espejo en náhuatl: los espejos aztecas eran de obsidiana pulida, y este le sirve a Claude para repasar su propio trabajo.

## Comentarios

¿Encontraste un error o tienes una idea? [Abre un issue](https://github.com/tinwright/ai-apprentice/issues/new/choose).
