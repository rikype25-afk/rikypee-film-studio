import React, { useEffect, useMemo, useRef, useState } from "react";
import { Film, Plus, Search, Download, Upload, Clapperboard, Clock3, Trash2, X, Sparkles, HardDrive, ShieldCheck, ChevronRight, ArrowLeft, Copy, Users, UserRound, Pencil, WandSparkles, MapPin, Camera, FileText, ClipboardCheck, ImagePlus, Image as ImageIcon, Package, Scissors, ArrowUp, ArrowDown, AudioLines, Music2, Mic2 } from "lucide-react";
import { getProjects, saveProject, removeProject, replaceAll } from "./db";
import ProductionStudio from "./ProductionStudio";
import AutoProductionStudio from "./AutoProductionStudio";
import CharacterLocationWizard from "./CharacterLocationWizard";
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
        <button className="back-btn" onClick={()=>setActiveProject(null)}><ArrowLeft size={16}/> Kembali ke proyek</button>
        <section className="workspace-hero"><div className="eyebrow"><Clapperboard size={13}/> PROJECT SETUP</div><h1>{activeProject.title}</h1><p>Mulai pembangunan ulang proyek dengan menyiapkan aset karakter dan lokasi terlebih dahulu.</p><div className="workspace-tags"><span>{activeProject.ratio}</span><span>{activeProject.visualStyle}</span></div></section>
        <CharacterLocationWizard project={activeProject} onSave={async updated=>{await saveProject(updated);setActiveProject(updated);await refresh();}} onNotice={setNotice}/>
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
