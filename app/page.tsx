"use client";
import { useEffect, useRef, useState } from "react";

type Msg = { from: "agent" | "user"; text: string; card?: Card };
type Card = { title: string; price: string; note: string; url: string; cta: string };

const TUX: Card = { title: "The Black Tuxedo", price: "$5,000", note: "$700 secures the appointment, $4,300 due at the measurement session. One garment, in one color, built for one man — made to measure.", url: "https://www.theblacktuxedoproject.store", cta: "See The Black Tuxedo" };
const TRACK: Card = { title: "The Race Track Suit", price: "$600", note: "Track Black or Green. Made to measure, 5XL & up — cut from your measurements, not sized up.", url: "https://winners-circle-tracksuit-store.vercel.app", cta: "Shop the Race Track Suit" };
const POLO: Card = { title: "The Tailored Polo", price: "$225", note: "Made to measure for big & tall men. Your numbers become your pattern.", url: "https://winners-circle-tracksuit-store.vercel.app", cta: "Shop Winners Circle" };

const OCCASIONS = ["Wedding / gala", "Church", "Date night", "Everyday / work", "Photos / event", "Just upgrading my wardrobe"];
const SIZES = ["3XL", "4XL", "5XL", "6XL", "7XL", "8XL+"];
const PROBLEMS = ["Neck too tight", "Tight across the stomach", "Sleeves wrong length", "Pants too long / short", "Shirt pulls at buttons", "Everything is boxy", "Nothing in stores fits"];
const FAQS: Record<string, string> = {
  "How does made-to-measure work?": "You take the free at-home scan (30 seconds, 200+ measurements). Those measurements become your personal pattern, and your garment is made to that pattern — about 2 weeks to make once your measurements are in. Your pattern is saved for reorders.",
  "Where are you?": "The Winners Circle works by appointment only — there's no walk-in address to publish. Start the fit chat here and leave your name and phone or email: your fit request is captured and saved, and Wilfred books your appointment from there and sends your free at-home scan link.",
  "Returns?": "Custom made-to-measure orders are all sales final. The sole remedy is repair or remake within 7 days — that's the store's policy, because the garment is made for one body only: yours.",
  "How much is the scan?": "Free. The at-home measurement scan costs nothing — 30 seconds, 200+ measurements, done privately at home. Wilfred sends you the scan link personally after you leave your contact info here.",
};

function recFor(occ: string): Card[] {
  if (occ === "Wedding / gala") return [TUX];
  if (occ === "Church" || occ === "Photos / event") return [POLO, TRACK];
  return [TRACK, POLO];
}

