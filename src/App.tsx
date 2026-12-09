/**
 * App — Main orchestrator for Git Blame: Life Edition.
 * Integrates blame engine, roulette, merge conflicts, PR reviews,
 * achievements, easter eggs, sounds, confetti, and share cards.
 */
import { useState, useCallback, useEffect, useRef, lazy, Suspense } from 'react';
import { motion } from 'framer-motion';
import CRTOverlay from './components/CRTOverlay';
import Header from './components/Header';
import BlameInput from './components/BlameInput';
import TerminalLog from './components/TerminalLog';
import BlameReport from './components/BlameReport';
import BlameSummary from './components/BlameSummary';
import LifeTimeline from './components/LifeTimeline';
import MergeConflict from './components/MergeConflict';
import RevertButton from './components/RevertButton';
import PRReview from './components/PRReview';
import GlobalCounter from './components/GlobalCounter';
import ShareCard from './components/ShareCard';
import TabNav, { type TabId } from './components/TabNav';
import { AchievementToast, AchievementPanel } from './components/AchievementNotification';
import EasterEggDisplay from './components/EasterEggHandler';
import { detectEasterEgg } from './utils/easterEggs';
import ErrorBoundary from './components/ErrorBoundary';
import { useAchievements } from './hooks/useAchievements';
import { playTypeSound, playRevealSound, playCommitSound } from './utils/sound';
import { firePurpleConfetti } from './utils/confetti';
import {
  CULPRITS,
  BLAME_LINES,
  TERMINAL_LOGS,
  type BlameLineWithCulprit,
  type BlameSummaryData,
} from './data/blame';

const BlameRoulette = lazy(() => import('./components/BlameRoulette'));
const ContributionGraph = lazy(() => import('./components/ContributionGraph'));
const InsightsDashboard = lazy(() => import('./components/InsightsDashboard'));
const Changelog = lazy(() => import('./components/Changelog'));

type Phase = 'idle' | 'blaming' | 'done';

function TabFallback() {
  return (
    <div className="text-center py-8 text-[#d67eff] text-[0.72rem] tracking-[2px]" role="status">
      LOADING MODULE...
    </div>
  );
}

