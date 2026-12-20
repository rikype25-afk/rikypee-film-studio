import React, { useEffect, useMemo, useRef, useState } from "react";
import { Film, Plus, Search, Download, Upload, Clapperboard, Clock3, FolderOpen, Trash2, X, Sparkles, HardDrive, ShieldCheck, ChevronRight } from "lucide-react";
import { getProjects, saveProject, removeProject, replaceAll } from "./db";

const makeId = () => `PRJ-${Date.now().toString(36).toUpperCase()}`;
const blank = { title: "", genre: "Romance + Drama", synopsis: "", duration: "60–90 detik", ratio: "16:9", visualStyle: "Cinematic realistis" };
const dateLabel = (n) => new Intl.DateTimeFormat("id-ID", { day:"numeric", month:"short", year:"numeric" }).format(new Date(n));

export default function App() {
  const [projects, setProjects] = useState([]);
  const [query, setQuery] = useState("");
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(blank);
  const [notice, setNotice] = useState("");
  const importRef = useRef(null);

  async function refresh() { setProjects(await getProjects()); }
  useEffect(() => { refresh().catch(() => setNotice("Database lokal tidak dapat dibuka pada browser ini.")); }, []);

  const filtered = useMemo(() => projects.filter(p => `${p.title} ${p.genre}`.toLowerCase().includes(query.toLowerCase())), [projects]);

  async function createProject(e) {
    e.preventDefault();
    if (!form.title.trim()) return;
    const now = Date.now();
    const p = { ...form, id: makeId(), createdAt: now, updatedAt: now, status: "Development", scenes: [], characters: [], locations: [] };
    await saveProject(p); await refresh(); setForm(blank); setModal(false);
    setNotice("Proyek berhasil dibuat dan disimpan di perangkat.");
  }

  async function deleteProject(p) {
    if (!confirm(`Hapus proyek "${p.title}" dari perangkat ini?`)) return;
    await removeProject(p.id); await refresh(); setNotice("Proyek dihapus dari penyimpanan lokal.");
  }

  async function exportBackup() {
    const payload = { app: "RIKYPEE FILM STUDIO", schemaVersion: 1, exportedAt: new Date().toISOString(), projects };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = "rikypee-film-studio-backup.json"; a.click();
    URL.revokeObjectURL(url); setNotice("Backup JSON disiapkan.");
  }

  async function importBackup(file) {
    if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      if (!data || data.app !== "RIKYPEE FILM STUDIO" || !Array.isArray(data.projects)) throw new Error("Format backup tidak dikenali.");
      if (!confirm(`Impor ${data.projects.length} proyek? Data proyek lokal yang memiliki ID sama akan diperbarui.`)) return;
      const current = await getProjects();
      const merged = new Map(current.map(p => [p.id, p]));
      data.projects.forEach(p => { if (p?.id && p?.title) merged.set(p.id, p); });
      await replaceAll([...merged.values()]); await refresh(); setNotice("Backup berhasil diimpor.");
    } catch (err) { setNotice(err.message || "Gagal membaca file backup."); }
    finally { if (importRef.current) importRef.current.value = ""; }
  }

  return <div className="app-shell">
    <header className="topbar">
      <div className="brand"><div className="brand-mark">R<span>.</span></div><div><b>RIKYPEE</b><small>FILM STUDIO</small></div></div>
      <div className="top-status"><span className="status-dot" /> LOCAL MODE</div>
    </header>

    <main className="main">
      <section className="hero">
        <div className="eyebrow"><Sparkles size={13}/> MOBILE PRODUCTION WORKSPACE</div>
        <h1>Wujudkan cerita.<br/><em>Bangun sinema.</em></h1>
        <p>Ruang kerja produksi film AI yang terstruktur, dari pengembangan proyek hingga shot terakhir.</p>
        <button className="primary-btn" onClick={() => setModal(true)}><Plus size={18}/> Buat proyek baru</button>
        <div className="hero-orbit orbit-one"></div><div className="hero-orbit orbit-two"></div>
      </section>

      <section className="stats">
        <div className="stat-card"><span>PROYEK</span><strong>{projects.length.toString().padStart(2,"0")}</strong><small>Total tersimpan</small></div>
        <div className="stat-card"><span>MODE</span><strong className="stat-word">LOCAL</strong><small>Data di perangkat</small></div>
        <div className="stat-card"><span>VERSI</span><strong>1.0</strong><small>Foundation</small></div>
      </section>

      <section className="section-head">
        <div><div className="eyebrow">YOUR WORKSPACE</div><h2>Proyek film</h2></div>
        <button className="icon-btn" aria-label="Buat proyek" onClick={() => setModal(true)}><Plus size={19}/></button>
      </section>
      <div className="searchbar"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Cari judul atau genre proyek..."/></div>

      {filtered.length ? <div className="project-grid">{filtered.map(p=><article className="project-card" key={p.id}>
        <div className="project-cover"><div className="cover-grid"></div><Film size={30}/><span>FILM PROJECT</span><button className="delete-btn" onClick={()=>deleteProject(p)} aria-label="Hapus proyek"><Trash2 size={15}/></button></div>
        <div className="project-info"><div className="project-meta"><span>{p.genre}</span><span className="project-status">{p.status}</span></div><h3>{p.title}</h3><p>{p.synopsis || "Belum ada sinopsis. Lanjutkan pengembangan cerita proyek ini."}</p><div className="project-foot"><span><Clock3 size={13}/> {p.duration}</span><span>{dateLabel(p.updatedAt)}</span></div><button className="open-project" onClick={()=>setNotice(`Proyek "${p.title}" tersimpan. Modul Scene Builder akan tersedia pada tahap berikutnya.`)}>Buka workspace <ChevronRight size={15}/></button></div>
      </article>)}</div> : <div className="empty"><div className="empty-icon"><Clapperboard size={28}/></div><h3>{query ? "Proyek tidak ditemukan" : "Belum ada proyek film"}</h3><p>{query ? "Coba kata kunci yang berbeda." : "Mulai dengan membuat proyek pertamamu. Semua data disimpan secara lokal di perangkat."}</p>{!query && <button className="secondary-btn" onClick={()=>setModal(true)}><Plus size={16}/> Buat proyek pertama</button>}</div>}

      <section className="tools-panel"><div className="section-head compact"><div><div className="eyebrow">DATA MANAGEMENT</div><h2>Backup proyek</h2></div><HardDrive size={20}/></div><p>Ekspor data proyek sebagai JSON atau pulihkan proyek dari file backup. Simpan backup di tempat aman.</p><div className="backup-actions"><button className="secondary-btn" onClick={exportBackup}><Download size={16}/> Ekspor backup</button><button className="secondary-btn" onClick={()=>importRef.current?.click()}><Upload size={16}/> Impor backup</button><input ref={importRef} hidden type="file" accept=".json,application/json" onChange={e=>importBackup(e.target.files?.[0])}/></div></section>

      <section className="privacy-note"><ShieldCheck size={18}/><div><b>Penyimpanan lokal</b><span>Proyek tersimpan di browser Android ini. Hapus data browser dapat menghapus proyek. Buat backup secara berkala.</span></div></section>
    </main>
    <footer>RIKYPEE FILM STUDIO <span>·</span> BUILT FOR STORYTELLERS</footer>

    {notice && <div className="toast" role="status">{notice}<button onClick={()=>setNotice("")} aria-label="Tutup notifikasi"><X size={15}/></button></div>}
    {modal && <div className="modal-backdrop" onClick={()=>setModal(false)}><form className="modal" onSubmit={createProject} onClick={e=>e.stopPropagation()}>
      <div className="modal-head"><div><div className="eyebrow">NEW PRODUCTION</div><h2>Buat proyek film</h2></div><button type="button" className="icon-btn" onClick={()=>setModal(false)}><X size={18}/></button></div>
      <label>Judul proyek<input autoFocus required maxLength="80" value={form.title} onChange={e=>setForm({...form,title:e.target.value})} placeholder="Contoh: The Silent Patient"/></label>
      <label>Genre<select value={form.genre} onChange={e=>setForm({...form,genre:e.target.value})}><option>Romance + Drama</option><option>Mystery + Thriller</option><option>Action</option><option>Fantasy</option><option>Horror</option><option>Science Fiction</option><option>Dokumenter</option><option>Lainnya</option></select></label>
      <label>Sinopsis<textarea rows="3" maxLength="500" value={form.synopsis} onChange={e=>setForm({...form,synopsis:e.target.value})} placeholder="Ringkasan cerita..."/></label>
      <div className="form-row"><label>Durasi<select value={form.duration} onChange={e=>setForm({...form,duration:e.target.value})}><option>15–30 detik</option><option>30–60 detik</option><option>60–90 detik</option><option>2–5 menit</option><option>5–10 menit</option><option>10+ menit</option></select></label><label>Rasio<select value={form.ratio} onChange={e=>setForm({...form,ratio:e.target.value})}><option>16:9</option><option>9:16</option><option>1:1</option><option>4:5</option><option>2.39:1</option></select></label></div>
      <label>Gaya visual<select value={form.visualStyle} onChange={e=>setForm({...form,visualStyle:e.target.value})}><option>Cinematic realistis</option><option>Anime cinematic</option><option>3D stylized</option><option>Documentary</option></select></label>
      <button className="primary-btn submit-btn" type="submit"><Plus size={17}/> Simpan proyek</button>
    </form></div>}
  </div>;
}