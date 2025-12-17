"use client";

import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  MapPin,
  ShieldCheck,
  GraduationCap,
  Phone,
  Mail,
  Calendar,
  Home,
  ArrowRight,
  CheckCircle2,
  XCircle,
  Loader2,
} from "lucide-react";

type InquiryPayload = {
  fullName: string;
  email: string;
  phone: string;
  university: string;
  program: string;
  moveInMonth: string;
  stayLength: string;
  roomType: string;
  monthlyBudgetAED: string;
  notes: string;
  source: string;
  submittedAtISO: string;
};

function getSheetsEndpoint(): string {
  return "https://script.google.com/macros/s/AKfycbytPYX8Gk33FyCz7m2-9FDbGMrG8wHH93Bn5oJNOQ8zBXpuNovdfKn6gI_uTWjoH5_eiA/exec";
}


export default function Page() {
  const [mounted, setMounted] = useState(false);
  const [endpoint, setEndpoint] = useState("");

  // Form state
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [university, setUniversity] = useState("");
  const [program, setProgram] = useState("");
  const [moveInMonth, setMoveInMonth] = useState("");
  const [stayLength, setStayLength] = useState("6–12 months");
  const [roomType, setRoomType] = useState("Shared");
  const [monthlyBudgetAED, setMonthlyBudgetAED] = useState("2500");
  const [notes, setNotes] = useState("");

  // UI state
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState<
    | { type: "success"; msg: string }
    | { type: "error"; msg: string }
    | null
  >(null);

  useEffect(() => {
    setMounted(true);
    setEndpoint(getSheetsEndpoint());
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4200);
    return () => clearTimeout(t);
  }, [toast]);

  const canSubmit = useMemo(() => {
    return (
      fullName.trim().length >= 2 &&
      email.trim().includes("@") &&
      phone.trim().length >= 7 &&
      university.trim().length >= 2 &&
      moveInMonth.trim().length >= 3
    );
  }, [fullName, email, phone, university, moveInMonth]);

  async function submitInquiry() {
    setToast(null);

    const payload: InquiryPayload = {
      fullName: fullName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      university: university.trim(),
      program: program.trim(),
      moveInMonth: moveInMonth.trim(),
      stayLength,
      roomType,
      monthlyBudgetAED: monthlyBudgetAED.trim(),
      notes: notes.trim(),
      source: "securemyscholarship",
      submittedAtISO: new Date().toISOString(),
    };

    // Save locally as fallback (so you never lose the lead)
    try {
      const prev = JSON.parse(localStorage.getItem("sms_inquiries") || "[]");
      prev.unshift(payload);
      localStorage.setItem("sms_inquiries", JSON.stringify(prev.slice(0, 200)));
    } catch {
      // ignore
    }

    if (!endpoint) {
      setToast({
        type: "error",
        msg: "Saved locally, but Google Sheets endpoint is NOT set. Add NEXT_PUBLIC_SHEETS_ENDPOINT in .env.local (and restart).",
      });
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // Apps Script web apps often need simple CORS-friendly requests
        body: JSON.stringify(payload),
      });

      // Apps Script may return 200 with text; accept any 2xx as success
      if (!res.ok) {
        const txt = await res.text().catch(() => "");
        throw new Error(txt || `Request failed (${res.status})`);
      }

      setToast({ type: "success", msg: "Inquiry submitted ✅ Added to Google Sheets." });

      // Reset fields (keep budget defaults)
      setFullName("");
      setEmail("");
      setPhone("");
      setUniversity("");
      setProgram("");
      setMoveInMonth("");
      setStayLength("6–12 months");
      setRoomType("Shared");
      setMonthlyBudgetAED("2500");
      setNotes("");
    } catch (e: any) {
      setToast({
        type: "error",
        msg: `Saved locally, but Google Sheets submit failed. Check Apps Script deployment + access (Execute as Me, Access: Anyone). Details: ${String(
          e?.message || e
        )}`,
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-slate-50 text-slate-900">
      {/* Top nav */}
      <div className="sticky top-0 z-40 border-b border-slate-200/60 bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-2xl bg-slate-900 text-white shadow-sm">
              <Home className="h-5 w-5" />
            </div>
            <div className="leading-tight">
              <div className="text-base font-semibold">SecureMyScholarship</div>
              <div className="text-xs text-slate-500">Student stays, made simple</div>
            </div>
          </div>

          <div className="hidden items-center gap-6 text-sm text-slate-600 md:flex">
            <a href="#why" className="hover:text-slate-900">
              Why us
            </a>
            <a href="#options" className="hover:text-slate-900">
              Options
            </a>
            <a href="#location" className="hover:text-slate-900">
              Location
            </a>
            <a href="#faq" className="hover:text-slate-900">
              FAQ
            </a>
          </div>

          <div className="flex items-center gap-2">
            <a
              href="#enquire"
              className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-slate-800"
            >
              Enquire <ArrowRight className="h-4 w-4" />
            </a>
          </div>
        </div>
      </div>

      {/* Hero */}
      <section className="mx-auto max-w-6xl px-4 pt-10 md:pt-14">
        <div className="grid items-center gap-8 md:grid-cols-2">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="space-y-5"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1 text-sm text-slate-700 shadow-sm">
              <MapPin className="h-4 w-4" />
              Al Barsha, Dubai (near metro) — 1 stop from university
            </div>

            <h1 className="text-4xl font-bold tracking-tight md:text-5xl">
              Find a modern stay near uni — fast.
            </h1>

            <p className="max-w-xl text-slate-600">
              Student accommodation near Al Barsha — 1 metro stop from university. Furnished options,
              flexible terms, and a smooth onboarding experience designed for busy students.
            </p>

            <div className="flex flex-wrap gap-3">
              <a
                href="#enquire"
                className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-slate-800"
              >
                Start inquiry <ArrowRight className="h-4 w-4" />
              </a>
              <a
                href="#location"
                className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-900 shadow-sm hover:bg-slate-50"
              >
                See location <MapPin className="h-4 w-4" />
              </a>
            </div>

            <div className="grid max-w-xl grid-cols-3 gap-3 pt-4">
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="text-xs text-slate-500">Commute</div>
                <div className="mt-1 text-lg font-semibold">~1 metro</div>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="text-xs text-slate-500">Move-in</div>
                <div className="mt-1 text-lg font-semibold">Flexible</div>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="text-xs text-slate-500">Support</div>
                <div className="mt-1 text-lg font-semibold">Fast replies</div>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.45 }}
            className="relative"
          >
            <div className="rounded-3xl border border-slate-200 bg-white p-3 shadow-sm">
              <div className="relative overflow-hidden rounded-2xl">
                <img
                  src="/al-barsha-metro.png"
                  alt="Al Barsha Metro Station"
                  className="h-[360px] w-full object-cover"
                />
                <div className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-full bg-white/90 px-3 py-1 text-sm text-slate-800 shadow-sm backdrop-blur">
                  <MapPin className="h-4 w-4" />
                  Al Barsha Metro Station
                </div>
              </div>

              <div className="grid gap-3 p-4 md:grid-cols-2">
                <div className="rounded-2xl border border-slate-200 bg-white p-4">
                  <div className="flex items-center gap-2 text-sm font-semibold">
                    <ShieldCheck className="h-4 w-4" /> Verified stays
                  </div>
                  <div className="mt-1 text-sm text-slate-600">
                    Clean, furnished, student-friendly places.
                  </div>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-4">
                  <div className="flex items-center gap-2 text-sm font-semibold">
                    <GraduationCap className="h-4 w-4" /> Student-first
                  </div>
                  <div className="mt-1 text-sm text-slate-600">Near metro — built for convenience.</div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Why */}
      <section id="why" className="mx-auto max-w-6xl px-4 pt-14">
        <div className="grid gap-6 md:grid-cols-3">
          {[
            {
              icon: <MapPin className="h-5 w-5" />,
              title: "Prime location",
              desc: "Al Barsha — 1 metro stop away from university for easy daily commute.",
            },
            {
              icon: <ShieldCheck className="h-5 w-5" />,
              title: "Verified options",
              desc: "We focus on clean, furnished, student-friendly stays with clear expectations.",
            },
            {
              icon: <Calendar className="h-5 w-5" />,
              title: "Flexible move-in",
              desc: "Tell us your month and preferences — we’ll match you quickly.",
            },
          ].map((c) => (
            <div key={c.title} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="grid h-11 w-11 place-items-center rounded-2xl bg-slate-900 text-white">
                {c.icon}
              </div>
              <div className="mt-4 text-lg font-semibold">{c.title}</div>
              <div className="mt-1 text-sm text-slate-600">{c.desc}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Options + Contact */}
      <section id="options" className="mx-auto max-w-6xl px-4 pt-14">
        <div className="grid gap-6 md:grid-cols-3">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm md:col-span-2">
            <div className="text-lg font-semibold">What you get</div>
            <div className="mt-1 text-sm text-slate-600">
              A clean, modern stay near Al Barsha with simple onboarding. Tell us your needs and we’ll
              match you quickly.
            </div>

            <div className="mt-5 grid gap-3">
              {[
                { title: "Shared rooms", desc: "Budget-friendly, student community vibe." },
                { title: "Private rooms", desc: "More privacy with flexible options." },
                { title: "Furnished", desc: "Move-in ready for students." },
              ].map((it) => (
                <div key={it.title} className="rounded-2xl border border-slate-200 bg-white p-4">
                  <div className="font-semibold">{it.title}</div>
                  <div className="text-sm text-slate-600">{it.desc}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="text-lg font-semibold">Contact</div>
            <div className="mt-4 space-y-3">
              <div className="flex items-start gap-3 rounded-2xl border border-slate-200 p-4">
                <Phone className="mt-0.5 h-5 w-5 text-slate-700" />
                <div>
                  <div className="text-sm font-semibold">Phone</div>
                  <div className="text-sm text-slate-700">9987140072</div>
                </div>
              </div>
              <div className="flex items-start gap-3 rounded-2xl border border-slate-200 p-4">
                <Mail className="mt-0.5 h-5 w-5 text-slate-700" />
                <div>
                  <div className="text-sm font-semibold">Email</div>
                  <div className="text-sm text-slate-700">sanat@techgeeksai.com</div>
                </div>
              </div>
              <div className="rounded-2xl border border-slate-200 p-4">
                <div className="text-sm font-semibold">Manager</div>
                <div className="text-sm text-slate-700">Sanat</div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
                <div className="font-semibold">Privacy note</div>
                <div className="mt-1">
                  Inquiries go to Google Sheets. We don’t store anything on your device beyond a local
                  backup in case Sheets fails.
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Location + Inquiry */}
      <section id="location" className="mx-auto max-w-6xl px-4 pt-14">
        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="text-lg font-semibold">Location</div>
            <div className="mt-1 text-sm text-slate-600">
              Al Barsha, Dubai — near metro. One stop to university for fast commute.
            </div>

            <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-4">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <MapPin className="h-4 w-4" /> Al Barsha Metro Station
              </div>
              <div className="mt-1 text-sm text-slate-600">
                Convenient access, student-friendly area, easy daily travel.
              </div>
            </div>
          </div>

          <div id="enquire" className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="text-lg font-semibold">Inquiry form</div>
            <div className="mt-1 text-sm text-slate-600">
              Fill this out — we’ll contact you with suitable accommodation options.
            </div>

            <div className="mt-5 grid gap-4">
              <div className="grid gap-3 md:grid-cols-2">
                <div>
                  <label className="text-sm font-medium">Full name *</label>
                  <input
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:ring-2 focus:ring-slate-300"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Your name"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Email *</label>
                  <input
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:ring-2 focus:ring-slate-300"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@email.com"
                  />
                </div>
              </div>

              <div className="grid gap-3 md:grid-cols-2">
                <div>
                  <label className="text-sm font-medium">Phone *</label>
                  <input
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:ring-2 focus:ring-slate-300"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+971…"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">University *</label>
                  <input
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:ring-2 focus:ring-slate-300"
                    value={university}
                    onChange={(e) => setUniversity(e.target.value)}
                    placeholder="e.g., Middlesex University Dubai"
                  />
                </div>
              </div>

              <div className="grid gap-3 md:grid-cols-2">
                <div>
                  <label className="text-sm font-medium">Program</label>
                  <input
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:ring-2 focus:ring-slate-300"
                    value={program}
                    onChange={(e) => setProgram(e.target.value)}
                    placeholder="e.g., MSc Data Science & AI"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Move-in month *</label>
                  <input
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:ring-2 focus:ring-slate-300"
                    value={moveInMonth}
                    onChange={(e) => setMoveInMonth(e.target.value)}
                    placeholder="e.g., June 2026"
                  />
                </div>
              </div>

              <div className="grid gap-3 md:grid-cols-3">
                <div>
                  <label className="text-sm font-medium">Stay length</label>
                  <select
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:ring-2 focus:ring-slate-300"
                    value={stayLength}
                    onChange={(e) => setStayLength(e.target.value)}
                  >
                    <option>3–6 months</option>
                    <option>6–12 months</option>
                    <option>12+ months</option>
                  </select>
                </div>

                <div>
                  <label className="text-sm font-medium">Room type</label>
                  <select
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:ring-2 focus:ring-slate-300"
                    value={roomType}
                    onChange={(e) => setRoomType(e.target.value)}
                  >
                    <option>Shared</option>
                    <option>Private</option>
                  </select>
                </div>

                <div>
                  <label className="text-sm font-medium">Monthly budget (AED)</label>
                  <input
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:ring-2 focus:ring-slate-300"
                    value={monthlyBudgetAED}
                    onChange={(e) => setMonthlyBudgetAED(e.target.value)}
                    placeholder="2500"
                    inputMode="numeric"
                  />
                </div>
              </div>

              <div>
                <label className="text-sm font-medium">Preferences / notes</label>
                <textarea
                  className="mt-1 min-h-[90px] w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:ring-2 focus:ring-slate-300"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g., quiet building, near metro, prefer female-only, etc."
                />
              </div>

              <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div className="text-xs text-slate-500">
                  By submitting, you agree we can contact you about accommodation options.
                </div>

                <button
                  onClick={submitInquiry}
                  disabled={!canSubmit || submitting}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-slate-900 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" /> Submitting…
                    </>
                  ) : (
                    <>
                      Submit inquiry <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>
              </div>

              {/* Backend status (hydration-safe) */}
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
                <div className="font-semibold">Backend status</div>
                <div className="mt-1">
                  {!mounted ? (
                    "Checking backend…"
                  ) : endpoint ? (
                    "Google Sheets endpoint is set ✅"
                  ) : (
                    <>
                      Google Sheets endpoint NOT set ❌ (set{" "}
                      <code className="rounded bg-white px-1">NEXT_PUBLIC_SHEETS_ENDPOINT</code> in{" "}
                      <code className="rounded bg-white px-1">.env.local</code>)
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="mx-auto max-w-6xl px-4 pb-16 pt-14">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="text-lg font-semibold">Common questions</div>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {[
              {
                q: "How close is it to university?",
                a: "Al Barsha is 1 metro stop away — quick daily commute.",
              },
              {
                q: "Can I move in mid-month?",
                a: "Yes, tell us your preferred move-in month/date in the form.",
              },
              {
                q: "Do you have shared and private options?",
                a: "Yes — choose Shared or Private in the inquiry form.",
              },
              {
                q: "How do I get a response?",
                a: "Submit the form and we’ll contact you quickly via phone/email.",
              },
            ].map((f) => (
              <div key={f.q} className="rounded-2xl border border-slate-200 p-4">
                <div className="font-semibold">{f.q}</div>
                <div className="mt-1 text-sm text-slate-600">{f.a}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-5 left-1/2 z-50 w-[min(520px,92vw)] -translate-x-1/2">
          <div
            className={`flex items-start gap-3 rounded-2xl border p-4 shadow-lg ${
              toast.type === "success"
                ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                : "border-rose-200 bg-rose-50 text-rose-900"
            }`}
          >
            {toast.type === "success" ? (
              <CheckCircle2 className="mt-0.5 h-5 w-5" />
            ) : (
              <XCircle className="mt-0.5 h-5 w-5" />
            )}
            <div className="text-sm">{toast.msg}</div>
          </div>
        </div>
      )}
    </div>
  );
}