export default function App() {
  const [input, setInput] = useState('');
  const [phase, setPhase] = useState<Phase>('idle');
  const [blameLines, setBlameLines] = useState<BlameLineWithCulprit[]>([]);
  const [summary, setSummary] = useState<BlameSummaryData | null>(null);
  const [logs, setLogs] = useState<string[]>([]);
  const [lastDecision, setLastDecision] = useState('');
  const [activeTab, setActiveTab] = useState<TabId>('blame');
  const [easterEgg, setEasterEgg] = useState<{ type: 'force-push' | 'self-blame' | 'everything' | null }>({ type: null });

  const intervalsRef = useRef<ReturnType<typeof setInterval>[]>([]);

  const clearActiveIntervals = useCallback(() => {
    intervalsRef.current.forEach((id) => clearInterval(id));
    intervalsRef.current = [];
  }, []);

  useEffect(() => clearActiveIntervals, [clearActiveIntervals]);

  const {
    achievements,
    counts,
    newlyUnlocked,
    unlock,
    recordBlame,
    dismissNotification,
  } = useAchievements();

  const reset = useCallback(() => {
    clearActiveIntervals();
    setPhase('idle');
    setBlameLines([]);
    setLogs([]);
    setInput('');
    setSummary(null);
  }, [clearActiveIntervals]);

  const handleInputChange = useCallback((val: string) => {
    setInput(val);
    playTypeSound();
  }, []);

  const blame = useCallback(() => {
    if (!input.trim()) return;

    const egg = detectEasterEgg(input);
    if (egg) {
      setEasterEgg({ type: egg });
      unlock('easter-egg');
      playRevealSound();
      return;
    }

    clearActiveIntervals();
    setPhase('blaming');
    setBlameLines([]);
    setLogs([]);
    setSummary(null);
    setLastDecision(input);

    const terminalLogs = [
      `$ git blame "${input}"`,
      ...TERMINAL_LOGS,
    ];

    let i = 0;
    const logIv = setInterval(() => {
      if (i < terminalLogs.length) {
        const nextLog = terminalLogs[i];
        setLogs((prev) => [...prev, nextLog]);
        playTypeSound();
        i++;
      } else {
        clearInterval(logIv);

        const shuffledLines = [...BLAME_LINES]
          .sort(() => 0.5 - Math.random())
          .slice(0, 7);
        const shuffledCulprits = [...CULPRITS].sort(
          () => 0.5 - Math.random()
        );
        const lines: BlameLineWithCulprit[] = shuffledLines.map(
          (line, idx) => ({
            ...line,
            culprit: shuffledCulprits[idx % shuffledCulprits.length],
          })
        );

        let li = 0;
        const lineIv = setInterval(() => {
          if (li < lines.length) {
            const nextLine = lines[li];
            setBlameLines((prev) => [...prev, nextLine]);
            playCommitSound();
            li++;
          } else {
            clearInterval(lineIv);

            const summaryData: BlameSummaryData = {
              topCulprit: shuffledCulprits[0],
              totalCommits: Math.floor(Math.random() * 9000) + 1000,
              selfBlame: Math.floor(Math.random() * 40) + 10,
              exBlame: Math.floor(Math.random() * 30) + 20,
              societyBlame: Math.floor(Math.random() * 30) + 10,
            };

            setSummary(summaryData);
            setPhase('done');
            playRevealSound();
            firePurpleConfetti();

            const isSelfBlame = shuffledCulprits[0].name === 'past-you';
            recordBlame(isSelfBlame);
          }
        }, 200);
        intervalsRef.current.push(lineIv);
      }
    }, 250);
    intervalsRef.current.push(logIv);
  }, [clearActiveIntervals, input, recordBlame, unlock]);

  const renderTabContent = () => {
    switch (activeTab) {
      case 'blame':
        return (
          <motion.div
            key="blame"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            <BlameInput
              input={input}
              setInput={handleInputChange}
              onBlame={blame}
              isBlaming={phase === 'blaming'}
            />

            <EasterEggDisplay
              egg={easterEgg}
              onDismiss={() => setEasterEgg({ type: null })}
            />

            <TerminalLog logs={logs} isBlaming={phase === 'blaming'} />

            {blameLines.length > 0 && <LifeTimeline lines={blameLines} />}

            <BlameReport lines={blameLines} />

            {summary && (
              <>
                <BlameSummary summary={summary} onReset={reset} />
                <div className="mt-4" />
                <ShareCard summary={summary} decision={lastDecision} />
              </>
            )}

            {phase === 'done' && (
              <RevertButton onRevert={() => unlock('reverter')} />
            )}

            {phase === 'idle' && !easterEgg.type && (
              <div className="text-center py-8 text-[#d67eff] text-[0.72rem] tracking-[3px]">
                <div className="text-[2.5rem] mb-4">
                  <span role="img" aria-label="search">&#x1F50D;</span>
                </div>
                <div>ENTER YOUR PROBLEM. WE'LL FIND WHO'S RESPONSIBLE.</div>
                <div className="text-[0.6rem] text-[#c774ff] mt-2">
                  SPOILER: IT'S NEVER YOU
                </div>
                <div className="text-[0.58rem] text-[#c774ff] mt-3">
                  TRY: "git push --force" &bull; "my own fault" &bull; "everything"
                </div>
              </div>
            )}
          </motion.div>
        );

      case 'roulette':
        return (
          <motion.div
            key="roulette"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            <Suspense fallback={<TabFallback />}>
              <BlameRoulette
                onSpin={() => unlock('roulette-spinner')}
                onResult={(label) => {
                  recordBlame(false);
                  setLastDecision(`Blame Roulette: ${label}`);
                }}
              />
            </Suspense>
          </motion.div>
        );

      case 'conflict':
        return (
          <motion.div
            key="conflict"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            <MergeConflict onResolve={() => unlock('merge-resolver')} />
          </motion.div>
        );

      case 'review':
        return (
          <motion.div
            key="review"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            <PRReview decision={lastDecision} />
          </motion.div>
        );

      case 'graph':
        return (
          <motion.div
            key="graph"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            <Suspense fallback={<TabFallback />}>
              <ContributionGraph />
            </Suspense>
          </motion.div>
        );

      case 'insights':
        return (
          <motion.div
            key="insights"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            <Suspense fallback={<TabFallback />}>
              <InsightsDashboard />
            </Suspense>
          </motion.div>
        );

      case 'changelog':
        return (
          <motion.div
            key="changelog"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            <Suspense fallback={<TabFallback />}>
              <Changelog />
            </Suspense>
          </motion.div>
        );
    }
  };

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-blame-bg text-blame-primary font-mono overflow-x-clip relative">
        <CRTOverlay />

        <AchievementToast
          achievement={newlyUnlocked}
          onDismiss={dismissNotification}
        />

        <div className="max-w-[800px] mx-auto px-6 py-8">
          <Header />

          <main id="main-content">
            <GlobalCounter totalBlames={counts.totalBlames} />

            <TabNav activeTab={activeTab} onTabChange={setActiveTab} />

            {renderTabContent()}

            <AchievementPanel achievements={achievements} />
          </main>

          <footer className="border-t border-blame-primary/30 pt-6 mt-4 text-center text-[0.65rem] text-[#d67eff] tracking-[1.5px] leading-[2]">
            <div>
              GIT BLAME: LIFE IS NOT RESPONSIBLE FOR DAMAGED RELATIONSHIPS OR
              AVOIDED THERAPY
            </div>
            <div>
              BUILT BY ARNOLD WENDER — WE BLAME OUR TOOLS, NOT OURSELVES
            </div>
            <div className="text-red-400 mt-1">
              HTTP 418 — YOUR EX IS ALSO A TEAPOT
            </div>
            {/* Legal pages are static files in public/ so they stay reachable without JavaScript */}
            <nav aria-label="Legal" className="mt-3 flex justify-center gap-6 text-[0.75rem] text-[#e085ff]">
              <a href="/impressum/" className="underline underline-offset-4 hover:text-white focus-visible:outline focus-visible:outline-1 focus-visible:outline-blame-primary py-2">IMPRESSUM</a>
              <a href="/datenschutz/" className="underline underline-offset-4 hover:text-white focus-visible:outline focus-visible:outline-1 focus-visible:outline-blame-primary py-2">DATENSCHUTZ</a>
            </nav>
          </footer>
        </div>
      </div>
    </ErrorBoundary>
  );
}
