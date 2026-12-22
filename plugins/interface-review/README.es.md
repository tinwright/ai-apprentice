# Interface Review

🇬🇧 [English](README.md) · 🇫🇷 [Français](README.fr.md)

Un crítico de diseño para tu interfaz: Claude la usa como lo harían sus usuarios, la compara con Nielsen, GOV.UK, Dieter Rams, las WCAG y Tufte, e informa de lo que les estorba, con pruebas y una solución para cada problema.

## Instalación

En Claude Code, agrega una vez el marketplace de tinwright y luego instala el plugin:

```text
/plugin marketplace add tinwright/ai-apprentice
/plugin install interface-review@tinwright
```

## Cómo usarlo

Escribe `/interface-review` seguido de lo que quieres revisar, por ejemplo
`/interface-review http://localhost:3000, personas que reservan una mesa desde el teléfono`. Si
`/interface-review` no aparece en la lista, escribe `/interface-review:interface-review`.

Funciona mejor con una aplicación o un sitio en marcha que Claude pueda abrir en un navegador.
También sirven las capturas de pantalla, con menos comprobaciones. Después, Claude:

- averigua para quién es la interfaz y las pocas cosas que esas personas vienen a hacer;
- hace esas tareas él mismo, también con la pantalla vacía, cargando, con errores, en una pantalla
  estrecha y solo con el teclado;
- comprueba lo que ha visto, con comprobaciones adicionales para gráficos y tablas de números;
- intenta refutar cada problema antes de incluirlo en el informe.

Recibes un veredicto breve y los problemas ordenados según cuánto estorban, cada uno con su
ubicación, lo que vio Claude, el principio en juego y la solución más pequeña posible; luego, lo que
conviene conservar y lo que no pudo comprobar.

Solo mira: no cambia tu código y, en un sitio en producción, se detiene antes de cualquier acción
que envíe, compre, publique o elimine algo. No es una auditoría de accesibilidad completa ni
sustituye observar a personas reales usando tu interfaz.

## De dónde salen las comprobaciones

- [Las 10 heurísticas de usabilidad de Nielsen](https://www.nngroup.com/articles/ten-usability-heuristics/)
- [Los principios de diseño del Gobierno británico](https://www.gov.uk/guidance/government-design-principles)
- [Los diez principios del buen diseño de Dieter Rams](https://www.vitsoe.com/gb/about/good-design)
- [El Sustainable Web Manifesto](https://www.sustainablewebmanifesto.com)
- [Las WCAG 2.2](https://www.w3.org/TR/WCAG22/), niveles A y AA
- *The Visual Display of Quantitative Information*, de Edward Tufte, para los gráficos

Las comprobaciones están reformuladas con nuestras propias palabras. Ninguno de estos autores u
organismos participa en este plugin.

## Comentarios

¿Encontraste un error o tienes una idea? [Abre un issue](https://github.com/tinwright/ai-apprentice/issues/new/choose).
