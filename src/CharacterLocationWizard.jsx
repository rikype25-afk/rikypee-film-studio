import React, { useMemo, useState } from "react";
import BrowserGpuStatus from "./BrowserGpuStatus";
import LocalImageGenerator from "./LocalImageGenerator";
import { UserRound, MapPin, WandSparkles, Copy, ImagePlus, CheckCircle2, RefreshCw } from "lucide-react";

const maleLooks = [
  {face:"oval masculine face, defined jawline, balanced cheekbones, natural skin texture, expressive dark eyes",hair:"short textured dark hair with a clean modern cut",outfit:"minimal charcoal jacket over a neutral shirt, contemporary cinematic wardrobe",age:"28–32 years old"},
  {face:"slightly angular face, straight nose, defined brows, warm natural complexion, subtle facial details",hair:"medium-length layered black hair, softly swept fringe",outfit:"dark casual overshirt, plain inner shirt, tailored trousers",age:"25–30 years old"},
  {face:"mature oval face, gentle cheekbones, deep-set eyes, realistic pores and subtle asymmetry",hair:"neatly styled dark brown hair, natural volume",outfit:"smart-casual neutral coat and fitted shirt",age:"32–38 years old"}
];
const femaleLooks = [
  {face:"soft oval face, naturally defined cheekbones, expressive dark eyes, realistic skin texture",hair:"long dark wavy hair with natural layers and soft movement",outfit:"elegant neutral blouse, tailored dark jacket, contemporary cinematic wardrobe",age:"25–30 years old"},
  {face:"heart-shaped face, delicate but realistic features, natural brows, warm complexion",hair:"shoulder-length dark layered hair with a soft side part",outfit:"minimal cream knit top and charcoal tailored outerwear",age:"24–29 years old"},
  {face:"balanced oval face, defined jawline, subtle cheekbones, calm intelligent expression",hair:"long straight dark hair with natural volume and a clean fringe",outfit:"modern dark blazer over a simple neutral top",age:"30–35 years old"}
];
const characterOptions = {
  Pria: {
    face: ["Wajah oval maskulin, rahang tegas, tulang pipi seimbang, mata tajam","Wajah persegi, rahang kuat, alis tebal, hidung tegas","Wajah oval dewasa, mata dalam, fitur lembut dan ekspresi hangat","Wajah tirus, tulang pipi tinggi, mata almond, tampilan elegan","Wajah bulat proporsional, mata ramah, fitur natural"],
    hair: ["Rambut hitam pendek textured crop","Rambut two-block Korea dengan poni bertekstur","Rambut medium layered belah tengah","Rambut slick back rapi","Rambut bergelombang medium agak messy","Rambut pendek side-part klasik"],
    outfit: ["Jas charcoal modern dengan kaus polos","Kemeja putih dan celana tailored","Jaket kulit hitam dan kaus gelap","Coat panjang minimalis","Hoodie premium dan jaket kasual","Setelan formal hitam modern"]
  },
  Wanita: {
    face: ["Wajah oval lembut, tulang pipi natural, mata ekspresif","Wajah heart-shaped, dagu halus, mata almond","Wajah tirus elegan, rahang lembut, alis natural","Wajah oval dewasa, mata dalam, fitur tegas","Wajah bulat proporsional, pipi lembut, ekspresi hangat"],
    hair: ["Rambut panjang hitam bergelombang natural","Rambut lurus panjang dengan poni tipis","Rambut sebahu layered dengan side part","Rambut bob pendek modern","Rambut panjang ikal dengan curtain bangs","Rambut diikat low ponytail rapi"],
    outfit: ["Blazer charcoal dan blouse netral","Kemeja putih dan celana tailored","Coat panjang minimalis","Sweater rajut krem dan rok/celana gelap","Jaket kulit hitam dan inner polos","Gaun kasual elegan warna gelap"]
  }
};
const locationPresets = {
  "Interior": "A carefully designed contemporary interior, realistic room proportions, coherent floor plan, practical furniture placement, visible doors and windows, layered architectural details",
  "Eksterior": "A cinematic exterior location with believable architecture, realistic street or building scale, detailed facade, grounded urban context and natural depth",
  "Alam": "A photorealistic natural environment with layered terrain, believable vegetation, atmospheric depth, detailed natural materials and a strong sense of place",
  "Kota": "A contemporary city environment, realistic streetscape, layered buildings, practical urban details, believable perspective and cinematic depth",
  "Fantasi": "A richly designed fantasy environment with coherent architecture, believable scale, detailed materials and atmospheric world-building"
};
function makeImage(file) {
  return new Promise((resolve,reject)=>{
    const reader=new FileReader();
    reader.onerror=()=>reject(new Error("Gambar tidak dapat dibaca."));
    reader.onload=()=>{
      const img=new Image();
      img.onerror=()=>reject(new Error("Format gambar tidak didukung."));
      img.onload=()=>{
        const scale=Math.min(1,1600/Math.max(img.width,img.height));
        const canvas=document.createElement("canvas");
        canvas.width=Math.max(1,Math.round(img.width*scale));canvas.height=Math.max(1,Math.round(img.height*scale));
        canvas.getContext("2d").drawImage(img,0,0,canvas.width,canvas.height);
        resolve(canvas.toDataURL("image/jpeg",0.84));
      };
      img.src=reader.result;
    };
    reader.readAsDataURL(file);
  });
}
export default function CharacterLocationWizard({project,onSave,onNotice}) {
  const [kind,setKind]=useState("character");
  const [gender,setGender]=useState("Pria");
  const [locationType,setLocationType]=useState("Interior");
  const [prompt,setPrompt]=useState("");
  const [label,setLabel]=useState("");
  const [resultFile,setResultFile]=useState(null);
  const [saving,setSaving]=useState(false);
  const [saved,setSaved]=useState("");
  const [variant,setVariant]=useState(0);
  const [faceChoice,setFaceChoice]=useState("Acak otomatis");
  const [hairChoice,setHairChoice]=useState("Acak otomatis");
  const [outfitChoice,setOutfitChoice]=useState("Acak otomatis");
  const [time,setTime]=useState("Malam");
  const [mood,setMood]=useState("Cinematic, atmospheric");
  const [locationDetails,setLocationDetails]=useState("");
  const [name,setName]=useState("");
  const looks=gender==="Pria"?maleLooks:femaleLooks;
  const nextLabel=useMemo(()=>kind==="character"?(name.trim()||"Karakter "+gender+" "+String((project.characters||[]).length+1).padStart(2,"0")):(label.trim()||locationType+" "+String((project.locations||[]).length+1).padStart(2,"0")),[kind,name,gender,label,locationType,project.characters,project.locations]);
  function generatePrompt(){
    setSaved("");setResultFile(null);
    if(kind==="character"){
      const look=looks[variant%looks.length];
      const choices=characterOptions[gender];
      const pick=(value,list)=>value==="Acak otomatis"?list[(variant*2+list.length-1)%list.length]:value;
      const selectedFace=pick(faceChoice,choices.face);
      const selectedHair=pick(hairChoice,choices.hair);
      const selectedOutfit=pick(outfitChoice,choices.outfit);
      const text="Photorealistic cinematic character model reference sheet, "+look.age+", "+gender.toLowerCase()+", adult East Asian appearance. Face design: "+selectedFace+", realistic skin texture and natural facial details. Hairstyle: "+selectedHair+". Wardrobe: "+selectedOutfit+". Show the exact same character consistently in one clean three-view character sheet, arranged side by side from left to right: (1) full-body front view, standing upright in a neutral relaxed pose, (2) full-body back view, showing the complete hairstyle and back of the outfit, (3) waist-up / half-body front view, with the face clearly visible. All three views must depict the same individual with identical facial identity, hairstyle, age, body proportions, clothing, colors and details. Plain seamless medium-light neutral grey studio background across the entire sheet, soft even studio lighting, realistic anatomy, natural hands, detailed skin and fabric, professional film character design reference, straight-on orthographic-style views, consistent scale and spacing. One character only, repeated as three views in the same sheet. Absolutely no text, no letters, no numbers, no labels, no captions, no typography, no watermark, no logo, no props, no extra people, no extra limbs, no distorted hands.";
      setPrompt(text);setLabel(nextLabel);
    }else{
      const text="Create a photorealistic cinematic environment background plate ONLY. "+locationPresets[locationType]+". Time of day: "+time+". Mood: "+mood+". "+(locationDetails.trim()?"Additional location details: "+locationDetails.trim()+". Follow these details accurately while keeping the environment visually coherent. ":"")+"Wide establishing composition, coherent spatial layout, realistic materials and textures, motivated cinematic lighting, natural shadows, atmospheric depth, professional film production design, "+(project.ratio||"16:9")+" aspect ratio. Absolutely no people, no characters, no human silhouettes, no animals, no text, no watermark, no logos. Keep the environment clean and usable as a consistent film location.";
      setPrompt(text);setLabel(nextLabel);
    }
  }
  async function saveImage(){
    if(!resultFile||!prompt)return;
    if(resultFile.size>12*1024*1024){onNotice?.("Ukuran gambar maksimal 12 MB.");return;}
    setSaving(true);
    try{
      const dataUrl=await makeImage(resultFile);
      const id=(kind==="character"?"CHR-":"LOC-")+Date.now().toString(36).toUpperCase();
      const item=kind==="character"
        ?{id,name:nextLabel,role:"Tokoh utama",gender,age:"Dewasa",face:"Gunakan gambar referensi sebagai acuan identitas wajah.",hair:"Pertahankan persis seperti gambar referensi.",body:"Pertahankan proporsi seperti gambar referensi.",outfit:"Pertahankan kostum seperti gambar referensi.",personality:"",details:"IDENTITY LOCK: pertahankan wajah, rambut, usia, proporsi, dan kostum sesuai gambar.",referenceImage:dataUrl,referenceFile:resultFile.name,updatedAt:Date.now()}
        :{id,name:nextLabel,type:locationType,time,mood,locationDetails:locationDetails.trim(),architecture:"Pertahankan komposisi, tata ruang, arsitektur, dan properti seperti gambar referensi.",lighting:"Pertahankan arah dan karakter pencahayaan seperti referensi.",palette:"Pertahankan palet warna gambar referensi.",details:"LOCATION LOCK: jangan mengubah layout, arsitektur, atau properti penting.",referenceImage:dataUrl,referenceFile:resultFile.name,updatedAt:Date.now()};
      const updated=kind==="character"?{...project,characters:[...(project.characters||[]),item],updatedAt:Date.now()}:{...project,locations:[...(project.locations||[]),item],updatedAt:Date.now()};
      await onSave(updated);setSaved(nextLabel);setResultFile(null);onNotice?.((kind==="character"?"Karakter ":"Lokasi ")+nextLabel+" berhasil disimpan.");
    }catch(error){onNotice?.(error.message||"Gagal menyimpan gambar.");}
    finally{setSaving(false);}
  }
  return <section className="cl-wizard">
    <div className="cl-head"><div><div className="eyebrow">GUIDED IMAGE WORKFLOW</div><h2><WandSparkles size={20}/> Buat Karakter & Lokasi</h2><p>Pilih tipe, buat prompt otomatis, hasilkan gambar di generator pilihanmu, lalu simpan hasilnya ke proyek.</p></div><span className="cl-step-tag">3 LANGKAH</span></div>
    <BrowserGpuStatus />
    <div className="cl-tabs"><button className={kind==="character"?"active":""} onClick={()=>{setKind("character");setPrompt("");setSaved("");setResultFile(null);}}> <UserRound size={16}/> Karakter</button><button className={kind==="location"?"active":""} onClick={()=>{setKind("location");setPrompt("");setSaved("");setResultFile(null);}}> <MapPin size={16}/> Lokasi</button></div>
    {kind==="character"?<div className="cl-choice-panel"><b>1. Pilih karakter</b><div className="cl-gender-options"><button className={gender==="Pria"?"selected":""} onClick={()=>{setGender("Pria");setPrompt("");setSaved("");}}><UserRound size={23}/><strong>Pria</strong><small>Karakter pria dewasa</small></button><button className={gender==="Wanita"?"selected":""} onClick={()=>{setGender("Wanita");setPrompt("");setSaved("");}}><UserRound size={23}/><strong>Wanita</strong><small>Karakter wanita dewasa</small></button></div><div className="form-row"><label>Bentuk muka<select value={faceChoice} onChange={e=>{setFaceChoice(e.target.value);setPrompt("");}}><option>Acak otomatis</option>{characterOptions[gender].face.map(x=><option key={x}>{x}</option>)}</select></label><label>Model rambut<select value={hairChoice} onChange={e=>{setHairChoice(e.target.value);setPrompt("");}}><option>Acak otomatis</option>{characterOptions[gender].hair.map(x=><option key={x}>{x}</option>)}</select></label></div><label>Outfit / pakaian<select value={outfitChoice} onChange={e=>{setOutfitChoice(e.target.value);setPrompt("");}}><option>Acak otomatis</option>{characterOptions[gender].outfit.map(x=><option key={x}>{x}</option>)}</select></label><label>Nama karakter (opsional)<input value={name} onChange={e=>setName(e.target.value)} placeholder="Kosongkan untuk nama otomatis"/></label><button className="secondary-btn" onClick={()=>{setVariant(v=>v+1);setPrompt("");setSaved("");}}><RefreshCw size={15}/> Variasi desain</button></div>
    :<div className="cl-choice-panel"><b>1. Pilih jenis lokasi</b><div className="cl-location-options">{Object.keys(locationPresets).map(type=><button key={type} className={locationType===type?"selected":""} onClick={()=>{setLocationType(type);setPrompt("");setSaved("");}}>{type}</button>)}</div><div className="form-row"><label>Waktu<select value={time} onChange={e=>setTime(e.target.value)}><option>Pagi</option><option>Siang</option><option>Sore</option><option>Malam</option><option>Dini hari</option></select></label><label>Suasana<input value={mood} onChange={e=>setMood(e.target.value)}/></label></div><label>Nama lokasi (opsional)<input value={label} onChange={e=>setLabel(e.target.value)} placeholder="Kosongkan untuk nama otomatis"/></label><label>Detail lokasi (opsional)<textarea rows="3" value={locationDetails} onChange={e=>{setLocationDetails(e.target.value);setPrompt("");}} placeholder="Contoh: gang sempit di Seoul, bangunan bata tua 3 lantai, toko kecil di sudut jalan, jalanan basah setelah hujan, tanpa papan tulisan yang terbaca."/></label><small className="cl-prompt-hint">Tambahkan detail seperti negara/kota, bentuk bangunan, tata ruang, material, landmark, kondisi lingkungan, atau elemen penting yang harus terlihat.</small></div>}
    <div className="cl-actions"><button className="primary-btn" onClick={generatePrompt}><WandSparkles size={16}/> 2. Auto Generate Prompt</button></div>
    {prompt&&<div className="cl-prompt-stage"><div className="cl-prompt-head"><b>Prompt siap untuk gambar</b><button className="copy-btn" onClick={()=>{navigator.clipboard?.writeText(prompt).then(()=>onNotice?.("Prompt berhasil disalin.")).catch(()=>onNotice?.("Salin prompt secara manual."));}}><Copy size={14}/> Salin prompt</button></div><textarea rows="8" value={prompt} onChange={e=>setPrompt(e.target.value)}/><div className="cl-prompt-hint">3. Gunakan generator AI lokal di bawah, atau unggah gambar dari generator eksternal.</div><LocalImageGenerator prompt={prompt} onGenerated={file=>setResultFile(file)}/><label className="cl-result-upload"><ImagePlus size={18}/><span><b>Prompt to Image — unggah hasil gambar</b><small>{resultFile?resultFile.name:"Pilih hasil gambar dari generator AI (JPG/PNG/WebP)"}</small></span><input type="file" accept="image/*" onChange={e=>setResultFile(e.target.files?.[0]||null)}/></label>{resultFile&&<button className="primary-btn" disabled={saving} onClick={saveImage}>{saving?"Menyimpan...":<><CheckCircle2 size={16}/> Simpan ke proyek</>}</button>}</div>}
    {saved&&<div className="cl-saved"><CheckCircle2 size={16}/> {saved} tersimpan di proyek.</div>}
    <small className="cl-disclaimer">Generator lokal memerlukan WebGPU dan unduhan model awal sekitar 3,9 GB. Jika perangkat tidak kompatibel, kamu tetap bisa mengunggah hasil gambar dari generator lain.</small>
  </section>;
}
