// src/components/Shell.tsx
// The frame around every page: skip link, header, footer line, bottom tab bar, the comfort settings sheet,
// Pip's speech bubble (Town page), stamp toasts and the milestone celebration. Identical on every route.
import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { useLocation } from "react-router-dom";
import gsap from "gsap";
import { settings, type Settings } from "../lib/store";
import { ui, pipSay } from "../lib/ui";
import { useReduced, isReduced } from "../lib/motion";
import { unlockAudio, blip } from "../lib/audio";
import { useGo } from "../lib/nav";
import { STAMP_BY_ID } from "../lib/stamps";
import { track } from "../lib/track";
import { DEMO } from "../lib/places";
import { me, NAME_MAX } from "../lib/me";
import { downloadBackup, restoreBackup } from "../lib/backup";
import { IconClose, IconFilter, IconSettings, PeachLogo, TabIcon } from "./Icons";
import { Stamp } from "./Stamp";
import css from "./Shell.module.css";

const TABS = [
  { to: "/", label: "Town", icon: "town" },
  { to: "/lunch", label: "Lunch", icon: "lunch" },
  { to: "/work", label: "Work", icon: "work" },
  { to: "/hours", label: "Hours", icon: "hours" },
  { to: "/passport", label: "Passport", icon: "passport" },
] as const;

const PIP_TIPS = [
  "Not sure where to start? Set your age in the filters.",
  "Volunteer under 18? A parent has to sign the form.",
  "Under 16 and want a job? You need a work permit first.",
  "Tap a place, then tap the map to get there.",
  "Log your hours. The tree grows when you do.",
];
// Only seniors see the service-cord reminder.
const SENIOR_TIP = "Seniors: the AHS Service Cord deadline is coming up.";
const tipsFor = (grade: number | null) => (grade === 12 ? [...PIP_TIPS, SENIOR_TIP] : PIP_TIPS);
const TIP_MS = 14_000;

// A link that navigates with a view transition (see lib/nav.ts).
export function TLink({ to, className, children, ...rest }: { to: string; className?: string; children: ReactNode; "aria-current"?: "page" | undefined; "aria-label"?: string }) {
  const go = useGo();
  const onClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    go(to);
  };
  return <a href={`#${to}`} className={className} onClick={onClick} {...rest}>{children}</a>;
}

// — Header —
function Header({ onSettings, isTown }: { onSettings: () => void; isTown: boolean }) {
  const { filtersOpen } = ui.use();
  return (
    <header className={css.header} data-shell>
      <TLink to="/" className={css.wordmark} aria-label="Teen Town, home">
        <PeachLogo width={34} height={34} />
        <span>Teen Town</span>
      </TLink>
      <div className={css.headerRight}>
        {isTown && (
          <button type="button" className={css.headBtn} aria-expanded={filtersOpen} aria-controls="town-filters" onClick={() => ui.set((s) => ({ filtersOpen: !s.filtersOpen }))}>
            <IconFilter /> <span className={css.headBtnText}>Filters</span>
          </button>
        )}
        <button type="button" className={css.headBtn} onClick={onSettings} aria-haspopup="dialog">
          <IconSettings /> <span className={css.headBtnText}>Settings</span>
        </button>
      </div>
    </header>
  );
}

