# cURL

> Sous PowerShell, `curl` peut être un alias de `Invoke-WebRequest` : utiliser `curl.exe`.

## 1. `curl http://localhost:3000/books`

On reçoit seulement le **corps** de la réponse, au format JSON :

```
[{"id":1,"title":"L'Étranger","author":"Albert Camus","year":1942},{"id":2,"title":"Germinal","author":"Émile Zola","year":1885},{"id":3,"title":"La Peste","author":"Albert Camus","year":1947}]
```

## 2. `curl -i http://localhost:3000/books`

En plus du corps, on voit la **ligne de statut** et les **en-têtes de la réponse** :

```
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8
Date: Tue, 08 Dec 2026 13:16:58 GMT
Connection: keep-alive
Keep-Alive: timeout=5
Transfer-Encoding: chunked

[{"id":1, ...}]
```

## 3. `curl -v http://localhost:3000/books`

```
> GET /books HTTP/1.1
> Host: localhost:3000
> User-Agent: curl/8.21.0
> Accept: */*
>
< HTTP/1.1 200 OK
< Content-Type: application/json; charset=utf-8
< Date: Tue, 08 Dec 2026 13:16:58 GMT
< Connection: keep-alive
< Keep-Alive: timeout=5
< Transfer-Encoding: chunked
```

- `>` = la requête envoyée, `<` = la réponse reçue, `*` = infos de connexion (résolution DNS, IPv6 `::1`, port 3000).
- En-têtes envoyés par curl sans qu'on le demande :
  - `Host: localhost:3000` : le serveur visé (obligatoire en HTTP/1.1)
  - `User-Agent: curl/8.21.0` : le client qui fait la requête
  - `Accept: */*` : curl accepte n'importe quel format de réponse

C'est beaucoup moins que le navigateur, qui ajoute en plus `Accept-Language`, `Accept-Encoding`, `Cookie`, `sec-ch-ua`, `Sec-Fetch-*`, etc.
