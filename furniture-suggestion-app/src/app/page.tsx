"use client";

import { useCallback, useRef, useState } from "react";

export default function Home() {
  const [image, setImage] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [cameraActive, setCameraActive] = useState(false);

  const reset = useCallback(() => {
    setImage(null);
    setFile(null);
    setResult(null);
    setError(null);
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f || !f.type.startsWith("image/")) return;
    reset();
    setFile(f);
    const reader = new FileReader();
    reader.onload = () => setImage(reader.result as string);
    reader.readAsDataURL(f);
  };

  const startCamera = useCallback(async () => {
    reset();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
      streamRef.current = stream;
      if (videoRef.current) videoRef.current.srcObject = stream;
      setCameraActive(true);
    } catch (err) {
      setError("カメラにアクセスできません。権限を確認するか、写真のアップロードをお試しください。");
    }
  }, [reset]);

  const capturePhoto = useCallback(() => {
    const video = videoRef.current;
    if (!video || !streamRef.current) return;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(video, 0, 0);
    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const f = new File([blob], "photo.jpg", { type: "image/jpeg" });
        setFile(f);
        setImage(canvas.toDataURL("image/jpeg"));
        streamRef.current?.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
        setCameraActive(false);
      },
      "image/jpeg",
      0.9
    );
  }, []);

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setCameraActive(false);
  }, []);

  const handleSubmit = async () => {
    if (!file) {
      setError("写真を撮影するか、画像を選んでください。");
      return;
    }
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const formData = new FormData();
      formData.append("image", file);
      const res = await fetch("/api/analyze", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "分析に失敗しました");
      setResult(data.result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "エラーが発生しました");
    } finally {
      setLoading(false);
    }
  };

  const formatResult = (text: string) => {
    return (
      <div className="space-y-2">
        {text.split(/\n/).map((line, i) => {
          if (/^#+\s/.test(line)) {
            return (
              <h3 key={i} className="text-charcoal font-semibold text-lg mt-6 mb-2 first:mt-0">
                {line.replace(/^#+\s*/, "")}
              </h3>
            );
          }
          if (/^[-*]\s/.test(line) || /^\d+\.\s/.test(line)) {
            return (
              <li key={i} className="ml-4 mb-1 text-charcoal/90 list-disc">
                {line.replace(/^[-*]\s|^\d+\.\s/, "")}
              </li>
            );
          }
          if (line.trim()) {
            return (
              <p key={i} className="mb-2 text-charcoal/90">
                {line}
              </p>
            );
          }
          return <br key={i} />;
        })}
      </div>
    );
  };

  return (
    <main className="min-h-screen bg-cream text-charcoal">
      <div className="max-w-2xl mx-auto px-4 py-8 pb-24">
        <header className="text-center mb-10">
          <h1 className="text-2xl md:text-3xl font-bold text-charcoal mb-2">
            ルームアドバイザー
          </h1>
          <p className="text-charcoal/70 text-sm md:text-base">
            部屋の写真を撮るだけで、おすすめの家具と配置を提案します
          </p>
        </header>

        {/* カメラ or アップロード */}
        <section className="bg-white/80 rounded-2xl shadow-sm border border-white/90 p-6 mb-6">
          {!cameraActive && !image && (
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                type="button"
                onClick={startCamera}
                className="px-6 py-4 rounded-xl bg-sage text-white font-medium hover:bg-sage/90 transition"
              >
                カメラで撮影
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-6 py-4 rounded-xl bg-terracotta text-white font-medium hover:bg-terracotta/90 transition"
              >
                写真を選ぶ
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>
          )}

          {cameraActive && (
            <div className="space-y-4">
              <div className="relative rounded-xl overflow-hidden bg-charcoal/10 aspect-[4/3]">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex gap-3 justify-center">
                <button
                  type="button"
                  onClick={capturePhoto}
                  className="px-6 py-3 rounded-xl bg-sage text-white font-medium"
                >
                  この写真を使う
                </button>
                <button
                  type="button"
                  onClick={stopCamera}
                  className="px-6 py-3 rounded-xl bg-charcoal/20 text-charcoal"
                >
                  やめる
                </button>
              </div>
            </div>
          )}

          {image && !cameraActive && (
            <div className="space-y-4">
              <div className="relative rounded-xl overflow-hidden bg-charcoal/5 aspect-[4/3]">
                <img
                  src={image}
                  alt="選択した写真"
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="flex gap-3 justify-center">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="text-sm text-sage underline"
                >
                  別の写真に変更
                </button>
                <button type="button" onClick={reset} className="text-sm text-charcoal/60 underline">
                  クリア
                </button>
              </div>
            </div>
          )}
        </section>

        {/* 分析ボタン */}
        {image && (
          <div className="flex justify-center mb-6">
            <button
              type="button"
              onClick={handleSubmit}
              disabled={loading}
              className="px-8 py-4 rounded-xl bg-charcoal text-cream font-semibold disabled:opacity-60 disabled:cursor-not-allowed hover:bg-charcoal/90 transition"
            >
              {loading ? "分析中…" : "アドバイスをもらう"}
            </button>
          </div>
        )}

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-50 text-red-800 text-sm">
            {error}
          </div>
        )}

        {/* 結果 */}
        {result && (
          <section className="bg-white/80 rounded-2xl shadow-sm border border-white/90 p-6">
            <h2 className="text-lg font-semibold text-charcoal mb-4">アドバイス</h2>
            <div className="prose prose-sm max-w-none text-charcoal">
              {formatResult(result)}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
