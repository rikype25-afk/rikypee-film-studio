import React, { useState } from "react";
import { WandSparkles, Upload, Users, MapPin, Clapperboard, CheckCircle2, AlertTriangle, Image as ImageIcon } from "lucide-react";
import "./auto-production.css";
import CharacterLocationWizard from "./CharacterLocationWizard";

const makeId = (prefix) => prefix + "-" + Date.now().toString(36).toUpperCase() + "-" + Math.random().toString(36).slice(2,6).toUpperCase();
const cleanName = (file) => file.name.replace(/\.[^.]+$/,"").replace(/[_-]+/g," ").replace(/\s+/g," ").trim() || "Referensi";
function imageData(file) {
  return new Promise((resolve,reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Gagal membaca " + file.name));
    reader.onload = () => {
      const image = new Image();
      image.onerror = () => reject(new Error("File gambar tidak valid: " + file.name));
      image.onload = () => {
        const scale = Math.min(1, 1600 / Math.max(image.width,image.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1,Math.round(image.width*scale));
        canvas.height = Math.max(1,Math.round(image.height*scale));
        const ctx = canvas.getContext("2d");
        ctx.drawImage(image,0,0,canvas.width,canvas.height);
        resolve({dataUrl:canvas.toDataURL("image/jpeg",0.82),width:canvas.width,height:canvas.height});
      };
      image.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}
const storyByGenre = (genre) => {
  const g = String(genre||"").toLowerCase();
  if (/horror|thriller|mystery|misteri/.test(g)) return [
    ["Pembuka — Dunia yang Tenang","Kenalkan karakter utama di lokasi. Ada detail kecil yang terasa tidak biasa.","Karakter menjalani aktivitas seperti biasa, lalu menyadari sesuatu yang janggal.","Ada petunjuk pertama yang mengganggu ketenangan."],
    ["Pemicu — Tanda Pertama","Sebuah petunjuk mengubah suasana dan memunculkan pertanyaan.","Karakter menemukan tanda atau benda yang tidak seharusnya ada.","Karakter memutuskan mencari tahu meski merasa diawasi."],
    ["Eskalasi — Rahasia Terbuka","Petunjuk mengarah pada rahasia yang lebih besar.","Karakter menghubungkan petunjuk dengan kejadian sebelumnya.","Ancaman terasa semakin dekat dan pilihan semakin sulit."],
    ["Klimaks — Konfrontasi","Karakter berhadapan dengan sumber konflik.","Kebenaran mulai terlihat melalui konfrontasi atau penemuan.","Sebuah fakta mengejutkan membalik pemahaman karakter."],
    ["Penutup — Pertanyaan Baru","Konflik utama mendapat jawaban sementara, tetapi satu misteri tersisa.","Karakter mencoba menerima akibat dari kejadian.","Akhiri dengan petunjuk atau cliffhanger untuk episode berikutnya."]
  ];
  if (/action|adventure|petualangan/.test(g)) return [
    ["Pembuka — Misi Dimulai","Perkenalkan karakter, kemampuan, dan tujuan awal.","Karakter tiba di lokasi dan melihat tantangan di hadapannya.","Sebuah kejadian memaksa karakter bergerak."],
    ["Pemicu — Tantangan","Tujuan menjadi jelas dan risiko mulai terlihat.","Karakter menemukan hambatan pertama.","Karakter memilih menghadapi tantangan."],
    ["Eskalasi — Rintangan","Tekanan meningkat dan strategi pertama tidak berjalan mulus.","Karakter melewati rintangan dengan usaha keras.","Situasi berubah dan risiko menjadi lebih besar."],
    ["Klimaks — Ujian Terakhir","Karakter menghadapi tantangan paling menentukan.","Aksi utama berlangsung dengan gerakan yang jelas dan terbaca.","Karakter membuat keputusan penentu."],
    ["Penutup — Setelah Pertarungan","Tunjukkan akibat, perubahan, dan arah perjalanan berikutnya.","Karakter melihat hasil dari perjuangannya.","Tutup dengan gambaran tujuan baru."]
  ];
  if (/romance|drama|romantis/.test(g)) return [
    ["Pembuka — Pertemuan","Perkenalkan karakter dan keadaan emosionalnya.","Karakter berada di lokasi dengan pikirannya sendiri.","Seseorang atau sesuatu menarik perhatian karakter."],
    ["Pemicu — Momen Kecil","Interaksi sederhana menciptakan hubungan atau konflik emosional.","Dua karakter bertukar pandang atau kata pertama.","Sikap salah satu karakter memunculkan pertanyaan."],
    ["Eskalasi — Jarak dan Perasaan","Kedekatan tumbuh, tetapi keraguan atau masa lalu menghalangi.","Karakter mencoba mendekat namun menahan perasaannya.","Sebuah pengakuan atau kesalahpahaman mengubah hubungan."],
    ["Klimaks — Keputusan Hati","Karakter harus memilih jujur, bertahan, atau melepaskan.","Konfrontasi emosional terjadi dalam suasana intim.","Karakter menyampaikan keputusan penting."],
    ["Penutup — Harapan Baru","Berikan resolusi emosional dan ruang untuk kelanjutan cerita.","Kedua karakter menerima keadaan baru.","Akhiri dengan momen visual yang membekas."]
  ];
  return [
    ["Pembuka — Pengenalan","Perkenalkan karakter utama dan dunia cerita.","Karakter memasuki atau mengamati lokasi utama.","Sebuah kejadian mengusik keadaan normal."],
    ["Pemicu — Awal Masalah","Masalah utama muncul dan tujuan karakter mulai terbentuk.","Karakter menyadari masalah yang harus dihadapi.","Karakter mengambil keputusan untuk bertindak."],
    ["Eskalasi — Konflik","Hambatan membuat situasi semakin sulit.","Karakter mencoba menyelesaikan masalah.","Konsekuensi membuat konflik semakin besar."],
    ["Klimaks — Titik Puncak","Karakter menghadapi pilihan atau tantangan terpenting.","Konflik mencapai titik paling intens.","Karakter mengambil tindakan penentu."],
    ["Penutup — Resolusi","Tunjukkan perubahan karakter dan hasil perjalanan.","Situasi mulai tenang setelah keputusan.","Akhiri dengan kesan kuat atau pemantik cerita baru."]
  ];
};
const shotPlan = [
  {title:"Establishing Shot",framing:"Wide shot",angle:"Eye-level",movement:"Slow push-in",action:"Tampilkan lokasi secara utuh. Karakter masuk atau terlihat di dalam komposisi untuk memperkenalkan ruang dan suasana.",dialogue:"",notes:"Pertahankan tata letak lokasi sesuai gambar referensi."},
  {title:"Character Reaction",framing:"Medium close-up",angle:"Eye-level",movement:"Slow push-in",action:"Fokus pada ekspresi dan bahasa tubuh karakter saat merespons kejadian pada adegan.",dialogue:"",notes:"Kunci wajah, rambut, kostum, dan proporsi karakter sesuai character sheet."},
  {title:"Story Detail",framing:"Close-up",angle:"Slight high angle",movement:"Static",action:"Perlihatkan detail penting, gestur, objek, atau reaksi yang mendorong cerita ke adegan berikutnya.",dialogue:"",notes:"Jaga arah pandang, posisi properti, pencahayaan, dan kontinuitas."}
];
function makeDialogue(genre, beat, sceneIndex, shotIndex, characterName, secondName) {
  const g=String(genre||"").toLowerCase();
  const lines={
    mystery:[
      "Ada sesuatu yang tidak beres di tempat ini.",
      "Aku yakin pernah melihat tanda ini sebelumnya.",
      "Kalau jawabannya ada di sini, aku harus menemukannya."
    ],
    action:[
      "Kita tidak punya banyak waktu. Tetap fokus.",
      "Jangan berhenti sekarang. Kita hampir sampai.",
      "Apa pun yang terjadi, kita selesaikan bersama."
    ],
    romance:[
      "Aku tidak menyangka akan bertemu denganmu di sini.",
      "Ada banyak hal yang ingin kukatakan, tapi aku takut semuanya berubah.",
      "Mungkin selama ini aku hanya perlu keberanian untuk jujur."
    ],
    horror:[
      "Tunggu... kamu mendengar suara itu?",
      "Jangan bergerak. Sepertinya ada seseorang di luar.",
      "Tempat ini seharusnya kosong. Jadi siapa yang memanggil namaku?"
    ],
    drama:[
      "Aku berusaha terlihat baik-baik saja, padahal tidak.",
      "Kamu tidak harus menghadapi semuanya sendirian.",
      "Aku hanya ingin kali ini kita saling mendengarkan."
    ]
  };
  const key=/horror/.test(g)?"horror":/mystery|thriller|misteri/.test(g)?"mystery":/action|adventure|petualangan/.test(g)?"action":/romance|romantis/.test(g)?"romance":"drama";
  const bank=lines[key];
  const speaker=characterName||"Narator";
  if(shotIndex===0)return "Narator: "+beat[1];
  if(shotIndex===1)return speaker+": "+bank[(sceneIndex+1)%bank.length];
  return (secondName||speaker)+": "+bank[(sceneIndex+2)%bank.length];
}
export default function AutoProductionStudio({project,onSave,onNotice}) {
  const [characterFiles,setCharacterFiles]=useState([]);
  const [locationFiles,setLocationFiles]=useState([]);
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState("");
  const [previewChars,setPreviewChars]=useState([]);
  const [previewLocations,setPreviewLocations]=useState([]);
  const updateFiles=(files,setter,setPreview)=>{const valid=Array.from(files||[]).filter(f=>f.type.startsWith("image/"));setter(valid);setPreview(valid.map(f=>({name:f.name,url:URL.createObjectURL(f)})));};
  async function generate(){
    if(!characterFiles.length||!locationFiles.length){setMessage("Masukkan minimal satu Character Sheet dan satu gambar lokasi.");return;}
    if(characterFiles.length+locationFiles.length>12){setMessage("Maksimal 12 gambar dalam satu proses agar HP tidak kehabisan memori.");return;}
    const tooLarge=[...characterFiles,...locationFiles].find(f=>f.size>12*1024*1024);
    if(tooLarge){setMessage("Ukuran " + tooLarge.name + " melebihi batas 12 MB.");return;}
    if((project.scenes||[]).length&&!window.confirm("Scene dan shot yang sudah ada akan diganti dengan hasil Auto Production. Karakter, lokasi, dan asset lama tetap dipertahankan. Lanjutkan?"))return;
    setBusy(true);setMessage("Membaca gambar dan menyusun produksi...");
    try{
      const chars=[];
      for(const file of characterFiles){
        const image=await imageData(file);
        chars.push({id:makeId("CHR"),name:cleanName(file),role:chars.length?"Tokoh pendukung":"Tokoh utama",gender:"Belum ditentukan",age:"Dewasa",face:"Gunakan gambar Character Sheet sebagai referensi visual utama.",hair:"Pertahankan persis seperti gambar referensi.",body:"Pertahankan proporsi seperti gambar referensi.",outfit:"Pertahankan kostum seperti gambar referensi.",personality:"",details:"IDENTITY LOCK: gunakan gambar referensi yang diunggah; jangan mengubah wajah, rambut, usia, proporsi, atau kostum.",referenceImage:image.dataUrl,referenceFile:file.name,referenceWidth:image.width,referenceHeight:image.height,updatedAt:Date.now()});
      }
      const locs=[];
      for(const file of locationFiles){
        const image=await imageData(file);
        locs.push({id:makeId("LOC"),name:cleanName(file),type:"Referensi lokasi",time:"Sesuai referensi",mood:"Mengikuti suasana gambar referensi.",architecture:"Pertahankan tata ruang, bentuk bangunan, dan komposisi seperti gambar referensi.",lighting:"Ikuti arah dan karakter pencahayaan pada gambar referensi.",palette:"Pertahankan palet warna referensi.",details:"LOCATION LOCK: gunakan gambar lokasi yang diunggah sebagai acuan utama; jangan mengubah layout, arsitektur, atau properti penting.",referenceImage:image.dataUrl,referenceFile:file.name,referenceWidth:image.width,referenceHeight:image.height,updatedAt:Date.now()});
      }
      const allChars=[...(project.characters||[]),...chars],allLocs=[...(project.locations||[]),...locs];
      const beats=storyByGenre(project.genre);
      const target=Number((String(project.duration||"75").match(/\d+/)||[])[0])||75;
      const perShot=Math.max(3,Math.min(12,Math.round(target/15)));
      const scenes=beats.map((beat,index)=>({
        id:makeId("SCN"),title:"Scene "+String(index+1).padStart(2,"0")+" — "+beat[0].split("—")[1].trim(),
        locationId:locs[index%locs.length].id,time:locs[index%locs.length].time||"Siang",
        summary:beat[1]+" Premis proyek: "+(project.synopsis||project.title)+".",
        mood:["Pengenalan","Antisipasi","Tegang","Intens","Reflektif"][index],
        continuity:"Karakter: "+allChars.map(x=>x.name).join(", ")+". Pertahankan identity lock. Lokasi mengikuti gambar referensi "+locs[index%locs.length].name+".",
        shots:shotPlan.map((base,shotIndex)=>{
          const speaker=allChars[(index+shotIndex)%allChars.length];
          const other=allChars[(index+shotIndex+1)%allChars.length];
          return {
            id:makeId("SHT"),title:base.title+" — "+beat[0].split("—")[1].trim(),
            framing:base.framing,angle:base.angle,movement:base.movement,
            action:beat[shotIndex+1]+" "+base.action+" Karakter: "+allChars.map(x=>x.name).join(", ")+".",
            characterId:speaker?.id||"",
            dialogue:makeDialogue(project.genre,beat,index,shotIndex,speaker?.name,other?.name),
            duration:perShot+" detik",
            notes:base.notes+" Character reference: "+allChars.map(x=>x.referenceFile||x.name).join(", ")+". Location reference: "+locs[index%locs.length].referenceFile+".",
            updatedAt:Date.now()
          };
        }),updatedAt:Date.now()
      }));
      const voiceoverText=scenes.flatMap(scene=>(scene.shots||[]).map(shot=>shot.dialogue)).filter(Boolean).join("\n\n");
      const updated={...project,characters:allChars,locations:allLocs,scenes,voiceoverText,voiceoverSettings:{characterId:allChars[0]?.id||"",emotion:"Natural",rate:0.92,pitch:1,voice:""},autoProduction:{version:2,generatedAt:Date.now(),characterFiles:chars.map(x=>x.referenceFile),locationFiles:locs.map(x=>x.referenceFile),scriptGenerated:true,voiceoverPrepared:true},updatedAt:Date.now()};
      await onSave(updated);
      setMessage("Selesai: "+chars.length+" karakter, "+locs.length+" lokasi, 5 scene, 15 shot, dialog, dan naskah voiceover berhasil dibuat.");
      onNotice?.("Auto Production berhasil dibuat. Periksa urutan scene sebelum lanjut ke produksi.");
    }catch(error){setMessage(error.message||"Auto Production gagal. Coba gambar yang lebih kecil.");}
    finally{setBusy(false);}
  }
  return <><CharacterLocationWizard project={project} onSave={onSave} onNotice={onNotice}/><section className="auto-production">
    <div className="auto-production-head"><div><div className="eyebrow">NEW · ONE-CLICK WORKFLOW</div><h2><WandSparkles size={21}/> Auto Production</h2><p>Unggah referensi karakter dan lokasi. Studio otomatis membuat struktur cerita, scene, shot, dialog karakter, dan naskah voiceover awal.</p></div><span className="auto-pill">ANDROID FRIENDLY</span></div>
    <div className="auto-upload-grid">
      <label className="auto-upload-card"><span className="auto-upload-icon"><Users size={20}/></span><b>1. Character Sheet</b><small>Unggah satu atau beberapa gambar karakter (JPG/PNG/WebP).</small><span className="auto-upload-action"><Upload size={15}/> Pilih gambar karakter</span><input type="file" accept="image/*" multiple onChange={e=>updateFiles(e.target.files,setCharacterFiles,setPreviewChars)}/>{previewChars.length>0&&<span className="auto-file-list">{previewChars.map(x=><span key={x.name}><img src={x.url} alt=""/>{x.name}</span>)}</span>}</label>
      <label className="auto-upload-card"><span className="auto-upload-icon"><MapPin size={20}/></span><b>2. Environment / Location</b><small>Unggah satu atau beberapa gambar tempat/latar.</small><span className="auto-upload-action"><Upload size={15}/> Pilih gambar lokasi</span><input type="file" accept="image/*" multiple onChange={e=>updateFiles(e.target.files,setLocationFiles,setPreviewLocations)}/>{previewLocations.length>0&&<span className="auto-file-list">{previewLocations.map(x=><span key={x.name}><img src={x.url} alt=""/>{x.name}</span>)}</span>}</label>
    </div>
    <div className="auto-production-bottom"><div><b>Otomatis berdasarkan proyek</b><small>{project.genre} · {project.duration} · {project.ratio} · {project.visualStyle}</small><small>Premis: {project.synopsis||project.title}</small></div><button className="primary-btn" disabled={busy||!characterFiles.length||!locationFiles.length} onClick={generate}>{busy?<><span className="spinner"/> Menyusun...</>:<><WandSparkles size={16}/> Generate Production</>}</button></div>
    {message&&<div className="auto-message"><CheckCircle2 size={16}/>{message}</div>}
    <div className="auto-disclaimer"><AlertTriangle size={15}/><span>Mode lokal tanpa API: alur dan dialog dibuat dari template genre serta premis proyek; dialog dapat diedit di Scene & Shot. Gambar disimpan sebagai referensi visual. Model AI eksternal tetap diperlukan untuk membuat video dari prompt.</span></div>
  </section></>;
}
