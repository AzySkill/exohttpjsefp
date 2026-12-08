# webhook.site

Collection Insomnia : [Webhook-insomnia.json](Webhook-insomnia.json). L'URL du webhook est dans la variable `webhookUrl` de la Base Environment.

> L'URL d'un webhook est publique : n'importe qui la connaissant voit les requêtes reçues. Jamais de vraies données ni de token.

## GET

Ce qu'affiche webhook.site :

- **Méthode** : `GET`
- **IP** : l'IP **publique** de ma connexion (celle de ma box / du réseau de l'école), pas `127.0.0.1`. C'est l'adresse vue par Internet.
- **User-Agent** : `insomnia/13.5.0`

Le `User-Agent` indique **quel logiciel** a fait la requête, et sa version. Le serveur sait donc que ce n'est pas un navigateur. On a vu `curl/8.21.0` avec curl. Un navigateur enverrait par exemple `Mozilla/5.0 (Windows NT 10.0; Win64; x64) ... Chrome/...`.

En-têtes reçus : `accept: */*`, `user-agent: insomnia/13.5.0`, `host: webhook.site`.

## GET avec paramètres : `?name=yoda`

`name=yoda` apparaît :

- dans l'**URL** : `https://webhook.site/<uuid>?name=yoda`
- dans la section **Query strings** de webhook.site : `name` → `yoda`

Le paramètre fait partie de l'URL. Il n'est ni dans les en-têtes ni dans le corps (le corps est vide).

## POST avec `{ "name": "yoda" }`

- **Content-Type** reçu : `application/json` (Insomnia l'ajoute parce que le corps est en JSON)
- **Content-Length** : `18` (le nombre d'octets du corps)
- **Corps brut** (Raw content) : exactement le texte envoyé, `{ "name": "yoda" }`

Le corps n'est qu'une suite de caractères. C'est le `Content-Type` qui dit au serveur comment l'interpréter (JSON).

## Personnaliser la réponse

Réponse par défaut modifiée : statut `404`, contenu `{"error":"Yoda introuvable, il est."}`, type `application/json`.

En rejouant la requête, Insomnia affiche **`404 Not Found`** et le corps `{ "error": "Yoda introuvable, il est." }`.

**C'est le serveur qui décide** du code de statut et du contenu de la réponse. Le client (Insomnia, curl, le navigateur) envoie sa requête et affiche ce qu'il reçoit, sans rien choisir. Le même POST a donné `200` puis `404` sans que la requête change.
