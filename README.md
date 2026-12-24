# ChatApp : mode présentateur

Site React (Vite) qui affiche les slides de ChatApp avec les notes de l'orateur, synchronisées avec la vidéo de démonstration.

- `npm install` puis `npm run dev` : site local sur http://localhost:5180
- `npm run build` : version à mettre en ligne, dans `dist/`
- `npm run autonome` : un seul fichier HTML à ouvrir d'un double-clic, dans `autonome/`
- `npm run deploy` : recompile et met à jour le site en ligne
- Les notes se modifient dans `src/notes.js`

Le site en ligne est servi par GitHub Pages depuis la branche `gh-pages`, qui contient le résultat de `npm run build`.
