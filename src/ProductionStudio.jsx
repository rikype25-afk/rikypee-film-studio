import React, { useEffect, useMemo, useRef, useState } from "react";
import { createFFmpeg, fetchFile } from "@ffmpeg/ffmpeg";
import { Film, Sparkles, Upload, Trash2, Play, Square, Download, Copy, Clapperboard, Music2, AlertTriangle, CheckCircle2 } from "lucide-react";

const readFile = file => new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(file);});
const makeId = () => "clip-"+Date.now().toString(36)+"-"+Math.random().toString(36).slice(2,7);
const seconds = value => Math.max(1,Math.min(120,Number(value)||5));

export default function ProductionStudio({project,onSave,onNotice}) {
  const [clips,setClips]=useState(project.productionClips||[]);
  const [audio,setAudio]=useState(project.productionAudio||null);
  const [busy,setBusy]=useState(false);
  const [progress,setProgress]=useState(0);
  const [previewIndex,setPreviewIndex]=useState(0);
  const [quality,setQuality]=useState("1080");
  const [ratio,setRatio]=useState(project.ratio==="9:16"?"9:16":"16:9");
  const [status,setStatus]=useState("");
  const canvasRef=useRef(null);
  const stopRef=useRef(false);
  const videoRef=useRef(null);
  const ffmpegRef=useRef(null);
  const allShots=useMemo(()=> (project.scenes||[]).flatMap(scene=>(scene.shots||[]).map(shot=>({scene,shot}))),[project]);
  useEffect(()=>{setClips(project.productionClips||[]);setAudio(project.productionAudio||null);},[project.id]);
  const persist=async(nextClips=clips,nextAudio=audio)=>{const updated={...project,productionClips:nextClips,productionAudio:nextAudio,updatedAt:Date.now()};await onSave(updated);};
  async function importMedia(files,shotId=""){
    const next=[...clips];
    for(const file of Array.from(files||[])){
      if(!file.type.startsWith("image/")&&!file.type.startsWith("video/"))continue;
      if(file.size>15*1024*1024){onNotice?.("File "+file.name+" melebihi batas 15 MB.");continue;}
      const dataUrl=await readFile(file);
      const shot=allShots.find(x=>x.shot.id===shotId);
      next.push({id:makeId(),name:file.name,type:file.type.startsWith("video/")?"video":"image",dataUrl,duration:shot?seconds(shot.shot.duration):5,shotId,sceneId:shot?.scene.id||"",createdAt:Date.now()});
    }
    setClips(next);await persist(next,audio);onNotice?.("Media berhasil ditambahkan ke timeline.");
  }
  async function removeClip(id){const removedIndex=clips.findIndex(x=>x.id===id);const next=clips.filter(x=>x.id!==id);setClips(next);setPreviewIndex(current=>{if(!next.length)return 0;if(current>removedIndex)return current-1;if(current===removedIndex)return Math.min(removedIndex,next.length-1);return current;});await persist(next,audio);}
  async function moveClip(index,delta){const next=[...clips];const target=index+delta;if(target<0||target>=next.length)return;[next[index],next[target]]=[next[target],next[index]];setClips(next);setPreviewIndex(current=>current===index?target:current===target?index:current);await persist(next,audio);}
  async function updateDuration(id,value){const next=clips.map(c=>c.id===id?{...c,duration:seconds(value)}:c);setClips(next);await persist(next,audio);}
  async function addAudio(file){if(!file)return;if(file.size>20*1024*1024){onNotice?.("Audio maksimal 20 MB.");return;}const item={name:file.name,dataUrl:await readFile(file),type:file.type};setAudio(item);await persist(clips,item);}
  const total=clips.reduce((sum,c)=>sum+seconds(c.duration),0);
  const activeClip=clips[previewIndex]||clips[0]||null;
  const canvasSize=ratio==="9:16"?(quality==="1080"?[1080,1920]:[720,1280]):ratio==="1:1"?(quality==="1080"?[1080,1080]:[720,720]):(quality==="1080"?[1920,1080]:[1280,720]);
  async function render(){
    if(!clips.length){onNotice?.("Tambahkan media ke timeline terlebih dahulu.");return;}
    if(!window.MediaRecorder||!HTMLCanvasElement.prototype.captureStream){onNotice?.("Browser ini belum mendukung perekaman canvas. Gunakan Chrome Android terbaru.");return;}
    setBusy(true);setProgress(0);setStatus("Menyiapkan timeline...");stopRef.current=false;
    const canvas=canvasRef.current;canvas.width=canvasSize[0];canvas.height=canvasSize[1];const ctx=canvas.getContext("2d",{alpha:false});
    const stream=canvas.captureStream(30);let audioContext=null;let audioElement=null;let recorder=null;let activeSource=null;const audioElements=[];const audioTimers=[];
    try{
      if(audio?.dataUrl){
        audioElement=new Audio(audio.dataUrl);audioElement.loop=true;audioElement.crossOrigin="anonymous";
        audioContext=new (window.AudioContext||window.webkitAudioContext)();const source=audioContext.createMediaElementSource(audioElement);const destination=audioContext.createMediaStreamDestination();source.connect(destination);source.connect(audioContext.destination);destination.stream.getAudioTracks().forEach(track=>stream.addTrack(track));await audioContext.resume();await audioElement.play().catch(()=>{});
      }
      const linkedAudio=(project.audioTracks||[]).filter(item=>item?.dataUrl);
      if(linkedAudio.length){
        if(!audioContext)audioContext=new (window.AudioContext||window.webkitAudioContext)();
        const destination=audioContext.createMediaStreamDestination();
        if(audioElement){
          const musicSource=audioContext.createMediaElementSource(audioElement);
          musicSource.connect(destination);musicSource.connect(audioContext.destination);
        }
        await audioContext.resume();
        linkedAudio.forEach(item=>{
          const element=new Audio(item.dataUrl);element.preload="auto";element.crossOrigin="anonymous";
          const source=audioContext.createMediaElementSource(element);source.connect(destination);source.connect(audioContext.destination);
          audioElements.push(element);
          const parts=String(item.start||"00:00").split(":").map(Number);
          const startSeconds=parts.length>1?(parts[0]*60+parts[1]):(parts[0]||0);
          const startTimer=setTimeout(()=>{element.play().catch(()=>{});},Math.max(0,startSeconds)*1000);
          audioTimers.push(startTimer);
          const durationParts=String(item.duration||"").split(":").map(Number);
          const durationSeconds=item.duration?(durationParts.length>1?durationParts[0]*60+durationParts[1]:durationParts[0]):0;
          if(durationSeconds>0){const stopTimer=setTimeout(()=>element.pause(),(Math.max(0,startSeconds)+durationSeconds)*1000);audioTimers.push(stopTimer);}
        });
        destination.stream.getAudioTracks().forEach(track=>stream.addTrack(track));
      }
      const mime=["video/mp4;codecs=avc1.42E01E,mp4a.40.2","video/mp4","video/webm;codecs=vp9,opus","video/webm;codecs=vp8,opus","video/webm"].find(type=>MediaRecorder.isTypeSupported(type))||"";
      recorder=new MediaRecorder(stream,mime?{mimeType:mime,videoBitsPerSecond:quality==="1080"?6500000:3500000}:undefined);
      const chunks=[];recorder.ondataavailable=e=>{if(e.data?.size)chunks.push(e.data);};
      const done=new Promise(resolve=>{recorder.onstop=()=>resolve(new Blob(chunks,{type:recorder.mimeType||"video/webm"}));});
      recorder.start(500);
      const drawCover=(source)=>{const sw=source.videoWidth||source.naturalWidth||canvas.width;const sh=source.videoHeight||source.naturalHeight||canvas.height;const scale=Math.max(canvas.width/sw,canvas.height/sh);const w=sw*scale,h=sh*scale;ctx.fillStyle="#08070b";ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(source,(canvas.width-w)/2,(canvas.height-h)/2,w,h);};
      let elapsed=0;
      for(let i=0;i<clips.length&&!stopRef.current;i++){
        const clip=clips[i];setStatus("Merender shot "+(i+1)+" dari "+clips.length);
        let source;
        if(clip.type==="image"){source=new Image();source.src=clip.dataUrl;await new Promise((res,rej)=>{source.onload=res;source.onerror=rej;});}
        else {source=document.createElement("video");source.src=clip.dataUrl;source.muted=true;source.playsInline=true;source.preload="auto";await new Promise((res,rej)=>{source.onloadeddata=res;source.onerror=rej;});source.currentTime=0;await source.play().catch(()=>{});}
        activeSource=source;
        const duration=seconds(clip.duration)*1000;const start=performance.now();
        while(performance.now()-start<duration&&!stopRef.current){
          if(clip.type==="video"&&source.ended){source.currentTime=0;await source.play().catch(()=>{});}
          drawCover(source);await new Promise(res=>setTimeout(res,1000/30));
          const local=Math.min(1,(performance.now()-start)/duration);setProgress(Math.round(((elapsed+local*seconds(clip.duration))/Math.max(total,1))*100));
        }
        elapsed+=seconds(clip.duration);if(clip.type==="video")source.pause();activeSource=null;
      }
      recorder.stop();const blob=await done;stream.getTracks().forEach(t=>t.stop());audioElement?.pause();audioElements.forEach(element=>element.pause());audioTimers.forEach(timer=>clearTimeout(timer));await audioContext?.close();
      if(stopRef.current){setStatus("Render dihentikan.");return;}
      let outputBlob=blob;let ext=blob.type.includes("mp4")?"mp4":"webm";
      if(ext!=="mp4"){
        setStatus("Mengonversi WebM ke MP4 dengan FFmpeg WebAssembly...");
        if(!ffmpegRef.current)ffmpegRef.current=createFFmpeg({log:false,corePath:"https://unpkg.com/@ffmpeg/core@0.11.0/dist/ffmpeg-core.js"});
        const ffmpeg=ffmpegRef.current;
        if(!ffmpeg.isLoaded())await ffmpeg.load();
        ffmpeg.FS("writeFile","input.webm",await fetchFile(blob));
        await ffmpeg.run("-i","input.webm","-c:v","libx264","-preset","ultrafast","-pix_fmt","yuv420p","-c:a","aac","-movflags","+faststart","output.mp4");
        const data=ffmpeg.FS("readFile","output.mp4");outputBlob=new Blob([data.buffer],{type:"video/mp4"});ext="mp4";
        try{ffmpeg.FS("unlink","input.webm");ffmpeg.FS("unlink","output.mp4");}catch{}
      }
      const url=URL.createObjectURL(outputBlob);const link=document.createElement("a");link.href=url;link.download=(project.title||"rikypee-film").toLowerCase().replace(/[^a-z0-9]+/g,"-")+"."+ext;link.click();setTimeout(()=>URL.revokeObjectURL(url),60000);
      setProgress(100);setStatus("Render selesai · "+ext.toUpperCase()+" · "+(outputBlob.size/1024/1024).toFixed(1)+" MB");onNotice?.("Video berhasil dirender dan diunduh.");
    }catch(error){console.error(error);setStatus("Render gagal: "+(error?.message||"kesalahan browser"));onNotice?.("Render gagal. Periksa memori perangkat dan format media.");}
    finally{try{if(recorder&&recorder.state!=="inactive")recorder.stop();}catch{}try{if(activeSource instanceof HTMLVideoElement){activeSource.pause();activeSource.removeAttribute("src");activeSource.load();}else if(activeSource instanceof HTMLImageElement){activeSource.src="";}}catch{}try{if(ffmpegRef.current?.isLoaded()){for(const file of ["input.webm","output.mp4"]){try{ffmpegRef.current.FS("unlink",file);}catch{}}}}catch{}stream.getTracks().forEach(track=>track.stop());audioElement?.pause();audioElements.forEach(element=>element.pause());audioTimers.forEach(timer=>clearTimeout(timer));try{await audioContext?.close();}catch{}setBusy(false);}
  }
  const promptFor=({scene,shot})=>{
    const location=(project.locations||[]).find(item=>item.id===scene.locationId);
    const characterLines=(project.characters||[]).map(item=>`- ${item.name}: ${item.gender||""}, ${item.age||""}; face ${item.face||"match reference"}; hair ${item.hair||"match reference"}; outfit ${item.outfit||"match reference"}; identity lock ${item.details||"preserve exact uploaded character reference"}; reference file ${item.referenceFile||"use attached character reference"}.`).join("\n");
    return [
      "CINEMATIC IMAGE-TO-VIDEO PROMPT",
      "PROJECT: "+project.title,
      "GENRE / STORY: "+project.genre+" · "+(project.synopsis||"Follow the established story."),
      "SCENE: "+scene.title+" · "+(scene.summary||""),
      "SHOT: "+shot.title,
      "CHARACTER REFERENCES (attach the matching reference images):\n"+(characterLines||"Use the character reference images supplied with this shot."),
      "LOCATION REFERENCE: "+(location?.name||"Use the scene location reference")+" · "+(location?.details||location?.architecture||"Preserve the supplied environment image and layout.")+" · reference file "+(location?.referenceFile||"attach the matching location image")+".",
      "ACTION: "+(shot.action||shot.description||"Show a restrained, believable action that advances the scene."),
      "FRAMING: "+(shot.framing||shot.shotSize||"cinematic composition"),
      "CAMERA: "+(shot.angle||shot.cameraAngle||"eye-level")+"; movement: "+(shot.movement||shot.cameraMovement||"slow controlled push-in")+".",
      "SCENE MOOD: "+(scene.mood||"cinematic")+"; time: "+(scene.time||"as in reference")+".",
      "DURATION: "+seconds(shot.duration)+" seconds. Generate one continuous shot, not a montage.",
      "VISUAL STYLE: "+(project.visualStyle||"Cinematic realistis")+", photorealistic cinematic drama, natural skin texture, controlled depth of field, physically plausible lighting.",
      "MOTION DIRECTION: subtle breathing, natural blinking, restrained facial micro-expressions, realistic body mechanics, coherent hair and fabric motion. Keep movement small and stable. Camera motion must be smooth and consistent.",
      "CONTINUITY LOCK: preserve exact face geometry, age, skin tone, hairstyle, wardrobe, body proportions, props, screen direction, environment layout, time of day and lighting from all attached reference images. Do not redesign any subject or location.",
      "NEGATIVE: no identity drift, no face morphing, no wardrobe or hairstyle changes, no extra people, no duplicated limbs, no deformed hands, no flicker, no jitter, no sudden zoom, no camera cut, no text, no subtitles, no watermark."
    ].join("\n");
  };
  return <section className="production-studio" id="production-studio">
    <div className="module-head"><div><div className="eyebrow">MODULE 13 · IMAGE-TO-VIDEO WORKFLOW</div><h2>AI Video & Render Studio</h2><p>Workflow B: siapkan prompt image-to-video per shot, lampirkan gambar referensi, impor hasil generasi, lalu susun dan render.</p></div><div className="module-icon"><Film size={24}/></div></div>
    <div className="engine-status-grid"><div className="engine-status"><Sparkles size={18}/><b>AI Video Generation</b><span>Prompt siap digunakan · model AI eksternal belum terhubung</span><small>Unggah hasil generasi AI ke timeline untuk diedit.</small></div><div className="engine-status"><Clapperboard size={18}/><b>Browser Render Engine</b><span className="engine-ready"><CheckCircle2 size={13}/> Aktif</span><small>Render browser memakai Canvas + MediaRecorder pada target 30 FPS. Audio track proyek yang sudah diimpor ikut dijadwalkan berdasarkan waktu mulai.</small></div></div>
    <div className="production-subhead"><div><h3>AI Video Prompt Queue</h3><p>Prompt disusun otomatis dari shot yang sudah dibuat.</p></div><span>{allShots.length} SHOT</span></div>
    {allShots.length?<div className="video-prompt-list">{allShots.map(({scene,shot},i)=><article className="video-prompt-card" key={shot.id}><div><b>{String(i+1).padStart(2,"0")} · {shot.title||"Shot tanpa judul"}</b><small>{scene.title} · {seconds(shot.duration)} detik</small></div><button className="secondary-btn small" onClick={()=>{navigator.clipboard?.writeText(promptFor({scene,shot}));onNotice?.("Prompt video disalin.");}}><Copy size={14}/> Salin prompt</button><label className="upload-video-btn"><Upload size={14}/> Tambah hasil video/gambar<input hidden type="file" accept="image/*,video/*" onChange={e=>importMedia(e.target.files,shot.id)}/></label></article>)}</div>:<div className="empty compact-empty">Belum ada shot. Buat shot terlebih dahulu.</div>}
    <div className="production-subhead"><div><h3>Timeline Editor</h3><p>Susun media sesuai urutan cerita. File disimpan dalam data proyek lokal.</p></div><span>{clips.length} KLIP · {total} DETIK</span></div>
    <div className="editor-toolbar"><label className="primary-btn"><Upload size={15}/> Import media<input hidden multiple type="file" accept="image/*,video/*" onChange={e=>importMedia(e.target.files)}/></label><label className="secondary-btn"><Music2 size={15}/> Tambah musik/audio<input hidden type="file" accept="audio/*" onChange={e=>addAudio(e.target.files?.[0])}/></label><label className="secondary-btn">Resolusi<select value={quality} onChange={e=>setQuality(e.target.value)}><option value="720">720p · ringan</option><option value="1080">1080p · berat</option></select></label><label className="secondary-btn">Rasio<select value={ratio} onChange={e=>setRatio(e.target.value)}><option>9:16</option><option>16:9</option><option>1:1</option></select></label></div>
    {audio&&<div className="audio-attached"><Music2 size={15}/><span>{audio.name}</span><button className="copy-btn" onClick={async()=>{setAudio(null);await persist(clips,null);}}>Hapus audio</button></div>}
    {activeClip&&<div className="clip-preview-panel"><div className="clip-preview-heading"><b>Preview Monitor</b><span>{activeClip.name}</span></div><div className="clip-preview-stage">{activeClip.type==="image"?<img src={activeClip.dataUrl} alt={"Preview "+activeClip.name}/>:<video key={activeClip.id} src={activeClip.dataUrl} controls playsInline preload="metadata"/>}</div><small>Pratinjau media terpilih · {activeClip.type.toUpperCase()} · {seconds(activeClip.duration)} detik pada timeline</small></div>}
    <div className="timeline-clip-list">{clips.length?clips.map((clip,i)=><article className={"timeline-clip "+(previewIndex===i?"selected":"")} key={clip.id} onClick={()=>setPreviewIndex(i)}><div className="clip-thumb">{clip.type==="image"?<img src={clip.dataUrl} alt="Preview klip"/>:<video src={clip.dataUrl} muted playsInline/>}</div><div className="clip-info"><b>{i+1}. {clip.name}</b><small>{clip.type.toUpperCase()} {clip.shotId?"· Terhubung ke shot":""}</small><label>Durasi (detik)<input type="number" min="1" max="120" value={clip.duration} onChange={e=>updateDuration(clip.id,e.target.value)} onClick={e=>e.stopPropagation()}/></label></div><div className="clip-actions"><button className="icon-btn" disabled={i===0} onClick={e=>{e.stopPropagation();moveClip(i,-1)}} aria-label="Geser ke atas">↑</button><button className="icon-btn" disabled={i===clips.length-1} onClick={e=>{e.stopPropagation();moveClip(i,1)}} aria-label="Geser ke bawah">↓</button><button className="icon-btn danger" onClick={e=>{e.stopPropagation();removeClip(clip.id)}} aria-label="Hapus klip"><Trash2 size={15}/></button></div></article>):<div className="empty compact-empty"><Upload size={22}/><b>Timeline masih kosong</b><span>Tambahkan gambar atau video hasil produksi untuk mulai menyusun film.</span></div>}</div>
    <div className="render-panel"><div><b>Final Video Render</b><span>Output {canvasSize[0]} × {canvasSize[1]} · 30 fps target · estimasi {total} detik</span><small>Output akhir diprioritaskan MP4. Jika browser menghasilkan WebM, studio mencoba mengonversinya ke MP4 menggunakan FFmpeg WebAssembly. Konversi membutuhkan memori dan koneksi untuk memuat engine.</small></div><button className="primary-btn" disabled={busy||!clips.length} onClick={render}>{busy?<><span className="spinner"/> Rendering {progress}%</>:<><Film size={16}/> Render & Download</>}</button>{busy&&<button className="secondary-btn" onClick={()=>{stopRef.current=true;}}>Stop render</button>}{status&&<div className="render-status">{status}</div>}{busy&&<div className="render-progress"><i style={{width:progress+"%"}}/></div>}</div>
    <div className="render-note"><AlertTriangle size={16}/><span>Generasi AI video belum aktif tanpa koneksi model. Render browser memproses media yang sudah tersedia pada target 30 FPS; untuk proyek panjang atau 1080p, gunakan perangkat dengan RAM cukup. Data proyek dan media tetap tersimpan lokal dan perlu backup JSON.</span></div>
    <canvas ref={canvasRef} className="render-canvas-hidden"/>
  </section>;
}
