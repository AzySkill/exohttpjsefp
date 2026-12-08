const http = require("http");

let books = [
  { id: 1, title: "L'Étranger", author: "Albert Camus", year: 1942 },
  { id: 2, title: "Germinal", author: "Émile Zola", year: 1885 },
  { id: 3, title: "La Peste", author: "Albert Camus", year: 1947 },
];
let nextId = 4;

function send(res, status, data, headers = {}) {
  if (data === undefined) { res.writeHead(status, headers); return res.end(); }
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", ...headers });
  res.end(JSON.stringify(data));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = "";
    req.on("data", (c) => (raw += c));
    req.on("end", () => { try { resolve(raw ? JSON.parse(raw) : {}); } catch { reject(); } });
  });
}

// Pour l'exercice got : lancer avec FORCE_500=1 pour que GET /books/:id renvoie une erreur 500
const FORCE_500 = process.env.FORCE_500 === "1";

http.createServer(async (req, res) => {
  console.log(new Date().toISOString().slice(11, 23), req.method, req.url);

  // CORS : autorise la page servie par Live Server (http://127.0.0.1:5500) à lire nos réponses
  res.setHeader("Access-Control-Allow-Origin", "http://127.0.0.1:5500");
  res.setHeader("Access-Control-Expose-Headers", "Location");

  // Requête « preflight » envoyée par le navigateur avant un POST JSON, PUT, PATCH, DELETE
  if (req.method === "OPTIONS") {
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    res.statusCode = 204;
    res.end();
    return;
  }
  const url = new URL(req.url, "http://localhost:3000");
  const match = url.pathname.match(/^\/books\/(\d+)$/);
  const id = match && Number(match[1]);

  if (FORCE_500 && match && req.method === "GET") {
    return send(res, 500, { error: "Erreur interne simulée" });
  }

  // GET /books (+ filtres ?author= et ?from=)
  if (url.pathname === "/books" && req.method === "GET") {
    let result = books;
    const author = url.searchParams.get("author");
    const from = url.searchParams.get("from");
    if (author) result = result.filter((b) => b.author.toLowerCase().includes(author.toLowerCase()));
    if (from !== null) {
      if (isNaN(Number(from))) return send(res, 400, { error: "from doit être une année" });
      result = result.filter((b) => b.year >= Number(from));
    }
    return send(res, 200, result);
  }

  // POST /books
  if (url.pathname === "/books" && req.method === "POST") {
    let body;
    try { body = await readBody(req); } catch { return send(res, 400, { error: "JSON invalide" }); }
    if (!body.title || !body.author) return send(res, 400, { error: "title et author sont obligatoires" });
    const book = { id: nextId++, title: body.title, author: body.author, year: body.year };
    books.push(book);
    return send(res, 201, book, { Location: `/books/${book.id}` });
  }

  if (match) {
    const index = books.findIndex((b) => b.id === id);
    if (index === -1) return send(res, 404, { error: "Livre introuvable" });

    if (req.method === "GET") return send(res, 200, books[index]);

    if (req.method === "PUT" || req.method === "PATCH") {
      let body;
      try { body = await readBody(req); } catch { return send(res, 400, { error: "JSON invalide" }); }
      books[index] = req.method === "PUT"
        ? { id, title: body.title, author: body.author, year: body.year } // remplace tout
        : { ...books[index], ...body, id };                                // modifie seulement ce qui est envoyé
      return send(res, 200, books[index]);
    }

    if (req.method === "DELETE") {
      books.splice(index, 1);
      return send(res, 204);
    }
    return send(res, 405, { error: "Méthode non autorisée" });
  }

  send(res, 404, { error: "Route inexistante" });
}).listen(3000, () => console.log("API de livres sur http://localhost:3000"));