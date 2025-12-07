// components/posters/PosterWizard.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";

const steps = ["VVIP Portrait", "Guests", "Event", "Sponsors", "Style"];

export function PosterWizard() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [isGenerating, setIsGenerating] = useState(false);

  const next = () => setStep((s) => Math.min(s + 1, steps.length - 1));
  const back = () => setStep((s) => Math.max(s - 1, 0));

  const handleGeneratePreview = async () => {
    setIsGenerating(true);
    
    // TODO: Collect form data and send to backend API
    // For now, just navigate to preview page
    try {
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Navigate to preview page
      router.push("/posters/preview");
    } catch (error) {
      console.error("Error generating preview:", error);
      setIsGenerating(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl rounded-3xl border border-white/10 bg-slate-950/80 p-6 backdrop-blur-xl">
      {/* Stepper */}
      <div className="mb-6 flex gap-3 overflow-x-auto text-[11px] text-slate-400">
        {steps.map((label, idx) => (
          <div key={label} className="flex items-center gap-2">
            <div
              className={`h-6 w-6 rounded-full text-center leading-6 ${
                idx === step
                  ? "bg-indigo-500 text-white"
                  : idx < step
                  ? "bg-emerald-500 text-white"
                  : "bg-slate-800 text-slate-300"
              }`}
            >
              {idx + 1}
            </div>
            <span className={idx === step ? "text-slate-100" : ""}>
              {label}
            </span>
          </div>
        ))}
      </div>

      {/* Content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.25 }}
          className="space-y-4 text-xs"
        >
          {step === 0 && <StepVvipPortrait />}
          {step === 1 && <StepGuests />}
          {step === 2 && <StepEvent />}
          {step === 3 && <StepSponsors />}
          {step === 4 && <StepStyle />}
        </motion.div>
      </AnimatePresence>

      {/* Footer */}
      <div className="mt-6 flex items-center justify-between text-xs">
        <button
          onClick={back}
          disabled={step === 0}
          className="rounded-lg px-3 py-1 text-slate-400 hover:text-slate-100 disabled:opacity-40"
        >
          Back
        </button>
        <button
          onClick={
            step === steps.length - 1
              ? handleGeneratePreview
              : next
          }
          disabled={isGenerating}
          className="rounded-lg bg-indigo-500 px-4 py-1.5 font-medium text-white hover:bg-indigo-400 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isGenerating ? (
            <span className="flex items-center gap-2">
              <span className="h-3 w-3 animate-spin rounded-full border-2 border-white border-t-transparent" />
              Generating...
            </span>
          ) : step === steps.length - 1 ? (
            "Generate preview"
          ) : (
            "Next"
          )}
        </button>
      </div>
    </div>
  );
}

function StepVvipPortrait() {
  return (
    <div className="grid gap-4 md:grid-cols-[1.2fr,1fr]">
      <div className="space-y-3">
        <h2 className="text-sm font-semibold text-slate-100">
          VVIP portrait source
        </h2>
        <p className="text-[11px] text-slate-400">
          Use an approved PR image whenever possible to comply with protocol.
        </p>

        <div className="space-y-2">
          <label className="block text-[11px] text-slate-300">
            Portrait option
          </label>
          <div className="grid grid-cols-2 gap-2">
            <button className="rounded-xl border border-indigo-500 bg-slate-900/70 px-3 py-2 text-left text-[11px]">
              Upload new photo
              <p className="mt-1 text-[10px] text-slate-400">
                Min 2000×3000px, clear face, neutral background.
              </p>
            </button>
            <button className="rounded-xl border border-white/10 bg-slate-900/70 px-3 py-2 text-left text-[11px]">
              Use approved PR image
              <p className="mt-1 text-[10px] text-slate-400">
                Choose from the official media library.
              </p>
            </button>
          </div>
        </div>

        <div className="space-y-2">
          <label className="block text-[11px] text-slate-300">
            Upload portrait (if selected)
          </label>
          <input
            type="file"
            accept="image/*"
            className="block w-full rounded-lg border border-white/10 bg-slate-900/60 px-2 py-1 text-[11px] file:mr-3 file:rounded-md file:border-0 file:bg-indigo-500 file:px-3 file:py-1 file:text-[11px] file:font-medium file:text-white hover:file:bg-indigo-400"
          />
        </div>

        <div className="space-y-2">
          <label className="block text-[11px] text-slate-300">
            Headshot credit
          </label>
          <input
            type="text"
            placeholder="Photo courtesy: Office of the Chancellor"
            className="w-full rounded-lg border border-white/10 bg-slate-900/70 px-3 py-2 text-[11px] text-slate-100 outline-none focus:border-indigo-400"
          />
        </div>
      </div>
      <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-4">
        <p className="text-[11px] font-medium text-slate-200">
          Preview (portrait focus)
        </p>
        <div className="mt-3 aspect-[3/4] rounded-xl bg-[radial-gradient(circle_at_top,_rgba(250,204,21,0.4),_transparent_55%),radial-gradient(circle_at_bottom,_rgba(15,23,42,1),_transparent_60%)]" />
        <p className="mt-3 text-[10px] text-slate-400">
          The portrait will be auto-centered and adjusted for print-ready
          resolution.
        </p>
      </div>
    </div>
  );
}

