import { useEffect, useState } from 'react';
import { ArrowUpRight, GitBranch, Network, ScanLine, Sparkles } from 'lucide-react';
import Lightfall from '@/components/Lightfall';

const NODES = [
  { id: 'ui', label: 'ui/', color: '#A6C8FF', tangled: { x: 40, y: 210 }, resolved: { x: 50, y: 40 } },
  { id: 'api', label: 'api/', color: '#5227FF', tangled: { x: 190, y: 30 }, resolved: { x: 50, y: 130 } },
  { id: 'core', label: 'core/', color: '#FF9FFC', tangled: { x: 330, y: 220 }, resolved: { x: 50, y: 220 } },
  { id: 'auth', label: 'auth/', color: '#5227FF', tangled: { x: 250, y: 280 }, resolved: { x: 190, y: 40 } },
  { id: 'db', label: 'db/', color: '#A6C8FF', tangled: { x: 110, y: 110 }, resolved: { x: 190, y: 130 } },
  { id: 'utils', label: 'utils/', color: '#FF9FFC', tangled: { x: 380, y: 70 }, resolved: { x: 190, y: 220 } },
  { id: 'jobs', label: 'jobs/', color: '#A6C8FF', tangled: { x: 70, y: 290 }, resolved: { x: 330, y: 90 } },
  { id: 'tests', label: 'tests/', color: '#5227FF', tangled: { x: 300, y: 10 }, resolved: { x: 330, y: 180 } },
];

const EDGES = [
  ['ui', 'api'], ['api', 'core'], ['ui', 'db'], ['auth', 'db'],
  ['core', 'utils'], ['api', 'auth'], ['db', 'jobs'], ['utils', 'tests'], ['auth', 'tests'],
];

