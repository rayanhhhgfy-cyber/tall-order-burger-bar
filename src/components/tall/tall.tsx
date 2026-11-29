"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { BRAND, BUN, BUN_CM, LAYERS, MAX_LAYERS, SIDES, START, type Layer, type NavKey } from "../../config";
import { BOOKING_KEY, LANG_KEY, STRINGS, TIME_SLOTS, todayLocal, type Lang } from "../../i18n";

const BASE = "https://smartduke.studio/demo/tall-order";
const img = (file: string) => `${BASE}/img/${file}`;
const money = (n: number) => `${BRAND.currency}${n.toFixed(2)}`;

const BY_ID: Record<string, Layer> = Object.fromEntries(LAYERS.map((l) => [l.id, l]));

type Piece = { key: number; id: string; delay: number; leaving?: boolean };

const LID_GAP = 0.2; // how far the top bun hovers above the stack, in bun-widths
const TOP_H = BUN.top.w * BUN.top.ratio;

const NAV_TARGET: Record<NavKey, string> = {
  menu: "to-tray",
  grill: "to-stage",
  visit: "to-visit",
  order: "to-bill",
};

/* Where every piece sits. All numbers are in bun-widths, measured up from
   the bottom of the bottom bun, so the whole stack scales with one length. */
function arrange(pieces: Piece[]) {
  let top = BUN.bottom.ratio * BUN.bottom.rise;
  const at = pieces.map((p) => {
    const d = BY_ID[p.id];
    const h = d.w * d.ratio;
    const bottom = top - d.sink * h;
    if (!p.leaving) top += d.rise * h;
    return bottom;
  });
  return { at, top };
}

/* A number that counts to its new value instead of jumping. */
function useCount(target: number) {
  const [shown, setShown] = useState(target);
  const from = useRef(target);
  useEffect(() => {
    const start = from.current;
    if (start === target) return;
    const t0 = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const k = Math.min(1, (now - t0) / 420);
      const v = start + (target - start) * (1 - Math.pow(1 - k, 3));
      from.current = v;
      setShown(v);
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target]);
  return shown;
}

type Modal = null | "visit" | "book" | "booked";

