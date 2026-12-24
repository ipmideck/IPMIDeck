// Servers with parts of their own. A family brings its drawing functions, its printed labels, the
// artwork of its boards and its colours, and is loaded with the first of its models that is drawn:
// a model names it in "family". Everything else comes from builders.js.
import { buildAtlas } from "./materials.js";

const LOAD = {
  proliant: () => import("./families/proliant.js"),
  "poweredge-r620": () => import("./families/poweredge-r620.js"),
  "poweredge-r710": () => import("./families/poweredge-r710.js"),
  "poweredge-r730": () => import("./families/poweredge-r730.js"),
  "supermicro-846": () => import("./families/supermicro-846.js"),
  "supermicro-5018d": () => import("./families/supermicro-5018d.js"),
  "poweredge-r740": () => import("./families/poweredge-r740.js"),
  "poweredge-r510": () => import("./families/poweredge-r510.js"),
  "proliant-dl360": () => import("./families/proliant-dl360.js"),
  "supermicro-826": () => import("./families/supermicro-826.js"),
  "system-x3650": () => import("./families/system-x3650.js"),
  "poweredge-r770": () => import("./families/poweredge-r770.js"),
};

function open({ default: family }) {
  let sheet = null;
  return {
    ...family,
    /** Its labels on one picture, and where each one is: drawn when first needed. */
    sheet() {
      if (sheet) return sheet;
      const list = [];
      family.labels?.((...label) => list.push(label));
      sheet = buildAtlas(list);
      for (const place of Object.values(sheet.uv)) place.sheet = "print";
      return sheet;
    },
  };
}

const loaded = new Map();
/** The family of a model, or null when it has none. */
export async function familyOf(name) {
  if (!name) return null;
  if (!loaded.has(name)) {
    const family = LOAD[name]().then(open);
    // One that did not arrive is asked for again next time.
    family.catch(() => loaded.delete(name));
    loaded.set(name, family);
  }
  return loaded.get(name);
}
