// components/templates/TemplateCard.tsx
"use client";

import { motion } from "framer-motion";
import Link from "next/link";

export function TemplateCard({
  template,
  delay = 0
}: {
  template: { id: string; name: string; orientation: string; tags: string[] };
  delay?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, delay }}
      whileHover={{ y: -4 }}
      className="group relative overflow-hidden rounded-2xl border border-white/10 bg-slate-950/70 p-3 backdrop-blur-xl"
    >
      <div className="mb-3 aspect-[3/4] rounded-xl bg-[radial-gradient(circle_at_top,_rgba(79,70,229,0.5),_transparent_60%),radial-gradient(circle_at_bottom,_rgba(6,182,212,0.5),_transparent_55%)]" />
      <div className="space-y-1 text-xs">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-medium text-slate-50">{template.name}</h3>
          <span className="rounded-full bg-slate-900/80 px-2 py-0.5 text-[10px] text-slate-300">
            {template.orientation}
          </span>
        </div>
        <div className="flex flex-wrap gap-1">
          {template.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full bg-slate-900/70 px-2 py-0.5 text-[10px] text-slate-400"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>
      <Link
        href={`/app/posters/new?templateId=${template.id}`}
        className="mt-3 inline-flex w-full items-center justify-center rounded-xl bg-indigo-500 px-3 py-1.5 text-[11px] font-medium text-white hover:bg-indigo-400"
      >
        Use template
      </Link>
    </motion.div>
  );
}
