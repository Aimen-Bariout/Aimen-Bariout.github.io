# Portfolio d'Aïmen Bariout

Portfolio d'Aïmen Bariout, étudiant en Master 1 Management Business Unit à
l'IAE Lille, futur ingénieur d'affaires.

**Site en ligne :** https://aimen-bariout.github.io/

## Le concept

Chaque particule est un contact : une porte, un appel, un prospect. Un seul
nuage de particules change de forme au fil du scroll. Il part du portrait,
dessine les résultats (« 300+ », « 1600 », « 1 300 € »), puis un réseau de
comptes (« KAM 2030 »), et tombe enfin en quatre blocs, le socle de formation.

## Modifier les textes

Tous les textes sont dans **`src/content.js`**. Les emplacements marqués
`[À COMPLÉTER : …]` s'affichent en rose sur le site tant qu'ils ne sont pas
remplis.

- Photo : déposer une photo nette sur fond uni dans `public/portrait.jpg`.
  Le nuage la dessine à la place de la silhouette provisoire.
- CV : remplacer `public/assets/cv.pdf`.

## Stack

- [Vite](https://vite.dev/) : serveur de développement et build
- [Three.js](https://threejs.org/) : nuage de particules (shader maison), chargé
  après le texte
- [GSAP](https://gsap.com/) + ScrollTrigger : animations liées au scroll
- [Lenis](https://lenis.darkroom.engineering/) : défilement fluide
- [Archivo](https://fonts.google.com/specimen/Archivo) (police variable,
  hébergée avec le site)

## Développement

Prérequis : Node.js 20 ou plus.

```
npm install
npm run dev
```

Puis ouvrir http://localhost:5173/. Ajouter `?reduced` à l'adresse pour tester le
mode « animations réduites ».

`npm run build` produit le site final dans `dist/`.

## Déploiement

`.github/workflows/deploy.yml` construit et publie le site sur GitHub Pages à
chaque push sur `main`. À régler une seule fois sur GitHub : **Settings > Pages >
Source = GitHub Actions**.

## Accessibilité et performance

- `prefers-reduced-motion` respecté : visuels fixes, sans transitions.
- Navigation complète au clavier, focus visible, contrastes AA.
- Particules réduites sur mobile ; le rendu s'arrête quand le nuage est caché.
- Sans WebGL, le site reste complet, sans particules.

## Structure

```
index.html              page unique, balises SEO et partage
src/content.js          tous les textes
src/render.js           construction du HTML
src/scroll.js           scroll, index, panneaux, socle
src/particles/          nuage (cloud.js) et formes (shapes.js)
src/style.css           styles et palette
public/                 images, CV, image de partage, favicon
BRIEF.md                brief du projet et journal des décisions
```