// — Tab bar: the active pill is one shared element that slides between tabs —
function TabBar({ path }: { path: string }) {
  const list = useRef<HTMLUListElement>(null);
  const pill = useRef<HTMLSpanElement>(null);
  const active = TABS.findIndex((t) => t.to === path);
  useLayoutEffect(() => {
    const ul = list.current;
    const p = pill.current;
    if (!ul || !p) return;
    const place = () => {
      const li = ul.children[active + 1] as HTMLElement | undefined; // child 0 is the pill
      if (active < 0 || !li) { p.style.opacity = "0"; return; }
      p.style.opacity = "1";
      p.style.width = `${li.offsetWidth - 8}px`;
      p.style.transform = `translateX(${li.offsetLeft + 4}px)`;
    };
    place();
    const ro = new ResizeObserver(place);
    ro.observe(ul);
    return () => ro.disconnect();
  }, [active]);
  return (
    <nav className={css.tabbar} aria-label="Main" data-shell data-tabbar>
      <ul ref={list} className={css.tabs} role="list">
        <span ref={pill} className={css.pill} aria-hidden="true" />
        {TABS.map((t) => (
          <li key={t.to}>
            <TLink to={t.to} className={css.tab} aria-current={t.to === path ? "page" : undefined}>
              <TabIcon name={t.icon} />
              <span>{t.label}</span>
            </TLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}

// — Settings sheet: "Make it comfortable". A real dialog with a focus trap; Esc closes it. —
function Segmented<T extends string | number>({ legend, value, options, onChange }: { legend: string; value: T; options: { v: T; label: string; aria?: string }[]; onChange: (v: T) => void }) {
  return (
    <fieldset className={css.seg}>
      <legend className={css.segLegend}>{legend}</legend>
      <div className={css.segRow}>
        {options.map((o) => (
          <button key={String(o.v)} type="button" className={css.segBtn} aria-pressed={value === o.v} aria-label={o.aria} onClick={() => onChange(o.v)}>
            {o.label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}
function Switch({ label, hint, checked, onChange }: { label: string; hint?: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className={css.switch}>
      <span className={css.switchText}>
        <span className={css.switchLabel}>{label}</span>
        {hint && <span className="small muted">{hint}</span>}
      </span>
      <input type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className={css.switchTrack} aria-hidden="true"><span className={css.switchThumb} /></span>
    </label>
  );
}

// The first name is optional and never leaves the device. It only makes the site feel like yours.
function NameField() {
  const { name } = me.use();
  return (
    <label className={css.nameField}>
      <span className={css.switchLabel}>Your first name <span className="small muted">(optional)</span></span>
      <input className="input" value={name} maxLength={NAME_MAX} autoComplete="given-name" onChange={(e) => me.set({ name: e.target.value.replace(/\s+/g, " ").trimStart() })} />
      <span className="small muted">Used for greetings and on your printed hours sheet. Saved only on this device.</span>
    </label>
  );
}

// No accounts: a backup file is how a teen keeps a copy or moves to another device.
function MyData() {
  const file = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<string | null>(null);
  const [msg, setMsg] = useState("");
  const load = (text: string) => {
    const r = restoreBackup(text);
    if (!r.ok) { setPending(null); setMsg(r.error); return; }
    setMsg("Loaded. Opening your data…");
    window.setTimeout(() => window.location.reload(), 600);
  };
  return (
    <fieldset className={css.seg}>
      <legend className={css.segLegend}>Your data</legend>
      <p className="small muted">There are no accounts. To keep a copy, or to use another device, save your data as a file and load it there.</p>
      <div className={css.segRow}>
        <button type="button" className="btn btn--small" onClick={() => { downloadBackup(); setMsg("Saved. Look for the file in your downloads."); }}>Save my data</button>
        <button type="button" className="btn btn--ghost btn--small" onClick={() => file.current?.click()}>Load my data</button>
        <input
          ref={file}
          type="file"
          accept="application/json,.json"
          hidden
          onChange={async (e) => {
            const f = e.target.files?.[0];
            e.target.value = "";
            if (!f) return;
            if (f.size > 1_000_000) { setMsg("That file is too big to be a Teen Town backup."); return; }
            setPending(await f.text());
            setMsg("");
          }}
        />
      </div>
      {pending && (
        <div className={css.confirm} role="alert">
          <p>Loading replaces everything Teen Town has saved on this device. Continue?</p>
          <div className={css.segRow}>
            <button type="button" className="btn btn--small" onClick={() => load(pending)}>Yes, load it</button>
            <button type="button" className="btn btn--ghost btn--small" onClick={() => setPending(null)}>Cancel</button>
          </div>
        </div>
      )}
      <p className="small" role="status">{msg}</p>
    </fieldset>
  );
}

function SettingsSheet({ onClose }: { onClose: () => void }) {
  const s = settings.use();
  const sheet = useRef<HTMLDivElement>(null);
  const go = useGo();
  const set = (patch: Partial<Settings>) => settings.set(patch);
  const motion = s.reducedMotion === null ? "system" : s.reducedMotion ? "calm" : "full";

  useEffect(() => {
    const el = sheet.current!;
    const prev = document.activeElement as HTMLElement | null;
    const focusables = () => Array.from(el.querySelectorAll<HTMLElement>("button, input, select, a[href]")).filter((x) => !x.hasAttribute("disabled"));
    focusables()[0]?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.preventDefault(); onClose(); return; }
      if (e.key !== "Tab") return;
      const f = focusables();
      const first = f[0];
      const last = f[f.length - 1];
      if (!first || !last) return;
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", onKey);
    const ctx = gsap.context(() => {
      if (!isReduced()) gsap.fromTo(el, { y: 40, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.38, ease: "back.out(1.6)" });
    });
    return () => {
      document.removeEventListener("keydown", onKey);
      ctx.revert();
      prev?.focus?.();
    };
  }, [onClose]);

  return (
    <div className={css.backdrop} onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div ref={sheet} className={css.sheet} role="dialog" aria-modal="true" aria-labelledby="settings-title">
        <div className={css.sheetTop}>
          <h2 id="settings-title">Make it comfortable</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close settings"><IconClose /></button>
        </div>
        <NameField />
        <Segmented
          legend="Motion"
          value={motion}
          options={[{ v: "system", label: "Follow my device" }, { v: "calm", label: "Calm" }, { v: "full", label: "Full" }]}
          onChange={(v) => set({ reducedMotion: v === "system" ? null : v === "calm" })}
        />
        <Segmented
          legend="Text size"
          value={s.textScale}
          options={[{ v: 1, label: "A", aria: "A, normal text" }, { v: 1.15, label: "A+", aria: "A+, larger text" }, { v: 1.3, label: "A++", aria: "A++, largest text" }]}
          onChange={(v) => set({ textScale: v as Settings["textScale"] })}
        />
        <Switch label="2D town" hint="A flat, simple version of the town. No 3D." checked={s.mode2D} onChange={(v) => { set({ mode2D: v }); if (v) track("mode-2d"); }} />
        <Switch label="High contrast" hint="Black on white, solid borders." checked={s.highContrast} onChange={(v) => set({ highContrast: v })} />
        <Switch label="Easy-read font" hint="Atkinson Hyperlegible, made for low vision." checked={s.readable} onChange={(v) => set({ readable: v })} />
        <Switch label="Sound" hint="Soft blips on taps and stamps. Off by default." checked={s.sound} onChange={(v) => { unlockAudio(); set({ sound: v }); if (v) blip(660); }} />
        <p className="small muted">These settings stay on this device.</p>
        <MyData />
        <button
          type="button"
          className={css.presenter}
          onClick={() => { onClose(); go("/"); window.setTimeout(() => ui.set((x) => ({ presenter: x.presenter + 1 })), 400); }}
        >
          Presenter mode: play a day in 24 seconds (or press P)
        </button>
      </div>
    </div>
  );
}

// — Pip's speech bubble (Town page only) —
function PipBubble({ reduced }: { reduced: boolean }) {
  const { pipSay: said } = ui.use();
  const TIPS = tipsFor(me.use().grade);
  const [tip, setTip] = useState(0);
  const [text, setText] = useState(TIPS[0]!);
  const [dismissed, setDismissed] = useState(() => {
    try { return sessionStorage.getItem("tt-pip-off") === "1"; } catch { return false; }
  });
  useEffect(() => {
    if (dismissed) return;
    const t = window.setInterval(() => {
      setTip((i) => { const n = (i + 1) % TIPS.length; setText(TIPS[n]!); return n; });
    }, TIP_MS);
    return () => window.clearInterval(t);
  }, [dismissed]);
  useEffect(() => {
    if (!said) return;
    if (said.text === "__next") {
      const n = (tip + 1) % TIPS.length; // never the same tip twice in a row
      setTip(n);
      setText(TIPS[n]!);
    } else setText(said.text);
    setDismissed(false);
  }, [said?.n]);
  if (dismissed) return null;
  if (reduced && (() => { try { return localStorage.getItem("tt-pip-dismissed") === "1"; } catch { return false; } })()) return null;
  return (
    <div className={css.bubble} role="status" aria-live="polite" data-no-print>
      <PeachLogo width={36} height={36} className={css.bubblePip} />
      <p><span className="visually-hidden">Pip says: </span>{text}</p>
      <button
        type="button"
        className={css.bubbleClose}
        aria-label="Hide Pip's tips"
        onClick={() => {
          setDismissed(true);
          try { sessionStorage.setItem("tt-pip-off", "1"); localStorage.setItem("tt-pip-dismissed", "1"); } catch { /* ignore */ }
        }}
      >
        <IconClose />
      </button>
    </div>
  );
}

// — Toasts: "New stamp: The Library" —
function Toasts() {
  const { toasts } = ui.use();
  return (
    <div className={css.toasts} role="status" aria-live="polite" data-no-print>
      {toasts.map((t) => (
        <div key={t.id} className={css.toast}>
          {t.stampId && STAMP_BY_ID[t.stampId] && <Stamp def={STAMP_BY_ID[t.stampId]!} earned animate size="sm" />}
          <span>{t.text}</span>
        </div>
      ))}
    </div>
  );
}

// — Celebration: 14 little peaches burst from the stamp chip (or the Passport tab) —
const BURST = 14;
function useCelebration() {
  const { celebrate } = ui.use();
  useEffect(() => {
    if (!celebrate) return;
    pipSay("You reached a milestone. Look at your tree!");
    if (isReduced()) return;
    const anchor = (document.querySelector("[data-stamp-anchor]") ?? document.querySelector('[data-tabbar] a[href="#/passport"]')) as HTMLElement | null;
    const r = anchor?.getBoundingClientRect() ?? { left: window.innerWidth / 2, top: window.innerHeight / 2, width: 0, height: 0 };
    const x0 = r.left + r.width / 2;
    const y0 = r.top + r.height / 2;
    const layer = document.createElement("div");
    layer.setAttribute("aria-hidden", "true");
    layer.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:90";
    document.body.appendChild(layer);
    const tl = gsap.timeline({ onComplete: () => layer.remove() });
    for (let i = 0; i < BURST; i++) {
      const d = document.createElement("span");
      const size = 12 + Math.random() * 8;
      d.style.cssText = `position:absolute;left:${x0}px;top:${y0}px;width:${size}px;height:${size}px;border-radius:50%;border:2px solid #2B2118;background:${i % 3 ? "#FF8A5B" : "#FFC247"}`;
      layer.appendChild(d);
      const a = Math.random() * Math.PI * 2;
      const v = 90 + Math.random() * 110;
      tl.to(d, { x: Math.cos(a) * v, y: Math.sin(a) * v - 60, duration: 0.6, ease: "power2.out" }, 0)
        .to(d, { y: `+=${140 + Math.random() * 80}`, duration: 0.8, ease: "power2.in" }, 0.6)
        .to(d, { autoAlpha: 0, duration: 0.6 }, 0.8);
    }
    return () => { tl.kill(); layer.remove(); };
  }, [celebrate]);
}

export function Shell({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const reduced = useReduced();
  const { mode2D } = settings.use();
  const isTown = pathname === "/";
  useCelebration();
  return (
    <>
      <a className="skip-link" href="#main" onClick={(e) => { e.preventDefault(); document.getElementById("main")?.focus(); }}>Skip to main content</a>
      {isTown && (
        <button type="button" className="skip-link" onClick={() => { settings.set({ mode2D: !mode2D }); if (!mode2D) track("mode-2d"); }}>
          {mode2D ? "Switch to the 3D town" : "Switch to the 2D town"}
        </button>
      )}
      <Header onSettings={() => setOpen(true)} isTown={isTown} />
      {DEMO && <div className="demo-banner">DEMO HOURS — not real</div>}
      <main id="main" tabIndex={-1} className={css.main}>{children}</main>
      {(
        <footer className={css.footer} data-shell data-town={isTown && !mode2D ? "3d" : undefined}>
          <p>
            Teen Town is a student project. It is not run by, or affiliated with, Fulton County Schools, Alpharetta High School, FBLA, the City of Alpharetta or any organization listed.{" "}
            <TLink to="/about">About &amp; sources →</TLink>
          </p>
        </footer>
      )}
      {isTown && <PipBubble reduced={reduced} />}
      <Toasts />
      <TabBar path={pathname} />
      {open && <SettingsSheet onClose={() => setOpen(false)} />}
    </>
  );
}
