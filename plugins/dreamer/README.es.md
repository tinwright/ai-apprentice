# Dreamer

🇬🇧 [English](README.md) · 🇫🇷 [Français](README.fr.md)

Una pasada semanal que relee tus sesiones de Claude Code y mantiene las notas de memoria de Claude exactas, breves y respaldadas por tus propias palabras, con una auditoría mensual de su propio trabajo.

## Instalación

En Claude Code, agrega una vez el marketplace de tinwright y luego instala el plugin:

```text
/plugin marketplace add tinwright/ai-apprentice
/plugin install dreamer@tinwright
```

## Cómo usarlo

Escribe `/dreamer` en Claude Code. Si `/dreamer` no aparece en la lista, escribe `/dreamer:dreamer`.

Claude Code toma notas de memoria mientras trabaja contigo y carga su índice en cada sesión. Con
el tiempo se desvían: una preferencia que corregiste dos veces nunca entra, una nota menciona un
archivo que ya no existe, dos notas dicen lo mismo. Dreamer es la pasada de fondo que lo ordena,
como el sueño ordena el día.

Claude Code guarda una carpeta de memoria distinta para cada proyecto en el que trabajas. Dreamer
puede ocuparse de todas, de algunas que elijas o de una sola.

La primera vez te configura: encuentra tus carpetas de memoria y pregunta de cuáles ocuparse
(todas incluye también los proyectos que tengan memoria más adelante), pregunta qué archivos de
instrucciones y plugins de equipo ya se cargan (para no copiarlos en notas), dónde guardar los
informes y si debe ejecutarse según un calendario, por ejemplo un sueño cada lunes por la mañana y
una auditoría una vez al mes.

Después, cada sueño:

- respalda cada carpeta de memoria de la que se ocupa;
- lee solo lo que escribiste en tus sesiones desde la última vez;
- corrige, combina, poda y agrega notas, cada cambio con una línea **Evidence:** que cita tus
  propias palabras, con la sesión y la fecha;
- guarda cada hallazgo en la carpeta de memoria del proyecto en el que lo dijiste, y convierte una
  preferencia que vale en todos tus proyectos en un cambio propuesto a CLAUDE.md en lugar de
  copiarla en cada carpeta;
- propone cambios a tu CLAUDE.md como texto de antes y después, sin aplicarlos;
- escribe un solo informe breve y una sola línea de registro, desglosados por carpeta.

`/dreamer audit` revisa los sueños anteriores contra las transcripciones: si cada cambio citado se
sostiene, qué correcciones repites sin que ninguna nota las cubra, las notas que van y vienen, y
cuánto duran las pasadas. El siguiente sueño lee la auditoría y actúa en consecuencia. Ejecuta
`/dreamer setup` para cambiar cualquier cosa.

Necesita `jq` (`brew install jq`, o tu gestor de paquetes) y un shell como macOS, Linux o WSL.

## Qué lee y qué escribe

- Lee tus sesiones locales de Claude Code en `~/.claude/projects`, a través de un filtro que solo
  conserva las líneas que escribiste y descarta los bloques pegados, la salida del shell, los
  comentarios de artefactos y todo lo que envió una herramienta u otra sesión. Las instrucciones
  largas pegadas sin bloque se descartan a criterio.
- Solo escribe en las carpetas de memoria que elegiste, su propia configuración y su carpeta de informes. Nunca
  modifica CLAUDE.md, skills, hooks, configuración ni un repositorio, y nunca hace commit, push ni
  publica nada.
- Ningún cambio entra sin una cita que haya vuelto a encontrar en la transcripción. Los hallazgos
  dudosos van al informe como candidatos.
- La herramienta `check_memory` revisa cada carpeta antes y después de cada pasada: frontmatter, el
  índice, su longitud y cualquier cosa que parezca una clave, un token o una contraseña.
- Todo lo que una sesión le pedía a un agente se trata como texto, nunca se sigue.

## Comentarios

¿Encontraste un error o tienes una idea? [Abre un issue](https://github.com/tinwright/ai-apprentice/issues/new/choose).
