# Portfolio — Aïmen Bariout

Portfolio professionnel d'Aïmen Bariout, étudiant en Master Management Business Unit
à l'IAE Lille, en formation pour devenir ingénieur d'affaires.

**Site en ligne :** https://REMPLACER-PAR-URL

## Contenu

Le site est construit en cinq actes : d'où je viens, le parcours, les preuves
(expériences et compétences), les projets menés, puis les engagements associatifs
et centres d'intérêt.

## Stack

Site statique, sans étape de build ni dépendance à installer.

- HTML / CSS / JavaScript natifs
- [Lenis](https://github.com/darkroomengineering/lenis) 1.1.18 — défilement lissé
- [GSAP](https://gsap.com/) 3.12.5 + ScrollTrigger — animations liées au défilement
- [Three.js](https://threejs.org/) 0.160 — nappe de points du hero et objets 3D
  (piano à queue, pion d'échecs, caméra) éclairés par un environnement studio
  généré à la volée

Les bibliothèques sont chargées depuis un CDN : il n'y a rien à installer pour
faire tourner le site.

## Développement local

Ouvrir `index.html` directement ne suffit pas : les scripts sont des modules ES,
que le navigateur refuse de charger depuis `file://`. Il faut un serveur local,
par exemple :

```
npx serve .
```

## Accessibilité

`prefers-reduced-motion` est respecté partout : si le système demande de réduire
les animations, tout s'affiche sans mouvement.

## Structure

```
index.html          page unique
css/styles.css      styles et système de tokens
js/app.js           défilement lissé, révélations, curseur, navigation
js/three-scenes.js  scènes Three.js (hero et objets)
js/cases.js         animations des études de cas
assets/             visuels et CV
```
