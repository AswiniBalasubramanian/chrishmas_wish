# Wishing Pine

A Christmas wish tree. Make your own tree in five steps (name, painted or 3D style, colour, topper, backdrop), share the link, and friends hang letter-style wishes as ornaments or leave gifts that open on Christmas Day. Private letters are sealed so only the tree's owner can read them.

## Run it on your computer

You need Node.js 18 or newer (https://nodejs.org). No packages to install.

```
node server.js
```

Then open http://localhost:3000. To use another port: `PORT=8080 node server.js`.

Everything is saved in `data/data.json`. Back up that file to keep your trees.

To let friends on the same Wi-Fi join, open `http://YOUR-COMPUTER-IP:3000` on their phones.

## Put it online

The app is one Node server plus a data folder, so any host that runs Node and keeps a disk will work.

- **Render:** push this folder to a GitHub repository, then choose New > Blueprint in Render and pick the repository. `render.yaml` sets up the server and a 1 GB disk for the data. A disk needs a paid instance; on the free plan the data is wiped on every restart.
- **Docker (Fly.io, Railway, a VPS):** `docker build -t wishing-pine .` then run it with a volume mounted at `/data`.

## How sign-in works

There are no accounts. Each browser gets a private id and secret the first time it opens the app. That browser owns the tree it creates, and can remove the wishes it wrote. Opening the app in another browser or after clearing site data starts a new identity.

## Files

- `server.js`: the web server, the storage and the live updates (no dependencies)
- `public/index.html`: the whole app
- `public/vendor/three`: three.js 0.147 (MIT licence), used for the 3D tree

## Editing the app

`public/index.html` is built from the parts in `src/` (markup and styles, 2D art, 3D tree, app logic):

```
cat src/a.html src/b.js src/c.js src/d.js > public/index.html
```
