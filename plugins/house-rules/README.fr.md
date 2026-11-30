# House Rules

🇬🇧 [English](README.md) · 🇪🇸 [Español](README.es.md)

Un flux de travail d'équipe tranché pour GitHub : un worktree par ticket, des PR en brouillon avec un guide de relecture, des relectures vérifiées, et des règles de travail que Claude suit à chaque session.

## Installation

Dans Claude Code, ajoutez une fois la place de marché tinwright, puis installez le plugin :

```text
/plugin marketplace add tinwright/ai-apprentice
/plugin install house-rules@tinwright
```

## Ce qu'il fait

Chaque session commence par une courte liste de règles de travail. Claude relit ses propres plans
avant de les présenter, s'arrête après deux tentatives ratées au lieu de tourner en rond, lance les
vérifications avant de pousser et ouvre les pull requests en brouillon. Il rédige les réponses aux
personnes pour que vous les publiiez, et termine chaque tour par une ligne `Needs you:` qui liste
ce qui vous attend.

Trois compétences couvrent la partie git :

- **branch** : chaque tâche dans son propre worktree, sur une branche nommée d'après son ticket
  GitHub (`123-fix-login`). Il crée le ticket d'abord s'il n'existe pas.
- **commit-and-push** : regroupe vos changements en commits conventionnels ordonnés, vous montre
  le plan, pousse, et vérifie qu'une PR en brouillon existe.
- **git-push** : jamais de `--no-verify`, toujours en brouillon, et un **guide de relecture** en
  haut de chaque PR : ce qu'approuver veut dire, les un à trois endroits qui méritent une lecture
  attentive avec la réponse de l'auteur pour chacun, ce qui a déjà été vérifié, et le risque.

Vos propres instructions (CLAUDE.md, mémoire, ce que vous dites dans la conversation) l'emportent
toujours sur ces règles.

## Comment l'utiliser

Ouvrez une session et demandez votre travail comme d'habitude : « commence le ticket 42 »,
« commit et push », « ouvre la PR ». Tapez `/house-rules` pour voir les réglages en vigueur et
les règles que suit Claude.

Les règles parviennent à Claude au début de chaque session, depuis une copie que le plugin garde
dans `~/.cache/house-rules/`. Juste après l'installation ou un changement de réglage, elles
s'appliquent à partir de la session suivante ; la première ne reçoit qu'une courte note, de même que la première session dans un dépôt dont
Claude n'a pas encore lu le `.claude/house-rules.json`. House Rules fonctionne sous macOS et Linux.

## Réglages

Dans `/config` : le gestionnaire de tickets (`github` ou `none`), le format des noms de branche
(`123-fix-login` ou `123`), le libellé de la ligne de ce qui vous attend, et une compétence de
style que Claude charge avant d'écrire tout ce qui part sous votre nom.

Les réglages propres à un dépôt vont dans `.claude/house-rules.json`, les réglages personnels dans
`~/.config/house-rules/config.json`, et le fichier du dépôt l'emporte :

```json
{
  "ticketRequired": ["github.com/example-org/*"],
  "checks": { "lint": "npm run lint", "typecheck": "npm run typecheck", "test": "npm test" },
  "pr": { "labels": ["needs-review"], "teamReviewers": ["example-org/web"] },
  "posting": { "botThreads": "reply-and-resolve", "rerequestCopilot": true }
}
```

Sans `checks`, Claude les déduit du workflow de CI du dépôt.

## Retours

Un bug ou une idée ? [Ouvrez un ticket](https://github.com/tinwright/ai-apprentice/issues/new/choose).
