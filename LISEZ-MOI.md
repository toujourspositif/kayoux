# Quel kayoux es-tu ? (kayoux = caillou)

Site statique : `index.html`, `style.css` (direction artistique propre : lac, galets, strates), `data.js` (questions, 7 types de kayoux, succès), `app.js`, `tp.js` (pont passeport).

Avant de publier : copie `vendor/supabase.js` depuis le dépôt `tp`. Aucune police à ajouter (polices système).

- Solo : 9 questions, 5 stats (dureté, ricochet, immobilité, mousse, poids), 7 types.
- Multijoueur : 2 à 8 joueurs sur un téléphone, comparatif de fin.
- Succès, collection, records : gardés dans le navigateur. `ENABLE_PASSPORT = false` dans `tp.js` : rien n'est envoyé à Supabase.
