import React, { useEffect, useMemo, useRef, useState } from "react";
import { Film, Plus, Search, Download, Upload, Clapperboard, Clock3, Trash2, X, Sparkles, HardDrive, ShieldCheck, ChevronRight, ArrowLeft, Copy, Users, UserRound, Pencil, WandSparkles, MapPin } from "lucide-react";
import { getProjects, saveProject, removeProject, replaceAll } from "./db";

const makeId = () => `PRJ-${Date.now().toString(36).toUpperCase()}`;
const makeCharacterId = () => `CHR-${Date.now().toString(36).toUpperCase()}`;
const blank = { title: "", genre: "Romance + Drama", synopsis: "", duration: "60–90 detik", ratio: "16:9", visualStyle: "Cinematic realistis" };
const blankCharacter = { name:"", role:"Tokoh utama", gender:"Pria", age:"30 tahun", face:"", hair:"", body:"", outfit:"", personality:"", details:"" };
const blankLocation = { name:"", type:"Interior", time:"Siang", mood:"", architecture:"", lighting:"", palette:"", details:"" };
const dateLabel = (n) => new Intl.DateTimeFormat("id-ID", { day:"numeric", month:"short", year:"numeric" }).format(new Date(n));

function buildCharacterPrompts(c, style) {
  const identity = `Karakter ${c.name || "tanpa nama"}, ${c.gender.toLowerCase()}, usia ${c.age}. Wajah: ${c.face}. Rambut: ${c.hair}. Bentuk tubuh dan postur: ${c.body}. Kostum: ${c.outfit}. Kepribadian dan aura: ${c.personality}. Ciri identitas wajib: ${c.details}. Gaya visual: ${style}, photorealistic, cinematic production design.`;
  const lock = "IDENTITY LOCK: ketiga tampilan adalah satu orang yang sama persis. Pertahankan geometri wajah, jarak mata, bentuk hidung, bibir, rahang, warna kulit, garis rambut, proporsi tubuh, usia, dan kostum secara identik. Jangan mengubah desain karakter.";
  const negative = "Hindari: wajah berbeda, face morphing, perubahan usia, perubahan kostum, variasi gaya rambut, anatomi cacat, anggota tubuh tambahan, tangan rusak, teks, watermark, properti yang menutupi wajah, karakter lain.";
  return [
    { label:"Tampak depan", prompt:`Buat character reference sheet profesional, tampak depan full body, berdiri netral menghadap kamera, seluruh tubuh terlihat dari kepala sampai kaki, tangan rileks di sisi tubuh. Background studio abu-abu netral polos, pencahayaan soft dan merata, kamera eye-level, komposisi bersih. ${identity} ${lock} ${negative}` },
    { label:"Tampak belakang", prompt:`Buat character reference sheet profesional, tampak belakang full body, karakter berdiri tegak membelakangi kamera, seluruh tubuh terlihat dari kepala sampai kaki. Background studio abu-abu netral polos, pencahayaan soft dan merata, kamera eye-level. ${identity} ${lock} Tampilan belakang harus konsisten dengan tampak depan, termasuk rambut, kostum, bahan, warna, dan proporsi. ${negative}` },
    { label:"Setengah badan", prompt:`Buat character reference sheet profesional, medium shot dari pinggang ke atas, karakter menghadap kamera dengan ekspresi netral alami. Wajah terlihat jelas dan tajam, kedua bahu terlihat. Background studio abu-abu netral polos, pencahayaan soft beauty yang realistis. ${identity} ${lock} Prioritaskan kemiripan wajah dan detail identitas. ${negative}` }
  ];
}

