"use client";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { supabase } from '../lib/supabase'

const STATS = ["logic", "creativity", "curiosity", "grit", "voice"];
const STAT_LABEL = {
  logic: "Logic",
  creativity: "Creativity",
  curiosity: "Curiosity",
  grit: "Grit",
  voice: "Voice",
};

const CAREERS = {
  ai: {
    tag: "THE ARCHITECT OF MINDS",
    name: "Full Stack AI Engineer",
    course: "Zaio · 7 months · NQF L5",
    weights: { logic: 1.0, curiosity: 1.0, creativity: 0.6, grit: 0.6, voice: 0.2 },
  },
  web: {
    tag: "THE WORLD BUILDER",
    name: "Fullstack Web Developer",
    course: "Zaio · 6 months · NQF L5",
    weights: { logic: 0.9, creativity: 1.0, curiosity: 0.5, grit: 0.7, voice: 0.4 },
  },
  data: {
    tag: "THE SIGNAL HUNTER",
    name: "Data Scientist",
    course: "Zaio · 7 months · Microsoft cert",
    weights: { logic: 1.0, curiosity: 1.0, creativity: 0.3, grit: 0.6, voice: 0.2 },
  },
  cyber: {
    tag: "THE GUARDIAN",
    name: "Cybersecurity Specialist",
    course: "Zaio · 6 months · CompTIA Security+",
    weights: { logic: 1.0, grit: 1.0, curiosity: 0.7, creativity: 0.2, voice: 0.2 },
  },
  mkt: {
    tag: "THE SIGNAL CASTER",
    name: "Digital Marketing Strategist",
    course: "Zaio · 9 weeks · Zaio Certificate",
    weights: { voice: 1.0, creativity: 1.0, curiosity: 0.6, grit: 0.4, logic: 0.3 },
  },
};

const QUESTIONS = [
  {
    scene: "puzzle",
    text: "You hit a tough problem. Your instinct?",
    options: [
      { key: "A", label: "Break it down logically, line by line",    stats: { logic: 3, grit: 1 },         hint: "+Logic" },
      { key: "B", label: "Sketch a visual map until it makes sense", stats: { creativity: 3, logic: 1 },   hint: "+Creativity" },
      { key: "C", label: "Research everything before I move",         stats: { curiosity: 3, logic: 1 },    hint: "+Curiosity" },
      { key: "D", label: "Talk it through with people and unblock",   stats: { voice: 3, creativity: 1 },   hint: "+Voice" },
    ],
  },
  {
    scene: "showcase",
    text: "Which finish line gets you out of bed?",
    options: [
      { key: "A", label: "Ship an app real people use every day",   stats: { creativity: 2, logic: 2, grit: 1 }, hint: "+Builder" },
      { key: "B", label: "Train an AI that learns on its own",      stats: { logic: 3, curiosity: 2 },           hint: "+Mind" },
      { key: "C", label: "Close a vulnerability before hackers do", stats: { logic: 2, grit: 3 },                hint: "+Guardian" },
      { key: "D", label: "A campaign that goes viral overnight",    stats: { voice: 3, creativity: 2 },          hint: "+Reach" },
    ],
  },
  {
    scene: "maths",
    text: "How do you feel about numbers and patterns?",
    options: [
      { key: "A", label: "I love them — patterns are my thing",  stats: { logic: 3, curiosity: 1 }, hint: "+Logic" },
      { key: "B", label: "Fine when there's a purpose behind it", stats: { logic: 1, grit: 1 },      hint: "+Logic" },
      { key: "C", label: "I prefer words and craft",              stats: { creativity: 2, voice: 2 }, hint: "+Voice" },
      { key: "D", label: "I dodge them when I can",               stats: { voice: 2, creativity: 1 }, hint: "+Voice" },
    ],
  },
  {
    scene: "weekend",
    text: "Fun weekend build — pick one:",
    options: [
      { key: "A", label: "A Netflix-style app with real features", stats: { creativity: 2, logic: 2, grit: 1 }, hint: "Web" },
      { key: "B", label: "An AI chatbot trained on real data",     stats: { logic: 3, curiosity: 2 },           hint: "AI" },
      { key: "C", label: "A pen-test tool that finds bugs",        stats: { logic: 2, grit: 3 },                hint: "Cyber" },
      { key: "D", label: "A full launch campaign for a brand",     stats: { voice: 3, creativity: 2 },          hint: "Marketing" },
    ],
  },
  {
    scene: "keyboard",
    text: "Your relationship with code?",
    options: [
      { key: "A", label: "I code already — I love it",            stats: { logic: 3, grit: 2 },        hint: "+Logic" },
      { key: "B", label: "Never tried, but extremely curious",    stats: { curiosity: 3, grit: 1 },    hint: "+Curiosity" },
      { key: "C", label: "Interested, but I need structure",      stats: { grit: 2, curiosity: 1 },    hint: "+Grit" },
      { key: "D", label: "Strategy and people are more my lane",  stats: { voice: 3, creativity: 1 },  hint: "+Voice" },
    ],
  },
  {
    scene: "crew",
    text: "You're on a team of five. Where do you sit?",
    options: [
      { key: "A", label: "Quietly engineering the hard part",    stats: { logic: 3, grit: 1 },         hint: "+Logic" },
      { key: "B", label: "Designing how it looks and feels",     stats: { creativity: 3, voice: 1 },   hint: "+Creativity" },
      { key: "C", label: "Investigating data nobody else read",  stats: { curiosity: 3, logic: 1 },    hint: "+Curiosity" },
      { key: "D", label: "Telling the story, rallying the room", stats: { voice: 3, creativity: 1 },   hint: "+Voice" },
    ],
  },
  {
    scene: "shield",
    text: "A bug ships at 2am. You:",
    options: [
      { key: "A", label: "Stay up and patch it personally",      stats: { grit: 3, logic: 2 },        hint: "+Grit" },
      { key: "B", label: "Diagnose the root cause first",        stats: { logic: 3, curiosity: 1 },   hint: "+Logic" },
      { key: "C", label: "Get the team on a call, fast",         stats: { voice: 3, grit: 1 },        hint: "+Voice" },
      { key: "D", label: "Reframe it for users so trust holds",  stats: { voice: 2, creativity: 2 },  hint: "+Voice" },
    ],
  },
  {
    scene: "core",
    text: "What lights up your core?",
    options: [
      { key: "A", label: "Solving puzzles others can't crack",      stats: { logic: 3, curiosity: 1 },  hint: "+Logic" },
      { key: "B", label: "Making something beautiful from scratch", stats: { creativity: 3, voice: 1 }, hint: "+Creativity" },
      { key: "C", label: "Protecting people and systems",           stats: { grit: 3, logic: 1 },       hint: "+Grit" },
      { key: "D", label: "Reaching huge audiences with an idea",    stats: { voice: 3, creativity: 2 }, hint: "+Voice" },
    ],
  },
];

