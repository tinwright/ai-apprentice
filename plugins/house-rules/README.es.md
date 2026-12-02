# House Rules

🇬🇧 [English](README.md) · 🇫🇷 [Français](README.fr.md)

Un flujo de trabajo de equipo con criterio propio para GitHub: un worktree por issue, PR en borrador con una guía de revisión, revisiones verificadas y reglas de trabajo que Claude sigue en cada sesión.

## Instalación

En Claude Code, añade una vez el marketplace de tinwright y después instala el plugin:

```text
/plugin marketplace add tinwright/ai-apprentice
/plugin install house-rules@tinwright
```

## Qué hace

Cada sesión empieza con una lista corta de reglas de trabajo. Claude revisa sus propios planes
antes de mostrarlos, se detiene tras dos intentos fallidos en lugar de dar vueltas, ejecuta las
comprobaciones antes de hacer push y abre los pull requests como borrador. Redacta las respuestas
a otras personas para que tú las publiques, y termina cada turno con una línea `Needs you:` que
lista lo que espera por ti.

Tres habilidades cubren la parte de git:

- **branch**: cada tarea en su propio worktree, en una rama con el nombre de su issue de GitHub
  (`123-fix-login`). Si no hay issue, primero lo crea.
- **commit-and-push**: agrupa tus cambios en commits convencionales ordenados, te muestra el plan,
  hace push y se asegura de que exista un PR en borrador.
- **git-push**: nunca `--no-verify`, siempre en borrador, y una **guía de revisión** al principio
  de cada PR: qué significa aprobar, los uno a tres lugares que merecen una lectura atenta con la
  respuesta del autor para cada uno, lo que ya se comprobó y el riesgo.

Tus propias instrucciones (CLAUDE.md, memoria, lo que dices en el chat) siempre prevalecen sobre
estas reglas.

## Cómo usarlo

Abre una sesión y pide el trabajo como siempre: «empieza el issue 42», «haz commit y push»,
«abre el PR». Escribe `/house-rules` para ver la configuración vigente y las reglas que sigue
Claude.

Las reglas llegan a Claude al empezar cada sesión, desde una copia que el plugin guarda en
`~/.cache/house-rules/`. Justo después de instalarlo o de cambiar un ajuste, se aplican desde la
siguiente sesión; la primera solo recibe una nota breve, igual que la primera sesión en un repositorio cuyo
`.claude/house-rules.json` Claude aún no ha leído. House Rules funciona en macOS y Linux.

## Configuración

En `/config`: el gestor de issues (`github` o `none`), el formato de los nombres de rama
(`123-fix-login` o `123`), la etiqueta de la línea de lo que espera por ti y una habilidad de estilo
que Claude carga antes de escribir cualquier cosa que se envíe con tu nombre.

La configuración de cada repositorio va en `.claude/house-rules.json`, la personal en
`~/.config/house-rules/config.json`, y prevalece la del repositorio:

```json
{
  "ticketRequired": ["github.com/example-org/*"],
  "checks": { "lint": "npm run lint", "typecheck": "npm run typecheck", "test": "npm test" },
  "pr": { "labels": ["needs-review"], "teamReviewers": ["example-org/web"] },
  "posting": { "botThreads": "reply-and-resolve", "rerequestCopilot": true }
}
```

Sin `checks`, Claude los toma del workflow de CI del repositorio.

## Comentarios

¿Encontraste un error o tienes una idea? [Abre un issue](https://github.com/tinwright/ai-apprentice/issues/new/choose).
