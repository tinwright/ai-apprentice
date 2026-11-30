# Field Guide

🇬🇧 [English](README.md) · 🇪🇸 [Español](README.es.md)

Un guide de terrain pour une base de code que vous découvrez : son jargon mis en correspondance avec le vocabulaire standard du domaine, des schémas de son fonctionnement, son histoire et sa direction, sur une seule page avec des définitions au survol, que vous mettez à jour au fil du code.

## Installation

Dans Claude Code, ajoutez une fois la place de marché tinwright, puis installez le plugin :

```text
/plugin marketplace add tinwright/ai-apprentice
/plugin install field-guide@tinwright
```

## Comment l'utiliser

Dans le dépôt, tapez `/field-guide` suivi du sujet du guide, par exemple
`/field-guide le service de commande, dans ce dépôt et owner/web`. Si `/field-guide`
n'apparaît pas dans la liste, tapez `/field-guide:field-guide`.

Claude se met d'abord d'accord avec vous sur le sujet : quels dépôts, quels wiki, outil de suivi
et messagerie il peut lire, et sur quel vocabulaire s'aligner. C'est le vocabulaire standard du
domaine : celui d'Anthropic pour un agent d'IA, DORA et la livraison continue pour la CI/CD, la
conception pilotée par le domaine pour un service métier, POSIX pour un shell, etc. Il fait
ensuite ses recherches en parallèle (le code, son historique git, la documentation de l'équipe et
le web) et écrit une seule page :

- la version courte, et les noms qu'on confond ;
- un schéma interactif des composants, et une modification suivie de bout en bout ;
- un tableau du jargon de l'équipe face aux termes du domaine, et les mots à abandonner ;
- comment on en est arrivé là : les époques, les décisions entre elles et leurs auteurs ;
- la direction prise, et la comparaison avec des systèmes semblables ;
- par où commencer : les fichiers à lire d'abord et les commandes à lancer ;
- un glossaire, et une fiche au survol de chaque terme du texte.

Chaque affirmation renvoie à sa preuve : un fichier, un commit, un ticket ou une source. Un
outil `check_page` vérifie la page avant sa publication, et un second Claude la relit à la
lumière des recherches.

Si votre session peut publier des Artifacts, c'est une page privée que vous pouvez partager ;
sinon, c'est un seul fichier HTML. Relancez `/field-guide` avec le lien de la page pour la
mettre à jour : Claude ne lit que ce qui a changé depuis la dernière fois. Il propose aussi de
programmer cette mise à jour.

Il se contente de lire : il ne publie, ne commente et ne modifie rien dans les sources, laisse
de côté les conversations privées et ne met jamais de noms de code internes dans une recherche
web.

## Vos retours

Un bug ou une idée ? [Ouvrez une issue](https://github.com/tinwright/ai-apprentice/issues/new/choose).
