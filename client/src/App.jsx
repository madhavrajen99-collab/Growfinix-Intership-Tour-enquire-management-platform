import { useEffect, useMemo, useState } from "react";

const API_BASE = import.meta.env.VITE_API_URL || "/api";
const STATUS_OPTIONS = ["new", "contacted", "quoted", "booked", "closed"];
const STATUS_LABELS = { new: "New", contacted: "Contacted", quoted: "Quoted", booked: "Booked", closed: "Closed" };

async function api(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    credentials: "include",
    ...options,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers,
    },
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || "Something went wrong. Please try again.");
  return data;
}

function Icon({ name, className = "h-5 w-5" }) {
  const common = { className, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true };
  if (name === "plane") return <svg {...common}><path d="m3 11 18-8-8 18-2-8-8-2Z" /><path d="m11 13 4-4" /></svg>;
  if (name === "grid") return <svg {...common}><rect x="3" y="3" width="8" height="8" rx="2" /><rect x="13" y="3" width="8" height="5" rx="2" /><rect x="13" y="10" width="8" height="11" rx="2" /><rect x="3" y="13" width="8" height="8" rx="2" /></svg>;
  if (name === "inbox") return <svg {...common}><path d="M4 4h16l2 10v5H2v-5L4 4Z" /><path d="M2 14h6l2 3h4l2-3h6" /></svg>;
  if (name === "search") return <svg {...common}><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 5 5" /></svg>;
  if (name === "plus") return <svg {...common}><path d="M12 5v14M5 12h14" /></svg>;
  if (name === "chevron") return <svg {...common}><path d="m7 10 5 5 5-5" /></svg>;
  if (name === "calendar") return <svg {...common}><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></svg>;
  if (name === "users") return <svg {...common}><path d="M16 20v-1.5a4.5 4.5 0 0 0-4.5-4.5h-3A4.5 4.5 0 0 0 4 18.5V20" /><circle cx="10" cy="7" r="4" /><path d="M20 20v-1.5a4.5 4.5 0 0 0-3-4.25M16 3.2a4 4 0 0 1 0 7.6" /></svg>;
  if (name === "coin") return <svg {...common}><circle cx="12" cy="12" r="9" /><path d="M15.5 8.5c-.6-.7-1.6-1.1-3-1.1-1.7 0-2.8.8-2.8 2.1 0 3.2 5.7 1.1 5.7 4.3 0 1.3-1.2 2.2-3 2.2-1.4 0-2.5-.4-3.3-1.3M12 5.5v13" /></svg>;
  if (name === "check") return <svg {...common}><path d="m5 12 4 4L19 6" /></svg>;
  if (name === "logout") return <svg {...common}><path d="M10 17l5-5-5-5M15 12H3" /><path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6" /></svg>;
  if (name === "shield") return <svg {...common}><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" /><path d="m9 12 2 2 4-4" /></svg>;
  if (name === "close") return <svg {...common}><path d="m18 6-12 12M6 6l12 12" /></svg>;
  if (name === "edit") return <svg {...common}><path d="m14 5 5 5M4 20l4.2-.8L19 8.4a2.1 2.1 0 0 0-3-3L5.2 16.2 4 20Z" /></svg>;
  if (name === "trash") return <svg {...common}><path d="M3 6h18M8 6V4h8v2M6 6l1 15h10l1-15M10 10v7M14 10v7" /></svg>;
  if (name === "spark") return <svg {...common}><path d="m12 3 1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7L12 3Z" /></svg>;
  return null;
}

function Brand({ light = false }) {
  return <div className={`flex items-center gap-3 ${light ? "text-white" : "text-[#17332c]"}`}><span className="brand-icon"><Icon name="plane" className="h-[19px] w-[19px]" /></span><span className="text-[15px] font-semibold tracking-tight">wayfarer<span className="text-[#68b799]">.</span></span></div>;
}

