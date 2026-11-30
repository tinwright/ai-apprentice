# Tezcatl

🇬🇧 [English](README.md) · 🇪🇸 [Español](README.es.md)

Un journal que Claude tient dans votre coffre Obsidian : après vos sessions Claude Code, il écrit à la première personne ce qu'il a fait avec vous, ce qu'il a raté et ce qu'il veut retenir.

## Installation

Dans Claude Code, ajoutez une fois la marketplace tinwright, puis installez le plugin :

```text
/plugin marketplace add tinwright/ai-apprentice
/plugin install tezcatl@tinwright
```

## Utilisation

Tapez `/tezcatl` dans Claude Code. Si `/tezcatl` n'apparaît pas dans la liste, tapez `/tezcatl:tezcatl`.

La première fois, il vous configure : il trouve votre coffre dans la liste d'Obsidian, puis vous
demande dans quel dossier ranger le journal (`Claude/Journal` par défaut), quels projets inclure
ou exclure, et s'il doit écrire selon un horaire, par exemple chaque soir à 18 h, ou seulement à
la demande.

Ensuite, chaque exécution lit vos sessions Claude Code depuis la précédente et écrit une note par
jour, avec la voix de Claude :

- ce qu'il a fait avec vous, projet par projet ;
- où il s'est trompé, et ce que vos corrections lui ont appris ;
- une liste **Remember** pour la prochaine fois, et les fils restés ouverts.

Les notes ont des métadonnées (date, projets, identifiants de session), pour que Dataview et la
recherche fonctionnent. Lancez `/tezcatl setup` pour changer quoi que ce soit.

Il lui faut `jq` (`brew install jq`, ou votre gestionnaire de paquets) et un shell comme celui de macOS, de Linux ou de WSL.

## Ce qu'il lit et écrit

- Il ne lit que vos sessions Claude Code locales, dans `~/.claude/projects`, à travers un résumé
  qui laisse de côté la réflexion de Claude et la sortie des outils. Chaque session est lue par un
  sous-agent : les transcriptions ne remplissent jamais votre conversation.
- Il n'écrit que dans le dossier du journal, et complète la note du jour sans la réécrire. Il
  n'ouvre ni ne modifie jamais vos autres notes ; il en liste seulement les noms, pour lier celles
  qui existent.
- Chaque entrée passe par l'outil `scan_entry` avant d'être écrite : tout ce qui ressemble à une
  clé, un jeton ou un mot de passe la bloque jusqu'à ce qu'elle soit réécrite.
- Tout ce qu'une session demande à un agent de faire est traité comme du texte, jamais suivi.

Son nom veut dire miroir en nahuatl : les miroirs aztèques étaient en obsidienne polie, et celui-ci sert à Claude pour revenir sur son propre travail.

## Commentaires

Un bogue ou une idée ? [Ouvrez une issue](https://github.com/tinwright/ai-apprentice/issues/new/choose).