export default function Page() {
  const [msgs, setMsgs] = useState<Msg[]>([
    { from: "agent", text: "Welcome to The Winners Circle. I'm TheWinnersCircleFitAgent — Wilfred's AI fit consultant, here 24/7 for men of size." },
    { from: "agent", text: "Everything here is made to measure, 5XL & up — cut from YOUR measurements, not a rack size sized up. Let's find your fit. What are you getting dressed for?" },
  ]);
  const [step, setStep] = useState<"occasion" | "size" | "problems" | "scan" | "lead" | "done">("occasion");
  const [occasion, setOccasion] = useState("");
  const [size, setSize] = useState("");
  const [problems, setProblems] = useState<string[]>([]);
  const [cards, setCards] = useState<Card[]>([]);
  const [name, setName] = useState(""); const [contact, setContact] = useState(""); const [notes, setNotes] = useState("");
  const [copied, setCopied] = useState(false); const [err, setErr] = useState("");
  const [saving, setSaving] = useState(false); const [saved, setSaved] = useState(false);
  const [problemsDone, setProblemsDone] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs, step]);

  const say = (m: Msg[]) => setMsgs((p) => [...p, ...m]);

  function pickOccasion(o: string) {
    const rec = recFor(o); setOccasion(o); setCards(rec);
    const editing = !!size || problemsDone;
    say([{ from: "user", text: o }, { from: "agent", text: o === "Wedding / gala" ? "For a wedding or gala, there's one answer — the garment built for the biggest man in the room:" : "Here's what I'd put you in for that:" }, ...rec.map((c) => ({ from: "agent" as const, text: `${c.title} — ${c.price}`, card: c })), { from: "agent", text: editing ? "Occasion updated. Everything else you picked is saved — use the YOUR FIT bar above to change anything else, or keep going below." : "Now — what size do you usually wear in stores?" }]);
    setStep(problemsDone ? "lead" : size ? "problems" : "size");
  }
  function pickSize(s: string) {
    setSize(s);
    say([{ from: "user", text: s }, { from: "agent", text: problemsDone ? `Size updated to ${s}. Everything else is saved — keep going below.` : `Got it — usual store size ${s}. Store sizes are exactly the problem. Tell me where clothes usually fail you — tap everything that applies, then tap Done.` }]);
    setStep(problemsDone ? "lead" : "problems");
  }
  function editTo(target: "occasion" | "size" | "problems") {
    setStep(target);
    say([{ from: "agent", text: target === "occasion" ? "No problem — pick a new occasion below. Your other answers stay saved." : target === "size" ? "No problem — pick a new usual size below. Your other answers stay saved." : "No problem — update where clothes fail you below, then tap Done. Your other answers stay saved." }]);
  }
  function toggleProblem(p: string) { setProblems((prev) => prev.includes(p) ? prev.filter((x) => x !== p) : [...prev, p]); }
  function doneProblems() {
    const firstTime = !problemsDone; setProblemsDone(true);
    if (!firstTime) { say([{ from: "user", text: problems.length ? problems.join(", ") : "No specific problems" }, { from: "agent", text: "Fit problems updated. Keep going below to get your free scan link." }]); setStep("lead"); return; }
    say([{ from: "user", text: problems.length ? problems.join(", ") : "No specific problems" }, { from: "agent", text: "That's exactly what made-to-measure fixes — your garment is cut around those problems, not despite them." }, { from: "agent", text: "Here's your next step — the FREE at-home measurement scan:\n\n• 30 seconds, 200+ measurements\n• Done privately at home — no store trip, nobody watching\n• Your measurements are saved as YOUR pattern for easy reorders\n\nThere's no public scan link — Wilfred sends it personally. Leave your name and a phone or email below, and he'll send your free scan link and follow up on your fit." }]);
    setStep("lead");
  }
  async function submitLead() {
    if (!name.trim()) { setErr("Please add your first name."); return; }
    if (!contact.trim()) { setErr("Please add a phone number or email — that's how Wilfred sends your free scan link."); return; }
    setErr(""); setSaving(true);
    let ok = false;
    try {
      const r = await fetch("/api/lead", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: name.trim(), contact: contact.trim(), size, occasion, problems, recommended: cards.map((c) => `${c.title} (${c.price})`).join(" / "), notes: notes.trim() }) });
      ok = r.ok;
    } catch { ok = false; }
    setSaving(false); setSaved(ok);
    say([{ from: "user", text: `${name} — ${contact}` }, { from: "agent", text: ok ? `You're in, ${name} — your fit request is saved and Wilfred has it. He'll send your free scan link to ${contact.trim()} personally. You can also send him your summary on Messenger below to reach him faster.` : `You're in, ${name}. Here's your fit summary. Send it to Wilfred on Messenger (copy it, tap the Messenger button, paste it in) and he'll send your free scan link personally.` }]);
    setStep("done");
  }
  function faq(q: string) { say([{ from: "user", text: q }, { from: "agent", text: FAQS[q] }]); }
  const summary = `TheWinnersCircleFitAgent SUMMARY — The Winners Circle\nName: ${name}\nContact: ${contact}\nUsual size: ${size}\nOccasion: ${occasion}\nFit problems: ${problems.length ? problems.join(", ") : "None specified"}\nRecommended: ${cards.map((c) => `${c.title} (${c.price})`).join(" / ")}\nScan: Please send my free at-home measurement scan link.${notes ? `\nNotes / event date: ${notes}` : ""}`;
  async function copySummary() { try { await navigator.clipboard.writeText(summary); } catch { const t = document.createElement("textarea"); t.value = summary; document.body.appendChild(t); t.select(); document.execCommand("copy"); t.remove(); } setCopied(true); }

  const chip = (label: string, onClick: () => void, active = false) => (
    <button key={label} onClick={onClick} style={{ background: active ? "#c9a227" : "#1c1c1c", color: active ? "#000" : "#f5f0e6", border: "1px solid #c9a227", borderRadius: 999, padding: "10px 16px", fontSize: 15, cursor: "pointer" }}>{label}</button>
  );

  return (
    <main style={{ maxWidth: 560, margin: "0 auto", minHeight: "100vh", display: "flex", flexDirection: "column", background: "#0a0a0a" }}>
      <header style={{ position: "relative" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/hero.jpg" alt="Wilfred Lee wearing the green Winners Circle Race Track Suit" style={{ width: "100%", height: 300, objectFit: "cover", objectPosition: "top", display: "block" }} />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(transparent 30%, #0a0a0a)" }} />
        <div style={{ position: "absolute", bottom: 10, left: 16, right: 16 }}>
          <div style={{ color: "#c9a227", letterSpacing: 3, fontSize: 12, fontWeight: 700 }}>THE WINNERS CIRCLE — HOUSTON</div>
          <h1 style={{ margin: "4px 0", fontSize: 27 }}>TheWinnersCircleFitAgent</h1>
          <p style={{ margin: 0, color: "#d8d2c0", fontSize: 15 }}>Wilfred&apos;s AI fit consultant for men of size. 5XL &amp; up, made to measure.</p>
        </div>
      </header>

      {(occasion || size || problemsDone) && (
        <nav aria-label="Your fit selections" style={{ position: "sticky", top: 0, zIndex: 5, background: "#111", borderBottom: "1px solid #c9a22766", padding: "10px 14px" }}>
          <div style={{ color: "#888", fontSize: 11, letterSpacing: 2, marginBottom: 6 }}>YOUR FIT — TAP ANY ITEM TO CHANGE IT</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            <button onClick={() => editTo("occasion")} style={{ background: step === "occasion" ? "#c9a227" : "#1c1c1c", color: step === "occasion" ? "#000" : "#f5f0e6", border: "1px solid #c9a227", borderRadius: 999, padding: "7px 12px", fontSize: 13, cursor: "pointer" }}>Occasion: {occasion || "—"} ✎</button>
            <button onClick={() => editTo("size")} style={{ background: step === "size" ? "#c9a227" : "#1c1c1c", color: step === "size" ? "#000" : "#f5f0e6", border: "1px solid #c9a227", borderRadius: 999, padding: "7px 12px", fontSize: 13, cursor: "pointer" }}>Size: {size || "—"} ✎</button>
            <button onClick={() => editTo("problems")} style={{ background: step === "problems" ? "#c9a227" : "#1c1c1c", color: step === "problems" ? "#000" : "#f5f0e6", border: "1px solid #c9a227", borderRadius: 999, padding: "7px 12px", fontSize: 13, cursor: "pointer" }}>Fit problems: {problemsDone ? (problems.length ? `${problems.length} picked` : "None") : "—"} ✎</button>
          </div>
        </nav>
      )}

      <section style={{ flex: 1, padding: "16px", display: "flex", flexDirection: "column", gap: 10 }}>
        {msgs.map((m, i) => (
          <div key={i} style={{ alignSelf: m.from === "user" ? "flex-end" : "flex-start", maxWidth: "88%", background: m.from === "user" ? "#14532d" : "#1a1a1a", border: m.from === "user" ? "1px solid #22c55e55" : "1px solid #333", borderRadius: 16, padding: "10px 14px", whiteSpace: "pre-wrap", lineHeight: 1.5, fontSize: 15 }}>
            {m.card ? (<div><strong style={{ color: "#c9a227", fontSize: 17 }}>{m.card.title} — {m.card.price}</strong><div style={{ margin: "6px 0" }}>{m.card.note}</div><a href={m.card.url} target="_blank" rel="noreferrer" style={{ color: "#000", background: "#c9a227", padding: "8px 14px", borderRadius: 999, display: "inline-block", textDecoration: "none", fontWeight: 700, fontSize: 14 }}>{m.card.cta} →</a></div>) : m.text}
          </div>
        ))}

        {step === "done" && (
          <div style={{ background: "#111", border: "1px solid #c9a227", borderRadius: 16, padding: 16 }}>
            <strong style={{ color: "#c9a227" }}>YOUR FIT SUMMARY</strong>
            <pre style={{ whiteSpace: "pre-wrap", fontSize: 14, lineHeight: 1.6, fontFamily: "inherit" }}>{summary}</pre>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              <button onClick={copySummary} style={{ background: "#c9a227", color: "#000", border: 0, borderRadius: 999, padding: "10px 16px", fontWeight: 700, cursor: "pointer" }}>{copied ? "Copied ✓" : "Copy my summary"}</button>
              <a href="https://m.me/61572151310127" target="_blank" rel="noreferrer" style={{ background: "#14532d", color: "#fff", padding: "10px 16px", borderRadius: 999, textDecoration: "none", fontWeight: 700, fontSize: 14 }}>Send to Wilfred on Messenger →</a>
              {cards[0] && <a href={cards[0].url} target="_blank" rel="noreferrer" style={{ background: "#1c1c1c", color: "#f5f0e6", border: "1px solid #c9a227", padding: "10px 16px", borderRadius: 999, textDecoration: "none", fontWeight: 700, fontSize: 14 }}>Shop: {cards[0].title} →</a>}
              <button onClick={() => location.reload()} style={{ background: "transparent", color: "#aaa", border: "1px solid #444", borderRadius: 999, padding: "10px 16px", cursor: "pointer" }}>Start over</button>
            </div>
            <p style={{ color: "#aaa", fontSize: 13, marginBottom: 0 }}>{saved ? "Your fit request is saved in Wilfred's system — he'll send your free scan link to the contact you gave. Messenger is optional, for reaching him faster." : "Copy your summary first, then tap Messenger and paste it in — Wilfred will send your free scan link personally."}</p>
          </div>
        )}
        <div ref={endRef} />
      </section>

      <footer style={{ position: "sticky", bottom: 0, background: "#0d0d0d", borderTop: "1px solid #262626", padding: 14 }}>
        {step === "occasion" && <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>{OCCASIONS.map((o) => chip(o, () => pickOccasion(o)))}</div>}
        {step === "size" && <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>{SIZES.map((s) => chip(s, () => pickSize(s)))}</div>}
        {step === "problems" && (<div><div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>{PROBLEMS.map((p) => chip(p, () => toggleProblem(p), problems.includes(p)))}</div><button onClick={doneProblems} style={{ marginTop: 10, background: "#c9a227", color: "#000", border: 0, borderRadius: 999, padding: "11px 22px", fontWeight: 800, cursor: "pointer", fontSize: 15 }}>Done — show me the free scan →</button></div>)}
        {step === "lead" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="First name" style={{ padding: 12, borderRadius: 10, border: "1px solid #444", background: "#161616", color: "#fff", fontSize: 16 }} />
            <input value={contact} onChange={(e) => setContact(e.target.value)} placeholder="Phone or email (Wilfred sends your scan link here)" style={{ padding: 12, borderRadius: 10, border: "1px solid #444", background: "#161616", color: "#fff", fontSize: 16 }} />
            <input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Event date / notes (optional)" style={{ padding: 12, borderRadius: 10, border: "1px solid #444", background: "#161616", color: "#fff", fontSize: 16 }} />
            {err && <div style={{ color: "#f87171", fontSize: 14 }}>{err}</div>}
            <button onClick={submitLead} disabled={saving} style={{ background: "#c9a227", color: "#000", border: 0, borderRadius: 999, padding: "12px 22px", fontWeight: 800, cursor: "pointer", fontSize: 16, opacity: saving ? 0.6 : 1 }}>{saving ? "Saving your fit request…" : "Get my free scan link →"}</button>
          </div>
        )}
        <div style={{ marginTop: 12 }}>
          <div style={{ color: "#888", fontSize: 12, letterSpacing: 2, marginBottom: 6 }}>QUICK QUESTIONS</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>{Object.keys(FAQS).map((q) => <button key={q} onClick={() => faq(q)} style={{ background: "transparent", color: "#d8d2c0", border: "1px solid #444", borderRadius: 999, padding: "7px 12px", fontSize: 13, cursor: "pointer" }}>{q}</button>)}</div>
        </div>
        <p style={{ color: "#777", fontSize: 12, textAlign: "center", margin: "14px 0 2px" }}>Built by Wilfred Lee — I build AI agents for businesses, and I built this one for my own brand first.<br />The Winners Circle · By appointment · Leave your name and phone or email above — your fit request is saved, and Wilfred books your appointment and sends your free scan link</p>
      </footer>
    </main>
  );
}