const SKINS  = ["#7B4B2A", "#A9683D", "#C68B5E", "#E6B58A"];
const HAIRS  = ["#1A1208", "#3A2316", "#5C3413", "#0E0A55", "#FFC937"];
const TOPS   = ["#FFC937", "#FF7A59", "#54E0C7", "#E96BC6", "#7E81FF", "#FFFFFF"];
const STYLES = ["afro", "curls", "short", "beanie"];
const ACCS   = ["none", "glasses", "headset", "earring"];
const EXPR   = ["smile", "focused", "beam"];

const pick = (a) => a[Math.floor(Math.random() * a.length)];
const rollLook = () => ({
  skin: pick(SKINS), hair: pick(HAIRS), top: pick(TOPS),
  style: pick(STYLES), acc: pick(ACCS), expr: pick(EXPR),
});

/* ───────── Avatar SVG ───────── */
function Avatar({ look, holding = null, hero = false, className = "" }) {
  const { skin, hair, top, style, acc, expr } = look;

  const hairSvg = (() => {
    if (style === "afro")
      return (
        <>
          <circle cx="100" cy="62" r="36" fill={hair} />
          <circle cx="74"  cy="74" r="12" fill={hair} />
          <circle cx="126" cy="74" r="12" fill={hair} />
        </>
      );
    if (style === "curls")
      return (
        <>
          <path d="M62 76 Q70 38 100 38 Q130 38 138 76 L138 88 Q120 80 100 82 Q80 80 62 88 Z" fill={hair} />
          <circle cx="70"  cy="68" r="6" fill={hair} />
          <circle cx="130" cy="68" r="6" fill={hair} />
        </>
      );
    if (style === "short")
      return <path d="M64 82 Q66 50 100 48 Q134 50 136 82 L132 80 Q120 70 100 70 Q80 70 68 80 Z" fill={hair} />;
    /* beanie */
    return (
      <>
        <rect x="62" y="56" width="76" height="30" rx="14" fill={top === "#FFC937" ? "#1B1599" : "#FFC937"} />
        <rect x="62" y="78" width="76" height="10" fill="rgba(0,0,0,0.18)" />
      </>
    );
  })();

  const accSvg = (() => {
    if (acc === "glasses")
      return (
        <g stroke="#0A0A1A" strokeWidth="2.4" fill="none">
          <circle cx="84"  cy="100" r="8" />
          <circle cx="116" cy="100" r="8" />
          <line x1="92" y1="100" x2="108" y2="100" />
        </g>
      );
    if (acc === "headset")
      return (
        <>
          <path d="M68 86 Q100 56 132 86" stroke="#0A0A1A" strokeWidth="3" fill="none" />
          <rect x="62"  y="86" width="10" height="20" rx="3" fill="#0A0A1A" />
          <rect x="128" y="86" width="10" height="20" rx="3" fill="#0A0A1A" />
        </>
      );
    if (acc === "earring")
      return (
        <>
          <circle cx="68"  cy="108" r="3" fill={top} />
          <circle cx="132" cy="108" r="3" fill={top} />
        </>
      );
    return null;
  })();

  const mouth =
    expr === "smile" ? (
      <path d="M88 118 Q100 128 112 118" stroke="#1B0F0A" strokeWidth="3" fill="none" strokeLinecap="round" />
    ) : expr === "focused" ? (
      <line x1="92" y1="120" x2="108" y2="120" stroke="#1B0F0A" strokeWidth="3" strokeLinecap="round" />
    ) : (
      <path d="M86 116 Q100 132 114 116 L112 122 Q100 130 88 122 Z" fill="#1B0F0A" />
    );

  const held =
    holding === "laptop" ? (
      <g transform="translate(50 138)">
        <rect x="0"  y="0"  width="100" height="56" rx="6" fill="#0E0A55" stroke="#FFC937" strokeWidth="2" />
        <rect x="6"  y="6"  width="88"  height="38" fill="#1B1599" />
        <rect x="12" y="14" width="40"  height="3"  fill="#FFC937" />
        <rect x="12" y="22" width="60"  height="3"  fill="rgba(255,255,255,0.4)" />
        <rect x="12" y="30" width="32"  height="3"  fill="rgba(255,255,255,0.4)" />
      </g>
    ) : null;

  return (
    <svg viewBox="0 0 200 200" className={className}>
      {hero && (
        <circle cx="100" cy="100" r="92" fill="none" stroke={top} strokeWidth="2" strokeDasharray="3 6" opacity="0.55" />
      )}
      <path d="M40 200 Q40 152 100 148 Q160 152 160 200 Z" fill={top} />
      <rect x="92" y="134" width="16" height="18" fill={skin} />
      <ellipse cx="100" cy="106" rx="38" ry="42" fill={skin} />
      {hairSvg}
      <circle cx="84"  cy="104" r="3" fill="#0A0A1A" />
      <circle cx="116" cy="104" r="3" fill="#0A0A1A" />
      {mouth}
      {accSvg}
      {held}
    </svg>
  );
}

