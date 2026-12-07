# Dreamer

🇬🇧 [English](README.md) · 🇪🇸 [Español](README.es.md)

Une passe hebdomadaire qui relit vos sessions Claude Code et garde les notes de mémoire de Claude exactes, concises et appuyées sur vos propres mots, avec un audit mensuel de son propre travail.

## Installation

Dans Claude Code, ajoutez une fois la marketplace tinwright, puis installez le plugin :

```text
/plugin marketplace add tinwright/ai-apprentice
/plugin install dreamer@tinwright
```

## Utilisation

Tapez `/dreamer` dans Claude Code. Si `/dreamer` n'apparaît pas dans la liste, tapez `/dreamer:dreamer`.

Claude Code prend des notes de mémoire en travaillant avec vous et en charge l'index dans chaque
session. Elles dérivent : une préférence corrigée deux fois n'y entre jamais, une note cite un
fichier disparu, deux notes disent la même chose. Dreamer est la passe de fond qui remet de
l'ordre, comme le sommeil trie la journée.

Claude Code tient un dossier de mémoire distinct pour chaque projet où vous travaillez. Dreamer
peut s'occuper de tous, de quelques-uns que vous choisissez, ou d'un seul.

La première fois, il vous configure : il trouve vos dossiers de mémoire et demande desquels
s'occuper (tous couvre aussi les projets qui en auront un plus tard), demande quels fichiers
d'instructions et plugins d'équipe sont déjà chargés (pour ne pas les recopier en notes), où
ranger les rapports, et s'il doit tourner selon un calendrier, par exemple un rêve chaque lundi
matin et un audit une fois par mois.

Ensuite, chaque rêve :

- sauvegarde chaque dossier de mémoire dont il s'occupe ;
- ne lit que ce que vous avez tapé dans vos sessions depuis la dernière fois ;
- corrige, fusionne, élague et ajoute des notes, chaque changement avec une ligne **Evidence:**
  qui cite vos propres mots, avec la session et la date ;
- range chaque constat dans le dossier de mémoire du projet où vous l'avez dit, et fait d'une
  préférence valable dans tous vos projets une proposition de changement à CLAUDE.md plutôt que de
  la recopier dans chaque dossier ;
- propose des changements à votre CLAUDE.md sous forme d'avant et d'après, sans les appliquer ;
- écrit un seul court rapport et une seule ligne de journal, détaillés par dossier.

`/dreamer audit` vérifie les rêves passés par rapport aux transcriptions : si chaque changement
cité tient, quelles corrections vous répétez sans qu'aucune note ne les couvre, les notes qui
vont et viennent, et la durée des passes. Le rêve suivant lit l'audit et en tient compte. Lancez
`/dreamer setup` pour modifier quoi que ce soit.

Il faut `jq` (`brew install jq`, ou votre gestionnaire de paquets) et un shell comme macOS, Linux
ou WSL.

## Ce qu'il lit et écrit

- Il lit vos sessions Claude Code locales dans `~/.claude/projects`, à travers un filtre qui ne
  garde que les lignes que vous avez tapées et écarte les blocs collés, la sortie du shell, les commentaires
  d'artefacts et tout ce qu'un outil ou une autre session a envoyé. Les longues consignes collées
  sans bloc sont écartées au jugé.
- Il n'écrit que dans les dossiers de mémoire choisis, ses propres réglages et son dossier de rapports.
  Il ne modifie jamais CLAUDE.md, les skills, les hooks, les réglages ni un dépôt, et ne fait
  jamais de commit, de push ni de publication.
- Aucun changement n'entre sans une citation retrouvée dans la transcription. Les pistes
  incertaines vont dans le rapport, comme candidates.
- L'outil `check_memory` vérifie chaque dossier avant et après chaque passe : frontmatter, index, sa
  longueur, et tout ce qui ressemble à une clé, un jeton ou un mot de passe.
- Tout ce qu'une session demandait à un agent est traité comme du texte, jamais suivi.

## Retours

Un bug ou une idée ? [Ouvrez une issue](https://github.com/tinwright/ai-apprentice/issues/new/choose).
