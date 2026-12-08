# Requêtes programmatiques

```bash
cd http-requests
npm install
node server.js meteo   # Open-Meteo
node server.js tmdb    # TMDB (token dans .env)
node server.js post    # POST /books avec fetch   (API lancée : node browser/server.js)
node server.js axios   # GET /books avec axios
node server.js got     # GET /books/1 avec got    (API lancée : FORCE_500=1 node browser/server.js)
```

`server.js` sert juste de point d'entrée : chaque exercice est dans son propre fichier.

## Open-Meteo : `meteo.js`

```
GET https://api.open-meteo.com/v1/forecast?latitude=50.85&longitude=4.35&current=temperature_2m&timezone=Europe%2FBrussels
Température actuelle à Bruxelles : 2.2 °C (2026-12-08T16:30)
```

Paramètres de requête utilisés :

| Paramètre | Rôle |
|---|---|
| `latitude=50.85` / `longitude=4.35` | La position (Bruxelles). Obligatoires. |
| `current=temperature_2m` | Les variables **actuelles** voulues : la température à 2 m du sol |
| `timezone=Europe/Brussels` | L'heure renvoyée dans `time` est en heure belge (sinon en GMT) |

La documentation les décrit sur https://open-meteo.com/en/docs. Le formulaire du haut construit l'URL, et la section **API Documentation** (tableau « Parameter ») liste chaque paramètre. Les variables possibles pour `current` sont dans **Current Weather** / **Hourly Parameter Definition**.

La réponse contient `current` (les valeurs) et `current_units` (les unités, ici `°C`).

## TMDB : `tmdb.js`

Sans token :

```
Statut : 401 Unauthorized
{ status_code: 7, status_message: 'Invalid API key: You must be granted a valid key.', success: false }
```

`401` veut dire « je ne sais pas qui tu es » : il faut s'authentifier.

Avec le token, la requête envoie l'en-tête `Authorization: Bearer <token>` et reçoit `200` et la liste des films « Dune ».

### Où ranger le token ?

Dans un fichier **`.env`** à la racine de `http-requests/` :

```
TMDB_TOKEN=eyJhbGciOi...
```

- `.env` est dans le **`.gitignore`**, donc il ne part jamais sur GitHub.
- `.env.example` est commité **sans** la vraie valeur : il montre aux autres quelles variables créer.
- Le code lit `process.env.TMDB_TOKEN`. `server.js` charge le fichier avec `process.loadEnvFile()` (intégré à Node ≥ 20.12, pas besoin du package `dotenv`).
- En production, la variable est définie sur le serveur ou dans les « secrets » de l'hébergeur ou de GitHub Actions.

Si un token part quand même sur GitHub : il faut le **révoquer** et en générer un nouveau. Le supprimer dans un nouveau commit ne suffit pas, car il reste dans l'historique.

## POST /books avec fetch : `post-fetch.js`

```
Statut   : 201 Created
Location : /books/4
Livre créé : { id: 4, title: 'Dune', author: 'Frank Herbert', year: 1965 }
```

Avec `fetch`, il faut tout faire soi-même : `method`, l'en-tête `Content-Type: application/json`, `JSON.stringify()` du corps, puis `await res.json()` pour lire la réponse.

## GET /books avec axios : `get-axios.js`

```
Statut : 200 OK
En-têtes : {
  'content-type': 'application/json; charset=utf-8',
  date: 'Tue, 08 Dec 2026 15:32:32 GMT',
  connection: 'keep-alive',
  'keep-alive': 'timeout=5',
  'transfer-encoding': 'chunked'
}
```

Ce que le serveur dit de sa réponse :

| En-tête | Signification |
|---|---|
| `content-type: application/json; charset=utf-8` | Le corps est du JSON, encodé en UTF-8 (les accents passent) |
| `date` | Date et heure (GMT) à laquelle le serveur a produit la réponse |
| `connection: keep-alive` | Le serveur garde la connexion TCP ouverte pour d'autres requêtes |
| `keep-alive: timeout=5` | … pendant 5 secondes maximum d'inactivité |
| `transfer-encoding: chunked` | Le corps est envoyé par morceaux. Sa taille totale n'est pas annoncée (pas de `Content-Length`). |