function DependencyGraph() {
  const [resolved, setResolved] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setResolved(true), 500);
    return () => clearTimeout(t);
  }, []);

  const posOf = (id) => {
    const n = NODES.find((n) => n.id === id);
    return resolved ? n.resolved : n.tangled;
  };

  return (
    <div className="relative mx-auto h-[320px] w-full max-w-[460px] overflow-hidden rounded-2xl border border-white/15 bg-slate-950/45 shadow-2xl shadow-[#5227FF]/20 backdrop-blur-md">
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-[#FF9FFC]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#A6C8FF]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#5227FF]" />
        </div>
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-indigo-200/60">dependency map</span>
      </div>
      <div className="absolute inset-x-0 bottom-0 top-11">
        <div className="absolute inset-0" style={{ background: 'radial-gradient(circle at 30% 20%, rgba(166,200,255,0.16), transparent 58%)' }} />

        {EDGES.map(([a, b], i) => {
          const pa = posOf(a);
          const pb = posOf(b);
          const dx = pb.x - pa.x;
          const dy = pb.y - pa.y;
          const length = Math.sqrt(dx * dx + dy * dy);
          const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
          return (
            <div
              key={i}
              className="absolute origin-left transition-all duration-[1200ms] ease-in-out"
              style={{
                left: pa.x + 20,
                top: pa.y + 8,
                width: length,
                height: 1,
                background: 'linear-gradient(90deg, rgba(166,200,255,0.7), rgba(255,159,252,0.12))',
                transform: `rotate(${angle}deg)`,
              }}
            />
          );
        })}

        {NODES.map((n) => {
          const p = resolved ? n.resolved : n.tangled;
          return (
            <div
              key={n.id}
              className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1.5 transition-all duration-[1200ms] ease-in-out"
              style={{ left: p.x + 20, top: p.y + 8 }}
            >
              <span
                className="block h-3 w-3 rounded-full ring-4 ring-white/5"
                style={{ background: n.color, boxShadow: `0 0 18px ${n.color}` }}
              />
              <span className="font-mono text-[10px] tracking-tight text-indigo-100/80">{n.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

const FEATURES = [
  {
    file: 'ast-parser.ts',
    icon: ScanLine,
    color: '#A6C8FF',
    title: 'Deep AST Parsing',
    body: 'RepoXRay doesn\'t skim the surface — it parses every single file in your repository down to its Abstract Syntax Tree. This means every function call, every import, every class definition and interface contract is captured with full precision. Unlike tools that guess relationships from folder names or filename conventions, RepoXRay reads the code exactly as the compiler does.',
    points: [
      'Supports TypeScript, JavaScript, Python, Java, and more',
      'Captures function signatures, class hierarchies, and generics',
      'Zero false positives — relationships come from actual code, not heuristics',
    ],
  },
  {
    file: 'dependency-graph.ts',
    icon: Network,
    color: '#5227FF',
    title: 'Interactive Dependency Graph',
    body: 'Every module, class, and service in your codebase becomes a live node in an interactive graph. You can zoom into a single microservice, filter by file type, trace how a change in one module ripples across the entire system, or isolate circular dependencies that are slowing down your builds. The graph updates in real time as your repository evolves.',
    points: [
      'Zoomable, pannable, filterable node graph',
      'Detect circular dependencies and orphaned modules instantly',
      'Trace import chains across dozens of nested directories',
    ],
  },
  {
    file: 'refactor-insights.ts',
    icon: Sparkles,
    color: '#FF9FFC',
    title: 'AI-Powered Refactor Insights',
    body: 'RepoXRay continuously monitors your codebase for complexity hotspots — functions that are too long, modules that are too tightly coupled, and patterns that signal future technical debt. When it finds one, it doesn\'t just flag it. It generates a concrete, context-aware refactor suggestion using the surrounding code, so you can act immediately rather than defer the problem to next sprint.',
    points: [
      'Automatic complexity scoring per file, function, and module',
      'AI suggestions include example refactored code snippets',
      'Prioritised by impact — biggest wins surfaced first',
    ],
  },
];

function LandingPage({ onNavigate }) {
  return (
    <main className="relative min-h-screen overflow-hidden bg-slate-950 text-white font-sans selection:bg-[#5227FF]/30">
      <div className="fixed inset-0 h-screen w-screen">
        <Lightfall
          colors={['#A6C8FF', '#5227FF', '#FF9FFC']}
          backgroundColor="#07102f"
          speed={0.5}
          streakCount={3}
          streakWidth={1.5}
          streakLength={1.5}
          glow={1.5}
          density={0.7}
          twinkle={1.2}
          zoom={2}
          backgroundGlow={0.6}
          opacity={1}
          mouseInteraction
          mouseStrength={0.6}
          mouseRadius={1.2}
          color1="#A6C8FF"
          color2="#5227FF"
          color3="#FF9FFC"
        />
      </div>
      <div className="pointer-events-none fixed inset-0 bg-[linear-gradient(180deg,rgba(2,6,23,0.1),rgba(2,6,23,0.6)_40%,rgba(2,6,23,0.95))]" />

      <header className="fixed top-6 left-1/2 z-50 -translate-x-1/2">
  <div className="flex w-[90vw] max-w-5xl items-center justify-between rounded-2xl border border-white/15 bg-white/10 px-6 py-4 backdrop-blur-xl shadow-[0_8px_32px_rgba(0,0,0,0.25)]">
    
    {/* Logo */}
    <div className="flex items-center gap-3">
      <span className="grid h-10 w-10 place-items-center rounded-xl border border-white/15 bg-white/10 shadow-[0_0_15px_rgba(166,200,255,0.15)] transition-all hover:scale-105 hover:bg-white/15">
        <GitBranch className="h-5 w-5 text-[#A6C8FF]" />
      </span>

      <span className="font-mono text-base font-bold tracking-tight text-white">
        RepoXRay
      </span>
    </div>

    {/* Navigation */}
    <nav className="flex items-center gap-6">
      <button
        className="rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-slate-900 transition-all hover:scale-105 hover:bg-slate-100"
        onClick={() => onNavigate("/sign-up")}
      >
        Get started
      </button>
    </nav>

  </div>
</header>

      <section className="relative z-10 mx-auto grid min-h-[calc(100vh-6rem)] w-full items-center gap-16 px-6 pb-20 pt-12 md:px-12 lg:grid-cols-2 lg:px-24 2xl:px-32">
        <div className="max-w-3xl xl:max-w-4xl">
          <h1 className="mt-8 text-5xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl md:text-7xl xl:text-8xl bg-clip-text text-transparent bg-gradient-to-r from-white via-indigo-100 to-[#A6C8FF]">
            Watch your repo turn into a map.
          </h1>
          <p className="mt-8 max-w-2xl text-lg leading-relaxed text-indigo-100/90 sm:text-xl md:text-2xl">
            RepoXRay reads a GitHub repository with AST-level precision and generates
            interactive UML, dependency, and architecture diagrams — so the next engineer
            understands the system in an afternoon, not a sprint.
          </p>
          <div className="mt-10 flex flex-wrap items-center gap-4">
            <button
              className="group flex items-center gap-2 rounded-xl bg-white px-8 py-4 text-sm font-bold text-slate-950 shadow-[0_0_30px_rgba(82,39,255,0.3)] transition-all hover:-translate-y-1 hover:bg-[#A6C8FF] hover:shadow-[0_0_40px_rgba(166,200,255,0.5)]"
              onClick={() => onNavigate('/sign-up')}
            >
              Scan a repository
              <ArrowUpRight className="h-5 w-5 transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1" />
            </button>
            <a
              href="#how-it-works"
              className="rounded-xl border border-white/15 bg-white/5 px-8 py-4 text-sm font-semibold text-slate-100 backdrop-blur-md transition-all hover:bg-white/10 hover:shadow-[0_0_20px_rgba(255,255,255,0.05)]"
            >
              See how it reads a repo
            </a>
          </div>
          <p className="mt-10 flex items-center gap-2 font-mono text-xs text-indigo-200/60">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#A6C8FF] opacity-75"></span>
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#A6C8FF]"></span>
            </span>
            Connects to GitHub in seconds. No agent installed in your repo.
          </p>
        </div>

        <div className="flex justify-center lg:justify-end xl:pl-12 w-full">
          <div className="relative w-full max-w-lg xl:max-w-2xl transform transition-transform duration-1000 hover:scale-105">
            <div className="absolute -inset-1 rounded-3xl bg-gradient-to-r from-[#A6C8FF] via-[#5227FF] to-[#FF9FFC] opacity-20 blur-2xl"></div>
            <DependencyGraph />
          </div>
        </div>
      </section>

      <section id="how-it-works" className="relative z-10 w-full px-6 py-24 md:px-12 lg:px-24 2xl:px-32 bg-slate-900/40 border-y border-white/5 backdrop-blur-sm">
        <div className="mb-14 flex flex-col items-center justify-center text-center">
          <p className="font-mono text-sm font-semibold tracking-[0.25em] text-[#A6C8FF]">HOW IT WORKS</p>
          <h2 className="mt-4 text-3xl font-bold md:text-4xl">Deep insight into your codebase</h2>
          <p className="mt-4 max-w-xl text-base text-indigo-200/60">Three layers of analysis work together to give you a complete, living picture of your repository — from raw syntax to actionable intelligence.</p>
        </div>
        <div className="mx-auto flex max-w-3xl flex-col gap-0">
          {FEATURES.map(({ file, icon: Icon, color, title, body, points }, index) => (
            <div key={file} className="relative flex gap-6">
              {/* Step indicator + connector */}
              <div className="flex flex-col items-center">
                <div
                  className="z-10 grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/15 bg-slate-950 shadow-lg"
                  style={{ boxShadow: `0 0 16px ${color}44` }}
                >
                  <Icon className="h-4 w-4" style={{ color }} />
                </div>
                {index < FEATURES.length - 1 && (
                  <div className="mt-1 w-px flex-1 bg-gradient-to-b from-white/15 to-transparent" style={{ minHeight: '2.5rem' }} />
                )}
              </div>

              {/* Card */}
              <div className="group mb-6 flex-1 overflow-hidden rounded-2xl border border-white/10 bg-slate-950/60 shadow-2xl shadow-black/40 backdrop-blur-xl transition-all duration-300 hover:border-white/20 hover:bg-slate-900/80 hover:shadow-[0_20px_40px_rgba(82,39,255,0.15)]">
                {/* Card header */}
                <div className="flex items-center gap-3 border-b border-white/10 px-6 py-4 bg-white/5 transition-colors group-hover:bg-white/10">
                  <div className="rounded-lg bg-white/5 p-2" style={{ boxShadow: `0 0 10px ${color}20` }}>
                    <Icon className="h-5 w-5" style={{ color }} />
                  </div>
                  <span className="font-mono text-sm font-medium text-indigo-100/90">{file}</span>
                  <span className="ml-auto font-mono text-xs text-slate-500">Step {index + 1}</span>
                </div>
                {/* Card body */}
                <div className="p-6 md:p-8">
                  <h3 className="mb-3 text-lg font-bold text-white">{title}</h3>
                  <p className="text-sm leading-relaxed text-indigo-200/70 group-hover:text-indigo-100/90 transition-colors">{body}</p>
                  {points && (
                    <ul className="mt-5 space-y-2.5">
                      {points.map((point) => (
                        <li key={point} className="flex items-start gap-2.5 text-sm text-slate-400 group-hover:text-slate-300 transition-colors">
                          <span
                            className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
                            style={{ background: color, boxShadow: `0 0 6px ${color}` }}
                          />
                          {point}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>


      <footer className="relative z-10 w-full border-t border-white/5 bg-slate-950/50 px-6 py-12 text-center backdrop-blur-md md:px-12">
        <div className="mx-auto flex flex-col items-center justify-between gap-4 md:flex-row md:px-12 lg:px-24 2xl:px-32">
          <div className="flex items-center gap-2 opacity-60">
            <GitBranch className="h-4 w-4 text-white" />
            <span className="font-mono text-sm font-semibold tracking-tight text-white">RepoXRay</span>
          </div>
          <p className="text-sm text-indigo-200/50">
            Reads code. Never stores it. Built for understanding.
          </p>
          <div className="text-sm text-indigo-200/40">
            &copy; {new Date().getFullYear()} RepoXRay. All rights reserved.
          </div>
        </div>
      </footer>
    </main>
  );
}

export default LandingPage;