function AuthScreen({ onAuthenticated }) {
  const [mode, setMode] = useState("login");
  const [values, setValues] = useState({ name: "", email: "", password: "", confirmPassword: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const isRegister = mode === "register";

  function change(event) {
    setValues((current) => ({ ...current, [event.target.name]: event.target.value }));
    setError("");
  }

  async function submit(event) {
    event.preventDefault();
    const email = values.email.trim();
    if (isRegister && values.name.trim().length < 2) return setError("Enter your name (at least 2 characters).");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setError("Enter a valid email address.");
    if (values.password.length < 8) return setError("Use a password with at least 8 characters.");
    if (isRegister && values.password !== values.confirmPassword) return setError("Your passwords don’t match.");

    setBusy(true);
    try {
      const data = await api(`/auth/${isRegister ? "register" : "login"}`, {
        method: "POST",
        body: JSON.stringify({ name: values.name.trim(), email, password: values.password }),
      });
      onAuthenticated(data.user);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-page">
      <div className="auth-card">
        <section className="auth-story">
          <Brand light />
          <div className="auth-story-copy">
            <span className="story-kicker">A BETTER JOURNEY STARTS HERE</span>
            <h1>Every great trip begins with a conversation.</h1>
            <p>Keep every traveller’s plans in one place, so your team can focus on making the journey special.</p>
            <div className="auth-proof"><span className="proof-icon"><Icon name="shield" className="h-4 w-4" /></span>Private workspace for your enquiries</div>
          </div>
          <span className="auth-story-foot">WAYFARER · TOUR ENQUIRY DESK</span>
          <div className="auth-sun" />
        </section>
        <section className="auth-form-side">
          <div className="auth-mobile-brand"><Brand /></div>
          <div className="auth-form-wrap">
            <p className="eyebrow">TEAM WORKSPACE</p>
            <h2>{isRegister ? "Create your account" : "Welcome back"}</h2>
            <p className="auth-subtitle">{isRegister ? "Set up your workspace to start managing enquiries." : "Sign in to view and manage your tour enquiries."}</p>
            <div className="auth-tabs"><button type="button" className={!isRegister ? "auth-tab selected" : "auth-tab"} onClick={() => { setMode("login"); setError(""); }}>Sign in</button><button type="button" className={isRegister ? "auth-tab selected" : "auth-tab"} onClick={() => { setMode("register"); setError(""); }}>Create account</button></div>
            <form className="auth-fields" onSubmit={submit}>
              {isRegister && <label className="input-label">Your name<input autoComplete="name" name="name" value={values.name} onChange={change} placeholder="e.g. Priya Sharma" /></label>}
              <label className="input-label">Work email<input type="email" autoComplete="email" name="email" value={values.email} onChange={change} placeholder="you@company.com" /></label>
              <label className="input-label">Password<div className="password-field"><input type={showPassword ? "text" : "password"} autoComplete={isRegister ? "new-password" : "current-password"} name="password" value={values.password} onChange={change} placeholder={isRegister ? "At least 8 characters" : "Enter your password"} /><button type="button" className="show-password" onClick={() => setShowPassword((shown) => !shown)}>{showPassword ? "Hide" : "Show"}</button></div></label>
              {isRegister && <label className="input-label">Confirm password<input type="password" autoComplete="new-password" name="confirmPassword" value={values.confirmPassword} onChange={change} placeholder="Type it again" /></label>}
              {error && <p className="auth-error" role="alert">{error}</p>}
              <button type="submit" className="auth-submit" disabled={busy}>{busy ? "Please wait…" : isRegister ? "Create account" : "Sign in to dashboard"}<span>→</span></button>
            </form>
            <p className="auth-secure"><Icon name="shield" className="h-4 w-4" /> Enquiries are private to your account</p>
          </div>
        </section>
      </div>
      <footer className="auth-footer"><span>WAYFARER TOUR ENQUIRIES</span><span>Simple tools for thoughtful travel</span></footer>
    </main>
  );
}

function StatusBadge({ status }) {
  return <span className={`status-badge status-${status}`}><span />{STATUS_LABELS[status] || status}</span>;
}

function EnquiryDialog({ initial, onClose, onSave, saving }) {
  const editing = Boolean(initial);
  const [values, setValues] = useState({
    name: initial?.name || "",
    email: initial?.email || "",
    phone: initial?.phone || "",
    destination: initial?.destination || "",
    travelDate: initial?.travelDate || "",
    travelers: String(initial?.travelers || 1),
    notes: initial?.notes || "",
    status: initial?.status || "new",
  });
  const [error, setError] = useState("");

  function change(event) {
    setValues((current) => ({ ...current, [event.target.name]: event.target.value }));
    setError("");
  }

  async function submit(event) {
    event.preventDefault();
    const email = values.email.trim();
    if (values.name.trim().length < 2) return setError("Enter the traveller’s name.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setError("Enter a valid email address.");
    if (values.destination.trim().length < 2) return setError("Enter a destination.");
    const result = await onSave({ ...values, email, travelers: Number(values.travelers) });
    if (result) setError(result);
  }

  return (
    <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="enquiry-modal" role="dialog" aria-modal="true" aria-labelledby="dialog-title">
        <div className="modal-heading"><div><p className="eyebrow">ENQUIRY DETAILS</p><h2 id="dialog-title">{editing ? "Update enquiry" : "New enquiry"}</h2></div><button className="icon-button" type="button" onClick={onClose} aria-label="Close dialog"><Icon name="close" /></button></div>
        <form onSubmit={submit}>
          <div className="modal-grid">
            <label className="input-label">Traveller name<input name="name" value={values.name} onChange={change} placeholder="Full name" maxLength={80} required /></label>
            <label className="input-label">Email address<input type="email" name="email" value={values.email} onChange={change} placeholder="traveller@example.com" maxLength={254} required /></label>
            <label className="input-label">Phone number <span className="optional">OPTIONAL</span><input name="phone" value={values.phone} onChange={change} placeholder="+91 98765 43210" maxLength={32} /></label>
            <label className="input-label">Destination<input name="destination" value={values.destination} onChange={change} placeholder="e.g. Kyoto, Japan" maxLength={120} required /></label>
            <label className="input-label">Travel date <span className="optional">OPTIONAL</span><input type="date" name="travelDate" value={values.travelDate} onChange={change} /></label>
            <label className="input-label">Travellers<input type="number" name="travelers" min="1" max="50" value={values.travelers} onChange={change} required /></label>
            <label className="input-label">Enquiry status<select name="status" value={values.status} onChange={change}>{STATUS_OPTIONS.map((status) => <option value={status} key={status}>{STATUS_LABELS[status]}</option>)}</select></label>
            <label className="input-label full-span">Notes <span className="optional">OPTIONAL</span><textarea name="notes" value={values.notes} onChange={change} rows="3" maxLength={1200} placeholder="Trip preferences, special requests, or follow-up notes…" /></label>
          </div>
          {error && <p className="auth-error modal-error" role="alert">{error}</p>}
          <div className="modal-actions"><button className="cancel-button" type="button" onClick={onClose}>Cancel</button><button className="auth-submit modal-submit" type="submit" disabled={saving}>{saving ? "Saving…" : editing ? "Save changes" : "Add enquiry"}</button></div>
        </form>
      </section>
    </div>
  );
}

function initials(name) {
  return name.split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
}

function formatDate(value) {
  if (!value) return "Not set";
  const date = new Date(`${value}T00:00:00`);
  return new Intl.DateTimeFormat("en", { day: "numeric", month: "short", year: "numeric" }).format(date);
}

export default function App() {
  const [user, setUser] = useState(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const [enquiries, setEnquiries] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [refreshKey, setRefreshKey] = useState(0);
  const [listLoading, setListLoading] = useState(false);
  const [listError, setListError] = useState("");
  const [modal, setModal] = useState(null);
  const [saving, setSaving] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [toast, setToast] = useState("");

  useEffect(() => {
    let active = true;
    api("/auth/me")
      .then((data) => { if (active) setUser(data.user); })
      .catch(() => {})
      .finally(() => { if (active) setCheckingSession(false); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!user) return undefined;
    let active = true;
    setListLoading(true);
    setListError("");
    api("/enquiries")
      .then((data) => { if (active) setEnquiries(data.enquiries); })
      .catch((error) => { if (active) setListError(error.message); })
      .finally(() => { if (active) setListLoading(false); });
    return () => { active = false; };
  }, [user, refreshKey]);

  const visibleEnquiries = useMemo(() => {
    const term = search.trim().toLowerCase();
    return enquiries.filter((item) => {
      const matchesStatus = statusFilter === "all" || item.status === statusFilter;
      const matchesSearch = !term || [item.name, item.email, item.destination].some((value) => value.toLowerCase().includes(term));
      return matchesStatus && matchesSearch;
    });
  }, [enquiries, search, statusFilter]);

  const stats = useMemo(() => ({
    total: enquiries.length,
    newCount: enquiries.filter((item) => item.status === "new").length,
    quoted: enquiries.filter((item) => item.status === "quoted").length,
    booked: enquiries.filter((item) => item.status === "booked").length,
  }), [enquiries]);

  async function saveEnquiry(values) {
    setSaving(true);
    try {
      const editing = Boolean(modal?.id);
      await api(editing ? `/enquiries/${modal.id}` : "/enquiries", {
        method: editing ? "PUT" : "POST",
        body: JSON.stringify(values),
      });
      setModal(null);
      setToast(editing ? "Enquiry updated." : "Enquiry added.");
      setRefreshKey((key) => key + 1);
      window.setTimeout(() => setToast(""), 2800);
      return "";
    } catch (error) {
      return error.message;
    } finally {
      setSaving(false);
    }
  }

  async function deleteEnquiry(enquiry) {
    if (!window.confirm(`Delete the enquiry from ${enquiry.name}? This cannot be undone.`)) return;
    try {
      await api(`/enquiries/${enquiry.id}`, { method: "DELETE" });
      setToast("Enquiry deleted.");
      setRefreshKey((key) => key + 1);
      window.setTimeout(() => setToast(""), 2800);
    } catch (error) {
      setListError(error.message);
    }
  }

  async function signOut() {
    setSigningOut(true);
    try {
      await api("/auth/logout", { method: "POST" });
      setUser(null);
      setEnquiries([]);
    } catch (error) {
      setListError(error.message);
    } finally {
      setSigningOut(false);
    }
  }

  if (checkingSession) return <div className="page-loading"><span className="loading-orb" />Loading your workspace…</div>;
  if (!user) return <AuthScreen onAuthenticated={setUser} />;

  return (
    <div className="dashboard-shell">
      <aside className="sidebar">
        <Brand light />
        <div className="workspace-label">WORKSPACE</div>
        <button className="nav-item"><Icon name="grid" className="h-[18px] w-[18px]" />Overview</button>
        <button className="nav-item nav-active"><Icon name="inbox" className="h-[18px] w-[18px]" />Enquiries<span className="nav-count">{enquiries.length}</span></button>
        <div className="sidebar-note"><span className="note-icon"><Icon name="spark" className="h-4 w-4" /></span><p className="font-semibold text-white">Thoughtful travel starts here</p><p className="mt-1 text-xs leading-5 text-white/50">A little follow-up can make a big journey.</p></div>
        <div className="sidebar-profile"><div className="avatar avatar-small">{initials(user.name)}</div><div className="min-w-0 flex-1"><p className="truncate text-sm font-medium text-white">{user.name}</p><p className="truncate text-[11px] text-white/45">{user.email}</p></div><button className="logout-icon" title="Sign out" aria-label="Sign out" onClick={signOut} disabled={signingOut}><Icon name="logout" className="h-[17px] w-[17px]" /></button></div>
      </aside>

      <div className="dashboard-main">
        <header className="topbar">
          <div className="flex items-center gap-3 lg:hidden"><Brand /><span className="mobile-separator">/</span><span className="text-xs font-medium text-slate-500">Enquiries</span></div>
          <div className="hidden items-center gap-2 text-xs text-slate-400 lg:flex"><span>Workspace</span><span>/</span><span className="font-medium text-slate-600">Overview</span></div>
          <div className="topbar-actions"><span className="online-label"><span />Workspace active</span><div className="avatar">{initials(user.name)}</div><div className="hidden text-right sm:block"><p className="text-xs font-semibold text-slate-700">{user.name}</p><p className="text-[10px] text-slate-400">Tour team</p></div><button className="mobile-logout" onClick={signOut} disabled={signingOut} aria-label="Sign out"><Icon name="logout" className="h-[17px] w-[17px]" /></button></div>
        </header>

        <main className="dashboard-content">
          <div className="page-heading"><div><p className="eyebrow">YOUR TRAVEL DESK</p><h1>Enquiries overview</h1><p className="heading-subtitle">Keep every trip idea moving in the right direction.</p></div><button className="add-button" onClick={() => setModal({})}><Icon name="plus" className="h-[18px] w-[18px]" /><span>New enquiry</span></button></div>

          <section className="stats-grid" aria-label="Enquiry summary">
            <article className="stat-card"><div className="stat-top"><span>Total enquiries</span><span className="stat-icon stat-icon-green"><Icon name="inbox" /></span></div><strong>{stats.total}</strong><small>in your workspace</small></article>
            <article className="stat-card"><div className="stat-top"><span>Needs attention</span><span className="stat-icon stat-icon-amber"><Icon name="spark" /></span></div><strong>{stats.newCount}</strong><small>new enquiries</small></article>
            <article className="stat-card"><div className="stat-top"><span>Quotes sent</span><span className="stat-icon stat-icon-blue"><Icon name="coin" /></span></div><strong>{stats.quoted}</strong><small>waiting for a reply</small></article>
            <article className="stat-card"><div className="stat-top"><span>Trips booked</span><span className="stat-icon stat-icon-purple"><Icon name="check" /></span></div><strong>{stats.booked}</strong><small>ready for takeoff</small></article>
          </section>

          <section className="enquiries-panel">
            <div className="panel-heading"><div><h2>All enquiries</h2><p>Review traveller details and keep each request up to date.</p></div><span className="record-count">{visibleEnquiries.length} {visibleEnquiries.length === 1 ? "record" : "records"}</span></div>
            <div className="filter-row"><label className="search-box"><Icon name="search" className="h-[18px] w-[18px]" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search name, email, or destination" aria-label="Search enquiries" /></label><label className="filter-select-wrap"><span className="sr-only">Filter by status</span><select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}><option value="all">All statuses</option>{STATUS_OPTIONS.map((status) => <option value={status} key={status}>{STATUS_LABELS[status]}</option>)}</select><Icon name="chevron" className="h-4 w-4" /></label></div>
            {listError && <div className="list-error" role="alert">{listError}</div>}
            {listLoading ? <div className="empty-state"><span className="loading-orb" />Loading enquiries…</div> : visibleEnquiries.length === 0 ? <div className="empty-state"><span className="empty-icon"><Icon name="plane" className="h-6 w-6" /></span><h3>{search || statusFilter !== "all" ? "No matching enquiries" : "Your enquiry list is ready"}</h3><p>{search || statusFilter !== "all" ? "Try a different search or status filter." : "Add your first traveller request and start planning."}</p>{!search && statusFilter === "all" && <button className="text-button" onClick={() => setModal({})}><Icon name="plus" className="h-4 w-4" />Add an enquiry</button>}</div> : <>
              <div className="table-wrap"><table><thead><tr><th>TRAVELLER</th><th>DESTINATION</th><th>TRAVEL DATE</th><th>TRAVELLERS</th><th>STATUS</th><th><span className="sr-only">Actions</span></th></tr></thead><tbody>{visibleEnquiries.map((item) => <tr key={item.id}><td><div className="traveller-cell"><span className="avatar table-avatar">{initials(item.name)}</span><div className="min-w-0"><p className="truncate font-semibold text-slate-700">{item.name}</p><p className="truncate text-xs text-slate-400">{item.email}</p></div></div></td><td><span className="font-medium text-slate-700">{item.destination}</span></td><td><span className="inline-flex items-center gap-2 text-slate-600"><Icon name="calendar" className="h-4 w-4 text-slate-400" />{formatDate(item.travelDate)}</span></td><td><span className="inline-flex items-center gap-2 text-slate-600"><Icon name="users" className="h-4 w-4 text-slate-400" />{item.travelers}</span></td><td><StatusBadge status={item.status} /></td><td><div className="row-actions"><button onClick={() => setModal(item)} aria-label={`Edit enquiry from ${item.name}`} title="Edit"><Icon name="edit" className="h-4 w-4" /></button><button onClick={() => deleteEnquiry(item)} aria-label={`Delete enquiry from ${item.name}`} title="Delete"><Icon name="trash" className="h-4 w-4" /></button></div></td></tr>)}</tbody></table></div>
              <div className="mobile-cards">{visibleEnquiries.map((item) => <article className="enquiry-card" key={item.id}><div className="card-head"><div className="traveller-cell"><span className="avatar table-avatar">{initials(item.name)}</span><div className="min-w-0"><p className="truncate font-semibold text-slate-700">{item.name}</p><p className="truncate text-xs text-slate-400">{item.email}</p></div></div><StatusBadge status={item.status} /></div><div className="card-destination"><span className="text-[10px] font-semibold uppercase tracking-[.12em] text-slate-400">DESTINATION</span><p className="mt-1 font-medium text-slate-700">{item.destination}</p></div><div className="card-meta"><span><Icon name="calendar" className="h-4 w-4" />{formatDate(item.travelDate)}</span><span><Icon name="users" className="h-4 w-4" />{item.travelers} {item.travelers === 1 ? "traveller" : "travellers"}</span></div><div className="card-actions"><button onClick={() => setModal(item)}><Icon name="edit" className="h-4 w-4" />Edit</button><button onClick={() => deleteEnquiry(item)}><Icon name="trash" className="h-4 w-4" />Delete</button></div></article>)}</div>
            </>}
            <div className="panel-footer"><span><span className="footer-dot" /> Your enquiries are private to this account</span><span>Updated automatically</span></div>
          </section>
          <footer className="dashboard-footer">Wayfarer Tour Desk <span>·</span> Built for thoughtful travel</footer>
        </main>
      </div>
      {modal && <EnquiryDialog initial={modal.id ? modal : null} onClose={() => setModal(null)} onSave={saveEnquiry} saving={saving} />}
      {toast && <div className="toast" role="status"><span><Icon name="check" className="h-4 w-4" /></span>{toast}</div>}
    </div>
  );
}
