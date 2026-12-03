"use client";
import React, { useState } from "react";
import Head from "next/head";
import { axiosNodeInstance } from "@/lib/axiosInstance";
import { Copy, Check, Loader2, Unlock, RotateCcw, AlertCircle } from "lucide-react";

const DECRYPT_ENDPOINT = `${(process.env.NEXT_PUBLIC_NODE_API_URL || "").replace(/\/lookup\/?$/, "")}/decrypt`;

function extractEncryptedString(rawInput) {
  const trimmed = (rawInput || "")
    .trim()
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2018\u2019]/g, "'");

  if (!trimmed) return "";

  if (trimmed.startsWith("{")) {
    try {
      const parsed = JSON.parse(trimmed);
      if (typeof parsed?.data === "string") {
        return parsed.data.trim();
      }
    } catch {
      // Fall through if not valid JSON
    }
  }

  return trimmed.replace(/^"|"$/g, "");
}

export default function DecryptTestPage() {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [responseData, setResponseData] = useState(null);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const handleDecrypt = async (e) => {
    e.preventDefault();
    const encryptedStr = extractEncryptedString(input);

    if (!encryptedStr) {
      setError("Please paste an encrypted string or JSON payload with a \"data\" field.");
      return;
    }

    setError("");
    setResponseData(null);
    setLoading(true);

    try {
      const url = DECRYPT_ENDPOINT.startsWith("http")
        ? DECRYPT_ENDPOINT
        : "/api/v1/vehicle-lookup/decrypt";

      const res = await axiosNodeInstance.post(url, {
        data: encryptedStr,
      });

      setResponseData(res.data);
    } catch (err) {
      console.error("Decrypt API error:", err);
      const apiErr = err?.response?.data;
      setError(
        apiErr?.message ||
          err?.message ||
          "Failed to decrypt payload. Please check the input and try again.",
      );
      if (apiErr) {
        setResponseData(apiErr);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (!responseData) return;
    navigator.clipboard.writeText(JSON.stringify(responseData, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <>
      <Head>
        <title>Decrypt API Tester | Temporary Tool</title>
        <meta name="robots" content="noindex, nofollow" />
      </Head>

      <main className="w-full py-10 px-4 text-white font-secondary">
        <div className="max-w-3xl mx-auto space-y-6">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-semibold">
              Temporary Dev Tool
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold font-primary">
              Vehicle Lookup Decrypt Tester
            </h1>
            <p className="text-xs sm:text-sm text-white/60 font-mono break-all">
              POST {DECRYPT_ENDPOINT.startsWith("http") ? DECRYPT_ENDPOINT : "/api/v1/vehicle-lookup/decrypt"}
            </p>
          </div>

          <form
            onSubmit={handleDecrypt}
            className="p-5 sm:p-6 rounded-2xl bg-white/[0.05] border border-white/15 space-y-4"
          >
            <div>
              <label className="text-xs font-semibold text-white/75 mb-2 block">
                Encrypted Payload (JSON with <code className="text-fourth">&quot;data&quot;</code> or raw encrypted string)
              </label>
              <textarea
                rows={5}
                value={input}
                onChange={(e) => {
                  setInput(e.target.value);
                  if (error) setError("");
                }}
                placeholder={`{\n  "data": "8yCWFgucUFw6FmJrVAsZZh1M5sUIibuX..."\n}`}
                className="w-full rounded-xl bg-black/40 border border-white/20 focus:border-fourth focus:outline-none p-3.5 text-xs sm:text-sm font-mono text-white placeholder-white/35"
              />
            </div>

            {error && (
              <p className="text-xs font-semibold text-rose-400 flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </p>
            )}

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-fourth hover:bg-blue-600 disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Decrypting...</span>
                  </>
                ) : (
                  <>
                    <Unlock className="w-4 h-4" />
                    <span>Decrypt Payload</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setInput("");
                  setResponseData(null);
                  setError("");
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-sm font-semibold text-white/80 hover:text-white transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Clear</span>
              </button>
            </div>
          </form>

          {responseData && (
            <section className="p-5 sm:p-6 rounded-2xl bg-white/[0.05] border border-white/15 space-y-3">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-sm font-semibold text-emerald-300">
                  Decrypted Response
                </h2>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-semibold text-white/80 hover:text-white transition-colors cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy JSON</span>
                    </>
                  )}
                </button>
              </div>

              <pre className="p-4 rounded-xl bg-black/50 border border-white/10 text-xs font-mono text-emerald-200 overflow-x-auto max-h-[500px]">
                {JSON.stringify(responseData, null, 2)}
              </pre>
            </section>
          )}
        </div>
      </main>
    </>
  );
}
