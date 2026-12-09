/**
 * ShareCard — "My Git Blame Report" shareable image generator.
 * Uses html2canvas dynamically to capture a styled card as an image.
 */
import { useRef, useCallback, useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import type { BlameSummaryData } from '../data/blame';

interface ShareCardProps {
  summary: BlameSummaryData;
  decision: string;
}

export default function ShareCard({ summary, decision }: ShareCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const mountedRef = useRef(true);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const generateImage = useCallback(async () => {
    if (!cardRef.current || generating) return;
    setGenerating(true);

    try {
      const { default: html2canvas } = await import('html2canvas');
      if (!mountedRef.current || !cardRef.current) return;
      const canvas = await html2canvas(cardRef.current, {
        backgroundColor: '#000000',
        scale: 2,
      });

      canvas.toBlob(async (blob) => {
        if (!mountedRef.current) return;
        if (!blob) {
          setGenerating(false);
          return;
        }

        if (navigator.share && navigator.canShare) {
          try {
            const file = new File([blob], 'git-blame-report.png', { type: 'image/png' });
            if (navigator.canShare({ files: [file] })) {
              await navigator.share({
                title: 'My Git Blame Report',
                text: `Apparently ${summary.topCulprit.name} is responsible for "${decision}". Zero accountability achieved.`,
                files: [file],
              });
              if (mountedRef.current) setGenerating(false);
              return;
            }
          } catch {
            /* Share cancelled or not supported — fall through to download */
          }
        }

        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'git-blame-report.png';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        if (mountedRef.current) setGenerating(false);
      }, 'image/png');
    } catch {
      if (mountedRef.current) setGenerating(false);
    }
  }, [generating, summary, decision]);

  const mercuryBlame = 100 - summary.exBlame - summary.selfBlame - summary.societyBlame;

  return (
    <div className="mb-8">
      <div
        ref={cardRef}
        className="border border-blame-primary/40 bg-black p-6 mb-3"
        style={{ maxWidth: 420 }}
      >
        <div className="text-center mb-4">
          <div className="text-[0.6rem] tracking-[4px] text-[#d67eff] mb-1">
            MY GIT BLAME REPORT
          </div>
          <div
            className="text-[1rem] text-blame-primary font-bold tracking-[2px]"
            style={{ textShadow: '0 0 12px #cc44ff' }}
          >
            "{decision}"
          </div>
        </div>

        <div className="text-center mb-4 py-3 border-y border-blame-primary/30">
          <div className="text-[0.58rem] tracking-[2px] text-[#d67eff] mb-1">
            TOP CONTRIBUTOR TO MY PROBLEMS
          </div>
          <div
            className="text-[1.2rem] text-blame-primary"
            style={{ textShadow: '0 0 15px #cc44ff' }}
          >
            {summary.topCulprit.name}
          </div>
          <div className="text-[0.58rem] text-[#c774ff]">
            {summary.topCulprit.email}
          </div>
        </div>

        <div className="mb-3">
          {[
            { label: 'Your ex', pct: summary.exBlame, color: '#ff4d94' },
            { label: 'Past you', pct: summary.selfBlame, color: '#ff8533' },
            { label: 'Society', pct: summary.societyBlame, color: '#cc44ff' },
            { label: 'Mercury', pct: mercuryBlame, color: '#00ffff' },
          ].map((bar) => (
            <div key={bar.label} className="flex items-center gap-2 mb-1 text-[0.62rem]">
              <span className="text-[#d67eff] min-w-[65px]">{bar.label}</span>
              <div className="flex-1 h-1 bg-blame-primary/15 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${bar.pct}%`,
                    background: bar.color,
                    boxShadow: `0 0 4px ${bar.color}`,
                  }}
                />
              </div>
              <span className="min-w-[28px] text-right tabular-nums" style={{ color: bar.color }}>
                {bar.pct}%
              </span>
            </div>
          ))}
        </div>

        <div className="text-center text-[0.58rem] text-[#d67eff] pt-2 border-t border-blame-primary/25">
          {summary.totalCommits.toLocaleString()} commits analyzed &bull; 0 responsibilities accepted
          <br />
          <span className="text-[#c774ff]">git-blame-life.netlify.app</span>
        </div>
      </div>

      <div className="flex gap-2">
        <motion.button
          type="button"
          whileTap={{ scale: 0.97 }}
          onClick={generateImage}
          disabled={generating}
          className="flex-1 bg-transparent border border-blame-primary/50 text-[#e085ff] font-mono text-[0.68rem] py-2.5 cursor-pointer tracking-[2px] transition-all hover:bg-blame-primary/10 hover:text-white disabled:opacity-40"
        >
          {generating ? 'GENERATING...' : 'SHARE BLAME CARD'}
        </motion.button>
      </div>
    </div>
  );
}