function StepGuests() {
  return (
    <div className="space-y-4">
      <h2 className="text-sm font-semibold text-slate-100">
        Guest details (for poster text)
      </h2>
      <p className="text-[11px] text-slate-400">
        Add full details for the chief guest and any key dignitaries. These
        fields power the text layout.
      </p>

      {/* Single guest block; in real app, map over array */}
      <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-4 space-y-3">
        <div className="grid gap-3 md:grid-cols-2">
          <Field label="Full name" required placeholder="Dr. A. P. J. Abdul Kalam" />
          <Field label="Title / role" required placeholder="Former President of India" />
        </div>
        <Field
          label="Affiliation"
          placeholder="Government of India / DRDO / ISRO"
        />
        <Field label="Headshot credit" placeholder="Official Press Office" />
        <div>
          <label className="mb-1 block text-[11px] text-slate-300">
            Short bio (2–3 lines)
          </label>
          <textarea
            rows={3}
            className="w-full rounded-lg border border-white/10 bg-slate-900/70 px-3 py-2 text-[11px] text-slate-100 outline-none focus:border-indigo-400"
            placeholder="Dr. Kalam was an aerospace scientist who served as the 11th President of India..."
          />
        </div>
      </div>

      <button className="rounded-xl border border-dashed border-white/20 bg-slate-900/40 px-3 py-2 text-[11px] text-slate-300 hover:border-indigo-400">
        + Add another guest
      </button>
    </div>
  );
}

function StepEvent() {
  return (
    <div className="space-y-4">
      <h2 className="text-sm font-semibold text-slate-100">
        Event metadata
      </h2>
      <p className="text-[11px] text-slate-400">
        These details appear in the main content area of the poster.
      </p>

      <div className="grid gap-3 md:grid-cols-2">
        <Field label="Event title" required placeholder="Distinguished Lecture Series: Vision for India 2047" />
        <Field label="Department / Organizer" required placeholder="Department of Computing Technologies, SRMIST" />
        <Field label="Date" required type="date" />
        <Field label="Time" type="time" />
        <Field label="Venue" required placeholder="Dr. T. P. Ganesan Auditorium" />
        <Field label="Contact info" placeholder="Prof. Sandiya G K – +91-XXXXXXXXXX" />
      </div>

      <div className="grid gap-3 md:grid-cols-[2fr,1.2fr]">
        <Field label="Registration link" type="url" placeholder="https://..." />
        <div>
          <label className="mb-1 block text-[11px] text-slate-300">
            Registration QR (optional)
          </label>
          <input
            type="file"
            accept="image/*"
            className="block w-full rounded-lg border border-white/10 bg-slate-900/60 px-2 py-1 text-[11px]"
          />
          <p className="mt-1 text-[10px] text-slate-400">
            Or let the system auto-generate from the link during export.
          </p>
        </div>
      </div>
    </div>
  );
}

