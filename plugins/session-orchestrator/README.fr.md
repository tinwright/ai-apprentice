# Session Orchestrator

🇬🇧 [English](README.md) · 🇪🇸 [Español](README.es.md)

Gardez un œil sur vos autres sessions de l'application de bureau Claude : une tournée toutes les heures ne signale que ce qui a changé, pose vos décisions en attente sous forme de questions avec un lien sur chaque élément, et ne transmet que vos propres réponses.

Il ne fonctionne que dans l'onglet Code de l'application de bureau Claude : il a besoin des outils de session de l'application (`list_sessions`, `list_events`, `send_message`) et des tâches planifiées.

## Installation

Dans Claude Code, ajoutez une fois la place de marché tinwright, puis installez le plugin :

```text
/plugin marketplace add tinwright/ai-apprentice
/plugin install session-orchestrator@tinwright
```

## Comment l'utiliser

Ouvrez une nouvelle session dans l'application de bureau, nommez-la « Session Orchestrator » et
tapez `/orchestrate` (ou `/session-orchestrator:orchestrate`). Claude vous demande votre nom, vos
heures de travail, vos accords permanents (« fusionner main dans mes branches de PR : toujours
oui »), un dossier de notes facultatif et quand vous voulez une notification. Ensuite, il :

- écrit un fichier d'état dans `~/.claude/session-orchestrator/state.md` : ce qui vous attend, ce
  qu'il surveille, ce que vous avez mis de côté, et quand chaque session a bougé pour la dernière fois ;
- planifie la tournée dans cette session, et une tâche planifiée quotidienne qui la réarme, car la
  planification d'une session se perd au redémarrage de l'application et expire après 30 jours ;
- lance la première tournée.

Chaque tournée ne lit que les sessions qui ont bougé depuis la précédente (l'outil `plan_sweep` le
calcule) et signale :

- les décisions sous forme de questions, avec le choix de la session en premier ;
- une courte liste « Needs <vous> : » de ce que vous seul pouvez faire ;
- un lien sur chaque élément : la pull request, le ticket ou la session.

Quand vous répondez, il transmet vos mots, entre guillemets, à la session qui a posé la question.
Un message d'une autre session ne vaut jamais votre accord, et il ne fait pas depuis
l'orchestrateur ce qu'on a refusé à une session. Il vérifie avec `gh` qu'une session a vraiment
fusionné ou poussé avant de le répéter, et signale deux sessions qui travaillent sur la même pull request.

Votre propre CLAUDE.md l'emporte sur le plugin là où ils diffèrent.

## Retours

Un bug ou une idée ? [Ouvrez une discussion](https://github.com/tinwright/ai-apprentice/issues/new/choose).
