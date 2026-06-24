/**
 * Mock de ambiente NUI (FiveM) para rodar o radar no navegador durante o dev.
 *
 * Fora do jogo não existe `GetParentResourceName`, as chamadas NUI
 * (`https://<resource>/<callback>`) não resolvem, e o client nunca dispara os
 * `SendNUIMessage`. Este módulo simula tudo isso.
 *
 * IMPORTANTE: este projeto usa `axios` (adapter XHR no browser), não
 * `window.fetch`. Por isso o mock sobrescreve o adapter do axios (singleton,
 * o mesmo importado por `fetchNui`/`registerTheme`) em vez de patchar `fetch`.
 * O fetch do CDN (theme.json) continua usando o adapter real.
 *
 * Todo o corpo fica atrás de `import.meta.env.DEV && isBrowser()`, então em
 * produção (`vite build`) vira código morto e some do bundle, e dentro do CEF
 * do FiveM não ativa.
 */
import axios from "axios";
import isBrowser from "@utils/isBrowser";

if (import.meta.env.DEV && isBrowser()) {
  const THEME_URL = "https://atmusbr.github.io/theme.json";
  const BACKGROUND_URL = "https://atmusbr.github.io/background-blur.jpg";
  const FAVICON_URL = "https://atmusbr.github.io/favicon.png";
  const RESOURCE = "radar";

  // 1) Stub do resource name (usado por fetchNui/registerTheme).
  if (typeof window.GetParentResourceName !== "function") {
    window.GetParentResourceName = () => RESOURCE;
  }

  // 2) Intercepta as chamadas NUI via adapter do axios.
  const realAdapter = axios.getAdapter(axios.defaults.adapter);
  const nuiPattern = new RegExp(
    `^https?://(?:${RESOURCE}|vrp|nui-fallback)/(.+)$`,
  );

  let themeCache = null;
  const getTheme = async () => {
    if (themeCache) return themeCache;
    try {
      const res = await fetch(THEME_URL);
      themeCache = await res.json();
    } catch (err) {
      console.warn("[mock] falha ao buscar theme.json, usando defaults", err);
      themeCache = {};
    }
    return themeCache;
  };

  const callbacks = {
    Theme: () => getTheme(),
    Close: (body) => {
      console.log("[mock] Close", body);
      return {};
    },
    Select: (body) => {
      console.log("[mock] Select", body);
      return {};
    },
  };

  axios.defaults.adapter = async (config) => {
    const url = config.url ?? "";
    const match = nuiPattern.exec(url);
    if (!match) return realAdapter(config);

    const method = match[1];
    let body = {};
    try {
      if (config.data) {
        body =
          typeof config.data === "string"
            ? JSON.parse(config.data)
            : config.data;
      }
    } catch {
      /* corpo não-JSON, ignora */
    }
    const handler = callbacks[method];
    const data = handler ? await handler(body) : {};
    return {
      data: data ?? {},
      status: 200,
      statusText: "OK",
      headers: { "content-type": "application/json" },
      config,
      request: {},
    };
  };

  // 3) Favicon + fundo (simula a cena do jogo atrás da NUI transparente).
  const applyAssets = () => {
    let icon = document.querySelector("link[rel~='icon']");
    if (!icon) {
      icon = document.createElement("link");
      icon.rel = "icon";
      document.head.appendChild(icon);
    }
    icon.href = FAVICON_URL;

    const s = document.body.style;
    s.backgroundImage = `url("${BACKGROUND_URL}")`;
    s.backgroundSize = "cover";
    s.backgroundPosition = "center";
    s.backgroundRepeat = "no-repeat";
  };
  if (document.body) applyAssets();
  else document.addEventListener("DOMContentLoaded", applyAssets);

  // 4) Helpers para testar pelo console do navegador (window.nui).
  const send = (Action, Payload) =>
    window.postMessage({ Action, Payload }, "*");

  window.nui = {
    send,
    open: () => send("Open"),
    close: () => send("Close"),
    top: (plate, vehicle, speed) => send("Top", [plate, vehicle, speed]),
    bottom: (plate, vehicle, speed) => send("Bottom", [plate, vehicle, speed]),
  };

  const seed = () => {
    send("Open");
    send("Top", ["ABC1D23", "Sultan RS", 142]);
    send("Bottom", ["XYZ9K88", "Comet S2", 97]);

    console.log(
      [
        "%c[mock] Helpers de teste (window.nui):",
        "  nui.open()                                  // mostra o radar",
        "  nui.close()                                 // esconde",
        "  nui.top('ABC1D23', 'Sultan RS', 142)        // veículo da frente",
        "  nui.bottom('XYZ9K88', 'Comet S2', 97)       // veículo de trás",
        "  nui.send('Acao', payload)                   // evento customizado",
      ].join("\n"),
      "font-weight:bold",
    );
  };

  // Espera o mount/listeners (useNuiEvent registra no onMounted).
  setTimeout(seed, 50);
}
