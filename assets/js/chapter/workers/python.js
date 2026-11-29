// Exécute le Python des bacs à sable avec Pyodide (Python compilé pour le navigateur), dans un worker.
// Le moteur se charge au premier message, puis reste en mémoire pour la page.
import { loadPyodide } from 'https://cdn.jsdelivr.net/pyodide/v314.0.8/full/pyodide.mjs';

const ready = loadPyodide({ indexURL: 'https://cdn.jsdelivr.net/pyodide/v314.0.8/full/' });

// Garde la partie utile de la trace : à partir du code de l'apprenant, sans les fichiers internes de Pyodide.
const clean = (message) => {
  const lines = message.split('\n');
  const start = lines.findIndex((l) => l.includes('File "<exec>"'));
  return (start === -1 ? lines.slice(-1) : ['Traceback (most recent call last):', ...lines.slice(start)]).join('\n').trim();
};

self.onmessage = async ({ data: { id, setup, code } }) => {
  const send = (type, text) => self.postMessage({ id, type, text });
  try {
    const py = await ready;
    send('ready');
    py.setStdout({ batched: (t) => send('out', t) });
    py.setStderr({ batched: (t) => send('err', t) });
    py.setStdin({ error: true });
    await py.loadPackagesFromImports(`${setup}\n${code}`);
    const globals = py.globals.get('dict')();
    try {
      if (setup) await py.runPythonAsync(setup, { globals });
      await py.runPythonAsync(code, { globals });
    } finally {
      globals.destroy();
    }
  } catch (e) {
    let text = clean(String(e.message || e));
    if (/\binput\s*\(/.test(code) && /EOFError|OSError|I\/O error/.test(text)) text += '\ninput() ne fonctionne pas dans le bac à sable : donne une valeur directement dans ton code.';
    send('err', text);
  }
  send('done');
};
