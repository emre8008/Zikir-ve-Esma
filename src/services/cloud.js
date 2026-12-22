import { I } from "../content/library.js";
import { S, persist } from "../core/state.js";
import { applyAll, mergeState, normalize, pickKeys, rebuildCustom, sNum, sanitize } from "../core/schema.js";
import { SNAPK, seedModes } from "../modules/settings/modes.js";
import { maybeOnboard } from "../modules/onboarding/onboarding.js";

export let CLOUD = null,
  CSTAT = "off",
  cloudT = null,
  cbusy = false,
  cdirty = false;
export function cloudQueue() {
  if (!CLOUD) return;
  clearTimeout(cloudT);
  cloudT = setTimeout(cloudSave, 1500);
}
export function cloudSave() {
  if (!CLOUD) return;
  clearTimeout(cloudT);
  if (cbusy) {
    cdirty = true;
    return;
  }
  cbusy = true;
  try {
    // İbadet işaretleri ve okuma defteri yalnızca cihazda ve kullanıcının kendi yedeğinde kalır
    CLOUD.set({ d: JSON.stringify({ ...S, ib: undefined, kNot: undefined }), ts: S.ts || Date.now() })
      .then(() => {
        CSTAT = "ok";
      })
      .catch(() => {
        CSTAT = "err";
      })
      .finally(() => {
        cbusy = false;
        if (cdirty) {
          cdirty = false;
          cloudSave();
        }
      });
  } catch (e) {
    cbusy = false;
    CSTAT = "err";
  }
}
export async function cloudInit() {
  try {
    await cloudInit0();
  } catch (e) {}
  setTimeout(maybeOnboard, 700);
}
export async function cloudInit0() {
  try {
    if (typeof claude === "undefined" || !claude || !claude.use) return;
    const [db, user] = await Promise.all([claude.use("db"), claude.use("user")]);
    if (!db || !user) return;
    const id = await user.id();
    if (!id) return;
    CLOUD = db.collection("data/users/" + id).doc("zikirmatik");
    const sn = await CLOUD.get();
    CSTAT = "ok";
    if (sn.exists) {
      const o = sn.data();
      let r = null;
      try {
        r = o && o.d ? JSON.parse(o.d) : null;
      } catch (e) {}
      if (r && typeof r === "object") {
        const R = sanitize(r);
        R.ts = sNum(r.ts, 0, 4e12, 0);
        const L = JSON.parse(JSON.stringify(S)),
          M = mergeState(L, R);
        Object.assign(S, sanitize(M));
        S.ts = Math.max(L.ts || 0, R.ts || 0);
        rebuildCustom();
        normalize();
        persist();
        seedModes();
        if (R.ts > (L.ts || 0)) {
          const bm = S.modes.find((m) => m.id === S.bootMode);
          if (bm) Object.assign(S, sanitize(pickKeys(bm.s, SNAPK)));
        }
        applyAll();
      }
    }
    cloudSave();
  } catch (e) {
    CLOUD = null;
    CSTAT = "off";
  }
}
export const cloudText = () =>
  CLOUD
    ? CSTAT === "err"
      ? "Hesaba kaydedilemedi; bu tarayıcıda saklanıyor"
      : "Hesabına kaydediliyor ✓ · uygulamayı kapatıp açsan da gelir"
    : "Bu tarayıcıda saklanıyor";

export function initCloud() {
  if (!I.find((x) => x.id === S.sel)) S.sel = I[0].id;
}
