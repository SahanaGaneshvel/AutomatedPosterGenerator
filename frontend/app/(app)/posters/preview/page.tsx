// app/(app)/posters/preview/page.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";

export default function PreviewPage() {
  const router = useRouter();
  const [isExporting, setIsExporting] = useState(false);

  const handleExport = async (format: string) => {
    setIsExporting(true);
    // TODO: Implement export functionality
    console.log(`Exporting as ${format}...`);
    setTimeout(() => {
      setIsExporting(false);
      alert(`${format} export will be available soon!`);
    }, 1500);
  };

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-slate-100">Poster Preview</h1>
          <p className="text-xs text-slate-400">
            Review your poster before exporting
          </p>
        </div>
        <Link
          href="/posters/new"
          className="rounded-lg border border-white/10 bg-slate-900/60 px-3 py-1.5 text-xs font-medium text-slate-300 hover:border-indigo-400 hover:bg-slate-900/80"
        >
          Edit
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-[2fr,1fr]">
        {/* Preview Area */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-6">
            <div className="aspect-[3/4] w-full rounded-xl bg-gradient-to-br from-indigo-900/40 via-slate-900 to-cyan-900/40 p-8 flex flex-col items-center justify-center text-center">
              <div className="text-4xl mb-4">🎨</div>
              <h2 className="text-lg font-semibold text-slate-200 mb-2">
                Poster Preview
              </h2>
              <p className="text-xs text-slate-400">
                Your generated poster will appear here
              </p>
              <p className="text-[10px] text-slate-500 mt-4">
                This is a placeholder. In production, this would show the actual generated poster.
              </p>
            </div>
          </div>
        </motion.div>

        {/* Export Options */}
        <div className="space-y-4">
          <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-4">
            <h3 className="mb-4 text-sm font-semibold text-slate-100">
              Export Options
            </h3>
            
            <div className="space-y-2">
              <button
                onClick={() => handleExport("Web PNG")}
                disabled={isExporting}
                className="w-full rounded-lg border border-white/10 bg-slate-800/60 px-4 py-2.5 text-left text-xs text-slate-200 hover:border-indigo-400 hover:bg-slate-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <div className="font-medium">Web PNG</div>
                <div className="text-[10px] text-slate-400">RGB, 1080px wide</div>
              </button>

              <button
                onClick={() => handleExport("Print PDF")}
                disabled={isExporting}
                className="w-full rounded-lg border border-white/10 bg-slate-800/60 px-4 py-2.5 text-left text-xs text-slate-200 hover:border-indigo-400 hover:bg-slate-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <div className="font-medium">Print PDF</div>
                <div className="text-[10px] text-slate-400">CMYK, 300 DPI</div>
              </button>

              <button
                onClick={() => handleExport("Instagram Post")}
                disabled={isExporting}
                className="w-full rounded-lg border border-white/10 bg-slate-800/60 px-4 py-2.5 text-left text-xs text-slate-200 hover:border-indigo-400 hover:bg-slate-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <div className="font-medium">Instagram Post</div>
                <div className="text-[10px] text-slate-400">1:1 aspect ratio</div>
              </button>

              <button
                onClick={() => handleExport("Instagram Story")}
                disabled={isExporting}
                className="w-full rounded-lg border border-white/10 bg-slate-800/60 px-4 py-2.5 text-left text-xs text-slate-200 hover:border-indigo-400 hover:bg-slate-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <div className="font-medium">Instagram Story</div>
                <div className="text-[10px] text-slate-400">9:16 aspect ratio</div>
              </button>

              <button
                onClick={() => handleExport("LinkedIn Banner")}
                disabled={isExporting}
                className="w-full rounded-lg border border-white/10 bg-slate-800/60 px-4 py-2.5 text-left text-xs text-slate-200 hover:border-indigo-400 hover:bg-slate-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <div className="font-medium">LinkedIn Banner</div>
                <div className="text-[10px] text-slate-400">Recommended size</div>
              </button>
            </div>

            {isExporting && (
              <div className="mt-4 flex items-center gap-2 text-xs text-slate-400">
                <span className="h-3 w-3 animate-spin rounded-full border-2 border-indigo-400 border-t-transparent" />
                Exporting...
              </div>
            )}
          </div>

          <div className="flex gap-2">
            <Link
              href="/dashboard"
              className="flex-1 rounded-lg border border-white/10 bg-slate-900/60 px-4 py-2 text-center text-xs font-medium text-slate-300 hover:border-indigo-400 hover:bg-slate-900/80 transition-colors"
            >
              Back to Dashboard
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