/* ───────── Topic props ───────── */
function Prop({ kind, accent = "#FFC937" }) {
  const a = accent;
  let inner = null;
  if (kind === "puzzle")
    inner = (
      <g transform="translate(40 40)">
        <rect x="0"  y="0"  width="50" height="50" rx="6" fill={a} />
        <rect x="60" y="0"  width="50" height="50" rx="6" fill="#fff" />
        <rect x="0"  y="60" width="50" height="50" rx="6" fill="#fff" />
        <rect x="60" y="60" width="50" height="50" rx="6" fill={a} />
        <text x="22" y="35" fontFamily="Inter" fontWeight="800" fontSize="22" fill="#1B1599">?</text>
        <text x="82" y="95" fontFamily="Inter" fontWeight="800" fontSize="22" fill="#1B1599">!</text>
      </g>
    );
  else if (kind === "showcase")
    inner = (
      <g transform="translate(50 30)">
        <path d="M20 20 H80 V50 Q80 80 50 90 Q20 80 20 50 Z" fill={a} />
        <rect x="38" y="90"  width="24" height="14" fill={a} />
        <rect x="28" y="104" width="44" height="8" rx="2" fill="#fff" />
        <path d="M10 30 L0 50 L10 60"  stroke={a} strokeWidth="3" fill="none" />
        <path d="M90 30 L100 50 L90 60" stroke={a} strokeWidth="3" fill="none" />
      </g>
    );
  else if (kind === "maths")
    inner = (
      <g transform="translate(20 30)">
        <rect x="0" y="0" width="160" height="100" rx="8" fill="#0E0A55" stroke={a} strokeWidth="2" />
        <text x="14" y="34" fontFamily="Inter" fontWeight="800" fontSize="20" fill={a}>Σ x²</text>
        <text x="14" y="62" fontFamily="Inter" fontWeight="600" fontSize="14" fill="#fff">μ = 0.84</text>
        <text x="14" y="86" fontFamily="Inter" fontWeight="600" fontSize="14" fill="#fff">{"p < 0.05"}</text>
        <path d="M100 80 L120 50 L140 70 L160 30" stroke={a} strokeWidth="2" fill="none" />
      </g>
    );
  else if (kind === "weekend")
    inner = (
      <g transform="translate(35 30)">
        <rect x="0"  y="0"  width="130" height="100" rx="8" fill="#1B1599" stroke={a} strokeWidth="2" />
        <rect x="12" y="14" width="40"  height="40"  rx="4" fill={a} />
        <rect x="62" y="14" width="56"  height="14"  rx="3" fill="rgba(255,255,255,0.6)" />
        <rect x="62" y="34" width="40"  height="8"   rx="2" fill="rgba(255,255,255,0.35)" />
        <rect x="12" y="64" width="106" height="26"  rx="4" fill={a} />
        <text x="42" y="82" fontFamily="Inter" fontWeight="800" fontSize="13" fill="#1B1599">SHIP →</text>
      </g>
    );
  else if (kind === "keyboard")
    inner = (
      <g transform="translate(25 50)">
        <rect x="0" y="0" width="150" height="80" rx="6" fill="#0E0A55" stroke={a} strokeWidth="2" />
        <g fill="rgba(255,255,255,0.18)">
          <rect x="10"  y="12" width="18" height="14" rx="2" />
          <rect x="34"  y="12" width="18" height="14" rx="2" />
          <rect x="58"  y="12" width="18" height="14" rx="2" />
          <rect x="82"  y="12" width="18" height="14" rx="2" />
          <rect x="106" y="12" width="34" height="14" rx="2" />
          <rect x="10"  y="32" width="42" height="14" rx="2" />
          <rect x="58"  y="32" width="42" height="14" rx="2" />
          <rect x="106" y="32" width="34" height="14" rx="2" />
          <rect x="10"  y="52" width="130" height="16" rx="2" />
        </g>
      </g>
    );
  else if (kind === "crew")
    inner = (
      <g transform="translate(20 50)">
        <circle cx="30"  cy="50" r="22" fill={a} />
        <circle cx="80"  cy="50" r="22" fill="#fff" />
        <circle cx="130" cy="50" r="22" fill={a} />
        <path d="M14 90 Q30 70 46 90"   fill={a} />
        <path d="M64 90 Q80 70 96 90"   fill="#fff" />
        <path d="M114 90 Q130 70 146 90" fill={a} />
      </g>
    );
  else if (kind === "shield")
    inner = (
      <g transform="translate(50 30)">
        <path d="M50 0 L98 18 V70 Q98 110 50 130 Q2 110 2 70 V18 Z" fill={a} />
        <path d="M30 64 L46 80 L72 50" stroke="#1B1599" strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    );
  else if (kind === "core")
    inner = (
      <g transform="translate(50 30)">
        <circle cx="50" cy="65" r="46" fill="none" stroke={a} strokeWidth="2" opacity="0.4" />
        <circle cx="50" cy="65" r="32" fill="none" stroke={a} strokeWidth="2" opacity="0.6" />
        <circle cx="50" cy="65" r="18" fill={a} />
        <circle cx="50" cy="65" r="6"  fill="#fff" />
      </g>
    );
  return <svg viewBox="0 0 200 200" className="zq-prop">{inner}</svg>;
}

