import React, { useEffect, useMemo, useRef, useState } from "react";
import { Film, Plus, Search, Download, Upload, Clapperboard, Clock3, Trash2, X, Sparkles, HardDrive, ShieldCheck, ChevronRight, ArrowLeft, Copy, Users, UserRound, Pencil, WandSparkles, MapPin, Camera, FileText, ClipboardCheck, ImagePlus, Image as ImageIcon, Package, Scissors, ArrowUp, ArrowDown, AudioLines, Music2, Mic2 } from "lucide-react";
import { getProjects, saveProject, removeProject, replaceAll } from "./db";
import ProductionStudio from "./ProductionStudio";
import AutoProductionStudio from "./AutoProductionStudio";
import "./production.css";

const makeId = () => `PRJ-${Date.now().toString(36).toUpperCase()}`;
const makeCharacterId = () => `CHR-${Date.now().toString(36).toUpperCase()}`;
const blank = { title: "", genre: "Romance + Drama", synopsis: "", duration: "60–90 detik", ratio: "16:9", visualStyle: "Cinematic realistis" };
const blankCharacter = { name:"", role:"Tokoh utama", gender:"Pria", age:"30 tahun", face:"", hair:"", body:"", outfit:"", personality:"", details:"" };
const blankLocation = { name:"", type:"Interior", time:"Siang", mood:"", architecture:"", lighting:"", palette:"", details:"" };
const blankScene = { title:"", locationId:"", time:"Siang", summary:"", mood:"", continuity:"" };
const blankShot = { title:"", framing:"Medium shot", angle:"Eye-level", movement:"Static", action:"", dialogue:"", duration:"5 detik", notes:"" };
const storyIdeaBank = {
  "Romance + Drama": [
    ["Surat yang Tak Pernah Terkirim","Seorang pemuda menemukan surat lama yang ditulis untuk seseorang yang kini bekerja bersamanya. Saat mereka semakin dekat, rahasia di balik surat itu mengubah hubungan keduanya."],
    ["Satu Hari untuk Jatuh Cinta","Dua orang dengan sifat bertolak belakang terpaksa menghabiskan satu hari bersama. Pertengkaran kecil perlahan membuka luka dan harapan yang selama ini mereka sembunyikan."],
    ["Di Balik Senyum Terakhir","Seorang perempuan ceria selalu hadir membantu orang lain, tetapi menyimpan keputusan besar tentang masa depannya. Seorang teman lama mulai menyadari perubahan sikapnya."],
    ["Janji di Ujung Musim","Dua sahabat yang lama terpisah bertemu kembali sebelum salah satunya pindah jauh. Mereka harus menentukan apakah perasaan yang tertunda masih layak diperjuangkan."]
  ],
  "Mystery + Thriller": [
    ["Pintu Kamar Nomor Tujuh","Seorang penjaga gedung menerima pesan dari kamar kosong yang tidak tercatat dalam denah. Setiap petunjuk justru mengarah pada kejadian yang pernah ia lupakan."],
    ["Nama yang Hilang","Seorang jurnalis menemukan nama seseorang terhapus dari seluruh arsip kota. Ketika ia menyelidiki lebih jauh, orang-orang terdekatnya mulai menyangkal bahwa sosok itu pernah ada."],
    ["Rekaman Pukul Dua","Sebuah rekaman keamanan memperlihatkan seseorang memasuki rumah yang terkunci dari dalam. Pemilik rumah mengenali sosok itu sebagai dirinya sendiri."],
    ["Saksi Terakhir","Seorang saksi kecelakaan menerima foto baru yang membuktikan bahwa korban mungkin masih hidup. Ia harus mengungkap kebenaran sebelum bukti terakhir menghilang."]
  ],
  "Action": [
    ["Operasi: Menit Terakhir","Seorang kurir biasa tanpa sengaja membawa perangkat yang diburu kelompok berbahaya. Dengan bantuan orang asing, ia harus mengantarkannya ke tempat aman."],
    ["Kejaran Tanpa Nama","Seorang mantan atlet menjadi target setelah menyaksikan transaksi rahasia. Kemampuan lamanya menjadi satu-satunya cara untuk keluar dari kota."],
    ["Kode Merah di Kota Tua","Gangguan sistem melumpuhkan pusat kota dan memicu kekacauan. Sekelompok kecil orang harus menembus zona berbahaya untuk menghentikan sumbernya."],
    ["Satu Kesempatan","Seorang penyelamat menerima misi untuk mengevakuasi seseorang dari gedung yang terkunci. Namun targetnya ternyata menyimpan alasan untuk tidak pergi."]
  ],
  "Fantasy": [
    ["Peta Menuju Langit Kedua","Seorang pembuat peta menemukan wilayah yang hanya muncul saat gerhana. Perjalanannya membuka rahasia tentang asal-usul dunia dan kekuatan dalam dirinya."],
    ["Penjaga Api Terakhir","Di kerajaan yang kehilangan cahaya, seorang pemuda menemukan api kuno yang dianggap telah padam. Ia harus memilih antara menyelamatkan kerajaan atau keluarganya."],
    ["Toko Barang Ajaib","Seorang penjaga toko mewarisi benda-benda yang menyimpan kenangan pemiliknya. Satu benda membawa pesan yang dapat mengubah masa depan kota."],
    ["Gerbang di Hutan Sunyi","Dua sahabat menemukan gerbang menuju dunia lain di tengah hutan. Untuk pulang, mereka harus menyelesaikan janji yang telah dilupakan selama ratusan tahun."]
  ],
  "Horror": [
    ["Jangan Menoleh ke Cermin","Seorang penghuni apartemen menyadari pantulan di cerminnya selalu bergerak sedikit lebih lambat. Keanehan itu semakin nyata setiap malam."],
    ["Rumah yang Menyebut Nama","Sebuah keluarga pindah ke rumah tua yang selalu terdengar memanggil nama salah satu penghuninya. Suara itu mengetahui rahasia yang tidak pernah diceritakan."],
    ["Lift ke Lantai Kosong","Seorang pekerja pulang larut malam dan mendapati lift berhenti di lantai yang tidak ada. Pintu yang terbuka memperlihatkan tempat yang terasa sangat dikenalnya."],
    ["Foto Keluarga Terakhir","Sebuah foto lama berubah setiap kali dilihat, menampilkan sosok asing yang semakin dekat dengan kamera. Pemilik foto mulai kehilangan ingatan tentang keluarganya."]
  ],
  "Science Fiction": [
    ["Pesan dari Hari Esok","Seorang teknisi menerima pesan suara dari dirinya sendiri pada masa depan. Pesan itu memperingatkan sebuah keputusan kecil yang akan mengubah kehidupan banyak orang."],
    ["Kota Tanpa Mimpi","Di masa depan, mimpi manusia direkam dan disimpan sebagai data. Seorang analis menemukan satu mimpi yang tidak pernah dimiliki siapa pun."],
    ["Protokol Kehidupan Kedua","Sebuah eksperimen pemulihan memori berhasil, tetapi subjeknya mengingat kehidupan orang lain. Tim peneliti harus mencari tahu siapa pemilik ingatan tersebut."],
    ["Sinyal dari Bumi Lama","Koloni luar angkasa menerima sinyal dari Bumi yang seharusnya telah ditinggalkan. Seorang pilot menemukan bahwa pesan itu ditujukan khusus kepadanya."]
  ],
  "Dokumenter": [
    ["Cerita di Balik Kota","Sebuah perjalanan merekam kehidupan orang-orang biasa yang menjaga tradisi dan perubahan di lingkungan mereka."],
    ["Satu Hari, Banyak Perjuangan","Kamera mengikuti rutinitas beberapa pekerja dan memperlihatkan usaha yang sering tidak terlihat dalam kehidupan sehari-hari."],
    ["Warisan yang Bertahan","Sebuah dokumenter menelusuri keterampilan keluarga yang diwariskan lintas generasi dan tantangan untuk mempertahankannya."],
    ["Dari Ide Menjadi Karya","Perjalanan kreator lokal membangun karya dari keterbatasan alat, proses percobaan, hingga hasil akhir."]
  ],
  "Lainnya": [
    ["Kesempatan Kedua","Sebuah keputusan sederhana mempertemukan beberapa orang dengan masa lalu yang belum selesai. Mereka harus menentukan arah baru sebelum kesempatan itu hilang."],
    ["Di Persimpangan","Ketika rencana hidup berubah mendadak, seorang tokoh menemukan tujuan yang tidak pernah ia bayangkan sebelumnya."],
    ["Rahasia di Balik Hari Biasa","Rutinitas sebuah kelompok berubah setelah sebuah penemuan kecil membuka persoalan yang lebih besar."],
    ["Langkah Pertama","Seseorang memulai perjalanan baru dengan bekal terbatas dan menghadapi pilihan yang menguji keberanian serta keyakinannya."]
  ]
};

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
  const [showSceneForm, setShowSceneForm] = useState(false);
  const [sceneForm, setSceneForm] = useState(blankScene);
  const [editingSceneId, setEditingSceneId] = useState(null);
  const [activeSceneId, setActiveSceneId] = useState(null);
  const [showShotForm, setShowShotForm] = useState(false);
  const [shotForm, setShotForm] = useState(blankShot);
  const [editingShotId, setEditingShotId] = useState(null);
  const [assetForm, setAssetForm] = useState({title:"",category:"Referensi karakter",sceneId:"",shotId:"",notes:""});
  const [assetFile, setAssetFile] = useState(null);
  const [assetPreview, setAssetPreview] = useState("");
  const [audioForm,setAudioForm]=useState({title:"",category:"Voice-over",sceneId:"",shotId:"",start:"00:00",duration:"",notes:""});
  const [audioFile,setAudioFile]=useState(null);
  const [audioPreview,setAudioPreview]=useState("");
  const [voiceoverText,setVoiceoverText]=useState("");
  const [voiceCharacterId,setVoiceCharacterId]=useState("");
  const [voiceEmotion,setVoiceEmotion]=useState("Natural");
  const [voiceRate,setVoiceRate]=useState(0.92);
  const [voicePitch,setVoicePitch]=useState(1);
  const [ttsVoices,setTtsVoices]=useState([]);
  const [selectedTtsVoice,setSelectedTtsVoice]=useState("");
  const [ttsSupported,setTtsSupported]=useState(false);

  const [continuityShotId,setContinuityShotId]=useState("");
  const [continuityDraft,setContinuityDraft]=useState({characterState:"",costume:"",props:"",position:"",lighting:"",time:"",notes:"",reviewed:false});
  const importRef = useRef(null);

  async function refresh() { const all = await getProjects(); setProjects(all); if (activeProject) setActiveProject(all.find(p=>p.id===activeProject.id) || null); }
  useEffect(() => { refresh().catch(() => setNotice("Database lokal tidak dapat dibuka pada browser ini.")); }, []);
  useEffect(()=>{
    const supported=typeof window!=="undefined" && "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
    setTtsSupported(!!supported);
    if(!supported)return;
    const load=()=>setTtsVoices(window.speechSynthesis.getVoices());
    load();window.speechSynthesis.onvoiceschanged=load;
    return ()=>{window.speechSynthesis.onvoiceschanged=null;window.speechSynthesis.cancel();};
  },[]);
  useEffect(()=>{if(activeProject){setVoiceoverText(activeProject.voiceoverText||"");setVoiceCharacterId(activeProject.characters?.[0]?.id||"");}},[activeProject?.id]);


  const filtered = useMemo(() => projects.filter(p => `${p.title} ${p.genre}`.toLowerCase().includes(query.toLowerCase())), [projects]);

  function generateProjectIdea() {
    const pool=storyIdeaBank[form.genre] || storyIdeaBank["Lainnya"];
    const used=new Set(projects.map(p=>p.title).concat(form.title||[]));
    const available=pool.filter(item=>!used.has(item[0]));
    const choices=available.length?available:pool;
    const idea=choices[Math.floor(Math.random()*choices.length)];
    setForm(current=>({...current,title:idea[0],synopsis:idea[1]}));
  }

  function openNewProject() {
    setForm(current=>({...blank,genre:current.genre||blank.genre}));
    setModal(true);
    const pool=storyIdeaBank[form.genre] || storyIdeaBank["Lainnya"];
    const idea=pool[Math.floor(Math.random()*pool.length)];
    setForm(current=>({...blank,genre:current.genre||blank.genre,title:idea[0],synopsis:idea[1]}));
  }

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

  async function saveScene(e) {
    e.preventDefault(); if(!activeProject || !sceneForm.title.trim()) return;
    const scenes=[...(activeProject.scenes||[])];
    const old=scenes.find(x=>x.id===editingSceneId);
    const item={...sceneForm,id:editingSceneId||("SCN-"+Date.now().toString(36).toUpperCase()),shots:old?.shots||[],updatedAt:Date.now()};
    const i=scenes.findIndex(x=>x.id===item.id); if(i>=0) scenes[i]=item; else scenes.push(item);
    const updated={...activeProject,scenes,updatedAt:Date.now()}; await saveProject(updated); setActiveProject(updated); await refresh();
    setSceneForm(blankScene); setEditingSceneId(null); setShowSceneForm(false); setNotice("Scene berhasil disimpan.");
  }
  async function deleteScene(scene) {
    if(!confirm("Hapus scene "+scene.title+" beserta seluruh shot-nya?")) return;
    const updated={...activeProject,scenes:(activeProject.scenes||[]).filter(x=>x.id!==scene.id),updatedAt:Date.now()}; await saveProject(updated); setActiveProject(updated); await refresh(); setNotice("Scene dan shot di dalamnya dihapus.");
  }
  async function saveShot(e) {
    e.preventDefault(); if(!activeProject || !activeSceneId || !shotForm.title.trim()) return;
    const scenes=(activeProject.scenes||[]).map(scene=>{ if(scene.id!==activeSceneId) return scene; const shots=[...(scene.shots||[])]; const item={...shotForm,id:editingShotId||("SHT-"+Date.now().toString(36).toUpperCase()),updatedAt:Date.now()}; const i=shots.findIndex(x=>x.id===item.id); if(i>=0) shots[i]=item; else shots.push(item); return {...scene,shots}; });
    const updated={...activeProject,scenes,updatedAt:Date.now()}; await saveProject(updated); setActiveProject(updated); await refresh(); setShotForm(blankShot); setEditingShotId(null); setShowShotForm(false); setNotice("Shot berhasil disimpan.");
  }
  async function deleteShot(scene, shot) {
    if(!confirm("Hapus shot "+shot.title+"?")) return;
    const scenes=(activeProject.scenes||[]).map(x=>x.id===scene.id?{...x,shots:(x.shots||[]).filter(y=>y.id!==shot.id)}:x); const updated={...activeProject,scenes,updatedAt:Date.now()}; await saveProject(updated); setActiveProject(updated); await refresh(); setNotice("Shot dihapus.");
  }

  function shotSeconds(shot) {
    const match=String(shot.duration||"").match(/\d+(?:[.,]\d+)?/);
    return match ? Number(match[0].replace(",",".")) : 0;
  }
  async function moveTimelineShot(sceneId, shotId, direction) {
    const scenes=(activeProject.scenes||[]).map(scene=>{
      if(scene.id!==sceneId) return scene;
      const shots=[...(scene.shots||[])]; const index=shots.findIndex(shot=>shot.id===shotId); const target=index+direction;
      if(index<0||target<0||target>=shots.length) return scene;
      [shots[index],shots[target]]=[shots[target],shots[index]];
      return {...scene,shots};
    });
    const updated={...activeProject,scenes,updatedAt:Date.now()};
    await saveProject(updated);setActiveProject(updated);await refresh();setNotice("Urutan shot pada timeline diperbarui.");
  }
  function exportTimeline() {
    const rows=[["Scene","Urutan","Shot","Durasi","Framing","Aksi","Dialog"]];
    (activeProject.scenes||[]).forEach(scene=>(scene.shots||[]).forEach((shot,index)=>rows.push([scene.title,index+1,shot.title,shot.duration,shot.framing,shot.action,shot.dialogue])));
    const csv=rows.map(row=>row.map(value=>'"'+String(value||"").replace(/"/g,'""')+'"').join(",")).join("\\n");
    const blob=new Blob(["\\uFEFF"+csv],{type:"text/csv;charset=utf-8"});
    const url=URL.createObjectURL(blob);const link=document.createElement("a");link.href=url;link.download="rikypee-timeline-"+(activeProject.title||"project").toLowerCase().replace(/[^a-z0-9]+/g,"-")+".csv";link.click();URL.revokeObjectURL(url);
    setNotice("Daftar timeline berhasil diekspor ke CSV.");
  }
  function runProductionValidation() {
    const chars=activeProject.characters||[], locations=activeProject.locations||[], scenes=activeProject.scenes||[], assets=activeProject.assets||[], audio=activeProject.audioTracks||[];
    const issues=[];
    const add=(severity,area,message)=>issues.push({severity,area,message});
    const checkIds=(items,area)=>{const seen=new Set();items.forEach(item=>{if(!item.id)add("error",area,"Data "+(item.name||item.title||"tanpa nama")+" tidak memiliki ID.");else if(seen.has(item.id))add("error",area,"ID duplikat terdeteksi: "+item.id);else seen.add(item.id);});};
    checkIds(chars,"Karakter");checkIds(locations,"Environment");checkIds(scenes,"Scene");
    scenes.forEach(scene=>{
      const shots=scene.shots||[];checkIds(shots,"Shot pada "+(scene.title||"scene"));
      shots.forEach(shot=>{
        if(!String(shot.title||"").trim())add("error","Shot","Ada shot tanpa judul pada "+(scene.title||"scene tanpa nama")+".");
        if(!String(shot.action||"").trim())add("warning","Shot",'Shot "'+(shot.title||"tanpa judul")+'" belum memiliki deskripsi aksi.');
        if(!String(shot.framing||"").trim())add("warning","Shot",'Shot "'+(shot.title||"tanpa judul")+'" belum memiliki framing.');
        const duration=String(shot.duration||"").match(/\\d+(?:[.,]\\d+)?/);
        if(!duration||!(Number(duration[0].replace(",","."))>0))add("warning","Shot",'Durasi shot "'+(shot.title||"tanpa judul")+'" belum valid.');
      });
      if(scene.locationId&&!locations.some(location=>location.id===scene.locationId))add("error","Referensi lokasi",'Scene "'+scene.title+'" terhubung ke lokasi yang sudah tidak ada.');
      if(!scene.locationId)add("warning","Referensi lokasi",'Scene "'+(scene.title||"tanpa judul")+'" belum dihubungkan ke environment.');
    });
    chars.forEach(character=>["name","face","hair","outfit"].forEach(field=>{if(!String(character[field]||"").trim())add("warning","Identitas karakter",'Karakter "'+(character.name||"tanpa nama")+'" belum mengisi '+({name:"nama",face:"deskripsi wajah",hair:"rambut",outfit:"kostum"}[field])+'.');}));
    assets.forEach(asset=>{
      if(!asset.dataUrl)add("error","Asset",'File gambar untuk "'+(asset.title||"asset tanpa nama")+'" tidak ditemukan di data lokal.');
      if(asset.sceneId&&!scenes.some(scene=>scene.id===asset.sceneId))add("warning","Referensi asset",'Asset "'+asset.title+'" merujuk scene yang tidak ditemukan.');
      if(asset.shotId&&!scenes.some(scene=>(scene.shots||[]).some(shot=>shot.id===asset.shotId)))add("warning","Referensi asset",'Asset "'+asset.title+'" merujuk shot yang tidak ditemukan.');
    });
    audio.forEach(track=>{
      if(!track.dataUrl)add("error","Audio",'File audio untuk "'+(track.title||"audio tanpa nama")+'" tidak ditemukan di data lokal.');
      if(track.sceneId&&!scenes.some(scene=>scene.id===track.sceneId))add("warning","Referensi audio",'Audio "'+track.title+'" merujuk scene yang tidak ditemukan.');
      if(track.shotId&&!scenes.some(scene=>(scene.shots||[]).some(shot=>shot.id===track.shotId)))add("warning","Referensi audio",'Audio "'+track.title+'" merujuk shot yang tidak ditemukan.');
    });
    if(!chars.length)add("warning","Kelengkapan","Belum ada profil karakter.");
    if(!locations.length)add("warning","Kelengkapan","Belum ada environment.");
    if(!scenes.length)add("warning","Kelengkapan","Belum ada scene.");
    if(!scenes.some(scene=>(scene.shots||[]).length))add("warning","Kelengkapan","Belum ada shot yang dapat divalidasi.");
    return issues;
  }
  function exportValidationReport(issues) {
    const lines=["RIKYPEE FILM STUDIO — AUTOMATED VALIDATION REPORT","Proyek: "+activeProject.title,"Tanggal: "+new Date().toLocaleString("id-ID"),"Total temuan: "+issues.length,"Error: "+issues.filter(x=>x.severity==="error").length,"Warning: "+issues.filter(x=>x.severity==="warning").length,"",...issues.map((x,i)=>(i+1)+". ["+x.severity.toUpperCase()+"] "+x.area+" — "+x.message)];
    const blob=new Blob([lines.join("\\n")],{type:"text/plain;charset=utf-8"});const url=URL.createObjectURL(blob);const link=document.createElement("a");link.href=url;link.download="rikypee-validation-report.txt";link.click();URL.revokeObjectURL(url);setNotice("Laporan validasi berhasil diekspor.");
  }

  async function saveContinuity() {
    if(!activeProject || !continuityShotId) return;
    const scenes=(activeProject.scenes||[]).map(scene=>({...scene,shots:(scene.shots||[]).map(shot=>shot.id===continuityShotId?{...shot,continuity:{...continuityDraft,updatedAt:Date.now()}}:shot)}));
    const updated={...activeProject,scenes,updatedAt:Date.now()};
    await saveProject(updated);setActiveProject(updated);await refresh();setNotice("Catatan kontinuitas shot berhasil disimpan.");
  }
  function exportContinuityReport() {
    const lines=["RIKYPEE FILM STUDIO — CONTINUITY REPORT","Proyek: "+activeProject.title,"Tanggal: "+new Date().toLocaleString("id-ID"),""];
    (activeProject.scenes||[]).forEach(scene=>{
      lines.push("SCENE: "+scene.title);
      (scene.shots||[]).forEach((shot,index)=>{
        const c=shot.continuity||{};
        lines.push((index+1)+". "+shot.title+" ["+(c.reviewed?"REVIEWED":"NEEDS REVIEW")+"]");
        ["characterState","costume","props","position","lighting","time","notes"].forEach(key=>lines.push("   "+key+": "+(c[key]||"-")));
      });
      lines.push("");
    });
    const blob=new Blob([lines.join("\\n")],{type:"text/plain;charset=utf-8"});const url=URL.createObjectURL(blob);const link=document.createElement("a");link.href=url;link.download="rikypee-continuity-report.txt";link.click();URL.revokeObjectURL(url);setNotice("Laporan kontinuitas berhasil diekspor.");
  }
  function continuityWarnings() {
    const warnings=[];
    (activeProject.scenes||[]).forEach(scene=>{
      const shots=scene.shots||[];
      for(let i=1;i<shots.length;i++){
        const prev=shots[i-1].continuity||{}, current=shots[i].continuity||{};
        ["costume","lighting","time"].forEach(field=>{
          const a=String(prev[field]||"").trim().toLowerCase(),b=String(current[field]||"").trim().toLowerCase();
          if(a&&b&&a!==b)warnings.push({scene:scene.title,from:shots[i-1].title,to:shots[i].title,field,message:field+" berubah dari "+prev[field]+" menjadi "+current[field]+"."});
        });
      }
    });
    return warnings;
  }

  function exportFinalReport() {
    const scenes=activeProject.scenes||[];
    const shots=scenes.flatMap(scene=>(scene.shots||[]).map(shot=>({scene,shot})));
    const approved=shots.filter(x=>x.shot.productionStatus==="approved").length;
    const lines=[
      "RIKYPEE FILM STUDIO — FINAL PRODUCTION REPORT",
      "Proyek: "+activeProject.title,
      "Genre: "+activeProject.genre,
      "Durasi target: "+activeProject.duration,
      "Rasio: "+activeProject.ratio,
      "Gaya visual: "+activeProject.visualStyle,
      "Dibuat: "+new Date(activeProject.createdAt||Date.now()).toLocaleString("id-ID"),
      "Diekspor: "+new Date().toLocaleString("id-ID"),
      "",
      "RINGKASAN",
      "Karakter: "+(activeProject.characters||[]).length,
      "Lokasi: "+(activeProject.locations||[]).length,
      "Scene: "+scenes.length,
      "Shot: "+shots.length,
      "Shot disetujui: "+approved,
      "Asset gambar: "+(activeProject.assets||[]).length,
      "Audio track: "+(activeProject.audioTracks||[]).length,
      "",
      "DAFTAR SCENE & SHOT"
    ];
    scenes.forEach((scene,i)=>{
      lines.push("",(i+1)+". "+scene.title+" ["+((activeProject.locations||[]).find(l=>l.id===scene.locationId)?.name||"Lokasi belum dipilih")+"]");
      (scene.shots||[]).forEach((shot,j)=>lines.push("  "+(j+1)+". "+shot.title+" | "+shot.duration+" | "+shot.framing+" | "+(shot.productionStatus||"planned")+" | "+(shot.action||"Tanpa deskripsi aksi")));
    });
    lines.push("","DAFTAR ASSET");
    (activeProject.assets||[]).forEach((item,i)=>lines.push((i+1)+". "+item.title+" | "+item.category+" | "+(item.fileName||"")));
    lines.push("","DAFTAR AUDIO");
    (activeProject.audioTracks||[]).forEach((item,i)=>lines.push((i+1)+". "+item.title+" | "+item.category+" | mulai "+(item.start||"00:00")+" | "+(item.fileName||"")));
    lines.push("","Catatan: laporan ini merangkum data produksi. Ini bukan hasil render video atau validasi kualitas visual otomatis.");
    const blob=new Blob([lines.join("\\n")],{type:"text/plain;charset=utf-8"});
    const url=URL.createObjectURL(blob);const link=document.createElement("a");
    link.href=url;link.download="rikypee-final-report-"+(activeProject.title||"project").toLowerCase().replace(/[^a-z0-9]+/g,"-")+".txt";link.click();URL.revokeObjectURL(url);
    setNotice("Laporan produksi akhir berhasil diekspor.");
  }
  function exportActiveProjectPackage() {
    const payload={app:"RIKYPEE FILM STUDIO",schemaVersion:2,exportedAt:new Date().toISOString(),projects:[activeProject]};
    const blob=new Blob([JSON.stringify(payload,null,2)],{type:"application/json"});
    const url=URL.createObjectURL(blob);const link=document.createElement("a");
    link.href=url;link.download="rikypee-project-"+(activeProject.title||"project").toLowerCase().replace(/[^a-z0-9]+/g,"-")+".json";link.click();URL.revokeObjectURL(url);
    setNotice("Paket proyek aktif berhasil diekspor.");
  }

  function shotPrompt(scene, shot) {
    const loc=(activeProject.locations||[]).find(x=>x.id===scene.locationId);
    const chars=(activeProject.characters||[]).map(c=>c.name+" ("+c.gender+", "+c.age+", wajah: "+c.face+", rambut: "+c.hair+", kostum: "+c.outfit+")").join("; ");
    return "Create a "+activeProject.visualStyle+" cinematic film shot, "+activeProject.ratio+" aspect ratio. Scene: "+scene.title+". Location: "+(loc?loc.name:"unspecified")+". Environment continuity: "+(loc?[loc.architecture,loc.lighting,loc.palette,loc.details].join("; "):"maintain consistent set design")+". Scene time: "+scene.time+". Scene mood: "+scene.mood+". Scene summary: "+scene.summary+". Shot: "+shot.title+". Framing: "+shot.framing+". Camera angle: "+shot.angle+". Camera movement: "+shot.movement+". On-screen action: "+shot.action+". Dialogue: "+shot.dialogue+". Character identity references: "+chars+". Continuity notes: "+scene.continuity+" "+shot.notes+". Realistic anatomy, coherent screen direction, consistent character identity and wardrobe, cinematic composition, motivated lighting, no subtitles, no watermark.";
  }




  async function updateShotProductionStatus(sceneId, shotId, status) {
    const scenes=(activeProject.scenes||[]).map(scene=>scene.id!==sceneId?scene:{...scene,shots:(scene.shots||[]).map(shot=>shot.id!==shotId?shot:{...shot,productionStatus:status,updatedAt:Date.now()})});
    const updated={...activeProject,scenes,updatedAt:Date.now()};
    await saveProject(updated); setActiveProject(updated); await refresh();
    setNotice("Status produksi shot diperbarui.");
  }
  async function updateShotProductionNote(sceneId, shotId, note) {
    const scenes=(activeProject.scenes||[]).map(scene=>scene.id!==sceneId?scene:{...scene,shots:(scene.shots||[]).map(shot=>shot.id!==shotId?shot:{...shot,productionNote:note,updatedAt:Date.now()})});
    const updated={...activeProject,scenes,updatedAt:Date.now()};
    await saveProject(updated); setActiveProject(updated); await refresh();
    setNotice("Catatan produksi tersimpan.");
  }

  async function addAsset(e) {
    e.preventDefault();
    if(!activeProject || !assetFile || !assetForm.title.trim()) return;
    if(assetFile.size > 12*1024*1024) { setNotice("File terlalu besar. Maksimal 12 MB sebelum kompresi."); return; }
    try {
      const dataUrl = await new Promise((resolve,reject)=>{
        const reader=new FileReader(); reader.onload=()=>resolve(reader.result); reader.onerror=()=>reject(new Error("File tidak dapat dibaca.")); reader.readAsDataURL(assetFile);
      });
      const image = await new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>reject(new Error("Format gambar tidak didukung."));img.src=dataUrl;});
      const max=1600, scale=Math.min(1,max/Math.max(image.width,image.height));
      const canvas=document.createElement("canvas");canvas.width=Math.max(1,Math.round(image.width*scale));canvas.height=Math.max(1,Math.round(image.height*scale));
      const ctx=canvas.getContext("2d");ctx.drawImage(image,0,0,canvas.width,canvas.height);
      const optimized=canvas.toDataURL("image/jpeg",0.84);
      const item={id:"AST-"+Date.now().toString(36).toUpperCase(),title:assetForm.title.trim(),category:assetForm.category,sceneId:assetForm.sceneId,shotId:assetForm.shotId,notes:assetForm.notes,dataUrl:optimized,width:canvas.width,height:canvas.height,createdAt:Date.now(),fileName:assetFile.name};
      const updated={...activeProject,assets:[...(activeProject.assets||[]),item],updatedAt:Date.now()};
      await saveProject(updated);setActiveProject(updated);await refresh();setAssetForm({title:"",category:"Referensi karakter",sceneId:"",shotId:"",notes:""});setAssetFile(null);setAssetPreview("");setNotice("Asset berhasil disimpan ke perangkat.");
    } catch(err) { setNotice(err.message||"Gagal menyimpan asset."); }
  }
  async function deleteAsset(asset) {
    if(!confirm('Hapus asset "'+asset.title+'"?')) return;
    const updated={...activeProject,assets:(activeProject.assets||[]).filter(x=>x.id!==asset.id),updatedAt:Date.now()};
    await saveProject(updated);setActiveProject(updated);await refresh();setNotice("Asset dihapus.");
  }
  function assetFileChanged(file) {
    setAssetFile(file||null);
    if(!file){setAssetPreview("");return;}
    const reader=new FileReader();reader.onload=()=>setAssetPreview(reader.result);reader.readAsDataURL(file);
  }

  function audioFileChanged(file) {
    setAudioFile(file||null);
    if(!file){setAudioPreview("");return;}
    const reader=new FileReader();reader.onload=()=>setAudioPreview(reader.result);reader.readAsDataURL(file);
  }
  async function addAudioTrack(e) {
    e.preventDefault();
    if(!activeProject||!audioFile||!audioForm.title.trim()) return;
    if(audioFile.size>20*1024*1024){setNotice("File audio terlalu besar. Maksimal 20 MB per file.");return;}
    try {
      const dataUrl=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(new Error("File audio tidak dapat dibaca."));reader.readAsDataURL(audioFile);});
      const item={...audioForm,id:makeId(),fileName:audioFile.name,mimeType:audioFile.type||"audio/mpeg",size:audioFile.size,dataUrl,createdAt:Date.now()};
      const updated={...activeProject,audioTracks:[...(activeProject.audioTracks||[]),item],updatedAt:Date.now()};
      await saveProject(updated);setActiveProject(updated);await refresh();
      setAudioForm({title:"",category:"Voice-over",sceneId:"",shotId:"",start:"00:00",duration:"",notes:""});setAudioFile(null);setAudioPreview("");setNotice("Audio track berhasil disimpan.");
    } catch(err){setNotice(err.message||"Gagal menyimpan audio.");}
  }

  function buildVoiceoverScript(){
    if(!activeProject)return;
    const chars=activeProject.characters||[];
    const lines=(activeProject.scenes||[]).flatMap(scene=>(scene.shots||[]).map(shot=>{
      const character=chars.find(c=>c.id===shot.characterId)||chars[0];
      const spoken=(shot.dialogue||"").trim();
      const text=spoken || (shot.action||scene.summary||"").trim();
      if(!text)return null;
      return (character?.name?character.name+": ":"") + text;
    }).filter(Boolean));
    const script=lines.join("\n\n");
    if(!script){setNotice("Belum ada dialog atau aksi pada shot untuk menyusun naskah. Isi dialog/aksi terlebih dahulu.");return;}
    setVoiceoverText(script);
    setNotice("Naskah voiceover berhasil disusun dari dialog dan aksi shot. Periksa dan edit sebelum diputar.");
  }
  function previewVoiceover(){
    if(!ttsSupported||!voiceoverText.trim()){setNotice("TTS tidak tersedia atau naskah masih kosong.");return;}
    window.speechSynthesis.cancel();
    const chunks=voiceoverText.split(/\n+/).map(x=>x.trim()).filter(Boolean);
    const chosen=ttsVoices.find(v=>v.name===selectedTtsVoice)||ttsVoices.find(v=>/^id(-|_)/i.test(v.lang))||ttsVoices.find(v=>/^en/i.test(v.lang));
    const character=(activeProject?.characters||[]).find(c=>c.id===voiceCharacterId);
    const gender=(character?.gender||"").toLowerCase();
    const emotionSettings={
      "Natural":{rate:voiceRate,pitch:voicePitch},
      "Romantis":{rate:Math.min(voiceRate,0.88),pitch:Math.min(voicePitch+0.08,1.3)},
      "Sedih":{rate:Math.min(voiceRate,0.82),pitch:Math.max(voicePitch-0.08,0.7)},
      "Tegang":{rate:Math.min(voiceRate+0.08,1.12),pitch:Math.min(voicePitch+0.12,1.35)},
      "Marah":{rate:Math.min(voiceRate+0.12,1.18),pitch:Math.min(voicePitch+0.18,1.4)},
      "Ceria":{rate:Math.min(voiceRate+0.08,1.15),pitch:Math.min(voicePitch+0.2,1.45)},
      "Berbisik":{rate:Math.max(voiceRate-0.12,0.72),pitch:Math.max(voicePitch-0.12,0.7)}
    };
    const settings=emotionSettings[voiceEmotion]||emotionSettings.Natural;
    chunks.forEach((chunk,index)=>{
      const utterance=new SpeechSynthesisUtterance(chunk.replace(/^[^:]{1,40}:\\s*/,""));
      utterance.lang=chosen?.lang||"id-ID";
      if(chosen)utterance.voice=chosen;
      utterance.rate=settings.rate;utterance.pitch=settings.pitch;
      utterance.volume=1;
      if(index===0)utterance.onstart=()=>setNotice("Memutar preview TTS. Suara mengikuti voice yang tersedia di perangkat/browser.");
      window.speechSynthesis.speak(utterance);
    });
  }
  function stopVoiceover(){if(ttsSupported)window.speechSynthesis.cancel();}
  async function saveVoiceoverText(){
    if(!activeProject)return;
    const updated={...activeProject,voiceoverText,voiceoverSettings:{characterId:voiceCharacterId,emotion:voiceEmotion,rate:voiceRate,pitch:voicePitch,voice:selectedTtsVoice},updatedAt:Date.now()};
    await saveProject(updated);setActiveProject(updated);await refresh();setNotice("Naskah dan pengaturan voiceover tersimpan.");
  }
  function downloadVoiceoverScript(){
    if(!voiceoverText.trim()){setNotice("Naskah masih kosong. Susun naskah otomatis terlebih dahulu.");return;}
    const content="RIKYPEE FILM STUDIO — NASKAH VOICEOVER\n"+(activeProject?.title||"Proyek")+
      "\nGenre: "+(activeProject?.genre||"-")+"\n\n"+voiceoverText.trim()+"\n";
    const blob=new Blob(["\\uFEFF"+content],{type:"text/plain;charset=utf-8"});
    const url=URL.createObjectURL(blob);const link=document.createElement("a");
    link.href=url;link.download="voiceover-"+(activeProject?.title||"proyek").toLowerCase().replace(/[^a-z0-9]+/g,"-")+".txt";
    link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
    setNotice("Naskah voiceover berhasil diunduh sebagai file TXT.");
  }
  async function deleteAudioTrack(item) {
    if(!confirm('Hapus audio "'+item.title+'"?')) return;
    const updated={...activeProject,audioTracks:(activeProject.audioTracks||[]).filter(x=>x.id!==item.id),updatedAt:Date.now()};
    await saveProject(updated);setActiveProject(updated);await refresh();setNotice("Audio track dihapus.");
  }

  function runQualityChecks() {
    const chars=activeProject.characters||[], locations=activeProject.locations||[], scenes=activeProject.scenes||[];
    const shots=scenes.flatMap(scene=>(scene.shots||[]).map(shot=>({scene,shot})));
    const checks=[
      {name:"Profil karakter tersedia",ok:chars.length>0,detail:chars.length+" karakter terdaftar"},
      {name:"Detail identitas karakter",ok:chars.length>0&&chars.every(c=>c.name&&c.face&&c.hair&&c.outfit),detail:"Nama, wajah, rambut, dan kostum harus diisi"},
      {name:"Environment tersedia",ok:locations.length>0,detail:locations.length+" lokasi terdaftar"},
      {name:"Detail environment",ok:locations.length>0&&locations.every(l=>l.name&&l.architecture&&l.lighting),detail:"Nama, arsitektur, dan pencahayaan lokasi"},
      {name:"Scene tersedia",ok:scenes.length>0,detail:scenes.length+" scene terdaftar"},
      {name:"Scene terhubung ke lokasi",ok:scenes.length>0&&scenes.every(sc=>locations.some(l=>l.id===sc.locationId)),detail:"Setiap scene harus memakai lokasi terdaftar"},
      {name:"Shot tersedia",ok:shots.length>0,detail:shots.length+" shot terdaftar"},
      {name:"Detail shot",ok:shots.length>0&&shots.every(x=>x.shot.title&&x.shot.action&&x.shot.framing&&x.shot.duration),detail:"Judul, aksi, framing, dan durasi wajib ada"}
    ];
    return checks;
  }

  function buildProductionPrompt(scene, shot) {
    const location=(activeProject.locations||[]).find(x=>x.id===scene.locationId);
    const characters=(activeProject.characters||[]).map(c=>[
      "CHARACTER "+c.name, c.gender, "age "+c.age, "face "+c.face,
      "hair "+c.hair, "body "+c.body, "wardrobe "+c.outfit,
      "personality "+c.personality, "identity details "+c.details
    ].join(", ")).join("\n");
    return [
      "RIKYPEE FILM STUDIO — CINEMATIC SHOT PROMPT",
      "PROJECT: "+activeProject.title,
      "GENRE: "+activeProject.genre,
      "VISUAL STYLE: "+activeProject.visualStyle,
      "ASPECT RATIO: "+activeProject.ratio,
      "SCENE: "+scene.title,
      "SCENE SUMMARY: "+scene.summary,
      "SCENE MOOD: "+scene.mood,
      "TIME: "+scene.time,
      "LOCATION: "+(location?.name||"Not specified"),
      "ENVIRONMENT TYPE: "+(location?.type||"Not specified"),
      "ENVIRONMENT DESIGN: "+(location?.architecture||""),
      "ENVIRONMENT LIGHTING: "+(location?.lighting||""),
      "ENVIRONMENT PALETTE: "+(location?.palette||""),
      "ENVIRONMENT DETAILS: "+(location?.details||""),
      "SHOT: "+shot.title,
      "SHOT SIZE / FRAMING: "+shot.framing,
      "CAMERA ANGLE: "+shot.angle,
      "CAMERA MOVEMENT: "+shot.movement,
      "SHOT DURATION: "+shot.duration,
      "ON-SCREEN ACTION: "+shot.action,
      "DIALOGUE / AUDIO: "+shot.dialogue,
      "CHARACTER IDENTITY REFERENCES:\n"+(characters||"No character profile provided."),
      "CONTINUITY: "+scene.continuity+" "+shot.notes,
      "VISUAL DIRECTION: photorealistic cinematic image, believable anatomy and physics, precise blocking, coherent screen direction, motivated lighting, controlled depth of field, consistent faces and wardrobe, detailed production design.",
      "NEGATIVE: no identity drift, no wardrobe change, no extra people, no duplicate limbs, no distorted hands, no text, no subtitles, no watermark, no logos."
    ].join("\n");
  }
  function exportPromptPack() {
    const scenes=activeProject.scenes||[];
    const prompts=scenes.flatMap((scene,si)=>(scene.shots||[]).map((shot,hi)=>"\n\n========== SCENE "+(si+1)+" / SHOT "+(hi+1)+" ==========\n\n"+buildProductionPrompt(scene,shot)));
    if(!prompts.length){setNotice("Belum ada shot untuk diekspor.");return;}
    const blob=new Blob([prompts.join("\n")],{type:"text/plain;charset=utf-8"});
    const url=URL.createObjectURL(blob); const a=document.createElement("a");
    a.href=url; a.download=(activeProject.title||"film-project").toLowerCase().replace(/[^a-z0-9]+/g,"-")+"-prompt-pack.txt";
    document.body.appendChild(a);a.click();a.remove();URL.revokeObjectURL(url);
    setNotice("Prompt pack berhasil diekspor.");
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
        <AutoProductionStudio project={activeProject} onSave={async(updated)=>{await saveProject(updated);setActiveProject(updated);await refresh();}} onNotice={setNotice}/>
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
        {(activeProject.characters||[]).length ? <div className="character-list">{activeProject.characters.map(c=><article className="character-card" key={c.id}><div className="character-avatar">{c.referenceImage?<img className="reference-image-thumb" src={c.referenceImage} alt={c.name}/>:<UserRound size={25}/>}</div><div className="character-info"><div className="character-kicker">{c.role} · {c.gender} · {c.age}</div><h3>{c.name}</h3><p>{c.face || "Detail wajah belum diisi."}</p></div><div className="character-actions"><button className="icon-btn" onClick={()=>editCharacter(c)} aria-label="Edit karakter"><Pencil size={15}/></button><button className="icon-btn danger-icon" onClick={()=>deleteCharacter(c)} aria-label="Hapus karakter"><Trash2 size={15}/></button></div>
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
          {(activeProject.locations||[]).length ? <div className="character-list">{activeProject.locations.map(l=><article className="character-card" key={l.id}><div className="character-avatar">{l.referenceImage?<img className="reference-image-thumb" src={l.referenceImage} alt={l.name}/>:<MapPin size={23}/>}</div><div className="character-info"><div className="character-kicker">{l.type} · {l.time}</div><h3>{l.name}</h3><p>{l.mood||"Suasana belum ditentukan."}</p></div><div className="character-actions"><button className="icon-btn" onClick={()=>{setLocationForm({...blankLocation,...l});setEditingLocationId(l.id);setShowLocationForm(true);}}><Pencil size={15}/></button><button className="icon-btn danger-icon" onClick={()=>deleteLocation(l)}><Trash2 size={15}/></button></div><div className="prompt-output"><div className="prompt-title"><WandSparkles size={15}/> PROMPT ENVIRONMENT TANPA KARAKTER</div><details open><summary>Background plate · {activeProject.ratio}</summary><p>{locationPrompt(l)}</p><button className="copy-btn" onClick={()=>copyText(locationPrompt(l))}><Copy size={13}/> Salin prompt</button></details></div></article>)}</div> : <div className="empty"><div className="empty-icon"><MapPin size={27}/></div><h3>Belum ada environment</h3><p>Tambahkan lokasi pertama untuk membuat latar adegan yang konsisten dan bebas karakter.</p><button className="secondary-btn" onClick={()=>{setLocationForm(blankLocation);setShowLocationForm(true);}}><Plus size={16}/> Buat environment pertama</button></div>}
        </section>

        <section className="scene-studio" id="scene-shot-builder">
          <div className="module-head"><div><div className="eyebrow">MODULE 03 · SCENE & SHOT BUILDER</div><h2>Scene & Shot Builder</h2><p>Susun adegan, pecah menjadi shot, atur bahasa kamera, lalu hasilkan prompt sinematik per shot.</p></div><div className="module-icon"><Camera size={24}/></div></div>
          <div className="identity-note"><ShieldCheck size={18}/><div><b>Continuity workflow</b><span>Hubungkan scene ke lokasi Environment Studio. Prompt membawa detail lokasi dan identitas karakter proyek agar tiap shot lebih konsisten.</span></div></div>
          <div className="character-toolbar"><div><b>{(activeProject.scenes||[]).length} scene</b><small> · {(activeProject.scenes||[]).reduce((n,x)=>n+(x.shots||[]).length,0)} shot tersimpan</small></div><button className="primary-btn" onClick={()=>{setSceneForm({...blankScene,locationId:(activeProject.locations||[])[0]?.id||""});setEditingSceneId(null);setShowSceneForm(true);}}><Plus size={16}/> Tambah scene</button></div>
          {showSceneForm && <form className="character-form" onSubmit={saveScene}><div className="modal-head"><div><div className="eyebrow">SCENE PROFILE</div><h2>{editingSceneId?"Edit scene":"Scene baru"}</h2></div><button type="button" className="icon-btn" onClick={()=>setShowSceneForm(false)}><X size={18}/></button></div>
            <label>Nama / nomor scene<input required value={sceneForm.title} onChange={e=>setSceneForm({...sceneForm,title:e.target.value})} placeholder="Contoh: Scene 01 — Ruang praktik"/></label>
            <div className="form-row"><label>Lokasi<select value={sceneForm.locationId} onChange={e=>setSceneForm({...sceneForm,locationId:e.target.value})}><option value="">Pilih lokasi (opsional)</option>{(activeProject.locations||[]).map(l=><option key={l.id} value={l.id}>{l.name}</option>)}</select></label><label>Waktu<select value={sceneForm.time} onChange={e=>setSceneForm({...sceneForm,time:e.target.value})}><option>Pagi</option><option>Siang</option><option>Sore</option><option>Malam</option><option>Dini hari</option></select></label></div>
            <label>Ringkasan aksi / kejadian<textarea rows="3" value={sceneForm.summary} onChange={e=>setSceneForm({...sceneForm,summary:e.target.value})} placeholder="Apa yang terjadi dalam adegan ini?"/></label><label>Suasana dramatis<input value={sceneForm.mood} onChange={e=>setSceneForm({...sceneForm,mood:e.target.value})} placeholder="Tegang, intim, misterius..."/></label><label>Catatan kontinuitas<textarea rows="2" value={sceneForm.continuity} onChange={e=>setSceneForm({...sceneForm,continuity:e.target.value})} placeholder="Posisi karakter, properti, arah pandang, kondisi kostum..."/></label>
            <div className="form-actions"><button type="button" className="secondary-btn" onClick={()=>setShowSceneForm(false)}>Batal</button><button type="submit" className="primary-btn"><ShieldCheck size={16}/> Simpan scene</button></div></form>}
          {(activeProject.scenes||[]).length ? <div className="character-list">{activeProject.scenes.map((scene,index)=><article className="character-card" key={scene.id}><div className="character-avatar"><Clapperboard size={23}/></div><div className="character-info"><div className="character-kicker">SCENE {String(index+1).padStart(2,"0")} · {(scene.shots||[]).length} SHOT</div><h3>{scene.title}</h3><p>{scene.summary||"Ringkasan adegan belum diisi."}</p><small>{(activeProject.locations||[]).find(l=>l.id===scene.locationId)?.name||"Lokasi belum dipilih"} · {scene.time}</small></div><div className="character-actions"><button className="icon-btn" onClick={()=>{setSceneForm({...blankScene,...scene});setEditingSceneId(scene.id);setShowSceneForm(true);}} aria-label="Edit scene"><Pencil size={15}/></button><button className="icon-btn danger-icon" onClick={()=>deleteScene(scene)} aria-label="Hapus scene"><Trash2 size={15}/></button></div>
            <div className="prompt-output"><div className="prompt-title"><Camera size={15}/> SHOT LIST</div><div className="character-toolbar"><b>{(scene.shots||[]).length} shot</b><button className="copy-btn" onClick={()=>{setActiveSceneId(scene.id);setShotForm(blankShot);setEditingShotId(null);setShowShotForm(true);}}><Plus size={13}/> Tambah shot</button></div>
              {(scene.shots||[]).map((shot,i)=><details key={shot.id} open={i===0}><summary>{String(i+1).padStart(2,"0")} · {shot.title} — {shot.framing}</summary><p><b>Aksi:</b> {shot.action||"—"}<br/><b>Kamera:</b> {shot.angle} · {shot.movement} · {shot.duration}</p><div className="character-actions"><button className="copy-btn" onClick={()=>{setActiveSceneId(scene.id);setShotForm({...blankShot,...shot});setEditingShotId(shot.id);setShowShotForm(true);}}><Pencil size={13}/> Edit</button><button className="copy-btn" onClick={()=>copyText(shotPrompt(scene,shot))}><Copy size={13}/> Salin prompt</button><button className="copy-btn" onClick={()=>deleteShot(scene,shot)}><Trash2 size={13}/> Hapus</button></div><p>{shotPrompt(scene,shot)}</p></details>)}</div>
          </article>)}</div> : <div className="empty"><div className="empty-icon"><Camera size={27}/></div><h3>Belum ada scene</h3><p>Buat scene pertama, hubungkan ke lokasi, lalu tambahkan shot untuk menyusun urutan visual film.</p><button className="secondary-btn" onClick={()=>{setSceneForm({...blankScene,locationId:(activeProject.locations||[])[0]?.id||""});setShowSceneForm(true);}}><Plus size={16}/> Buat scene pertama</button></div>}
          {showShotForm && <form className="character-form" onSubmit={saveShot}><div className="modal-head"><div><div className="eyebrow">SHOT DESIGN</div><h2>{editingShotId?"Edit shot":"Tambah shot"}</h2></div><button type="button" className="icon-btn" onClick={()=>setShowShotForm(false)}><X size={18}/></button></div>
            <label>Nama shot<input required value={shotForm.title} onChange={e=>setShotForm({...shotForm,title:e.target.value})} placeholder="Contoh: Siwan menoleh ke jendela"/></label>
            <div className="form-row"><label>Framing<select value={shotForm.framing} onChange={e=>setShotForm({...shotForm,framing:e.target.value})}><option>Extreme wide shot</option><option>Wide shot</option><option>Full shot</option><option>Medium shot</option><option>Medium close-up</option><option>Close-up</option><option>Extreme close-up</option><option>Over-the-shoulder</option><option>Insert shot</option></select></label><label>Sudut kamera<select value={shotForm.angle} onChange={e=>setShotForm({...shotForm,angle:e.target.value})}><option>Eye-level</option><option>Low angle</option><option>High angle</option><option>Bird's-eye view</option><option>Worm's-eye view</option><option>Dutch angle</option><option>POV</option></select></label></div>
            <div className="form-row"><label>Gerakan kamera<select value={shotForm.movement} onChange={e=>setShotForm({...shotForm,movement:e.target.value})}><option>Static</option><option>Slow push-in</option><option>Pull-back</option><option>Pan left</option><option>Pan right</option><option>Tilt up</option><option>Tilt down</option><option>Tracking</option><option>Handheld subtle</option><option>Dolly</option><option>Crane</option></select></label><label>Durasi<select value={shotForm.duration} onChange={e=>setShotForm({...shotForm,duration:e.target.value})}><option>2 detik</option><option>3 detik</option><option>5 detik</option><option>7 detik</option><option>10 detik</option><option>15 detik</option></select></label></div>
            <label>Aksi visual<textarea rows="3" value={shotForm.action} onChange={e=>setShotForm({...shotForm,action:e.target.value})} placeholder="Gerakan karakter, ekspresi, interaksi dengan properti, blocking..."/></label><label>Dialog / suara<textarea rows="2" value={shotForm.dialogue} onChange={e=>setShotForm({...shotForm,dialogue:e.target.value})} placeholder="Dialog, voice-over, atau tanpa dialog..."/></label><label>Catatan shot<textarea rows="2" value={shotForm.notes} onChange={e=>setShotForm({...shotForm,notes:e.target.value})} placeholder="Fokus, depth of field, screen direction, transisi..."/></label>
            <div className="form-actions"><button type="button" className="secondary-btn" onClick={()=>setShowShotForm(false)}>Batal</button><button type="submit" className="primary-btn"><ShieldCheck size={16}/> Simpan shot</button></div></form>}
        </section>

        <section className="prompt-engine" id="prompt-engine">
          <div className="module-head"><div><div className="eyebrow">MODULE 04 · PROMPT ENGINE</div><h2>Prompt Engine</h2><p>Konsol produksi prompt terpusat. Gabungkan profil karakter, lokasi, scene, dan shot menjadi prompt siap digunakan di generator visual pilihanmu.</p></div><div className="module-icon"><FileText size={24}/></div></div>
          <div className="identity-note"><ShieldCheck size={18}/><div><b>Prompt consistency layer</b><span>Prompt menggabungkan data proyek dan detail continuity. Gunakan referensi gambar karakter dan environment saat menjalankan generator untuk menjaga konsistensi visual.</span></div></div>
          <div className="character-toolbar"><div><b>{(activeProject.scenes||[]).length} scene · {(activeProject.scenes||[]).reduce((n,x)=>n+(x.shots||[]).length,0)} shot</b><small> Prompt siap dirakit</small></div><button className="primary-btn" onClick={exportPromptPack}><Download size={16}/> Ekspor semua prompt</button></div>
          {(activeProject.scenes||[]).filter(scene=>(scene.shots||[]).length>0).length>0 ? <div className="character-list">{activeProject.scenes.filter(scene=>(scene.shots||[]).length>0).map((scene,si)=><article className="character-card" key={scene.id}><div className="character-avatar"><FileText size={23}/></div><div className="character-info"><div className="character-kicker">SCENE {String(si+1).padStart(2,"0")} · {(scene.shots||[]).length} PROMPT</div><h3>{scene.title}</h3><p>{scene.summary||"Ringkasan scene belum tersedia."}</p></div><div className="prompt-output">{scene.shots.map((shot,hi)=><details key={shot.id}><summary>SHOT {String(hi+1).padStart(2,"0")} · {shot.title}</summary><p>{buildProductionPrompt(scene,shot)}</p><button className="copy-btn" onClick={()=>copyText(buildProductionPrompt(scene,shot))}><Copy size={13}/> Salin prompt lengkap</button></details>)}</div></article>)}</div> : <div className="empty"><div className="empty-icon"><FileText size={27}/></div><h3>Prompt belum tersedia</h3><p>Buat scene dan tambahkan minimal satu shot di Scene & Shot Builder. Prompt akan dirakit otomatis di sini.</p><button className="secondary-btn" onClick={()=>document.getElementById("scene-shot-builder")?.scrollIntoView({behavior:"smooth"})}><Camera size={16}/> Buka Scene & Shot Builder</button></div>}
        </section>


        <section className="production-workspace" id="production-workspace">
          <div className="module-head"><div><div className="eyebrow">MODULE 06 · PRODUCTION WORKSPACE</div><h2>Production Tracker</h2><p>Pantau progres setiap shot dari perencanaan hingga persetujuan akhir.</p></div><div className="module-icon"><Clapperboard size={24}/></div></div>
          {(() => {
            const shots=(activeProject.scenes||[]).flatMap(scene=>(scene.shots||[]).map(shot=>({scene,shot})));
            const stages=[{id:"planned",label:"Direncanakan"},{id:"prompt-ready",label:"Prompt siap"},{id:"generated",label:"Visual dibuat"},{id:"approved",label:"Disetujui"},{id:"revision",label:"Perlu revisi"}];
            const count=id=>shots.filter(x=>(x.shot.productionStatus||"planned")===id).length;
            const done=count("approved");
            return <>
              <div className="production-summary"><div><span>PROGRES DISETUJUI</span><strong>{shots.length?Math.round(done/shots.length*100):0}%</strong><div className="progress-track"><i style={{width:(shots.length?done/shots.length*100:0)+"%"}}/></div><small>{done} dari {shots.length} shot disetujui</small></div><div className="production-stage-grid">{stages.map(stage=><div className="production-stage" key={stage.id}><strong>{count(stage.id)}</strong><span>{stage.label}</span></div>)}</div></div>
              {shots.length ? <div className="production-shot-list">{shots.map(({scene,shot},index)=><article className="production-shot" key={shot.id}><div className="production-shot-top"><div><div className="character-kicker">{scene.title} · SHOT {String(index+1).padStart(2,"0")}</div><h3>{shot.title}</h3><p>{shot.framing} · {shot.duration}</p></div><span className={"production-status status-"+(shot.productionStatus||"planned")}>{stages.find(s=>s.id===(shot.productionStatus||"planned"))?.label||"Direncanakan"}</span></div><label>Status produksi<select value={shot.productionStatus||"planned"} onChange={e=>updateShotProductionStatus(scene.id,shot.id,e.target.value)}>{stages.map(s=><option key={s.id} value={s.id}>{s.label}</option>)}</select></label><label>Catatan / revisi<textarea rows="2" defaultValue={shot.productionNote||""} key={shot.id+"-"+(shot.productionNote||"")} placeholder="Contoh: perbaiki ekspresi, samakan kostum dengan reference..." onBlur={e=>{if(e.target.value!==(shot.productionNote||"")) updateShotProductionNote(scene.id,shot.id,e.target.value);}}/></label></article>)}</div> : <div className="empty"><div className="empty-icon"><Clapperboard size={27}/></div><h3>Belum ada shot untuk dilacak</h3><p>Tambahkan scene dan shot terlebih dahulu. Semua shot akan muncul otomatis di Production Tracker.</p><button className="secondary-btn" onClick={()=>document.getElementById("scene-shot-builder")?.scrollIntoView({behavior:"smooth"})}><Camera size={16}/> Buka Scene & Shot Builder</button></div>}
            </>;
          })()}
        </section>

        <section className="asset-library" id="asset-library">
          <div className="module-head"><div><div className="eyebrow">MODULE 07 · ASSET LIBRARY</div><h2>Asset Library</h2><p>Kumpulkan referensi karakter, environment, properti, dan hasil visual shot dalam satu proyek.</p></div><div className="module-icon"><Package size={24}/></div></div>
          <div className="identity-note"><ShieldCheck size={18}/><div><b>Local asset storage</b><span>Gambar dikompresi ke JPEG maksimal 1600 px dan disimpan bersama data proyek di browser perangkat ini. Backup JSON ikut membawa asset; file besar dapat memenuhi kuota penyimpanan browser.</span></div></div>
          <form className="character-form" onSubmit={addAsset}>
            <div className="modal-head"><div><div className="eyebrow">ADD PRODUCTION ASSET</div><h2>Tambah asset gambar</h2></div><ImagePlus size={22}/></div>
            <label>Nama asset<input required maxLength="100" value={assetForm.title} onChange={e=>setAssetForm({...assetForm,title:e.target.value})} placeholder="Contoh: Siwan — referensi wajah depan"/></label>
            <div className="form-row"><label>Kategori<select value={assetForm.category} onChange={e=>setAssetForm({...assetForm,category:e.target.value})}><option>Referensi karakter</option><option>Environment</option><option>Properti</option><option>Hasil shot</option><option>Lainnya</option></select></label><label>Scene terkait<select value={assetForm.sceneId} onChange={e=>setAssetForm({...assetForm,sceneId:e.target.value,shotId:""})}><option value="">Tidak terkait</option>{(activeProject.scenes||[]).map(sc=><option key={sc.id} value={sc.id}>{sc.title}</option>)}</select></label></div>
            <label>Shot terkait (opsional)<select value={assetForm.shotId} onChange={e=>setAssetForm({...assetForm,shotId:e.target.value})}><option value="">Tidak terkait</option>{(activeProject.scenes||[]).filter(sc=>!assetForm.sceneId||sc.id===assetForm.sceneId).flatMap(sc=>(sc.shots||[]).map(sh=><option key={sh.id} value={sh.id}>{sc.title} — {sh.title}</option>))}</select></label>
            <label>File gambar<input required type="file" accept="image/*" onChange={e=>assetFileChanged(e.target.files?.[0])}/></label>
            {assetPreview&&<img className="asset-upload-preview" src={assetPreview} alt="Pratinjau asset yang akan disimpan"/>}
            <label>Catatan<textarea rows="2" value={assetForm.notes} onChange={e=>setAssetForm({...assetForm,notes:e.target.value})} placeholder="Versi, detail kontinuitas, atau instruksi penggunaan..."/></label>
            <button className="primary-btn submit-btn" type="submit" disabled={!assetFile}><ImagePlus size={16}/> Simpan asset</button>
          </form>
          {(activeProject.assets||[]).length ? <div className="asset-grid">{activeProject.assets.map(asset=><article className="asset-card" key={asset.id}><img src={asset.dataUrl} alt={asset.title}/><div className="asset-card-info"><span>{asset.category}</span><h3>{asset.title}</h3><p>{asset.notes||"Tidak ada catatan."}</p><small>{asset.width} × {asset.height} px</small><button className="copy-btn" onClick={()=>deleteAsset(asset)}><Trash2 size={13}/> Hapus asset</button></div></article>)}</div> : <div className="empty"><div className="empty-icon"><ImageIcon size={27}/></div><h3>Belum ada asset</h3><p>Unggah gambar referensi pertama untuk membangun pustaka visual proyek.</p></div>}
        </section>


        <section className="timeline-studio" id="timeline-studio">
          <div className="module-head"><div><div className="eyebrow">MODULE 08 · EDITING & TIMELINE</div><h2>Editing & Timeline Studio</h2><p>Susun urutan shot, pantau estimasi durasi, dan ekspor daftar edit untuk tahap penyuntingan.</p></div><div className="module-icon"><Scissors size={24}/></div></div>
          <div className="identity-note"><Clock3 size={18}/><div><b>Timeline assembly plan</b><span>Timeline ini mengatur urutan shot dan estimasi durasi berdasarkan data scene. Ini bukan editor video atau renderer; penyuntingan final dilakukan di aplikasi editing.</span></div></div>
          {(() => {
            const scenes=activeProject.scenes||[];
            const allShots=scenes.flatMap(scene=>(scene.shots||[]).map(shot=>({scene,shot})));
            const total=allShots.reduce((sum,item)=>sum+shotSeconds(item.shot),0);
            const formatTime=value=>{const min=Math.floor(value/60);const sec=Math.round(value%60);return min?min+"m "+String(sec).padStart(2,"0")+"s":sec+" detik";};
            return <>
              <div className="timeline-summary"><div><span>TOTAL ESTIMASI DURASI</span><strong>{formatTime(total)}</strong><small>{allShots.length} shot · {scenes.length} scene</small></div><button className="secondary-btn" onClick={exportTimeline}><Download size={15}/> Ekspor CSV</button></div>
              {scenes.some(scene=>(scene.shots||[]).length) ? <div className="timeline-scenes">{scenes.filter(scene=>(scene.shots||[]).length).map((scene,sceneIndex)=><article className="timeline-scene" key={scene.id}><div className="timeline-scene-head"><div><span>SCENE {String(sceneIndex+1).padStart(2,"0")}</span><h3>{scene.title}</h3></div><small>{(scene.shots||[]).length} shot · {formatTime((scene.shots||[]).reduce((sum,shot)=>sum+shotSeconds(shot),0))}</small></div><div className="timeline-track">{scene.shots.map((shot,index)=>{const seconds=shotSeconds(shot);return <div className="timeline-item" key={shot.id}><div className="timeline-bar" style={{flexGrow:Math.max(1,seconds),flexBasis:0}}><b>{String(index+1).padStart(2,"0")}</b><span>{shot.title}</span><small>{shot.duration||"Durasi belum diisi"}</small></div><div className="timeline-controls"><button className="icon-btn" disabled={index===0} aria-label="Geser shot ke atas" onClick={()=>moveTimelineShot(scene.id,shot.id,-1)}><ArrowUp size={15}/></button><button className="icon-btn" disabled={index===scene.shots.length-1} aria-label="Geser shot ke bawah" onClick={()=>moveTimelineShot(scene.id,shot.id,1)}><ArrowDown size={15}/></button></div></div>;})}</div></article>)}</div> : <div className="empty"><div className="empty-icon"><Scissors size={27}/></div><h3>Timeline masih kosong</h3><p>Buat scene dan shot terlebih dahulu. Susunan shot akan tampil di sini secara otomatis.</p><button className="secondary-btn" onClick={()=>document.getElementById("scene-shot-builder")?.scrollIntoView({behavior:"smooth"})}><Camera size={16}/> Buka Scene & Shot Builder</button></div>}
            </>;
          })()}
        </section>


        <section className="audio-studio" id="audio-studio"><div className="voiceover-panel">
            <div className="modal-head"><div><div className="eyebrow">FREE DEVICE TTS</div><h2><Mic2 size={18}/> Auto Voiceover</h2></div><span className="tts-free-tag">GRATIS</span></div>
            <p className="voiceover-help">Susun naskah dari dialog/aksi shot, pilih karakter dan emosi, lalu dengarkan preview dengan suara TTS yang tersedia di Android/browser.</p>
            <div className="form-row">
              <label>Karakter<select value={voiceCharacterId} onChange={e=>setVoiceCharacterId(e.target.value)}><option value="">Narator / default</option>{(activeProject.characters||[]).map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
              <label>Emosi<select value={voiceEmotion} onChange={e=>setVoiceEmotion(e.target.value)}>{["Natural","Romantis","Sedih","Tegang","Marah","Ceria","Berbisik"].map(x=><option key={x}>{x}</option>)}</select></label>
            </div>
            <label>Voice perangkat<select value={selectedTtsVoice} onChange={e=>setSelectedTtsVoice(e.target.value)}><option value="">Otomatis — Bahasa Indonesia jika tersedia</option>{ttsVoices.map(v=><option key={v.name} value={v.name}>{v.name} ({v.lang})</option>)}</select></label>
            <div className="form-row">
              <label>Tempo <strong>{Number(voiceRate).toFixed(2)}×</strong><input type="range" min="0.7" max="1.2" step="0.05" value={voiceRate} onChange={e=>setVoiceRate(Number(e.target.value))}/></label>
              <label>Pitch <strong>{Number(voicePitch).toFixed(2)}</strong><input type="range" min="0.7" max="1.4" step="0.05" value={voicePitch} onChange={e=>setVoicePitch(Number(e.target.value))}/></label>
            </div>
            <label>Naskah voiceover<textarea rows="7" value={voiceoverText} onChange={e=>setVoiceoverText(e.target.value)} placeholder="Klik Susun Naskah Otomatis atau tulis dialog di sini..."/></label>
            <div className="voiceover-actions">
              <button type="button" className="secondary-btn" onClick={buildVoiceoverScript}><WandSparkles size={15}/> Susun naskah otomatis</button>
              <button type="button" className="primary-btn" onClick={previewVoiceover} disabled={!ttsSupported||!voiceoverText.trim()}><Mic2 size={15}/> Preview suara</button>
              <button type="button" className="secondary-btn" onClick={stopVoiceover}>Stop</button>
              <button type="button" className="secondary-btn" onClick={saveVoiceoverText}>Simpan naskah</button>\n              <button type="button" className="secondary-btn" onClick={downloadVoiceoverScript} disabled={!voiceoverText.trim()}><Download size={15}/> Unduh TXT</button>
            </div>
            {!ttsSupported&&<div className="identity-note">Browser ini tidak menyediakan Web Speech TTS. Coba Chrome Android terbaru.</div>}
            <small className="voiceover-disclaimer">TTS gratis memakai mesin suara perangkat/browser, bukan voice cloning. Kualitas, pilihan suara, dan bahasa bergantung pada Android/browser. Preview ini belum menjadi file MP3/WAV dan belum otomatis masuk ke hasil render.</small>
          </div>
          <div className="module-head"><div><div className="eyebrow">MODULE 09 · AUDIO & SOUND DESIGN</div><h2>Audio & Sound Design Studio</h2><p>Kelola voice-over, dialog, musik, ambience, dan efek suara untuk setiap scene atau shot.</p></div><div className="module-icon"><AudioLines size={24}/></div></div>
          <div className="identity-note"><ShieldCheck size={18}/><div><b>Local audio library</b><span>File audio disimpan di browser perangkat ini dan ikut dalam backup JSON. Maksimal 20 MB per file. Ini adalah pengelola audio produksi, bukan mixer atau editor multitrack.</span></div></div>
          <form className="character-form" onSubmit={addAudioTrack}>
            <div className="modal-head"><div><div className="eyebrow">ADD SOUND ELEMENT</div><h2>Tambah audio</h2></div><Music2 size={22}/></div>
            <label>Nama audio<input required maxLength="100" value={audioForm.title} onChange={e=>setAudioForm({...audioForm,title:e.target.value})} placeholder="Contoh: Voice-over pembuka"/></label>
            <div className="form-row"><label>Jenis audio<select value={audioForm.category} onChange={e=>setAudioForm({...audioForm,category:e.target.value})}>{["Voice-over","Dialog","Musik latar","Ambience","Sound effect"].map(x=><option key={x}>{x}</option>)}</select></label><label>Mulai pada<input value={audioForm.start} onChange={e=>setAudioForm({...audioForm,start:e.target.value})} placeholder="00:00"/></label></div>
            <div className="form-row"><label>Scene terkait<select value={audioForm.sceneId} onChange={e=>setAudioForm({...audioForm,sceneId:e.target.value,shotId:""})}><option value="">Tidak terkait</option>{(activeProject.scenes||[]).map(sc=><option key={sc.id} value={sc.id}>{sc.title}</option>)}</select></label><label>Shot terkait<select value={audioForm.shotId} onChange={e=>setAudioForm({...audioForm,shotId:e.target.value})}><option value="">Tidak terkait</option>{(activeProject.scenes||[]).filter(sc=>!audioForm.sceneId||sc.id===audioForm.sceneId).flatMap(sc=>(sc.shots||[]).map(sh=><option key={sh.id} value={sh.id}>{sc.title} — {sh.title}</option>))}</select></label></div>
            <label>Durasi (opsional)<input value={audioForm.duration} onChange={e=>setAudioForm({...audioForm,duration:e.target.value})} placeholder="Contoh: 00:18"/></label>
            <label>File audio<input required type="file" accept="audio/*" onChange={e=>audioFileChanged(e.target.files?.[0])}/></label>
            {audioPreview&&<audio className="audio-preview" controls src={audioPreview}/>}
            <label>Catatan<textarea rows="2" value={audioForm.notes} onChange={e=>setAudioForm({...audioForm,notes:e.target.value})} placeholder="Mood, level, versi, atau instruksi sinkronisasi..."/></label>
            <button className="primary-btn submit-btn" type="submit" disabled={!audioFile}><AudioLines size={16}/> Simpan audio</button>
          </form>
          {(activeProject.audioTracks||[]).length ? <div className="audio-track-list">{activeProject.audioTracks.map((item,index)=><article className="audio-track-card" key={item.id}><div className="audio-track-icon">{item.category==="Voice-over"||item.category==="Dialog"?<Mic2 size={20}/>:<Music2 size={20}/>}</div><div className="audio-track-info"><div className="audio-track-meta"><span>{item.category}</span><small>TRACK {String(index+1).padStart(2,"0")}</small></div><h3>{item.title}</h3><p>{item.sceneId?(activeProject.scenes||[]).find(sc=>sc.id===item.sceneId)?.title||"Scene terhapus":"Tanpa scene"} · Mulai {item.start||"00:00"} {item.duration?"· "+item.duration:""}</p>{item.notes&&<p>{item.notes}</p>}<audio controls preload="metadata" src={item.dataUrl}/><small>{item.fileName}</small><button className="copy-btn" onClick={()=>deleteAudioTrack(item)}><Trash2 size={13}/> Hapus audio</button></div></article>)}</div> : <div className="empty"><div className="empty-icon"><AudioLines size={27}/></div><h3>Belum ada audio</h3><p>Tambahkan voice-over, dialog, musik, ambience, atau sound effect pertama.</p></div>}
        </section>

        <ProductionStudio project={activeProject} onSave={async updated=>{await saveProject(updated);setActiveProject(updated);await refresh();}} onNotice={setNotice}/>

        <section className="continuity-studio" id="continuity-studio">
          <div className="module-head"><div><div className="eyebrow">MODULE 12 · CONTINUITY MANAGEMENT</div><h2>Continuity Management Studio</h2><p>Catat identitas visual, kostum, properti, posisi, waktu, dan pencahayaan agar detail antar-shot tetap konsisten.</p></div><div className="module-icon"><ClipboardCheck size={24}/></div></div>
          {(() => {
            const allShots=(activeProject.scenes||[]).flatMap(scene=>(scene.shots||[]).map(shot=>({scene,shot})));
            const selected=allShots.find(item=>item.shot.id===continuityShotId)||allShots[0];
            const warnings=continuityWarnings();
            const reviewed=allShots.filter(item=>item.shot.continuity?.reviewed).length;
            return <>
              <div className="validation-summary"><div><span>CONTINUITY COVERAGE</span><strong>{reviewed} / {allShots.length} SHOT REVIEWED</strong><small>{allShots.length?Math.round(reviewed/allShots.length*100):0}% shot sudah ditinjau</small></div><div className="validation-metrics"><div><b>{allShots.length}</b><span>Total shot</span></div><div><b>{reviewed}</b><span>Reviewed</span></div><div><b>{warnings.length}</b><span>Perubahan terdeteksi</span></div></div></div>
              <div className="identity-note"><ShieldCheck size={18}/><div><b>Continuity berbasis catatan produksi</b><span>Peringatan membandingkan metadata antar-shot berurutan dalam scene yang sama. Perubahan kostum, waktu, atau cahaya bisa disengaja; konfirmasi secara manual sebelum revisi.</span></div></div>
              {allShots.length ? <>
                <div className="continuity-editor">
                  <label>Pilih shot
                    <select value={selected?.shot.id||""} onChange={e=>{const item=allShots.find(x=>x.shot.id===e.target.value);setContinuityShotId(e.target.value);setContinuityDraft({...{characterState:"",costume:"",props:"",position:"",lighting:"",time:"",notes:"",reviewed:false},...(item?.shot.continuity||{})});}}>
                      {allShots.map(item=><option key={item.shot.id} value={item.shot.id}>{item.scene.title} — {item.shot.title}</option>)}
                    </select>
                  </label>
                  {selected && (()=>{const c=selected.shot.continuity||{};const draft=continuityShotId===selected.shot.id?continuityDraft:{...{characterState:"",costume:"",props:"",position:"",lighting:"",time:"",notes:"",reviewed:false},...c};return <>
                    <div className="continuity-context"><b>{selected.scene.title} / {selected.shot.title}</b><small>{selected.shot.framing||"Framing belum diisi"} · {selected.shot.duration||"Durasi belum diisi"}</small></div>
                    <div className="continuity-fields">
                      <label>Kondisi karakter<input value={draft.characterState||""} onChange={e=>{setContinuityShotId(selected.shot.id);setContinuityDraft({...draft,characterState:e.target.value});}} placeholder="Ekspresi, luka, rambut, kondisi fisik..."/></label>
                      <label>Kostum<input value={draft.costume||""} onChange={e=>{setContinuityShotId(selected.shot.id);setContinuityDraft({...draft,costume:e.target.value});}} placeholder="Jaket hitam, kemeja putih..."/></label>
                      <label>Properti<input value={draft.props||""} onChange={e=>{setContinuityShotId(selected.shot.id);setContinuityDraft({...draft,props:e.target.value});}} placeholder="Telepon di tangan kanan..."/></label>
                      <label>Posisi karakter<input value={draft.position||""} onChange={e=>{setContinuityShotId(selected.shot.id);setContinuityDraft({...draft,position:e.target.value});}} placeholder="Berdiri di sisi kiri meja..."/></label>
                      <label>Pencahayaan<input value={draft.lighting||""} onChange={e=>{setContinuityShotId(selected.shot.id);setContinuityDraft({...draft,lighting:e.target.value});}} placeholder="Soft light dari jendela kiri..."/></label>
                      <label>Waktu<input value={draft.time||""} onChange={e=>{setContinuityShotId(selected.shot.id);setContinuityDraft({...draft,time:e.target.value});}} placeholder="Siang, 14:00, golden hour..."/></label>
                      <label className="continuity-wide">Catatan kontinuitas<textarea rows="3" value={draft.notes||""} onChange={e=>{setContinuityShotId(selected.shot.id);setContinuityDraft({...draft,notes:e.target.value});}} placeholder="Detail yang wajib dipertahankan atau perubahan yang disengaja..."/></label>
                    </div>
                    <label className="continuity-review"><input type="checkbox" checked={!!draft.reviewed} onChange={e=>{setContinuityShotId(selected.shot.id);setContinuityDraft({...draft,reviewed:e.target.checked});}}/> Saya sudah meninjau kontinuitas shot ini</label>
                    <button className="primary-btn" onClick={saveContinuity}><ShieldCheck size={16}/> Simpan continuity shot</button>
                  </>;})()}
                </div>
                <div className="character-toolbar"><div><b>Audit perubahan antar-shot</b><small>Perbandingan urutan shot di setiap scene</small></div><span className={warnings.length?"status-warning":"status-good"}>{warnings.length?"PERLU DITINJAU":"NO CHANGE FOUND"}</span></div>
                {warnings.length?<div className="validation-list">{warnings.map((item,index)=><article className="validation-item" key={index}><span className="validation-warning">!</span><div><div className="validation-item-head"><b>{item.scene}</b><small>{item.field.toUpperCase()}</small></div><p>{item.from} → {item.to}: {item.message}</p></div></article>)}</div>:<div className="empty"><div className="empty-icon"><ShieldCheck size={27}/></div><h3>Belum ada perubahan metadata terdeteksi</h3><p>Isi data kontinuitas pada shot berurutan untuk mulai membandingkan kostum, waktu, dan pencahayaan.</p></div>}
                <div className="final-export-actions"><button className="secondary-btn" onClick={exportContinuityReport}><Download size={16}/> Ekspor laporan kontinuitas</button></div>
              </> : <div className="empty"><div className="empty-icon"><ClipboardCheck size={27}/></div><h3>Belum ada shot</h3><p>Buat scene dan shot terlebih dahulu untuk mengelola kontinuitas produksi.</p></div>}
            </>;
          })()}
        </section>

        <section className="validation-studio" id="validation-studio">
          <div className="module-head"><div><div className="eyebrow">MODULE 11 · AUTOMATED VALIDATION</div><h2>Automated Production Validation</h2><p>Temukan data produksi yang kosong, referensi terputus, file asset yang hilang, dan metadata shot yang belum lengkap.</p></div><div className="module-icon"><ShieldCheck size={24}/></div></div>
          {(() => {
            const issues=runProductionValidation();
            const errors=issues.filter(item=>item.severity==="error").length;
            const warnings=issues.filter(item=>item.severity==="warning").length;
            return <>
              <div className="validation-summary"><div><span>VALIDATION STATUS</span><strong>{errors===0?"CHECK PASSED":"ACTION REQUIRED"}</strong><small>{issues.length===0?"Tidak ditemukan masalah pada data yang diperiksa.":errors+" error · "+warnings+" warning"}</small></div><div className="validation-metrics"><div><b>{errors}</b><span>Error</span></div><div><b>{warnings}</b><span>Warning</span></div><div><b>{issues.length}</b><span>Total temuan</span></div></div></div>
              <div className="identity-note"><ShieldCheck size={18}/><div><b>Validasi berbasis data</b><span>Pemeriksaan ini memvalidasi struktur dan metadata yang tersimpan, bukan membandingkan kemiripan wajah, kualitas gambar, sinkronisasi audio, atau hasil render video.</span></div></div>
              {issues.length ? <div className="validation-list">{issues.map((item,index)=><article className="validation-item" key={index}><span className={item.severity==="error"?"validation-error":"validation-warning"}>{item.severity==="error"?"!":"i"}</span><div><div className="validation-item-head"><b>{item.area}</b><small>{item.severity==="error"?"ERROR":"WARNING"}</small></div><p>{item.message}</p></div></article>)}</div> : <div className="empty"><div className="empty-icon"><ShieldCheck size={27}/></div><h3>Semua pemeriksaan lolos</h3><p>Tidak ditemukan masalah struktur atau kelengkapan metadata pada data proyek yang diperiksa.</p></div>}
              <div className="final-export-actions"><button className="primary-btn" onClick={()=>exportValidationReport(issues)}><Download size={16}/> Ekspor laporan validasi</button></div>
            </>;
          })()}
        </section>

        <section className="final-production" id="final-production">
          <div className="module-head"><div><div className="eyebrow">MODULE 10 · FINAL PRODUCTION</div><h2>Final Production & Export Studio</h2><p>Periksa kesiapan seluruh komponen dan siapkan laporan akhir serta paket data proyek.</p></div><div className="module-icon"><Package size={24}/></div></div>
          {(() => {
            const chars=activeProject.characters||[], locations=activeProject.locations||[], scenes=activeProject.scenes||[], assets=activeProject.assets||[], audio=activeProject.audioTracks||[];
            const shots=scenes.flatMap(scene=>scene.shots||[]);
            const approved=shots.filter(shot=>shot.productionStatus==="approved").length;
            const checks=[
              {label:"Profil karakter tersedia",ok:chars.length>0,detail:chars.length+" karakter"},
              {label:"Environment tersedia",ok:locations.length>0,detail:locations.length+" lokasi"},
              {label:"Scene sudah dibuat",ok:scenes.length>0,detail:scenes.length+" scene"},
              {label:"Shot dan prompt siap",ok:shots.length>0,detail:shots.length+" shot terdaftar"},
              {label:"Semua shot disetujui",ok:shots.length>0&&approved===shots.length,detail:approved+" dari "+shots.length+" shot disetujui"},
              {label:"Asset visual tersedia",ok:assets.length>0,detail:assets.length+" asset gambar"},
              {label:"Audio produksi tersedia",ok:audio.length>0,detail:audio.length+" audio track"}
            ];
            const ready=checks.filter(item=>item.ok).length;
            return <>
              <div className="final-summary"><div><span>FINAL READINESS</span><strong>{Math.round(ready/checks.length*100)}%</strong><div className="progress-track"><i style={{width:(ready/checks.length*100)+"%"}}/></div><small>{ready} dari {checks.length} checklist terpenuhi</small></div><div className="final-count-grid">{[{label:"Karakter",value:chars.length},{label:"Lokasi",value:locations.length},{label:"Scene",value:scenes.length},{label:"Shot",value:shots.length},{label:"Asset",value:assets.length},{label:"Audio",value:audio.length}].map(item=><div className="final-count" key={item.label}><strong>{item.value}</strong><span>{item.label}</span></div>)}</div></div>
              <div className="final-checklist">{checks.map(item=><div className="final-check" key={item.label}><span className={item.ok?"final-check-ok":"final-check-review"}>{item.ok?"✓":"!"}</span><div><b>{item.label}</b><small>{item.detail}</small></div><strong>{item.ok?"PASS":"REVIEW"}</strong></div>)}</div>
              <div className="identity-note"><ShieldCheck size={18}/><div><b>Final handoff</b><span>Ekspor laporan TXT untuk ringkasan produksi atau JSON untuk memindahkan satu proyek lengkap, termasuk data asset dan audio. Video final tetap dirender di aplikasi editing eksternal.</span></div></div>
              <div className="final-export-actions"><button className="primary-btn" onClick={exportFinalReport}><Download size={16}/> Ekspor laporan akhir</button><button className="secondary-btn" onClick={exportActiveProjectPackage}><Package size={16}/> Ekspor paket proyek JSON</button></div>
            </>;
          })()}
        </section>

        <section className="quality-control" id="quality-control">
          <div className="module-head"><div><div className="eyebrow">MODULE 05 · QUALITY CONTROL</div><h2>Quality Control Studio</h2><p>Audit kesiapan data produksi sebelum prompt dipakai untuk membuat visual dan video.</p></div><div className="module-icon"><ClipboardCheck size={24}/></div></div>
          <div className="identity-note"><ShieldCheck size={18}/><div><b>Pre-production quality gate</b><span>Pemeriksaan ini memvalidasi kelengkapan data proyek. Ini bukan pemeriksaan kemiripan wajah otomatis atau analisis hasil gambar/video.</span></div></div>
          {(() => { const checks=runQualityChecks(); const passed=checks.filter(x=>x.ok).length; return <><div className="character-toolbar"><div><b>{passed} / {checks.length} pemeriksaan lolos</b><small> · {Math.round(passed/checks.length*100)}% kelengkapan</small></div><span className={passed===checks.length?"status-good":"status-warning"}>{passed===checks.length?"READY":"NEEDS REVIEW"}</span></div><div className="character-list">{checks.map((check,i)=><article className="character-card" key={check.name}><div className="character-avatar">{check.ok?<ShieldCheck size={22}/>:<ClipboardCheck size={22}/>}</div><div className="character-info"><h3>{check.name}</h3><p>{check.detail}</p></div><span className={check.ok?"status-good":"status-warning"}>{check.ok?"PASS":"REVIEW"}</span></article>)}</div><div className="prompt-output"><b>Catatan QA</b><p>{passed===checks.length?"Data dasar proyek lengkap. Lanjutkan pemeriksaan visual manual untuk wajah, kostum, properti, dan kontinuitas antar-shot.":"Lengkapi semua item berstatus REVIEW sebelum produksi visual. Pemeriksaan ini menilai data yang tersimpan, bukan kualitas output generator."}</p></div></>; })()}
        </section>
      </> : <>
        <section className="hero"><div className="eyebrow"><Sparkles size={13}/> MOBILE PRODUCTION WORKSPACE</div><h1>Wujudkan cerita.<br/><em>Bangun sinema.</em></h1><p>Ruang kerja produksi film AI yang terstruktur, dari pengembangan proyek hingga shot terakhir.</p><button className="primary-btn" onClick={openNewProject}><Plus size={18}/> Buat proyek baru</button><div className="hero-orbit orbit-one"></div><div className="hero-orbit orbit-two"></div></section>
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
    {modal && <div className="modal-backdrop" onClick={()=>setModal(false)}><form className="modal" onSubmit={createProject} onClick={e=>e.stopPropagation()}><div className="modal-head"><div><div className="eyebrow">NEW PRODUCTION</div><h2>Buat proyek film</h2></div><button type="button" className="icon-btn" onClick={()=>setModal(false)}><X size={18}/></button></div><label>Genre<select value={form.genre} onChange={e=>setForm({...form,genre:e.target.value})}><option>Romance + Drama</option><option>Mystery + Thriller</option><option>Action</option><option>Fantasy</option><option>Horror</option><option>Science Fiction</option><option>Dokumenter</option><option>Lainnya</option></select></label><button type="button" className="secondary-btn idea-generate-btn" onClick={generateProjectIdea}><WandSparkles size={16}/> Generate Ide Cerita</button><label>Judul proyek<input autoFocus required maxLength="80" value={form.title} onChange={e=>setForm({...form,title:e.target.value})} placeholder="Judul otomatis, bisa diedit"/></label><label>Sinopsis<textarea rows="3" maxLength="500" value={form.synopsis} onChange={e=>setForm({...form,synopsis:e.target.value})} placeholder="Sinopsis otomatis, bisa diedit..."/></label><div className="form-row"><label>Durasi<select value={form.duration} onChange={e=>setForm({...form,duration:e.target.value})}><option>15–30 detik</option><option>30–60 detik</option><option>60–90 detik</option><option>2–5 menit</option><option>5–10 menit</option><option>10+ menit</option></select></label><label>Rasio<select value={form.ratio} onChange={e=>setForm({...form,ratio:e.target.value})}><option>16:9</option><option>9:16</option><option>1:1</option><option>4:5</option><option>2.39:1</option></select></label></div><label>Gaya visual<select value={form.visualStyle} onChange={e=>setForm({...form,visualStyle:e.target.value})}><option>Cinematic realistis</option><option>Anime cinematic</option><option>3D stylized</option><option>Documentary</option></select></label><button className="primary-btn submit-btn" type="submit"><Plus size={17}/> Simpan proyek</button></form></div>}
  </div>;
}
