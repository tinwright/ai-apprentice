# Interface Review

🇬🇧 [English](README.md) · 🇪🇸 [Español](README.es.md)

Un critique de design pour votre interface : Claude l'utilise comme le feraient ses utilisateurs, la confronte à Nielsen, à GOV.UK, à Dieter Rams, aux WCAG et à Tufte, et signale ce qui les gêne, avec une preuve et une correction pour chaque problème.

## Installation

Dans Claude Code, ajoutez une fois la place de marché tinwright, puis installez le plugin :

```text
/plugin marketplace add tinwright/ai-apprentice
/plugin install interface-review@tinwright
```

## Comment l'utiliser

Tapez `/interface-review` suivi de ce qu'il faut examiner, par exemple
`/interface-review http://localhost:3000, des gens qui réservent une table sur leur téléphone`. Si
`/interface-review` n'apparaît pas dans la liste, tapez `/interface-review:interface-review`.

Le mieux est une application ou un site en cours d'exécution, que Claude peut ouvrir dans un navigateur. Des
captures d'écran conviennent aussi, avec moins de vérifications. Ensuite, Claude :

- détermine à qui s'adresse l'interface et les quelques tâches que ces personnes viennent y faire ;
- accomplit lui-même ces tâches, y compris avec un écran vide, un chargement, une erreur, un écran
  étroit ou le clavier seul ;
- vérifie ce qu'il a vu, avec des contrôles supplémentaires pour les graphiques et les tableaux de
  chiffres ;
- essaie de réfuter chaque problème avant de le signaler.

Vous obtenez un court verdict, puis les problèmes classés selon la gêne qu'ils causent, chacun avec
son emplacement, ce que Claude a vu, le principe en jeu et la plus petite correction possible, et
enfin ce qu'il faut garder et ce qui n'a pas pu être vérifié.

Il se contente de regarder : il ne modifie pas votre code et, sur un site en production, il s'arrête
avant tout ce qui envoie, achète, publie ou supprime. Ce n'est pas un audit d'accessibilité complet,
et cela ne remplace pas l'observation de vraies personnes devant votre interface.

## D'où viennent les vérifications

- [Les 10 heuristiques d'utilisabilité de Nielsen](https://www.nngroup.com/articles/ten-usability-heuristics/)
- [Les principes de design du gouvernement britannique](https://www.gov.uk/guidance/government-design-principles)
- [Les dix principes du bon design de Dieter Rams](https://www.vitsoe.com/gb/about/good-design)
- [Le Sustainable Web Manifesto](https://www.sustainablewebmanifesto.com)
- [Les WCAG 2.2](https://www.w3.org/TR/WCAG22/), niveaux A et AA
- *The Visual Display of Quantitative Information* d'Edward Tufte, pour les graphiques

Les vérifications sont reformulées avec nos propres mots. Aucun de ces auteurs ou organismes ne
participe à ce plugin.

## Vos retours

Un bug ou une idée ? [Ouvrez une issue](https://github.com/tinwright/ai-apprentice/issues/new/choose).
