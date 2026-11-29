// Exécute le SQL des bacs à sable avec sql.js (SQLite compilé pour le navigateur), dans un worker.
// Chaque exécution repart d'une base neuve : la base de départ, puis le code de l'apprenant.
importScripts('https://cdn.jsdelivr.net/npm/sql.js@1.17.0/dist/sql-wasm.js');

const ready = initSqlJs({ locateFile: (file) => `https://cdn.jsdelivr.net/npm/sql.js@1.17.0/dist/${file}` });

self.onmessage = async ({ data: { id, setup, code } }) => {
  const send = (message) => self.postMessage({ id, ...message });
  let db = null;
  try {
    const SQL = await ready;
    send({ type: 'ready' });
    db = new SQL.Database();
    if (setup) db.run(setup);
    const results = db.exec(code);
    for (const r of results) send({ type: 'table', columns: r.columns, rows: r.values });
    if (!results.length) send({ type: 'out', text: `Requête exécutée : ${db.getRowsModified()} ligne(s) modifiée(s).` });
  } catch (e) {
    send({ type: 'err', text: `Erreur SQL : ${e.message}` });
  } finally {
    db?.close();
    send({ type: 'done' });
  }
};
