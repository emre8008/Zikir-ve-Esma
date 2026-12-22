// Yalnızca `vite build --mode test` derlemesine girer.
const mods = import.meta.glob(["../**/*.{js,ts}", "!../sw.js", "!./main.js", "!./test-globals.js"], { eager: true });
for (const m of Object.values(mods))
  for (const k of Object.keys(m))
    if (!Object.hasOwn(globalThis, k))
      Object.defineProperty(globalThis, k, { get: () => m[k], set: (v) => m["assign" + k](v) });
globalThis.__hazir = true;