export default function App() {
  const [projects, setProjects] = useState([]);
  const [query, setQuery] = useState("");
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(blank);
  const [notice, setNotice] = useState("");
  const [activeProject, setActiveProject] = useState(null);
  const [characterForm, setCharacterForm] = useState(blankCharacter);
  const [editingId, setEditingId] = useState(null);
  const [showCharacterForm, setShowCharacterForm] = useState(false);
  const [showLocationForm, setShowLocationForm] = useState(false);
  const [locationForm, setLocationForm] = useState(blankLocation);
  const [editingLocationId, setEditingLocationId] = useState(null);
  const importRef = useRef(null);

  async function refresh() { const all = await getProjects(); setProjects(all); if (activeProject) setActiveProject(all.find(p=>p.id===activeProject.id) || null); }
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
    const payload = { app: "RIKYPEE FILM STUDIO", schemaVersion: 2, exportedAt: new Date().toISOString(), projects };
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
      const current = await getProjects(); const merged = new Map(current.map(p => [p.id, p]));
      data.projects.forEach(p => { if (p?.id && p?.title) merged.set(p.id, p); });
      await replaceAll([...merged.values()]); await refresh(); setNotice("Backup berhasil diimpor.");
    } catch (err) { setNotice(err.message || "Gagal membaca file backup."); }
    finally { if (importRef.current) importRef.current.value = ""; }
  }

  async function saveCharacter(e) {
    e.preventDefault();
    if (!activeProject || !characterForm.name.trim()) return;
    const chars = [...(activeProject.characters || [])];
    const item = { ...characterForm, id: editingId || makeCharacterId(), updatedAt:Date.now() };
    const index = chars.findIndex(c=>c.id===item.id);
    if(index>=0) chars[index]=item; else chars.push(item);
    const updated = {...activeProject, characters:chars, updatedAt:Date.now()};
    await saveProject(updated); setActiveProject(updated); await refresh();
    setCharacterForm(blankCharacter); setEditingId(null); setShowCharacterForm(false); setNotice("Data karakter dan identity lock tersimpan.");
  }

  function editCharacter(c) { setCharacterForm({...blankCharacter,...c}); setEditingId(c.id); setShowCharacterForm(true); }
  async function deleteCharacter(c) {
    if(!confirm(`Hapus karakter "${c.name}"?`)) return;
    const updated={...activeProject,characters:(activeProject.characters||[]).filter(x=>x.id!==c.id),updatedAt:Date.now()};
    await saveProject(updated); setActiveProject(updated); await refresh(); setNotice("Karakter dihapus.");
  }
  async function saveLocation(e) {
    e.preventDefault(); if (!activeProject || !locationForm.name.trim()) return;
    const locations=[...(activeProject.locations||[])];
    const item={...locationForm,id:editingLocationId||("LOC-"+Date.now().toString(36).toUpperCase()),updatedAt:Date.now()};
    const index=locations.findIndex(x=>x.id===item.id); if(index>=0) locations[index]=item; else locations.push(item);
    const updated={...activeProject,locations,updatedAt:Date.now()};
    await saveProject(updated); setActiveProject(updated); await refresh(); setLocationForm(blankLocation); setEditingLocationId(null); setShowLocationForm(false); setNotice("Environment berhasil disimpan.");
  }
  async function deleteLocation(l) {
    if(!confirm("Hapus lokasi "+l.name+"?")) return;
    const updated={...activeProject,locations:(activeProject.locations||[]).filter(x=>x.id!==l.id),updatedAt:Date.now()};
    await saveProject(updated); setActiveProject(updated); await refresh(); setNotice("Lokasi dihapus.");
  }
  function locationPrompt(l) {
    return "Create a cinematic environment background plate ONLY, absolutely no people, no characters, no human silhouettes, no animals. Location: "+l.name+". Type: "+l.type+". Time: "+l.time+". Mood: "+l.mood+". Architecture and layout: "+l.architecture+". Lighting: "+l.lighting+". Color palette: "+l.palette+". Additional details: "+l.details+". Visual style: "+activeProject.visualStyle+", photorealistic cinematic production design, high detail, coherent spatial composition, realistic materials, professional film still, "+activeProject.ratio+" aspect ratio. Keep the environment empty and clean for later character compositing. No text, no watermark, no logos.";
  }
  function copyText(value) { navigator.clipboard?.writeText(value).then(()=>setNotice("Prompt berhasil disalin.")).catch(()=>setNotice("Clipboard tidak tersedia. Salin prompt secara manual.")); }

  return <div className="app-shell">
    <header className="topbar">
      <div className="brand"><div className="brand-mark">R<span>.</span></div><div><b>RIKYPEE</b><small>FILM STUDIO</small></div></div>
      <div className="top-status"><span className="status-dot" /> LOCAL MODE</div>
    </header>
    <main className="main">
      {activeProject ? <>
        <button className="back-btn" onClick={()=>{setActiveProject(null);setShowCharacterForm(false);}}><ArrowLeft size={16}/> Kembali ke proyek</button>
        <section className="workspace-hero"><div className="eyebrow"><Clapperboard size={13}/> PRODUCTION WORKSPACE · V2.0</div><h1>{activeProject.title}</h1><p>{activeProject.synopsis || "Workspace produksi film. Mulai dengan membangun identitas karakter yang konsisten."}</p><div className="workspace-tags"><span>{activeProject.genre}</span><span>{activeProject.ratio}</span><span>{activeProject.visualStyle}</span></div></section>
        <section className="module-head"><div><div className="eyebrow">MODULE 01 · CHARACTER STUDIO</div><h2>Character Identity Lock</h2><p>Bangun identitas karakter dan hasilkan tiga prompt referensi: depan, belakang, dan setengah badan.</p></div><div className="module-icon"><Users size={24}/></div></section>
        <div className="identity-note"><ShieldCheck size={18}/><div><b>Prinsip konsistensi visual</b><span>Prompt mengunci ciri wajah, rambut, proporsi, dan kostum. Hasil gambar tetap bergantung pada model generator yang digunakan; prompt tidak menjamin wajah identik tanpa referensi visual atau fitur character reference dari generator.</span></div></div>
        <div className="character-toolbar"><div><b>{(activeProject.characters||[]).length} karakter</b><small> Tersimpan di perangkat</small></div><button className="primary-btn" onClick={()=>{setCharacterForm(blankCharacter);setEditingId(null);setShowCharacterForm(true);}}><Plus size={16}/> Tambah karakter</button></div>
        {showCharacterForm && <form className="character-form" onSubmit={saveCharacter}>
          <div className="modal-head"><div><div className="eyebrow">CHARACTER PROFILE</div><h2>{editingId?"Edit karakter":"Karakter baru"}</h2></div><button type="button" className="icon-btn" onClick={()=>setShowCharacterForm(false)}><X size={18}/></button></div>
          <div className="form-row"><label>Nama karakter<input required value={characterForm.name} onChange={e=>setCharacterForm({...characterForm,name:e.target.value})} placeholder="Nama karakter"/></label><label>Peran<select value={characterForm.role} onChange={e=>setCharacterForm({...characterForm,role:e.target.value})}><option>Tokoh utama</option><option>Tokoh pendukung</option><option>Antagonis</option><option>Figuran</option></select></label></div>
          <div className="form-row"><label>Gender<select value={characterForm.gender} onChange={e=>setCharacterForm({...characterForm,gender:e.target.value})}><option>Pria</option><option>Wanita</option><option>Lainnya</option></select></label><label>Usia<input value={characterForm.age} onChange={e=>setCharacterForm({...characterForm,age:e.target.value})} placeholder="Contoh: 28 tahun"/></label></div>
          <label>Detail wajah<input value={characterForm.face} onChange={e=>setCharacterForm({...characterForm,face:e.target.value})} placeholder="Bentuk wajah, mata, hidung, bibir, rahang, warna kulit..."/></label>
          <label>Rambut<input value={characterForm.hair} onChange={e=>setCharacterForm({...characterForm,hair:e.target.value})} placeholder="Warna, panjang, tekstur, model rambut..."/></label>
          <label>Bentuk tubuh & postur<input value={characterForm.body} onChange={e=>setCharacterForm({...characterForm,body:e.target.value})} placeholder="Tinggi, proporsi, postur..."/></label>
          <label>Kostum utama<input value={characterForm.outfit} onChange={e=>setCharacterForm({...characterForm,outfit:e.target.value})} placeholder="Pakaian, warna, bahan, alas kaki..."/></label>
          <label>Kepribadian & aura<textarea rows="2" value={characterForm.personality} onChange={e=>setCharacterForm({...characterForm,personality:e.target.value})} placeholder="Sifat, ekspresi khas, bahasa tubuh..."/></label>
          <label>Ciri identitas khusus<textarea rows="2" value={characterForm.details} onChange={e=>setCharacterForm({...characterForm,details:e.target.value})} placeholder="Bekas luka, tahi lalat, aksesori permanen, detail unik..."/></label>
          <div className="form-actions"><button type="button" className="secondary-btn" onClick={()=>{setShowCharacterForm(false);setEditingId(null);}}>Batal</button><button className="primary-btn" type="submit"><ShieldCheck size={16}/> Simpan identity</button></div>
        </form>}
        {(activeProject.characters||[]).length ? <div className="character-list">{activeProject.characters.map(c=><article className="character-card" key={c.id}><div className="character-avatar"><UserRound size={25}/></div><div className="character-info"><div className="character-kicker">{c.role} · {c.gender} · {c.age}</div><h3>{c.name}</h3><p>{c.face || "Detail wajah belum diisi."}</p></div><div className="character-actions"><button className="icon-btn" onClick={()=>editCharacter(c)} aria-label="Edit karakter"><Pencil size={15}/></button><button className="icon-btn danger-icon" onClick={()=>deleteCharacter(c)} aria-label="Hapus karakter"><Trash2 size={15}/></button></div>
          <div className="prompt-output"><div className="prompt-title"><WandSparkles size={15}/> PROMPT CHARACTER SHEET</div>{buildCharacterPrompts(c,activeProject.visualStyle).map((p,i)=><details key={p.label} open={i===0}><summary>{p.label}</summary><p>{p.prompt}</p><button className="copy-btn" onClick={()=>copyText(p.prompt)}><Copy size={13}/> Salin prompt</button></details>)}</div>
        </article>)}</div> : <div className="empty"><div className="empty-icon"><UserRound size={27}/></div><h3>Belum ada karakter</h3><p>Tambahkan profil karakter pertama. Isi detail wajah dan ciri khusus sedetail mungkin untuk membantu menjaga konsistensi visual.</p><button className="secondary-btn" onClick={()=>setShowCharacterForm(true)}><Plus size={16}/> Tambah karakter</button></div>}
        <section className="environment-studio" id="environment-studio">
          <div className="module-head"><div><div className="eyebrow">MODULE 02 · ENVIRONMENT STUDIO</div><h2>Environment Studio</h2><p>Buat lokasi setiap adegan sebagai background plate tanpa karakter, lalu hasilkan prompt siap pakai.</p></div><div className="module-icon"><MapPin size={24}/></div></div>
          <div className="identity-note"><ShieldCheck size={18}/><div><b>Environment continuity</b><span>Gunakan profil lokasi yang sama untuk semua shot di tempat yang sama. Kunci arsitektur, tata ruang, pencahayaan, palet warna, dan suasana.</span></div></div>
          <div className="character-toolbar"><div><b>{(activeProject.locations||[]).length} lokasi</b><small> Tersimpan di proyek ini</small></div><button className="primary-btn" onClick={()=>{setLocationForm(blankLocation);setEditingLocationId(null);setShowLocationForm(true);}}><Plus size={16}/> Tambah lokasi</button></div>
          {showLocationForm && <form className="character-form" onSubmit={saveLocation}>
            <div className="modal-head"><div><div className="eyebrow">ENVIRONMENT PROFILE</div><h2>{editingLocationId?"Edit lokasi":"Lokasi baru"}</h2></div><button type="button" className="icon-btn" onClick={()=>setShowLocationForm(false)}><X size={18}/></button></div>
            <label>Nama lokasi<input required value={locationForm.name} onChange={e=>setLocationForm({...locationForm,name:e.target.value})} placeholder="Contoh: Apartemen — ruang tamu"/></label>
            <div className="form-row"><label>Tipe lokasi<select value={locationForm.type} onChange={e=>setLocationForm({...locationForm,type:e.target.value})}><option>Interior</option><option>Eksterior</option><option>Campuran</option></select></label><label>Waktu<select value={locationForm.time} onChange={e=>setLocationForm({...locationForm,time:e.target.value})}><option>Pagi</option><option>Siang</option><option>Sore</option><option>Malam</option><option>Dini hari</option></select></label></div>
            <label>Suasana<input value={locationForm.mood} onChange={e=>setLocationForm({...locationForm,mood:e.target.value})} placeholder="Tenang, misterius, hangat, mencekam..."/></label>
            <label>Arsitektur & tata ruang<textarea rows="2" value={locationForm.architecture} onChange={e=>setLocationForm({...locationForm,architecture:e.target.value})} placeholder="Ukuran ruang, posisi pintu/jendela, furnitur, material..."/></label>
            <label>Pencahayaan<textarea rows="2" value={locationForm.lighting} onChange={e=>setLocationForm({...locationForm,lighting:e.target.value})} placeholder="Arah cahaya, sumber cahaya, intensitas, bayangan..."/></label>
            <label>Palet warna<input value={locationForm.palette} onChange={e=>setLocationForm({...locationForm,palette:e.target.value})} placeholder="Charcoal, warm beige, muted blue..."/></label>
            <label>Detail tambahan<textarea rows="2" value={locationForm.details} onChange={e=>setLocationForm({...locationForm,details:e.target.value})} placeholder="Properti khas, cuaca, tekstur, detail kontinuitas..."/></label>
            <div className="form-actions"><button type="button" className="secondary-btn" onClick={()=>setShowLocationForm(false)}>Batal</button><button className="primary-btn" type="submit"><ShieldCheck size={16}/> Simpan lokasi</button></div>
          </form>}
          {(activeProject.locations||[]).length ? <div className="character-list">{activeProject.locations.map(l=><article className="character-card" key={l.id}><div className="character-avatar"><MapPin size={23}/></div><div className="character-info"><div className="character-kicker">{l.type} · {l.time}</div><h3>{l.name}</h3><p>{l.mood||"Suasana belum ditentukan."}</p></div><div className="character-actions"><button className="icon-btn" onClick={()=>{setLocationForm({...blankLocation,...l});setEditingLocationId(l.id);setShowLocationForm(true);}}><Pencil size={15}/></button><button className="icon-btn danger-icon" onClick={()=>deleteLocation(l)}><Trash2 size={15}/></button></div><div className="prompt-output"><div className="prompt-title"><WandSparkles size={15}/> PROMPT ENVIRONMENT TANPA KARAKTER</div><details open><summary>Background plate · {activeProject.ratio}</summary><p>{locationPrompt(l)}</p><button className="copy-btn" onClick={()=>copyText(locationPrompt(l))}><Copy size={13}/> Salin prompt</button></details></div></article>)}</div> : <div className="empty"><div className="empty-icon"><MapPin size={27}/></div><h3>Belum ada environment</h3><p>Tambahkan lokasi pertama untuk membuat latar adegan yang konsisten dan bebas karakter.</p><button className="secondary-btn" onClick={()=>{setLocationForm(blankLocation);setShowLocationForm(true);}}><Plus size={16}/> Buat environment pertama</button></div>}
        </section>
      </> : <>
        <section className="hero"><div className="eyebrow"><Sparkles size={13}/> MOBILE PRODUCTION WORKSPACE</div><h1>Wujudkan cerita.<br/><em>Bangun sinema.</em></h1><p>Ruang kerja produksi film AI yang terstruktur, dari pengembangan proyek hingga shot terakhir.</p><button className="primary-btn" onClick={() => setModal(true)}><Plus size={18}/> Buat proyek baru</button><div className="hero-orbit orbit-one"></div><div className="hero-orbit orbit-two"></div></section>
        <section className="stats"><div className="stat-card"><span>PROYEK</span><strong>{projects.length.toString().padStart(2,"0")}</strong><small>Total tersimpan</small></div><div className="stat-card"><span>MODE</span><strong className="stat-word">LOCAL</strong><small>Data di perangkat</small></div><div className="stat-card"><span>VERSI</span><strong>2.0</strong><small>Character Studio</small></div></section>
        <section className="section-head"><div><div className="eyebrow">YOUR WORKSPACE</div><h2>Proyek film</h2></div><button className="icon-btn" aria-label="Buat proyek" onClick={() => setModal(true)}><Plus size={19}/></button></section>
        <div className="searchbar"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Cari judul atau genre proyek..."/></div>
        {filtered.length ? <div className="project-grid">{filtered.map(p=><article className="project-card" key={p.id}><div className="project-cover"><div className="cover-grid"></div><Film size={30}/><span>FILM PROJECT</span><button className="delete-btn" onClick={()=>deleteProject(p)} aria-label="Hapus proyek"><Trash2 size={15}/></button></div><div className="project-info"><div className="project-meta"><span>{p.genre}</span><span className="project-status">{p.status}</span></div><h3>{p.title}</h3><p>{p.synopsis || "Belum ada sinopsis. Lanjutkan pengembangan cerita proyek ini."}</p><div className="project-foot"><span><Clock3 size={13}/> {p.duration}</span><span>{dateLabel(p.updatedAt)}</span></div><button className="open-project" onClick={()=>setActiveProject(p)}>Buka workspace <ChevronRight size={15}/></button></div></article>)}</div> : <div className="empty"><div className="empty-icon"><Clapperboard size={28}/></div><h3>{query ? "Proyek tidak ditemukan" : "Belum ada proyek film"}</h3><p>{query ? "Coba kata kunci yang berbeda." : "Mulai dengan membuat proyek pertamamu. Semua data disimpan secara lokal di perangkat."}</p>{!query && <button className="secondary-btn" onClick={()=>setModal(true)}><Plus size={16}/> Buat proyek pertama</button>}</div>}
        <section className="tools-panel"><div className="section-head compact"><div><div className="eyebrow">DATA MANAGEMENT</div><h2>Backup proyek</h2></div><HardDrive size={20}/></div><p>Ekspor data proyek sebagai JSON atau pulihkan proyek dari file backup. Simpan backup di tempat aman.</p><div className="backup-actions"><button className="secondary-btn" onClick={exportBackup}><Download size={16}/> Ekspor backup</button><button className="secondary-btn" onClick={()=>importRef.current?.click()}><Upload size={16}/> Impor backup</button><input ref={importRef} hidden type="file" accept=".json,application/json" onChange={e=>importBackup(e.target.files?.[0])}/></div></section>
        <section className="privacy-note"><ShieldCheck size={18}/><div><b>Penyimpanan lokal</b><span>Proyek tersimpan di browser Android ini. Hapus data browser dapat menghapus proyek. Buat backup secara berkala.</span></div></section>
      </>}
    </main>
    <footer>RIKYPEE FILM STUDIO <span>·</span> BUILT FOR STORYTELLERS</footer>
    {notice && <div className="toast" role="status">{notice}<button onClick={()=>setNotice("")} aria-label="Tutup notifikasi"><X size={15}/></button></div>}
    {modal && <div className="modal-backdrop" onClick={()=>setModal(false)}><form className="modal" onSubmit={createProject} onClick={e=>e.stopPropagation()}><div className="modal-head"><div><div className="eyebrow">NEW PRODUCTION</div><h2>Buat proyek film</h2></div><button type="button" className="icon-btn" onClick={()=>setModal(false)}><X size={18}/></button></div><label>Judul proyek<input autoFocus required maxLength="80" value={form.title} onChange={e=>setForm({...form,title:e.target.value})} placeholder="Contoh: The Silent Patient"/></label><label>Genre<select value={form.genre} onChange={e=>setForm({...form,genre:e.target.value})}><option>Romance + Drama</option><option>Mystery + Thriller</option><option>Action</option><option>Fantasy</option><option>Horror</option><option>Science Fiction</option><option>Dokumenter</option><option>Lainnya</option></select></label><label>Sinopsis<textarea rows="3" maxLength="500" value={form.synopsis} onChange={e=>setForm({...form,synopsis:e.target.value})} placeholder="Ringkasan cerita..."/></label><div className="form-row"><label>Durasi<select value={form.duration} onChange={e=>setForm({...form,duration:e.target.value})}><option>15–30 detik</option><option>30–60 detik</option><option>60–90 detik</option><option>2–5 menit</option><option>5–10 menit</option><option>10+ menit</option></select></label><label>Rasio<select value={form.ratio} onChange={e=>setForm({...form,ratio:e.target.value})}><option>16:9</option><option>9:16</option><option>1:1</option><option>4:5</option><option>2.39:1</option></select></label></div><label>Gaya visual<select value={form.visualStyle} onChange={e=>setForm({...form,visualStyle:e.target.value})}><option>Cinematic realistis</option><option>Anime cinematic</option><option>3D stylized</option><option>Documentary</option></select></label><button className="primary-btn submit-btn" type="submit"><Plus size={17}/> Simpan proyek</button></form></div>}
  </div>;
}
