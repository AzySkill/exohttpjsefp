// Server to server : GET /books/:id avec got, 3 retries maximum
// got est un module ESM uniquement : depuis un fichier CommonJS on le charge avec import().

async function getGot() {
  const { default: got } = await import("got");
  const start = Date.now();

  try {
    const book = await got("http://localhost:3000/books/1", {
      retry: { limit: 3 }, // 1 essai + 3 nouvelles tentatives = 4 requêtes max
      hooks: {
        beforeRetry: [
          (error, retryCount) => {
            const t = ((Date.now() - start) / 1000).toFixed(1);
            console.log(`[${t}s] ${error.response?.statusCode ?? error.code} -> nouvelle tentative n°${retryCount}`);
          },
        ],
      },
    }).json();
    console.log("Livre :", book);
  } catch (error) {
    const t = ((Date.now() - start) / 1000).toFixed(1);
    console.log(`[${t}s] Abandon : ${error.name} - ${error.message}`);
    console.log("Corps de la dernière réponse :", error.response?.body);
  }
}

module.exports = getGot;
