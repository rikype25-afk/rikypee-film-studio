import React, { useEffect, useRef, useState } from "react";
import { Cpu, Download, ImagePlus, Loader2, AlertTriangle, CheckCircle2, XCircle } from "lucide-react";

const MODEL_ID = "prism-ml/bonsai-image-ternary-4B-mlx-2bit";
const CDN_URL = "https://cdn.jsdelivr.net/npm/@huggingface/diffusers@0.0.1-preview.2";

export default function LocalImageGenerator({ prompt, onGenerated }) {
  const pipelineRef = useRef(null);
  const moduleRef = useRef(null);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState("Belum dimuat");
  const [error, setError] = useState("");
  const [ready, setReady] = useState(false);
  const [preview, setPreview] = useState("");

  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview);
  }, [preview]);

  async function loadModel() {
    if (loading || ready) return;
    setLoading(true);
    setError("");
    setProgress(0);
    setStatus("Memeriksa dukungan model dan GPU...");
    try {
      if (!window.isSecureContext || !navigator.gpu) {
        throw new Error("WebGPU tidak tersedia. Gunakan Chrome Android terbaru melalui HTTPS dan pastikan perangkat mendukung WebGPU.");
      }
      const mod = await import(/* @vite-ignore */ CDN_URL);
      moduleRef.current = mod;
      const support = await mod.DiffusionPipeline.checkAvailability(MODEL_ID);
      if (!support.ok) throw new Error(support.reason || "GPU atau model ini belum didukung perangkat.");
      setStatus("Mengunduh model AI (sekitar 3,9 GB)...");
      const pipe = await mod.DiffusionPipeline.from_pretrained(MODEL_ID, {
        device_map: "cpu",
        progress_callback: ({ phase, component, loaded, total }) => {
          if (typeof loaded === "number" && typeof total === "number" && total > 0) {
            setProgress(Math.min(99, Math.round((loaded / total) * 100)));
          }
          const label = component || "model";
          if (phase === "download" || phase === "open" || phase === "loaded") {
            setStatus("Memuat " + label + (phase === "loaded" ? " selesai." : "..."));
          } else if (phase) {
            setStatus("Menyiapkan " + label + "...");
          }
        }
      });
      if (typeof pipe.enable_model_cpu_offload === "function") pipe.enable_model_cpu_offload();
      pipelineRef.current = pipe;
      setProgress(100);
      setReady(true);
      setStatus("Model siap digunakan. Model tersimpan di cache browser jika didukung.");
    } catch (err) {
      setError(err?.message || "Model gagal dimuat.");
      setStatus("Model belum siap");
    } finally {
      setLoading(false);
    }
  }

  async function generate() {
    if (!pipelineRef.current || !prompt.trim() || generating) return;
    setGenerating(true);
    setError("");
    setProgress(0);
    setStatus("Menyiapkan gambar...");
    try {
      const { images } = await pipelineRef.current({
        prompt: prompt.trim(),
        height: 512,
        width: 512,
        num_inference_steps: 4,
        progress_callback: (stage, current, total) => {
          if (typeof current === "number" && typeof total === "number" && total > 0) {
            setProgress(Math.min(99, Math.round((current / total) * 100)));
          }
          if (stage) setStatus("Proses gambar: " + String(stage));
        }
      });
      if (!images?.[0]?.toBlob) throw new Error("Engine tidak mengembalikan gambar yang valid.");
      const blob = await images[0].toBlob();
      const file = new File([blob], "rikypee-ai-generated.png", { type: blob.type || "image/png" });
      const url = URL.createObjectURL(blob);
      setPreview(old => {
        if (old) URL.revokeObjectURL(old);
        return url;
      });
      onGenerated?.(file);
      setProgress(100);
      setStatus("Gambar selesai dibuat di perangkat.");
    } catch (err) {
      setError(err?.message || "Generasi gambar gagal. Periksa kapasitas GPU dan coba lagi.");
      setStatus("Generasi gagal");
    } finally {
      setGenerating(false);
    }
  }

  async function releaseModel() {
    if (generating || loading) return;
    try {
      await pipelineRef.current?.dispose?.();
    } catch {}
    pipelineRef.current = null;
    moduleRef.current = null;
    setReady(false);
    setProgress(0);
    setStatus("Model dilepas dari memori GPU.");
  }

  return <section style={{ marginTop: 14, padding: 14, border: "1px solid var(--border, #dedbe5)", borderRadius: 13, background: "var(--panel, #fff)" }}>
    <div style={{ display: "flex", alignItems: "center", gap: 8, fontWeight: 750 }}><Cpu size={17}/> Generator AI lokal</div>
    <p style={{ fontSize: 12, lineHeight: 1.55, opacity: .75, margin: "7px 0 12px" }}>Model open-source berjalan di GPU browser tanpa API dan tanpa biaya layanan. Unduhan pertama sekitar 3,9 GB; gunakan Wi-Fi dan ruang penyimpanan yang cukup. Beban GPU Android cukup berat.</p>
    <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
      {!ready ? <button type="button" className="secondary-btn" onClick={loadModel} disabled={loading || generating}><Download size={15}/>{loading ? "Memuat model..." : "Muat model AI (±3,9 GB)"}</button> : <button type="button" className="secondary-btn" onClick={generate} disabled={generating || !prompt.trim()}><ImagePlus size={15}/>{generating ? "Membuat gambar..." : "Buat gambar dari prompt"}</button>}
      {ready && <button type="button" className="secondary-btn" onClick={releaseModel} disabled={generating}>Lepas model</button>}
    </div>
    {(loading || generating) && <div style={{ marginTop: 12 }}>
      <div style={{ height: 7, borderRadius: 20, background: "var(--border, #dedbe5)", overflow: "hidden" }}><div style={{ width: progress + "%", height: "100%", background: "var(--accent, #8b5cf6)", transition: "width .25s" }}/></div>
      <small style={{ display: "block", marginTop: 6, opacity: .7 }}>{progress}% · {status}</small>
    </div>}
    {!loading && !generating && <small style={{ display: "block", marginTop: 9, opacity: .7 }}>{status}</small>}
    {error && <div style={{ display: "flex", gap: 7, alignItems: "flex-start", marginTop: 10, color: "#b91c1c", fontSize: 12 }}><AlertTriangle size={15}/><span>{error}</span></div>}
    {preview && <div style={{ marginTop: 12 }}>
      <img src={preview} alt="Hasil gambar AI lokal" style={{ display: "block", width: "100%", maxWidth: 420, borderRadius: 10, border: "1px solid var(--border, #dedbe5)" }}/>
      <div style={{ display: "flex", gap: 6, alignItems: "center", marginTop: 7, color: "#15803d", fontSize: 12 }}><CheckCircle2 size={14}/> Hasil otomatis dipilih untuk disimpan ke proyek.</div>
    </div>}
    <div style={{ display: "flex", gap: 6, alignItems: "flex-start", marginTop: 10, fontSize: 11, lineHeight: 1.5, opacity: .65 }}><XCircle size={13}/> Jangan tutup tab saat model diunduh atau gambar dibuat. Hasil dan kecepatan bergantung pada dukungan WebGPU serta memori perangkat.</div>
  </section>;
}
