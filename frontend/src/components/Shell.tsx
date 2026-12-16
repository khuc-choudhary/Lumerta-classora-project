import { useEffect, useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useApp } from "../store";
import { Logo } from "./ui";

const NAV = [
  ["/app", "🏠", "Dashboard", true], ["/app/classroom", "🏫", "Classroom"], ["/app/documents", "📚", "Documents"], ["/app/study", "📝", "Quiz & Notes"],
  ["/app/history", "🕘", "Learning History"], ["/app/library", "🗂️", "Saved Library"], ["/app/studio", "🎛️", "Teacher Studio"], ["/app/pronunciation", "🔊", "Pronunciation"], ["/app/themes", "🎨", "Themes"], ["/app/profile", "👤", "Profile & Privacy"],
] as const;

/** The menu stays hidden behind a single ☰ button so pages (especially the Classroom) get the full screen.
 *  Click ☰ to open it; it closes when you pick a page, click outside it or press Esc. */
export default function Shell() {
  const { user, logout, prefs } = useApp(); const nav = useNavigate(); const [open, setOpen] = useState(false);
  const name = prefs.teacher_name || (prefs.teacher === "aira" ? "AIRA" : "NEX");

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const menuBtn = (
    <button className="btn btn-sm !px-3 text-lg leading-none" onClick={() => setOpen(true)} aria-label="Open menu" aria-expanded={open} title="Menu">☰</button>
  );

  return (
    <div className="lg:flex min-h-screen">
      {/* phones / tablets: slim top bar */}
      <header className="lg:hidden h-12 flex items-center justify-between px-3 glass !rounded-none sticky top-0 z-40">
        {menuBtn}<Logo size={26} />
        <button className="btn btn-sm" onClick={() => nav("/app/classroom")} aria-label="Classroom" title="Classroom">🏫</button>
      </header>

      {/* desktop: a thin rail that only holds the menu button */}
      <div className="hidden lg:flex sticky top-0 h-screen w-14 shrink-0 flex-col items-center pt-3 glass !rounded-none z-40" style={{ background: "var(--panel)" }}>
        {menuBtn}
      </div>

      {open && <div className="fixed inset-0 z-50 bg-black/60" onClick={() => setOpen(false)} aria-hidden />}

      {open && (
        <aside className="fixed top-0 left-0 z-50 h-screen w-72 max-w-[85vw] p-4 flex flex-col gap-5 glass !rounded-none overflow-y-auto" style={{ background: "var(--panel)" }}
          role="dialog" aria-label="Menu">
          <div className="flex items-center justify-between px-1 pt-1">
            <Logo />
            <button className="btn btn-sm !px-3" onClick={() => setOpen(false)} aria-label="Close menu" title="Close">✕</button>
          </div>
          <nav className="flex flex-col gap-1" aria-label="Main">
            {NAV.map(([to, icon, label, end]) => (
              <NavLink key={to} to={to} end={!!end} onClick={() => setOpen(false)}
                className={({ isActive }) => `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold ${isActive ? "text-white" : "text-muted hover:bg-white/10"}`}
                style={({ isActive }) => (isActive ? { background: "linear-gradient(135deg,var(--accent),color-mix(in srgb,var(--accent) 55%,var(--accent2)))" } : undefined)}>
                <span aria-hidden>{icon}</span><span>{label}</span>
              </NavLink>))}
          </nav>
          <div className="mt-auto glass p-3 text-sm">
            <div className="text-muted text-xs">Your teacher</div>
            <div className="font-extrabold tracking-widest">{name}</div>
            <div className="text-xs text-muted truncate mt-2">{user?.is_guest ? "Guest (not saved)" : user?.name} · 🔥 {user?.streak ?? 0}-day streak</div>
            {user?.is_guest ? (
              <div className="flex gap-1.5 mt-2"><button className="btn btn-sm btn-primary flex-1" onClick={() => { setOpen(false); nav("/signup"); }}>Sign up</button><button className="btn btn-sm flex-1" onClick={() => { setOpen(false); nav("/login"); }}>Log in</button></div>
            ) : <button className="btn btn-sm w-full mt-2" onClick={() => { setOpen(false); logout(); nav("/"); }}>Log out</button>}
          </div>
        </aside>
      )}

      <main className="flex-1 min-w-0"><Outlet /></main>
    </div>
  );
}
