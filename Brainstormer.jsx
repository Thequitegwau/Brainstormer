import React, { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";

// --- Constants & Helpers ---
const STRATEGIES = [
  "Free-association",
  "SCAMPER",
  "6WH (Who/What/Where/When/Why/How/How much)",
  "Mashups / Combinations",
  "Random Constraints",
  "Personas & Use-cases",
  "Analogy / Metaphor",
  "Reverse (think opposite)",
  "Problem reframe",
  "Trend Expansion",
  "Cross-Industry Insights",
  "Crazy / Moonshot Ideas"
];

const uid = () => Math.random().toString(36).slice(2, 9);
const saveToLocal = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const loadFromLocal = (k, f) => { try { return JSON.parse(localStorage.getItem(k)) ?? f; } catch { return f; } };

// --- Idea generation functions ---
const applySCAMPER = topic => {
  const verbs = [
    ["Substitute", `What can we replace in ${topic}?`],
    ["Combine", `What happens if we combine ${topic} with another domain?`],
    ["Adapt", `How can we adapt ${topic} from another industry?`],
    ["Modify", `What would happen if we drastically modify ${topic}?`],
    ["Put to another use", `Can we apply ${topic} in a new context?`],
    ["Eliminate", `What can we remove from ${topic} to simplify it?`],
    ["Reverse", `How can we flip the assumptions around ${topic}?`],
  ];
  return verbs.map(([v, q]) => ({ type: "SCAMPER", idea: q }));
};

const sixWH = topic =>
  ["Who", "What", "Where", "When", "Why", "How", "How much"].map(w => ({
    type: "6WH",
    idea: `${w} question for ${topic}`,
  }));

const randomConstraint = topic =>
  ["must be sustainable", "works entirely offline", "has to be gamified", "should cost under $10", "needs no screen", "must delight kids and adults"].map(
    c => ({ type: "Constraint", idea: `${topic} that ${c}` })
  );

const mashups = topic =>
  ["AI", "blockchain", "fitness", "education", "art", "music", "robotics", "psychology", "sustainability"].map(
    d => ({ type: "Mashup", idea: `${topic} + ${d}` })
  );

const personaPrompts = topic =>
  ["busy professional", "student", "parent", "entrepreneur", "gamer", "teacher", "developer"].map(
    p => ({ type: "Persona", idea: `How would a ${p} use or benefit from ${topic}?` })
  );

const analogies = topic =>
  ["nature", "sports", "space", "cooking", "music", "architecture"].map(
    a => ({ type: "Analogy", idea: `If ${topic} worked like ${a}, what would that look like?` })
  );

const reverseIdeas = topic =>
  ["remove all technology", "double the price", "make it 100x smaller", "turn it into a game", "let users control everything"].map(
    r => ({ type: "Reverse", idea: `What if we ${r} for ${topic}?` })
  );

const trendExpansion = topic =>
  ["AI automation", "remote work", "creator economy", "climate tech", "mental health", "wearables"].map(
    t => ({ type: "Trend", idea: `How can ${topic} align with ${t}?` })
  );

const crossIndustry = topic =>
  ["healthcare", "education", "finance", "entertainment", "manufacturing", "logistics", "government"].map(
    i => ({ type: "Cross-Industry", idea: `What lessons from ${i} can we apply to ${topic}?` })
  );

const crazyIdeas = topic =>
  Array.from({ length: 10 }).map((_, i) => ({
    type: "Moonshot",
    idea: `Imagine ${topic} in a sci-fi or fantasy world (${i + 1}) — what impossible thing could it do?`,
  }));

const freeAssociate = (topic, count = 12) =>
  Array.from({ length: count }).map((_, i) => ({
    type: "Free",
    idea: `${["tool", "event", "movement", "startup", "experiment"][i % 5]} about ${topic}`,
  }));

const STRATEGY_MAP = {
  SCAMPER: applySCAMPER,
  "6WH (Who/What/Where/When/Why/How/How much)": sixWH,
  "Random Constraints": randomConstraint,
  "Mashups / Combinations": mashups,
  "Personas & Use-cases": personaPrompts,
  "Analogy / Metaphor": analogies,
  "Reverse (think opposite)": reverseIdeas,
  "Trend Expansion": trendExpansion,
  "Cross-Industry Insights": crossIndustry,
  "Crazy / Moonshot Ideas": crazyIdeas,
  "Free-association": freeAssociate,
};

// --- Main Component ---
export default function BrainstormerPro() {
  const [topic, setTopic] = useState("");
  const [results, setResults] = useState(loadFromLocal("results", []));
  const [selectedStrategy, setSelectedStrategy] = useState(STRATEGIES[0]);
  const [dark, setDark] = useState(loadFromLocal("dark", false));
  const [loading, setLoading] = useState(false);
  const [ideaCount, setIdeaCount] = useState(20);

  useEffect(() => {
    saveToLocal("results", results);
    saveToLocal("dark", dark);
  }, [results, dark]);

  const generateIdeas = () => {
    if (!topic.trim()) return;
    setLoading(true);
    const fn = STRATEGY_MAP[selectedStrategy] || freeAssociate;
    const generated = fn(topic, ideaCount)
      .flatMap(i => i)
      .map(i => ({ id: uid(), text: i.idea, type: i.type, created: Date.now() }));

    // Merge multiple strategies for wider ideation
    const mixStrategies = Object.keys(STRATEGY_MAP)
      .slice(0, 5)
      .map(k => STRATEGY_MAP[k](topic))
      .flat()
      .map(i => ({ id: uid(), text: i.idea, type: i.type, created: Date.now() }));

    const finalIdeas = [...generated, ...mixStrategies].sort(() => Math.random() - 0.5);

    setResults(finalIdeas);
    setLoading(false);
  };

  return (
    <div className={`min-h-screen transition bg-gradient-to-b ${dark ? "from-slate-900 to-slate-800 text-white" : "from-gray-50 to-white text-slate-900"} p-6`}>
      <div className="max-w-6xl mx-auto space-y-6">
        <header className="flex justify-between items-center">
          <div>
            <h1 className="text-4xl font-extrabold bg-gradient-to-r from-indigo-500 to-pink-500 bg-clip-text text-transparent">🧠 Brainstormer Ultra</h1>
            <p className="text-sm opacity-80">Hyper-creative ideation engine — combine logic, randomness, and imagination.</p>
          </div>
          <div className="flex gap-3">
            <button onClick={() => setDark(d => !d)} className="px-3 py-2 rounded-md border">{dark ? "☀️ Light" : "🌙 Dark"}</button>
            <button onClick={generateIdeas} className="px-3 py-2 rounded-md bg-indigo-600 text-white">{loading ? "Thinking..." : "Generate"}</button>
          </div>
        </header>

        <motion.section layout className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="col-span-1 p-4 rounded-2xl shadow bg-white/70 dark:bg-slate-800/70">
            <label className="text-xs font-semibold uppercase">Topic</label>
            <input value={topic} onChange={e => setTopic(e.target.value)} placeholder="e.g. climate innovation" className="w-full mt-1 mb-3 p-2 rounded-md border dark:bg-slate-700" />

            <label className="text-xs font-semibold uppercase">Strategy</label>
            <select value={selectedStrategy} onChange={e => setSelectedStrategy(e.target.value)} className="w-full p-2 mt-1 rounded-md border dark:bg-slate-700">
              {STRATEGIES.map(s => <option key={s}>{s}</option>)}
            </select>
          </div>

          <div className="col-span-2 p-4 rounded-2xl shadow bg-white/70 dark:bg-slate-800/70">
            <h2 className="font-semibold text-lg mb-2">Generated Ideas</h2>
            <AnimatePresence>
              <div className="grid gap-3 md:grid-cols-2">
                {results.map(idea => (
                  <motion.div key={idea.id} layout initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="p-3 rounded-xl border shadow-sm dark:border-slate-600 bg-gradient-to-br from-indigo-50 to-pink-50 dark:from-slate-700 dark:to-slate-800">
                    <div className="text-sm font-medium">{idea.text}</div>
                    <div className="text-xs opacity-60 mt-1">#{idea.type}</div>
                  </motion.div>
                ))}
              </div>
            </AnimatePresence>
          </div>
        </motion.section>

        <footer className="text-center text-xs opacity-70 pt-4">
          © 2025 Brainstormer Ultra — Expanding ideas beyond imagination.
        </footer>
      </div>
    </div>
  );
}
