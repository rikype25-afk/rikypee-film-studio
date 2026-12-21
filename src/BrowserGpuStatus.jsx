import React, { useEffect, useState } from "react";
import { Cpu, RefreshCw, ShieldAlert, CheckCircle2, AlertTriangle } from "lucide-react";

export default function BrowserGpuStatus() {
  const [checking, setChecking] = useState(false);
  const [result, setResult] = useState(null);

  async function checkDevice() {
    setChecking(true);
    setResult(null);
    try {
      const secure = window.isSecureContext;
      const gpu = navigator.gpu;
      if (!secure) {
        setResult({ level: "bad", title: "Koneksi tidak aman", detail: "WebGPU membutuhkan HTTPS atau localhost. Buka website melalui alamat HTTPS." });
        return;
      }
      if (!gpu) {
        setResult({ level: "bad", title: "WebGPU tidak tersedia", detail: "Browser atau perangkat ini belum menyediakan WebGPU. Coba Chrome versi terbaru dan periksa dukungan GPU Android." });
        return;
      }
      const adapter = await gpu.requestAdapter({ powerPreference: "high-performance" });
      if (!adapter) {
        setResult({ level: "bad", title: "GPU tidak terdeteksi", detail: "Browser memiliki WebGPU, tetapi tidak menemukan adapter GPU yang dapat digunakan." });
        return;
      }
      const info = adapter.info || {};
      const name = [info.vendor, info.architecture, info.device].filter(Boolean).join(" · ");
      const maxBuffer = adapter.limits?.maxBufferSize;
      const memory = navigator.deviceMemory;
      setResult({
        level: "good",
        title: "WebGPU tersedia",
        detail: "Perangkat lolos pemeriksaan awal. Ini belum menjamin model AI besar dapat dijalankan; kapasitas memori GPU perlu diuji saat model dimuat.",
        device: name || "GPU terdeteksi (detail disembunyikan browser)",
        limits: maxBuffer ? "Batas buffer GPU: " + Math.round(maxBuffer / 1024 / 1024) + " MB" : "",
        memory: memory ? "Perkiraan RAM perangkat: " + memory + " GB" : ""
      });
    } catch (error) {
      setResult({ level: "warn", title: "Pemeriksaan gagal", detail: error?.message || "Browser menolak akses WebGPU. Periksa pengaturan browser dan dukungan perangkat." });
    } finally {
      setChecking(false);
    }
  }

  useEffect(() => { checkDevice(); }, []);

  const color = result?.level === "good" ? "#15803d" : result?.level === "warn" ? "#b45309" : "#b91c1c";
  return <section style={{ margin: "16px 0", padding: 16, border: "1px solid var(--border, #dedbe5)", borderRadius: 14, background: "var(--panel, #fff)" }}>
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 9, fontWeight: 700 }}><Cpu size={18}/> Pemeriksaan GPU perangkat</div>
      <button type="button" onClick={checkDevice} disabled={checking} style={{ display: "inline-flex", alignItems: "center", gap: 6, border: "1px solid var(--border, #dedbe5)", borderRadius: 9, padding: "7px 10px", background: "transparent", color: "inherit" }}>
        <RefreshCw size={14}/> {checking ? "Memeriksa..." : "Periksa ulang"}
      </button>
    </div>
    {!result && <p style={{ margin: "10px 0 0", fontSize: 13, opacity: .75 }}>Sedang memeriksa dukungan WebGPU...</p>}
    {result && <div style={{ marginTop: 12, color }}>
      <div style={{ display: "flex", alignItems: "center", gap: 7, fontWeight: 700 }}>
        {result.level === "good" ? <CheckCircle2 size={17}/> : result.level === "warn" ? <AlertTriangle size={17}/> : <ShieldAlert size={17}/>}
        {result.title}
      </div>
      <p style={{ margin: "6px 0", color: "var(--text, inherit)", fontSize: 13, lineHeight: 1.5 }}>{result.detail}</p>
      {result.device && <div style={{ fontSize: 12, color: "var(--muted, #777)", lineHeight: 1.6 }}>{result.device}{result.limits && " · " + result.limits}{result.memory && " · " + result.memory}</div>}
    </div>}
    <p style={{ margin: "10px 0 0", fontSize: 12, opacity: .65, lineHeight: 1.5 }}>Pemeriksaan ini hanya mengecek akses GPU browser. Untuk memastikan kompatibilitas model, lanjutkan dengan tombol Muat model AI pada bagian generator.</p>
  </section>;
}