function StepSponsors() {
  return (
    <div className="space-y-4">
      <h2 className="text-sm font-semibold text-slate-100">
        Sponsor logos & assets
      </h2>
      <p className="text-[11px] text-slate-400">
        Upload transparent PNG or SVG logos for clean placement.
      </p>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <label className="block text-[11px] text-slate-300">
            Sponsor logos (PNG / SVG)
          </label>
          <input
            type="file"
            multiple
            accept="image/png,image/svg+xml"
            className="block w-full rounded-lg border border-white/10 bg-slate-900/60 px-2 py-1 text-[11px]"
          />
          <p className="text-[10px] text-slate-400">
            You can reorder logos later in the layout preview.
          </p>
        </div>
        <div className="space-y-2">
          <label className="block text-[11px] text-slate-300">
            Brand assets
          </label>
          <input
            type="file"
            multiple
            accept="image/*"
            className="block w-full rounded-lg border border-white/10 bg-slate-900/60 px-2 py-1 text-[11px]"
          />
          <p className="text-[10px] text-slate-400">
            Department crest, institute lockup, partner institution logos.
          </p>
        </div>
      </div>
    </div>
  );
}

function StepStyle() {
  return (
    <div className="space-y-4">
      <h2 className="text-sm font-semibold text-slate-100">Style & exports</h2>
      <p className="text-[11px] text-slate-400">
        Choose the overall mood and output formats you need.
      </p>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-3">
          <Field label="Template" placeholder="VVIP Gold Focus" />
          <div>
            <label className="mb-1 block text-[11px] text-slate-300">
              Color palette
            </label>
            <div className="flex flex-wrap gap-2">
              {["ReactBits Dark", "SRM Blue", "Gold Accent", "Custom"].map(
                (name) => (
                  <button
                    key={name}
                    className="rounded-full border border-white/10 bg-slate-900/70 px-3 py-1 text-[11px] text-slate-300 hover:border-indigo-400"
                  >
                    {name}
                  </button>
                )
              )}
            </div>
          </div>
          <div>
            <label className="mb-1 block text-[11px] text-slate-300">
              Typography
            </label>
            <div className="flex flex-wrap gap-2">
              {["Formal Serif", "Modern Sans", "Minimal"].map((name) => (
                <button
                  key={name}
                  className="rounded-full border border-white/10 bg-slate-900/70 px-3 py-1 text-[11px] text-slate-300 hover:border-indigo-400"
                >
                  {name}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="mb-1 block text-[11px] text-slate-300">
              Orientation
            </label>
            <div className="flex gap-2 text-[11px]">
              <button className="rounded-full border border-indigo-500 bg-slate-900/70 px-3 py-1">
                Portrait
              </button>
              <button className="rounded-full border border-white/10 bg-slate-900/70 px-3 py-1">
                Landscape
              </button>
              <button className="rounded-full border border-white/10 bg-slate-900/70 px-3 py-1">
                Square
              </button>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <label className="block text-[11px] text-slate-300">
            Delivery formats
          </label>
          <div className="space-y-2 text-[11px]">
            <label className="flex items-center gap-2">
              <input type="checkbox" defaultChecked className="h-3 w-3" />
              <span>Web PNG (RGB, 1080px wide)</span>
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" defaultChecked className="h-3 w-3" />
              <span>Print PDF (CMYK, 300 DPI)</span>
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" defaultChecked className="h-3 w-3" />
              <span>Social: Instagram Post (1:1)</span>
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" className="h-3 w-3" />
              <span>Social: Instagram Story (9:16)</span>
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" className="h-3 w-3" />
              <span>Social: LinkedIn Banner</span>
            </label>
          </div>
        </div>
      </div>
    </div>
  );
}

function Field({
  label,
  placeholder,
  required,
  type = "text"
}: {
  label: string;
  placeholder?: string;
  required?: boolean;
  type?: string;
}) {
  return (
    <div className="space-y-1">
      <label className="block text-[11px] text-slate-300">
        {label} {required && <span className="text-red-400">*</span>}
      </label>
      <input
        type={type}
        placeholder={placeholder}
        className="w-full rounded-lg border border-white/10 bg-slate-900/70 px-3 py-2 text-[11px] text-slate-100 outline-none focus:border-indigo-400"
      />
    </div>
  );
}
