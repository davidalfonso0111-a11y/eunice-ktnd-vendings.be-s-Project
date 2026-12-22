# Bron van de 3D op de landingspagina

- `basis.js`: de automaat en gedeelde hulpmiddelen
- `figuur.js` + `man.json`: het mannetje (mesh gemaakt met `bake.py`)
- `pagina.js`: de 3D die meescrolt op de landingspagina
- `film.js`: de bron van de introfilm (`/media/intro-breed.mp4` en `/media/intro-staand.mp4`)
- `bouw.sh`: bouwt met esbuild (`npm i three esbuild`) naar `uit/`. Kopieer die map naar `/3d` en pas de naam van `pagina-*.js` aan in `index.html`.

Deze map wordt niet online gezet (zie `.vercelignore`).
