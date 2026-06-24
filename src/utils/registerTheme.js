import fetchNui from "./fetchNui";
import colors from "./colors";
import { useSettingsStore } from "@stores/settings";

/**
 * Busca o tema ("Theme" no vrp) e aplica as variáveis CSS no elemento raiz
 * (`:root`), derivando tons de from/to (e fromGray/toGray), hover e detectando
 * escala de cinza. Variáveis textuais (`conf.variable`) vão para o store.
 *
 * @param {Record<string, { rgb?: boolean, fromTo?: boolean, hover?: boolean, grayscaleCheck?: boolean, variable?: string, store?: () => any }>} config
 */
export default async function registerTheme(config) {
  const theme = await fetchNui("Theme", {}, "vrp");
  if (!theme) return;

  const settings = useSettingsStore();

  const baseFromGray = colors.rgbToHsl(21, 22, 25);
  const baseToGray = colors.rgbToHsl(234, 239, 243);
  const baseFrom = colors.rgbToHsl(18, 4, 2);
  const baseTo = colors.rgbToHsl(31, 6, 3);

  const resource =
    typeof GetParentResourceName === "function"
      ? GetParentResourceName()
      : "nui-fallback";

  const getDeep = (obj, path) =>
    path.reduce(
      (acc, key) => (acc && acc[key] !== undefined ? acc[key] : undefined),
      obj,
    );

  const setVariable = (conf, value) => {
    if (
      conf.variable &&
      typeof conf.variable === "string" &&
      value !== undefined
    ) {
      const store = conf.store ? conf.store() : settings;
      if (store) store[conf.variable] = value;
    }
  };

  for (const key in config) {
    const conf = config[key];
    const parts = key.split("-");
    let value = getDeep(theme, parts);

    if (conf.rgb && theme.scripts?.[resource]?.[parts[0]]) {
      const scriptValue = getDeep(theme.scripts[resource], parts);
      if (typeof scriptValue === "string") value = scriptValue;
    }

    setVariable(conf, value);
    if (typeof value !== "string") continue;

    const rgb = colors.hexToRgb(value);
    if (!rgb) continue;
    const hsl = colors.rgbToHsl(rgb.r, rgb.g, rgb.b);

    if (conf.rgb) {
      document.documentElement.style.setProperty(
        `--${key}`,
        `${rgb.r} ${rgb.g} ${rgb.b}`,
      );
    }
    if (conf.fromTo) {
      const from = colors.hslToRgb(
        hsl.h,
        hsl.s === 0 ? hsl.s : baseFrom.s,
        baseFrom.l,
      );
      const to = colors.hslToRgb(
        hsl.h,
        hsl.s === 0 ? hsl.s : baseTo.s,
        baseTo.l,
      );
      const fromGray = colors.hslToRgb(
        hsl.h,
        hsl.s === 0 ? hsl.s : baseFromGray.s,
        baseFromGray.l,
      );
      const toGray = colors.hslToRgb(
        hsl.h,
        hsl.s === 0 ? hsl.s : baseToGray.s,
        baseToGray.l,
      );
      document.documentElement.style.setProperty(
        "--from",
        `${from.r} ${from.g} ${from.b}`,
      );
      document.documentElement.style.setProperty(
        "--to",
        `${to.r} ${to.g} ${to.b}`,
      );
      document.documentElement.style.setProperty(
        "--fromGray",
        `${fromGray.r} ${fromGray.g} ${fromGray.b}`,
      );
      document.documentElement.style.setProperty(
        "--toGray",
        `${toGray.r} ${toGray.g} ${toGray.b}`,
      );
    }
    if (conf.grayscaleCheck && hsl.s === 0) settings.grayscale = true;
    if (conf.hover) {
      const darkened = colors.darkenColor(rgb.r, rgb.g, rgb.b, 20);
      if (darkened) {
        document.documentElement.style.setProperty(
          `--${key}Hover`,
          `${darkened.r} ${darkened.g} ${darkened.b}`,
        );
      }
    }
  }
}