export function Tall() {
  const nextKey = useRef(START.length + 1);
  const [pieces, setPieces] = useState<Piece[]>(() => START.map((id, i) => ({ key: i + 1, id, delay: 250 + i * 170 })));
  const [sides, setSides] = useState<Record<string, boolean>>({});
  const [crowned, setCrowned] = useState(false);
  const [card, setCard] = useState(false);
  const [orderNo, setOrderNo] = useState(42);
  const [last, setLast] = useState<string | null>(null);
  const [lang, setLang] = useState<Lang>(() => {
    /* Read the saved choice during hydration (server renders English).
       The <section> below carries suppressHydrationWarning so the
       one-time text/dir difference is expected, not an error. */
    if (typeof window === "undefined") return "en";
    try {
      return window.localStorage.getItem(LANG_KEY) === "ar" ? "ar" : "en";
    } catch {
      return "en";
    }
  });
  const [modal, setModal] = useState<Modal>(null);
  const [flash, setFlash] = useState<NavKey | null>(null);
  const [bookName, setBookName] = useState("");
  const [bookDate, setBookDate] = useState("");
  const [bookTime, setBookTime] = useState("19:00");
  const [bookGuests, setBookGuests] = useState(2);
  const [bookError, setBookError] = useState(false);
  const [bookRef, setBookRef] = useState("");
  const stackRef = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);

  const t = STRINGS[lang];
  const lname = useCallback((l: Layer) => (lang === "ar" ? l.nameAr : l.name), [lang]);
  const lnote = useCallback((l: Layer) => (lang === "ar" ? l.noteAr : l.note), [lang]);
  const sname = useCallback((s: (typeof SIDES)[number]) => (lang === "ar" ? s.nameAr : s.name), [lang]);

  /* Language: keep <html> in sync and persist the choice. The initial
     value comes from the lazy useState above, so no effect setState. */
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    try {
      window.localStorage.setItem(LANG_KEY, lang);
    } catch {
      /* storage unavailable: the choice just lasts for this visit */
    }
  }, [lang]);

  const later = useCallback((fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  }, []);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const live = useMemo(() => pieces.filter((p) => !p.leaving), [pieces]);
  const { at, top } = useMemo(() => arrange(pieces), [pieces]);
  const full = live.length >= MAX_LAYERS;

  /* The stack squashes a little when something lands on it. */
  const thud = useCallback((strength = 1) => {
    stackRef.current?.animate(
      [
        { transform: "scale(1, 1)" },
        { transform: `scale(${1 + 0.025 * strength}, ${1 - 0.05 * strength})`, offset: 0.35 },
        { transform: `scale(${1 - 0.008 * strength}, ${1 + 0.015 * strength})`, offset: 0.7 },
        { transform: "scale(1, 1)" },
      ],
      { duration: 360, easing: "ease-out" },
    );
  }, []);

  const add = useCallback(
    (id: string) => {
      if (crowned || full) return;
      setPieces((list) => [...list, { key: nextKey.current++, id, delay: 0 }]);
      setLast(id);
      later(() => thud(), 330);
    },
    [crowned, full, later, thud],
  );

  const remove = useCallback(
    (key: number) => {
      if (crowned) return;
      setPieces((list) => list.map((p) => (p.key === key ? { ...p, leaving: true } : p)));
      later(() => setPieces((list) => list.filter((p) => p.key !== key)), 340);
    },
    [crowned, later],
  );

  const removeOne = useCallback(
    (id: string) => {
      const hit = [...live].reverse().find((p) => p.id === id);
      if (hit) remove(hit.key);
    },
    [live, remove],
  );

  const crown = useCallback(() => {
    if (crowned || live.length === 0) return;
    setCrowned(true);
    if (window.scrollY > 0) window.scrollTo({ top: 0, behavior: "smooth" });
    later(() => thud(1.6), 300);
    later(() => thud(0.7), 760);
    later(() => setCard(true), 1500);
  }, [crowned, live.length, later, thud]);

  const reset = useCallback(() => {
    setCard(false);
    setCrowned(false);
    setLast(null);
    setSides({});
    setPieces((list) => list.map((p) => ({ ...p, leaving: true })));
    later(() => setPieces([]), 340);
  }, [later]);

  const again = useCallback(() => {
    reset();
    setOrderNo((n) => n + 1);
  }, [reset]);

  /* Nav: every item does something real. Menu / grill / order scroll to
     their section (on phones the page scrolls) and flash it so you can see
     where you landed; Visit opens the visit panel. */
  const goNav = useCallback(
    (key: NavKey) => {
      if (key === "visit") {
        setModal("visit");
        return;
      }
      document.getElementById(NAV_TARGET[key])?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      setFlash(key);
      later(() => setFlash(null), 1500);
    },
    [later],
  );

  const goTop = useCallback(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    setFlash(null);
  }, []);

  const submitBooking = useCallback(() => {
    if (!bookName.trim() || !bookDate) {
      setBookError(true);
      return;
    }
    setBookError(false);
    const ref = `TO-${String(orderNo).padStart(3, "0")}-${Math.floor(100 + Math.random() * 900)}`;
    const booking = { ref, name: bookName.trim(), date: bookDate, time: bookTime, guests: bookGuests };
    try {
      window.localStorage.setItem(BOOKING_KEY, JSON.stringify(booking));
    } catch {
      /* storage unavailable: the confirmation on screen is still valid */
    }
    setBookRef(ref);
    setModal("booked");
  }, [bookName, bookDate, bookTime, bookGuests, orderNo]);

  const closeModal = useCallback(() => {
    setModal(null);
    setBookError(false);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setCard(false);
        setModal(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  /* The receipt: one line for each kind of layer, in the order it went on. */
  const lines = useMemo(() => {
    const out: { id: string; name: string; qty: number; price: number }[] = [];
    for (const p of live) {
      const d = BY_ID[p.id];
      const line = out.find((l) => l.id === p.id);
      if (line) line.qty += 1;
      else out.push({ id: d.id, name: lname(d), qty: 1, price: d.price });
    }
    return out;
  }, [live, lname]);

  const picked = SIDES.filter((s) => sides[s.id]);
  const total = BUN.price + lines.reduce((sum, l) => sum + l.qty * l.price, 0) + picked.reduce((sum, s) => sum + s.price, 0);
  const shownTotal = useCount(total);

  const lidAt = crowned ? top - BUN.top.sink * TOP_H : top + LID_GAP;
  const height = top + TOP_H * 0.93;
  const shownCm = useCount(height * BUN_CM);

  const counts = useMemo(() => {
    const c: Record<string, number> = {};
    for (const p of live) c[p.id] = (c[p.id] || 0) + 1;
    return c;
  }, [live]);

  const lastLayer = last ? BY_ID[last] : null;

  const stageVars = {
    "--H": (top + LID_GAP + TOP_H + 0.34).toFixed(3),
    "--top": height.toFixed(3),
  } as CSSProperties;

  const sectionClass = `tall${crowned ? " is-crowned" : ""}${card ? " has-card" : ""}${flash ? ` flash-${flash}` : ""}`;

  return (
    <section className={sectionClass} dir={lang === "ar" ? "rtl" : "ltr"} suppressHydrationWarning>
      <div className="to-grain" aria-hidden="true" />

      <header className="to-head">
        <button type="button" className="to-brand" onClick={goTop} aria-label={BRAND.name}>
          <span>Tall</span>
          <i>Order</i>
        </button>
        <nav className="to-nav" aria-label={t.navLabel}>
          <button type="button" onClick={() => goNav("menu")}>{t.navMenu}</button>
          <button type="button" onClick={() => goNav("grill")}>{t.navGrill}</button>
          <button type="button" onClick={() => goNav("visit")}>{t.navVisit}</button>
          <button type="button" onClick={() => goNav("order")}>{t.navOrder}</button>
        </nav>
        <div className="to-head-actions">
          <button
            type="button"
            className="to-lang"
            onClick={() => setLang((l) => (l === "en" ? "ar" : "en"))}
            aria-label={t.langLabel}
          >
            {t.langShort}
          </button>
          <button type="button" className="to-cta" onClick={() => setModal("book")}>{t.findTable}</button>
        </div>
      </header>

      <div className="to-copy">
        <p className="to-eyebrow"><span />{t.eyebrow}</p>
        <h1 className="to-title">
          {t.titleA}<em>{t.titleEm}</em>{t.titleB}
        </h1>
        <p className="to-sub">{t.sub}{BRAND.ready}.</p>
        <div className="to-last" aria-live="polite">
          {lastLayer ? (
            <p key={pieces.length + lastLayer.id}>
              <b>{t.justAdded} · {lname(lastLayer)}</b>
              {lnote(lastLayer)}
            </p>
          ) : (
            <p>
              <b>{t.howTitle}</b>
              {t.howBody}
            </p>
          )}
        </div>
      </div>

      {/* ── the burger ── */}
      <div className="to-stage" id="to-stage" style={stageVars}>
        <div className="to-disc" aria-hidden="true" />
        <div className="to-floor" aria-hidden="true" />
        <div className="to-ruler" aria-hidden="true">
          <span>{shownCm.toFixed(1)} cm</span>
        </div>

        {SIDES.map((s) => (
          <img key={s.id} className={`to-side to-side-${s.id}${sides[s.id] ? " is-on" : ""}`} src={img(s.img)} alt="" draggable={false} />
        ))}

        <div className="to-stack" ref={stackRef}>
          <div className="to-piece to-bun" style={{ "--w": BUN.bottom.w, "--b": 0, "--z": 0 } as CSSProperties}>
            <img src={img(BUN.bottom.img)} alt="" draggable={false} />
          </div>

          {pieces.map((p, i) => {
            const d = BY_ID[p.id];
            const vars = {
              "--w": d.w,
              "--b": at[i].toFixed(4),
              "--z": i + 1,
              "--tilt": `${((p.key * 37) % 9) - 4}deg`,
              "--x": ((((p.key * 53) % 5) - 2) * 0.008).toFixed(3),
              "--d": `${p.delay}ms`,
            } as CSSProperties;
            return (
              <button
                key={p.key}
                type="button"
                className={`to-piece${p.leaving ? " is-leaving" : ""}`}
                style={vars}
                onClick={() => remove(p.key)}
                disabled={crowned || p.leaving}
                aria-label={`${t.takeOff} ${lname(d)}`}
              >
                <img src={img(d.img)} alt="" draggable={false} />
              </button>
            );
          })}

          <div className="to-piece to-lid" style={{ "--w": BUN.top.w, "--b": lidAt.toFixed(4), "--z": 60 } as CSSProperties}>
            <img src={img(BUN.top.img)} alt="" draggable={false} />
            <span className="to-pick" aria-hidden="true"><i /></span>
          </div>
        </div>
      </div>

      {/* ── the receipt ── */}
      <aside className="to-bill" id="to-bill" aria-label={t.yourOrder}>
        <div className="to-bill-in">
          <p className="to-bill-brand">
            Tall <i>Order</i>
          </p>
          <p className="to-bill-meta">Order n° {String(orderNo).padStart(3, "0")} · {t.pickup}</p>
          <ul className="to-lines">
            <li>
              <span>{lang === "ar" ? BUN.nameAr : BUN.name}</span>
              <b>{money(BUN.price)}</b>
            </li>
            {lines.map((l) => (
              <li key={l.id}>
                <span>
                  {l.name}
                  {l.qty > 1 ? <em> ×{l.qty}</em> : null}
                </span>
                <button type="button" onClick={() => removeOne(l.id)} disabled={crowned} aria-label={`${t.takeOffOne} ${l.name}`}>−</button>
                <b>{money(l.qty * l.price)}</b>
              </li>
            ))}
            {picked.map((s) => (
              <li key={s.id}>
                <span>{sname(s)}</span>
                <button type="button" onClick={() => setSides((v) => ({ ...v, [s.id]: false }))} disabled={crowned} aria-label={`${t.takeOff} ${sname(s)}`}>−</button>
                <b>{money(s.price)}</b>
              </li>
            ))}
          </ul>
          {lines.length === 0 ? <p className="to-empty">{t.justBun}</p> : null}
          <p className="to-stat">
            <span>{t.stackHeight}</span>
            <b>{shownCm.toFixed(1)} cm</b>
          </p>
          <p className="to-total">
            <span>{t.total}</span>
            <b>{money(shownTotal)}</b>
          </p>
        </div>
        <div className="to-actions">
          {crowned ? (
            <button type="button" className="to-go" onClick={again}>{t.buildAnother}</button>
          ) : (
            <button type="button" className="to-go" onClick={crown} disabled={live.length === 0}>
              {t.crownIt} <span aria-hidden="true">↓</span>
            </button>
          )}
          <button type="button" className="to-over" onClick={reset}>{t.startOver}</button>
        </div>
      </aside>

      {/* ── the tray ── */}
      <div className="to-tray" id="to-tray" role="group" aria-label="Layers and sides">
        <div className="to-tray-in">
          {LAYERS.map((l) => (
            <button key={l.id} type="button" className="to-tile" onClick={() => add(l.id)} disabled={crowned || full}>
              <span className="to-thumb">
                <img src={img(l.img)} alt="" draggable={false} />
              </span>
              <span className="to-name">{lname(l)}</span>
              <span className="to-price">{money(l.price)}</span>
              {counts[l.id] ? <span className="to-count">{counts[l.id]}</span> : null}
            </button>
          ))}
          <span className="to-split" aria-hidden="true" />
          {SIDES.map((s) => (
            <button
              key={s.id}
              type="button"
              className={`to-tile to-tile-side${sides[s.id] ? " is-on" : ""}`}
              onClick={() => setSides((v) => ({ ...v, [s.id]: !v[s.id] }))}
              disabled={crowned}
              aria-pressed={!!sides[s.id]}
            >
              <span className="to-thumb">
                <img src={img(s.img)} alt="" draggable={false} />
              </span>
              <span className="to-name">{sname(s)}</span>
              <span className="to-price">{money(s.price)}</span>
              {sides[s.id] ? <span className="to-count">✓</span> : null}
            </button>
          ))}
        </div>
        <p className="to-note">{full ? t.maxed : t.trayNote}</p>
      </div>

      {/* ── order placed ── */}
      <div className="to-veil" onClick={() => setCard(false)} aria-hidden={!card}>
        <div className="to-card" role="dialog" aria-modal="true" aria-label={t.orderPlaced} onClick={(e) => e.stopPropagation()}>
          <p className="to-card-eye">Order n° {String(orderNo).padStart(3, "0")}</p>
          <h2>
            {t.onTheGrill}<em>{t.grillWord}</em>
          </h2>
          <p>
            {lines.length} {lines.length === 1 ? t.layerKind : t.layerKinds}, {t.tallWord} {(height * BUN_CM).toFixed(1)} cm, {money(total)}. {t.readyPickup}{BRAND.ready}.
          </p>
          <div className="to-card-row">
            <button type="button" className="to-go" onClick={again} tabIndex={card ? 0 : -1}>{t.buildAnother}</button>
            <button type="button" className="to-over" onClick={() => setCard(false)} tabIndex={card ? 0 : -1}>{t.close}</button>
          </div>
        </div>
      </div>

      {/* ── visit + booking ── */}
      <div className={`to-veil2${modal ? " is-open" : ""}`} onClick={closeModal} aria-hidden={!modal}>
        <div className="to-modal" role="dialog" aria-modal="true" aria-label={modal === "visit" ? t.visitTitle : t.bookTitle} onClick={(e) => e.stopPropagation()}>
          {modal === "visit" ? (
            <>
              <p className="to-card-eye">{t.visitHours}</p>
              <h2>{t.visitTitle}</h2>
              <p>{t.visitBody}</p>
              <div className="to-card-row">
                <button type="button" className="to-go" onClick={() => setModal("book")} tabIndex={modal ? 0 : -1}>{t.visitBook}</button>
                <button type="button" className="to-over" onClick={closeModal} tabIndex={modal ? 0 : -1}>{t.close}</button>
              </div>
            </>
          ) : modal === "book" ? (
            <>
              <p className="to-card-eye">{t.visitHours}</p>
              <h2>{t.bookTitle}</h2>
              <label className="to-field">
                {t.bookName}
                <input
                  type="text"
                  value={bookName}
                  onChange={(e) => setBookName(e.target.value)}
                  placeholder={t.bookNamePh}
                  autoComplete="name"
                />
              </label>
              <div className="to-field-row">
                <label className="to-field">
                  {t.bookDate}
                  <input type="date" value={bookDate} min={todayLocal()} onChange={(e) => setBookDate(e.target.value)} />
                </label>
                <label className="to-field">
                  {t.bookTime}
                  <select value={bookTime} onChange={(e) => setBookTime(e.target.value)}>
                    {TIME_SLOTS.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </label>
              </div>
              <label className="to-field">
                {t.bookGuests}
                <select value={bookGuests} onChange={(e) => setBookGuests(Number(e.target.value))}>
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                    <option key={n} value={n}>{n} {n === 1 ? t.guestOne : t.guestMany}</option>
                  ))}
                </select>
              </label>
              {bookError ? <p className="to-form-error">{t.bookNeed}</p> : null}
              <div className="to-card-row">
                <button type="button" className="to-go" onClick={submitBooking}>{t.bookSubmit}</button>
                <button type="button" className="to-over" onClick={closeModal}>{t.close}</button>
              </div>
            </>
          ) : modal === "booked" ? (
            <>
              <p className="to-card-eye">{t.bookRef} · {bookRef}</p>
              <h2>{t.bookedTitle}</h2>
              <p>
                {bookName} · {bookDate} · {bookTime} · {bookGuests} {bookGuests === 1 ? t.guestOne : t.guestMany}
              </p>
              <p>{t.bookedBody}</p>
              <div className="to-card-row">
                <button
                  type="button"
                  className="to-go"
                  onClick={() => {
                    setBookName("");
                    setBookDate("");
                    setModal("book");
                  }}
                >
                  {t.bookAnother}
                </button>
                <button type="button" className="to-over" onClick={closeModal}>{t.close}</button>
              </div>
            </>
          ) : null}
        </div>
      </div>
    </section>
  );
}