Différences avec `fetch` : axios parse le JSON tout seul (`res.data`), et il **lève une erreur** pour les statuts 4xx et 5xx. `fetch` ne le fait pas : il faut tester `res.ok`.

## GET /books/:id avec got et une erreur 500 : `get-got.js`

L'API (`browser/server.js`) renvoie `500` sur `GET /books/:id` quand on la lance avec `FORCE_500=1` :

```powershell
$env:FORCE_500="1"; node browser/server.js
```

Côté client (`retry: { limit: 3 }`) :

```
[1.1s] 500 -> nouvelle tentative n°1
[3.2s] 500 -> nouvelle tentative n°2
[7.3s] 500 -> nouvelle tentative n°3
[7.3s] Abandon : HTTPError - Request failed with status code 500 (Internal Server Error)
Corps de la dernière réponse : {"error":"Erreur interne simulée"}
```

Côté serveur, on voit bien **4 requêtes** (1 essai + 3 retries) :

```
15:32:44.453 GET /books/1
15:32:45.558 GET /books/1   (+1 s)
15:32:47.637 GET /books/1   (+2 s)
15:32:51.741 GET /books/1   (+4 s)
```

Observations :
- got **réessaie tout seul** quand il reçoit une erreur. Ce n'est pas le cas de fetch ni d'axios par défaut.
- Le délai **double** à chaque fois (1 s, 2 s, 4 s) : c'est le « backoff exponentiel », pour ne pas achever un serveur déjà en difficulté.
- Après le dernier échec, got lève une `HTTPError` qui contient la réponse (`error.response.statusCode`, `error.response.body`).
- got ne réessaie que les erreurs **temporaires** (408, 413, 429, 500, 502, 503, 504, 521, 522, 524, erreurs réseau), et seulement les méthodes **idempotentes** (GET, PUT, DELETE…). Il ne réessaie ni un POST, qui créerait des doublons, ni un 404, qui ne changera pas.
- got v12+ est un module **ESM** : dans un fichier CommonJS, on le charge avec `await import("got")`.

## Client to server : `index.html`

La page affiche la liste des livres, le détail d'un livre, un formulaire de création, et les messages de succès ou d'erreur. Il faut l'ouvrir avec **Live Server** (VS Code), à l'adresse `http://127.0.0.1:5500`.

### Sans CORS

La page affiche une erreur, et la console du navigateur dit :

```
Access to fetch at 'http://localhost:3000/books' from origin 'http://127.0.0.1:5500'
has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource.
```

La requête **arrive quand même au serveur**, qui répond `200`. On le voit dans ses logs (`GET /books`). C'est le **navigateur** qui refuse de donner la réponse au JavaScript de la page, car elle vient d'une autre **origine** (protocole + hôte + port différents : `127.0.0.1:5500` ≠ `localhost:3000`).

Avec Node, curl ou Insomnia, il n'y a aucun blocage : CORS est une protection **des navigateurs** uniquement. Elle empêche un site malveillant d'utiliser ta session pour lire les données d'un autre site.

### Avec les en-têtes CORS dans `browser/server.js`

Tout fonctionne : liste, détail, création, et message `404 Not Found : Livre introuvable` pour l'id 99. Logs du serveur :

```
OPTIONS /books   <- « preflight » : le navigateur demande la permission avant le POST
POST /books
GET /books/1
GET /books/99
```

| En-tête | Rôle |
|---|---|
| `Access-Control-Allow-Origin: http://127.0.0.1:5500` | Cette origine-là a le droit de lire les réponses |
| `Access-Control-Expose-Headers: Location` | Le JavaScript a le droit de lire `Location` (sinon `res.headers.get("Location")` renvoie `null`) |
| `Access-Control-Allow-Methods` | Réponse au preflight : méthodes autorisées |
| `Access-Control-Allow-Headers: Content-Type` | Réponse au preflight : le client peut envoyer `Content-Type: application/json` |

Le **preflight** (`OPTIONS`) est envoyé avant les requêtes « non simples » : un POST avec `Content-Type: application/json`, PUT, PATCH, DELETE. Un GET simple n'en déclenche pas.

Attention : l'origine doit correspondre **exactement**. Si la page est ouverte via `http://localhost:5500`, elle sera bloquée, car seul `127.0.0.1:5500` est autorisé.
