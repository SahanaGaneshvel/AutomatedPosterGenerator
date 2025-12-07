// components/shell/AuthShell.tsx
import { ReactNode } from "react";

export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-4xl rounded-3xl border border-white/10 bg-slate-950/70 p-8 backdrop-blur-xl shadow-[0_0_80px_rgba(15,23,42,0.8)] grid gap-8 md:grid-cols-[1.1fr,1fr]">
        <div className="flex flex-col justify-between gap-6">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-slate-200">
              PosterGen Studio
              <span className="h-1 w-1 rounded-full bg-emerald-400" />
              VVIP Event Design
            </p>
            <h1 className="mt-4 text-3xl font-semibold leading-tight">
              Design VVIP posters
              <span className="text-indigo-400"> in minutes</span>.
            </h1>
            <p className="mt-3 text-sm text-slate-300">
              Log in with your campus account and let the AI handle layout,
              typography, and export formats.
            </p>
          </div>
          <ul className="space-y-2 text-xs text-slate-400">
            <li>• Auto-generate print & social exports</li>
            <li>• Preserve official branding and VVIP protocols</li>
            <li>• Collaborate with faculty & design teams</li>
          </ul>
        </div>
        <div className="flex flex-col justify-center">
          {children}
        </div>
      </div>
    </div>
  );
}