/* ───────── Stat bar row ───────── */
function StatRow({ stat, value, boosted }) {
  return (
    <div className={`zq-stat ${boosted ? "boost" : ""}`}>
      <span className="zq-stat-label">{STAT_LABEL[stat]}</span>
      <span className="zq-stat-bar"><i style={{ width: `${Math.min(100, value * 5)}%` }} /></span>
      <span className="zq-stat-val">{value}</span>
    </div>
  );
}

/* ───────── App ───────── */
export default function App() {
  const [screen, setScreen]   = useState("welcome");
  const [name, setName]       = useState("");
  const [email, setEmail]     = useState("");
  const [phone, setPhone]     = useState("");
  const [campus, setCampus]   = useState("");
  const [look, setLook]       = useState(rollLook());
  const [stats, setStats]     = useState({ logic: 2, creativity: 2, curiosity: 2, grit: 2, voice: 2 });
  const [qIndex, setQIndex]   = useState(0);
  const [xp, setXp]           = useState(0);
  const [level, setLevel]     = useState(1);
  const [boostedKey, setBK]   = useState(null);
  const [picked, setPicked]   = useState(null);
  const [showLvl, setShowLvl] = useState(false);
  const [lvlMsg, setLvlMsg]   = useState({ lvl: 1, rank: "Apprentice" });
  const lockRef = useRef(false);

  /* career calc + final state */
  const result = useMemo(() => {
    const scores = {};
    let total = 0;
    for (const id in CAREERS) {
      const w = CAREERS[id].weights;
      let s = 0;
      for (const k in w) s += (stats[k] || 0) * w[k];
      scores[id] = s;
      total += s;
    }
    const ranked = Object.entries(scores).sort((a, b) => b[1] - a[1]);
    return { topId: ranked[0][0], ranked, scores, total };
  }, [stats]);

  function chooseOption(opt, optKey) {
    if (lockRef.current) return;
    lockRef.current = true;
    setPicked(optKey);

    /* apply boosts */
    let topStat = null, topVal = 0;
    const next = { ...stats };
    for (const k in opt.stats) {
      next[k] = (next[k] || 0) + opt.stats[k];
      if (opt.stats[k] > topVal) { topVal = opt.stats[k]; topStat = k; }
    }
    setStats(next);
    setBK(topStat);
    setXp((v) => v + 100 + Math.floor(Math.random() * 50));

    /* evolve avatar mid-quest based on leader stat */
    const leader = STATS.reduce((a, b) => (next[a] > next[b] ? a : b));
    setLook((L) => {
      const nL = { ...L };
      if (leader === "logic"      && nL.acc === "none")    nL.acc = "glasses";
      if (leader === "creativity" && nL.style !== "curls") nL.style = "curls";
      if (leader === "voice"      && nL.acc !== "headset") nL.acc = "headset";
      if (leader === "grit"       && nL.style !== "beanie" && nL.acc !== "glasses") nL.style = "beanie";
      return nL;
    });

    /* level up every 2 questions */
    const nextLevel = 1 + Math.floor((qIndex + 1) / 2);
    const leveled = nextLevel > level;

    setTimeout(() => {
      if (leveled && qIndex + 1 < QUESTIONS.length) {
        setLevel(nextLevel);
        setLvlMsg({ lvl: nextLevel, rank: rankFor(nextLevel) });
        setShowLvl(true);
        setTimeout(() => {
          setShowLvl(false);
          advance();
        }, 1300);
      } else {
        advance();
      }
    }, 720);
  }

  function advance() {
    setPicked(null);
    setBK(null);
    lockRef.current = false;
    setQIndex((i) => {
      const next = i + 1;
      if (next >= QUESTIONS.length) {
        setScreen("result");
        return i;
      }
      return next;
    });
  }

  function rerollAvatar() { setLook(rollLook()); }

  function startQuest() {
    setStats({ logic: 2, creativity: 2, curiosity: 2, grit: 2, voice: 2 });
    setQIndex(0); setXp(0); setLevel(1); setBK(null); setPicked(null);
    setScreen("quiz");
  }

  function restart() {
    setLook(rollLook());
    setStats({ logic: 2, creativity: 2, curiosity: 2, grit: 2, voice: 2 });
    setQIndex(0); setXp(0); setLevel(1); setBK(null); setPicked(null);
    setScreen("welcome");
  }

  const q = QUESTIONS[qIndex];
  const career = CAREERS[result.topId];
  const topThree = result.ranked.slice(0, 3);
  const maxScore = topThree[0]?.[1] || 1;

  async function saveLead() {
  const topStat = STATS.reduce((a, b) => stats[a] > stats[b] ? a : b)
  console.log("Saving lead...", { name, email, phone, campus, career_match: career.name, top_stat: topStat, xp, stats })
  
  const { data, error } = await supabase.from('leads').insert({
    name, email, phone, campus,
    career_match: career.name,
    top_stat: topStat,
    xp,
    stats
  })
  
  console.log("Supabase response:", { data, error })
}

  return (
    <div className="zq-root">
      <style>{CSS}</style>

      <div className="zq-stage">
        {/* topbar */}
        <div className="zq-topbar">
          <div className="zq-logo">
            <div className="zq-logo-mark">Z</div>
            <div className="zq-logo-wm">ZAIO INSTITUTE<br /><small>OF TECHNOLOGY</small></div>
          </div>
          <span className="zq-badge">⚡ CAREER QUEST</span>
        </div>

        {/* ── WELCOME ── */}
        {screen === "welcome" && (
          <section className="zq-screen">
            <div style={{ marginTop: 22 }}>
              <span className="zq-badge">🎓 OPEN DAY 2026</span>
              <h1 className="zq-h1">Your tech career, <span className="y">as a quest.</span></h1>
              <p className="zq-p">Forge your avatar. Make 8 choices. Watch your stats build into the Zaio path that fits who you actually are.</p>
              <div className="zq-meta">~2 min · 8 quests · instant career match</div>
            </div>
            <div className="zq-pillars">
              <div className="zq-pillar"><span className="ico">🧬</span>Forge avatar</div>
              <div className="zq-pillar"><span className="ico">⚔️</span>Earn stats</div>
              <div className="zq-pillar"><span className="ico">🏆</span>Unlock path</div>
            </div>
            <button className="zq-cta" onClick={() => setScreen("signup")}>Forge My Avatar →</button>
            <div className="zq-footer">Durban Campus · Cape Town Campus · www.zaio.io</div>
          </section>
        )}

        {/* ── SIGNUP ── */}
        {screen === "signup" && (
          <section className="zq-screen">
            <div className="zq-step">STEP 1 OF 3</div>
            <h2 className="zq-h2">Who's playing?</h2>
            <p className="zq-sub">We'll use this to ship your match and your application.</p>

            <div className="zq-field">
              <label>HERO NAME</label>
              <input value={name}  onChange={(e) => setName(e.target.value)}  placeholder="e.g. Thabo Nkosi" />
            </div>
            <div className="zq-field">
              <label>EMAIL</label>
              <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="e.g. thabo@gmail.com" />
            </div>
            <div className="zq-field">
              <label>PHONE</label>
              <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="e.g. 0821234567" />
            </div>
            <div className="zq-field">
              <label>HOME CAMPUS</label>
              <div className="zq-seg">
                {["Durban", "Cape Town"].map((c) => (
                  <button key={c} className={campus === c ? "on" : ""} onClick={() => setCampus(c)}>{c}</button>
                ))}
              </div>
            </div>

            <button className="zq-cta" style={{ marginTop: 14 }} onClick={() => setScreen("reveal")}>
              Roll My Avatar 🎲
            </button>
          </section>
        )}

        {/* ── AVATAR REVEAL ── */}
        {screen === "reveal" && (
          <section className="zq-screen">
            <div className="zq-step">STEP 2 OF 3</div>
            <h2 className="zq-h2">Meet your <span className="y">recruit</span>.</h2>
            <p className="zq-sub">Every player gets a unique start. Stats grow as you choose.</p>

            <div className="zq-reveal">
              <div className="zq-avatar-card">
                <Avatar look={look} className="zq-avatar" />
              </div>
              <div className="zq-avatar-name">{name || "Recruit"}</div>
              <div className="zq-avatar-title">LEVEL 1 · APPRENTICE</div>
              <button className="zq-reroll" onClick={rerollAvatar}>↻ reroll look</button>

              <div className="zq-stats">
                {STATS.map((s) => <StatRow key={s} stat={s} value={stats[s]} boosted={false} />)}
              </div>
            </div>

            <button className="zq-cta" onClick={startQuest}>Begin the Quest ⚔️</button>
          </section>
        )}

        {/* ── QUIZ ── */}
        {screen === "quiz" && q && (
          <section className="zq-screen">
            <div className="zq-q-head">
              <span className="zq-count">QUEST {qIndex + 1} OF {QUESTIONS.length}</span>
              <span className="zq-xp-chip">⚡ {xp.toLocaleString()} XP</span>
            </div>
            <div className="zq-progress"><i style={{ width: `${(qIndex / QUESTIONS.length) * 100}%` }} /></div>

            <div className="zq-scene">
              <span className="zq-sparkle a" />
              <span className="zq-sparkle b" />
              <span className="zq-sparkle c" />
              <div className="zq-actor">
                <Avatar look={look} holding={q.scene === "keyboard" || q.scene === "weekend" ? "laptop" : null} className="zq-avatar" />
              </div>
              <div className="zq-prop-wrap"><Prop kind={q.scene} /></div>
              <div className="zq-stage-floor" />
            </div>

            <div className="zq-q-text">{q.text}</div>
            <div className="zq-options">
              {q.options.map((opt) => (
                <button
                  key={opt.key}
                  className={`zq-option ${picked === opt.key ? "selected" : ""}`}
                  onClick={() => chooseOption(opt, opt.key)}
                  disabled={lockRef.current}
                >
                  <span className="zq-key">{opt.key}</span>
                  <span>{opt.label}</span>
                  <span className="zq-hint">{opt.hint}</span>
                </button>
              ))}
            </div>

            <div className="zq-stats" style={{ marginTop: 14 }}>
              {STATS.map((s) => <StatRow key={s} stat={s} value={stats[s]} boosted={boostedKey === s} />)}
            </div>

            {showLvl && (
              <div className="zq-toast">
                <div className="zq-toast-card">
                  <div className="big">⚡ LEVEL UP</div>
                  <div className="lvl">Lv {lvlMsg.lvl} · {lvlMsg.rank}</div>
                  <div className="note">Your gear evolves.</div>
                </div>
              </div>
            )}
          </section>
        )}

        {/* ── RESULT ── */}
        {screen === "result" && (
          <section className="zq-screen">
            <Confetti />
            <div className="zq-step">STEP 3 OF 3 · MATCH FOUND</div>
            <h2 className="zq-h2" style={{ marginBottom: 0 }}>You're a…</h2>

            <div className="zq-result-hero" style={{paddingTop: 24}}>
              <div className="zq-hero-avatar">
                <Avatar look={look} hero className="zq-avatar" style={{marginTop: "-10px"}} />
              </div>
              <div style={{height: 4}} />
              <div className="zq-career-tag">{career.tag}</div>
              <div className="zq-career-name">{career.name}</div>
              <div className="zq-career-course">{career.course}</div>

              <div className="zq-match">
                {topThree.map(([id, val]) => {
                  const pct = Math.round((val / maxScore) * 100);
                  return (
                    <div className="row" key={id}>
                      <span>{CAREERS[id].name}</span>
                      <div className="bar"><i style={{ width: `${pct}%` }} /></div>
                      <span className="pct">{pct}%</span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="zq-secondary">
              <div className="zq-small">
                <b>YOUR STATS</b>
                <span>{STATS.map((s) => `${STAT_LABEL[s]} ${stats[s]}`).join(" · ")}</span>
              </div>
              <div className="zq-small">
                <b>TOTAL XP</b>
                <span>{xp.toLocaleString()} XP</span>
              </div>
            </div>

            <button className="zq-cta" style={{ marginTop: 14 }} onClick={async () => {
              await saveLead();
              window.open("https://www.zaio.io", "_blank");
            }}>
              Apply for this path →
            </button>
            <button className="zq-cta" style={{ background: "rgba(255,255,255,0.08)", color: "#fff", border: "1px solid rgba(255,255,255,0.18)", boxShadow: "none", marginTop: 8 }} onClick={() => window.open("https://applications.zaio.io/book-consultation", "_blank")}>
              Book a free consultation
            </button>
          </section>
        )}
      </div>
    </div>
  );
}

function rankFor(lvl) {
  return ["Apprentice", "Initiate", "Builder", "Operator", "Specialist"][Math.min(lvl - 1, 4)];
}

function Confetti() {
  const pieces = useMemo(() => {
    const colors = ["#FFC937", "#FFFFFF", "#54E0C7", "#E96BC6", "#7E81FF"];
    return new Array(60).fill(0).map((_, i) => ({
      left: Math.random() * 100,
      bg: colors[i % colors.length],
      dur: 1.6 + Math.random() * 1.4,
      delay: Math.random() * 0.4,
      rot: Math.random() * 360,
    }));
  }, []);
  return (
    <div className="zq-confetti-host">
      {pieces.map((p, i) => (
        <span
          key={i}
          className="zq-confetti"
          style={{
            left: `${p.left}%`,
            background: p.bg,
            animationDuration: `${p.dur}s`,
            animationDelay: `${p.delay}s`,
            transform: `rotate(${p.rot}deg)`,
          }}
        />
      ))}
    </div>
  );
}

/* ───────── styles ───────── */
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap');

.zq-root, .zq-root * { box-sizing: border-box; }
.zq-root {
  font-family: 'Inter', -apple-system, system-ui, sans-serif;
  min-height: 100vh;
  background: linear-gradient(160deg, #2D26E5 0%, #1B1599 65%, #120C7A 100%);
  color: #fff;
}
.zq-stage {
  width: 100%;
  max-width: 480px;
  margin: 0 auto;
  min-height: 100vh;
  position: relative;
  display: flex;
  flex-direction: column;
}
.zq-topbar { display: flex; justify-content: space-between; align-items: center; padding: 20px 22px 0; position: relative; z-index: 2; }
.zq-logo { display: flex; align-items: center; gap: 10px; }
.zq-logo-mark {
  width: 32px; height: 32px; border-radius: 8px; background: #fff;
  color: #1B1599; display: grid; place-items: center;
  font-weight: 900; font-size: 18px; letter-spacing: -0.04em;
}
.zq-logo-wm { font-weight: 800; font-size: 11px; letter-spacing: 0.14em; line-height: 1.05; }
.zq-logo-wm small { display: block; font-weight: 500; opacity: 0.78; letter-spacing: 0.18em; }

.zq-badge {
  background: #FFC937; color: #1B1599;
  border-radius: 999px; padding: 7px 12px;
  font-size: 11px; font-weight: 800; letter-spacing: 0.04em;
  display: inline-flex; align-items: center; gap: 6px;
}

.zq-screen {
  flex: 1; display: flex; flex-direction: column;
  padding: 22px 22px 26px; position: relative; z-index: 2;
  animation: zqfade .35s ease both;
}
@keyframes zqfade { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }

.zq-h1 { font-size: 40px; line-height: 1.02; font-weight: 800; letter-spacing: -0.025em; margin: 12px 0 14px; }
.zq-h1 .y { color: #FFC937; }
.zq-h2 { font-size: 24px; font-weight: 800; letter-spacing: -0.02em; margin: 6px 0 4px; }
.zq-h2 .y { color: #FFC937; }
.zq-p { color: rgba(255,255,255,0.62); font-size: 14px; line-height: 1.45; margin: 0; }
.zq-sub { color: rgba(255,255,255,0.62); font-size: 13px; margin-bottom: 18px; }
.zq-meta { color: rgba(255,255,255,0.62); font-size: 12px; margin-top: 10px; }
.zq-step { color: #FFC937; font-weight: 700; font-size: 11px; letter-spacing: .12em; margin-top: 22px; }

.zq-pillars {
  display: grid; grid-template-columns: repeat(3,1fr); gap: 6px;
  background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.12);
  border-radius: 16px; padding: 14px 6px; margin-top: auto;
}
.zq-pillar { text-align: center; font-size: 11px; color: rgba(255,255,255,0.62); }
.zq-pillar .ico { font-size: 22px; display: block; margin-bottom: 4px; }

.zq-cta {
  margin-top: 14px; background: #FFC937; color: #1B1599;
  border: none; border-radius: 14px; padding: 16px;
  font-weight: 800; font-size: 15px; font-family: inherit;
  cursor: pointer; box-shadow: 0 10px 30px -10px rgba(255,201,55,0.55);
  transition: transform .15s ease, box-shadow .15s ease;
}
.zq-cta:hover  { transform: translateY(-1px); box-shadow: 0 14px 34px -10px rgba(255,201,55,0.7); }
.zq-cta:active { transform: translateY(0); }
.zq-cta.ghost  { background: transparent; color: #fff; border: 1px solid rgba(255,255,255,0.12); box-shadow: none; }
.zq-footer     { text-align: center; color: rgba(255,255,255,0.62); font-size: 11px; margin-top: 12px; }

.zq-field { margin-bottom: 12px; }
.zq-field label { display: block; font-size: 11px; font-weight: 700; color: #FFC937; letter-spacing: .08em; margin-bottom: 6px; }
.zq-field input {
  width: 100%; background: rgba(255,255,255,0.06);
  border: 1px solid rgba(255,255,255,0.12); border-radius: 12px;
  padding: 13px 14px; color: #fff; font-family: inherit; font-size: 14px;
  transition: border-color .15s ease, background .15s ease;
}
.zq-field input::placeholder { color: rgba(255,255,255,0.35); }
.zq-field input:focus { outline: none; border-color: #FFC937; background: rgba(255,255,255,0.1); }
.zq-seg { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.zq-seg button {
  background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.12);
  border-radius: 12px; padding: 12px; color: #fff;
  font-family: inherit; font-size: 13px; font-weight: 600; cursor: pointer;
}
.zq-seg button.on { background: rgba(255,201,55,0.16); border-color: #FFC937; color: #FFC937; }

/* reveal */
.zq-reveal { flex: 1; display: flex; flex-direction: column; align-items: center; text-align: center; padding-top: 6px; }
.zq-avatar-card {
  width: 240px; height: 260px; margin: 14px auto 6px;
  background:
    radial-gradient(120% 90% at 50% 30%, rgba(255,201,55,0.18) 0%, transparent 55%),
    linear-gradient(180deg, rgba(255,255,255,0.06), rgba(255,255,255,0.02));
  border: 1px solid rgba(255,255,255,0.12); border-radius: 22px;
  display: grid; place-items: center; position: relative; overflow: hidden;
}
.zq-avatar { width: 200px; height: 200px; animation: zqidle 3.4s ease-in-out infinite; }
@keyframes zqidle { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-6px); } }
.zq-avatar-name  { font-size: 20px; font-weight: 800; letter-spacing: -0.01em; margin: 4px 0 2px; }
.zq-avatar-title { color: #FFC937; font-size: 12px; font-weight: 700; letter-spacing: .14em; text-transform: uppercase; }

.zq-stats { width: 100%; margin: 14px 0 6px; display: grid; gap: 8px; }
.zq-stat { display: grid; grid-template-columns: 70px 1fr 28px; align-items: center; gap: 10px; font-size: 11px; font-weight: 700; letter-spacing: .06em; }
.zq-stat-label { color: rgba(255,255,255,0.62); text-transform: uppercase; }
.zq-stat-bar { height: 8px; border-radius: 999px; background: rgba(255,255,255,0.08); overflow: hidden; position: relative; }
.zq-stat-bar i {
  position: absolute; left: 0; top: 0; bottom: 0; width: 0%;
  background: linear-gradient(90deg, #FFC937, #FFE070);
  border-radius: inherit;
  transition: width .9s cubic-bezier(.2,.85,.25,1);
}
.zq-stat-val { text-align: right; color: #fff; font-variant-numeric: tabular-nums; }
.zq-stat.boost .zq-stat-bar i { box-shadow: 0 0 18px rgba(255,201,55,0.7); }
.zq-stat.boost .zq-stat-val { color: #FFC937; animation: zqpop .6s ease; }
@keyframes zqpop { 0% { transform: scale(1); } 40% { transform: scale(1.3); } 100% { transform: scale(1); } }

.zq-reroll {
  background: transparent; border: 1px dashed rgba(255,255,255,0.12);
  color: rgba(255,255,255,0.62); border-radius: 999px;
  padding: 6px 12px; font-size: 11px; font-weight: 700;
  letter-spacing: .08em; cursor: pointer; margin-top: 4px;
}
.zq-reroll:hover { color: #fff; border-color: rgba(255,255,255,0.3); }

/* quiz */
.zq-q-head { display: flex; justify-content: space-between; align-items: center; margin-top: 12px; }
.zq-count { font-size: 11px; color: rgba(255,255,255,0.62); font-weight: 700; letter-spacing: .14em; }
.zq-xp-chip {
  background: rgba(255,201,55,0.16); color: #FFC937;
  border: 1px solid rgba(255,201,55,0.4); border-radius: 999px;
  padding: 6px 10px; font-size: 11px; font-weight: 800;
  display: inline-flex; align-items: center; gap: 6px;
}
.zq-progress { height: 5px; background: rgba(255,255,255,0.08); border-radius: 999px; margin: 10px 0 0; overflow: hidden; }
.zq-progress i { display: block; height: 100%; width: 0; background: linear-gradient(90deg, #FFC937, #FFE070); border-radius: inherit; transition: width .5s ease; }

.zq-scene {
  margin-top: 14px; height: 168px; border-radius: 18px;
  background: linear-gradient(180deg, rgba(255,255,255,0.06), rgba(255,255,255,0.02));
  border: 1px solid rgba(255,255,255,0.12); position: relative; overflow: hidden;
}
.zq-stage-floor { position: absolute; left: 0; right: 0; bottom: 0; height: 28px;
  background: radial-gradient(60% 100% at 50% 0%, rgba(255,201,55,0.18), transparent 70%); }
.zq-actor { position: absolute; left: 14px; bottom: 6px; width: 132px; height: 132px; animation: zqidle 3.6s ease-in-out infinite; }
.zq-prop-wrap { position: absolute; right: 18px; top: 50%; width: 130px; height: 130px;
  transform: translateY(-50%); filter: drop-shadow(0 8px 24px rgba(0,0,0,0.3)); animation: zqfloat 4s ease-in-out infinite; }
.zq-prop { width: 100%; height: 100%; }
@keyframes zqfloat {
  0%,100% { transform: translateY(calc(-50% - 4px)) rotate(-2deg); }
  50%     { transform: translateY(calc(-50% + 4px)) rotate(2deg); }
}
.zq-sparkle {
  position: absolute; width: 8px; height: 8px; background: #FFC937;
  border-radius: 2px; transform: rotate(45deg); opacity: 0;
  animation: zqsparkle 2.4s ease-in-out infinite;
}
.zq-sparkle.a { top: 24px; right: 36px;  animation-delay: 0s; }
.zq-sparkle.b { top: 48px; right: 124px; animation-delay: .6s; }
.zq-sparkle.c { bottom: 36px; right: 84px; animation-delay: 1.2s; }
@keyframes zqsparkle {
  0%,100% { opacity: 0; transform: rotate(45deg) scale(0.4); }
  50%     { opacity: 1; transform: rotate(45deg) scale(1); }
}

.zq-q-text { font-size: 18px; line-height: 1.3; font-weight: 800; letter-spacing: -0.015em; margin: 14px 0 10px; }
.zq-options { display: grid; gap: 8px; }
.zq-option {
  display: grid; grid-template-columns: 30px 1fr auto; align-items: center; gap: 10px;
  background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.12);
  border-radius: 14px; padding: 12px; color: #fff;
  text-align: left; font-family: inherit; font-size: 13.5px; line-height: 1.32;
  font-weight: 500; cursor: pointer; transition: background .15s, border-color .15s, transform .1s;
}
.zq-option:hover { background: rgba(255,255,255,0.09); border-color: rgba(255,255,255,0.22); }
.zq-option:disabled { cursor: default; }
.zq-key {
  width: 24px; height: 24px; border-radius: 8px;
  background: rgba(255,201,55,0.18); color: #FFC937;
  display: grid; place-items: center; font-weight: 800; font-size: 12px;
}
.zq-hint {
  font-size: 10px; color: rgba(255,255,255,0.62); font-weight: 700;
  letter-spacing: .08em; text-transform: uppercase; white-space: nowrap;
}
.zq-option:hover .zq-hint { color: #FFC937; }
.zq-option.selected { background: rgba(255,201,55,0.16); border-color: #FFC937; transform: scale(0.99); }

.zq-toast {
  position: absolute; inset: 0; background: rgba(8,7,40,0.55);
  backdrop-filter: blur(6px); display: flex; align-items: center; justify-content: center;
  z-index: 10; animation: zqfade .25s ease;
}
.zq-toast-card {
  text-align: center; padding: 22px 28px;
  border: 1px solid #FFC937; border-radius: 20px;
  background: linear-gradient(180deg, rgba(255,201,55,0.18), rgba(255,201,55,0.06));
  animation: zqpop .55s ease;
}
.zq-toast-card .big { font-size: 12px; color: #FFC937; font-weight: 800; letter-spacing: .22em; }
.zq-toast-card .lvl { font-size: 30px; font-weight: 900; letter-spacing: -0.02em; margin: 4px 0; }
.zq-toast-card .note { font-size: 12px; color: rgba(255,255,255,0.62); }

.zq-result-hero {
  margin-top: 10px; border-radius: 22px; border: 1px solid rgba(255,255,255,0.12);
  background:
    radial-gradient(80% 60% at 50% 0%, rgba(255,201,55,0.22), transparent 65%),
    linear-gradient(180deg, rgba(255,255,255,0.06), rgba(255,255,255,0.02));
  padding: 18px 18px 18px; text-align: center; position: relative;
}
.zq-career-tag { display: inline-block; background: #FFC937; color: #1B1599;
  border-radius: 999px; padding: 6px 12px; font-size: 11px; font-weight: 800; letter-spacing: .12em; }
.zq-career-name { font-size: 26px; font-weight: 900; letter-spacing: -0.02em; margin: 8px 0 2px; }
.zq-career-course { color: rgba(255,255,255,0.62); font-size: 13px; }

.zq-match { margin-top: 12px; }
.zq-match .row { display: flex; align-items: center; gap: 8px; margin: 6px 0; }
.zq-match .row span { font-size: 11px; color: rgba(255,255,255,0.62); width: 110px; text-align: left; font-weight: 700; letter-spacing: .04em; }
.zq-match .row .bar { flex: 1; height: 6px; background: rgba(255,255,255,0.08); border-radius: 999px; overflow: hidden; }
.zq-match .row .bar i { display: block; height: 100%; background: #FFC937; border-radius: 999px; }
.zq-match .row .pct { width: 36px; text-align: right; font-size: 11px; font-weight: 800; color: #fff; font-variant-numeric: tabular-nums; }

.zq-hero-avatar { width: 180px; height: 170px; overflow: hidden; margin: 0 auto; animation: zqhero 4s ease-in-out infinite; }
.zq-hero-avatar .zq-avatar { width: 180px; height: 220px; margin-top: -15px; }
@keyframes zqhero {
  0%,100% { transform: translateY(0) scale(1); }
  50%     { transform: translateY(-8px) scale(1.02); }
}

.zq-confetti-host { position: absolute; inset: 0; pointer-events: none; overflow: hidden; }
.zq-confetti {
  position: absolute; top: -20px; width: 8px; height: 12px; border-radius: 2px;
  animation: zqfall linear forwards;
}
@keyframes zqfall { to { transform: translateY(960px) rotate(720deg); opacity: 0; } }

.zq-secondary { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-top: 10px; }
.zq-small {
  background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.12);
  border-radius: 14px; padding: 10px 12px; font-size: 12px;
}
.zq-small b { display: block; font-size: 11px; color: rgba(255,255,255,0.62); font-weight: 700; letter-spacing: .08em; margin-bottom: 2px; }
`;