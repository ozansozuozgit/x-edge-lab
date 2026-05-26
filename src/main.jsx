import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { AnimatePresence, motion } from 'framer-motion';
import { Toaster, toast } from 'sonner';
import * as Select from '@radix-ui/react-select';
import * as Tooltip from '@radix-ui/react-tooltip';
import {
  AlertTriangle,
  ArrowUpRight,
  Bookmark,
  CheckCircle2,
  ChevronDown,
  Eye,
  Heart,
  Image,
  MessageCircle,
  MousePointerClick,
  Repeat2,
  RotateCcw,
  Copy,
  Check,
  CircleHelp,
  SlidersHorizontal,
  ShieldAlert,
  Sparkles,
  WandSparkles,
  Zap,
} from 'lucide-react';
import './styles.css';

import {
  AUDIENCES,
  DETAIL_TABS,
  FORMAT_MODES,
  HELP,
  LINK_MODES,
  OBJECTIVES,
  PIPELINE_HELP,
  PIPELINE_STAGES,
  PROBABILITY_HELP,
  SAMPLE_POST,
  SIGNAL_HELP,
  SOURCE_MODES,
  TIME_WINDOWS,
  analyzePost,
  buildAiOptimizePrompt,
  percent,
  scoreFlag,
} from './ranking.js';

const fadeSlide = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
  transition: { duration: 0.22, ease: [0.22, 1, 0.36, 1] },
};

async function copyTextToClipboard(textToCopy) {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(textToCopy);
      return 'clipboard';
    } catch {
      // Fall through to the selection-based copy path for blocked clipboard permissions.
    }
  }

  if (typeof document === 'undefined') {
    throw new Error('Clipboard unavailable');
  }

  const textArea = document.createElement('textarea');
  textArea.value = textToCopy;
  textArea.setAttribute('readonly', '');
  textArea.style.position = 'fixed';
  textArea.style.top = '0';
  textArea.style.left = '-9999px';
  textArea.style.opacity = '0';
  document.body.appendChild(textArea);

  const previousFocus = document.activeElement;
  textArea.focus();
  textArea.select();
  textArea.setSelectionRange(0, textArea.value.length);

  try {
    const copied = document.execCommand('copy');
    if (!copied) {
      throw new Error('Copy command rejected');
    }
    return 'selection';
  } finally {
    document.body.removeChild(textArea);
    previousFocus?.focus?.();
  }
}

function MotionButton({ className = '', active = false, children, ...props }) {
  return (
    <motion.button
      className={`${className}${active ? ' active' : ''}`.trim()}
      whileTap={{ scale: 0.98 }}
      transition={{ type: 'spring', stiffness: 480, damping: 32 }}
      {...props}
    >
      {children}
    </motion.button>
  );
}

function HelpTip({ label, children }) {
  return (
    <Tooltip.Root delayDuration={250}>
      <Tooltip.Trigger asChild>
        <button type="button" className="helpTipTrigger" aria-label={`About ${label}`}>
          <CircleHelp size={14} aria-hidden="true" />
        </button>
      </Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Content className="helpTipContent" side="top" sideOffset={8} collisionPadding={12}>
          {children}
          <Tooltip.Arrow className="helpTipArrow" width={10} height={5} />
        </Tooltip.Content>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}

function LabelWithHelp({ label, tip, children }) {
  return (
    <span className="labelWithHelp">
      {children ?? label}
      <HelpTip label={label}>{tip}</HelpTip>
    </span>
  );
}

function FieldSelect({ value, onValueChange, options, ariaLabel }) {
  return (
    <Select.Root value={value} onValueChange={onValueChange}>
      <Select.Trigger className="fieldSelectTrigger" aria-label={ariaLabel}>
        <Select.Value />
        <Select.Icon asChild>
          <ChevronDown className="fieldSelectIcon" size={16} aria-hidden="true" />
        </Select.Icon>
      </Select.Trigger>
      <Select.Portal>
        <Select.Content className="fieldSelectContent" position="popper" sideOffset={6} align="start">
          <Select.Viewport className="fieldSelectViewport">
            {options.map((option) => (
              <Select.Item key={option.value} value={option.value} className="fieldSelectItem">
                <Select.ItemText>{option.label}</Select.ItemText>
                <Select.ItemIndicator className="fieldSelectIndicator">
                  <Check size={14} aria-hidden="true" />
                </Select.ItemIndicator>
              </Select.Item>
            ))}
          </Select.Viewport>
        </Select.Content>
      </Select.Portal>
    </Select.Root>
  );
}

function SignalBar({ label, value, inverted = false, compact = false, tip = SIGNAL_HELP[label] }) {
  const flag = inverted ? scoreFlag(100 - value) : scoreFlag(value);

  if (compact) {
    return (
      <div className={`signalBar compact ${flag}`}>
        <div className="signalBarMeta">
          <span className="labelWithHelp">
            {label}
            {tip && <HelpTip label={label}>{tip}</HelpTip>}
          </span>
          <b>{percent(value)}</b>
        </div>
      </div>
    );
  }

  return (
    <div className={`metricRow signalBar ${flag}`}>
      <div className="metricRowLabel">
        <span className="labelWithHelp">
          {label}
          {tip && <HelpTip label={label}>{tip}</HelpTip>}
        </span>
      </div>
      <meter min="0" max="100" value={value} aria-label={`${label} ${percent(value)}`} />
      <b>{percent(value)}</b>
    </div>
  );
}

function ProbabilityRow({ label, value, icon: Icon, highlight = false, tip = PROBABILITY_HELP[label] }) {
  return (
    <div className={`metricRow probabilityRow${highlight ? ' highlight' : ''}`}>
      <div className="metricRowLabel">
        <Icon size={16} aria-hidden="true" />
        <span className="labelWithHelp">
          {label}
          {highlight && <span className="metricGoal">Goal</span>}
          {tip && <HelpTip label={label}>{tip}</HelpTip>}
        </span>
      </div>
      <meter min="0" max="100" value={value} aria-label={`${label} probability`} />
      <b>{percent(value)}</b>
    </div>
  );
}

function CollapsiblePanel({ eyebrow, title, open, onToggle, children, id }) {
  return (
    <section className={`extraPanel${open ? ' open' : ' collapsed'}`} id={id}>
      <div className="extraPanelHead">
        <button
          type="button"
          className="extraPanelToggle"
          aria-expanded={open}
          onClick={onToggle}
        >
          <div className="extraPanelTitles">
            <span>{eyebrow}</span>
            <h2>{title}</h2>
          </div>
          <span className="extraPanelToggleAction">
            {open ? 'Hide' : 'Show'}
            <ChevronDown size={16} aria-hidden="true" className={`summaryChevron${open ? ' open' : ''}`} />
          </span>
        </button>
      </div>
      {open && children}
    </section>
  );
}

function FilterRow({ filterItem }) {
  const Icon = filterItem.status === 'pass' ? CheckCircle2 : filterItem.status === 'block' ? ShieldAlert : AlertTriangle;
  return (
    <div className={`filterRow ${filterItem.status}`}>
      <Icon size={16} aria-hidden="true" />
      <div>
        <b>{filterItem.title}</b>
        <p>{filterItem.detail}</p>
      </div>
    </div>
  );
}

function App() {
  const [text, setText] = useState(SAMPLE_POST);
  const [audienceOverride, setAudienceOverride] = useState('general');
  const [objectiveKey, setObjectiveKey] = useState('replies');
  const [sourceMode, setSourceMode] = useState('balanced');
  const [formatMode, setFormatMode] = useState('insight');
  const [timeWindow, setTimeWindow] = useState('steady');
  const [hasMedia, setHasMedia] = useState(false);
  const [hasPremium, setHasPremium] = useState(false);
  const [linkMode, setLinkMode] = useState('none');
  const [detailTab, setDetailTab] = useState('signals');
  const [aiBriefCopied, setAiBriefCopied] = useState(false);
  const [aiBriefManualOpen, setAiBriefManualOpen] = useState(false);
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [pipelineOpen, setPipelineOpen] = useState(false);
  const aiBriefManualRef = useRef(null);

  const activeDetailTab = DETAIL_TABS.find((tab) => tab.id === detailTab);
  const audienceKey = audienceOverride;

  const analysis = useMemo(
    () => analyzePost({ text, audienceKey, objectiveKey, hasMedia, hasPremium, linkMode, timeWindow, sourceMode, formatMode }),
    [text, audienceKey, objectiveKey, hasMedia, hasPremium, linkMode, timeWindow, sourceMode, formatMode],
  );
  const targetScore = analysis.scoreCeiling.target;
  const grade = analysis.finalScore > 88 ? 'S' : analysis.finalScore > 78 ? 'A' : analysis.finalScore > 66 ? 'B' : analysis.finalScore > 52 ? 'C' : 'D';
  const readiness = analysis.finalScore >= targetScore ? 'ready' : analysis.finalScore >= targetScore - 6 ? 'pass' : 'rework';
  const readinessLabel = readiness === 'ready' ? `Ready for ${analysis.format.short}` : readiness === 'pass' ? 'Close to target' : 'Needs repositioning';
  const reachBand = `${analysis.lowReach.toLocaleString()}–${analysis.highReach.toLocaleString()}`;
  const primaryActionKey = objectiveKey === 'replies' ? 'reply' : objectiveKey === 'bookmarks' ? 'bookmark' : objectiveKey === 'reposts' ? 'repost' : 'click';
  const isShortDraft = text.trim().length < 80;

  const topFixes = analysis.suggestions.slice(0, 3);
  const signalMetrics = [
    { label: 'Hook', value: analysis.hook },
    { label: 'Payload', value: analysis.payload },
    { label: 'Audience fit', value: analysis.audienceFit },
    { label: 'Risk', value: analysis.risk, inverted: true },
  ];
  const weakSpots = signalMetrics
    .map((metric) => ({
      ...metric,
      score: metric.inverted ? 100 - metric.value : metric.value,
    }))
    .filter((metric) => metric.score < 64)
    .sort((a, b) => a.score - b.score)
    .slice(0, 3);
  const valueScore = Math.round((analysis.payload + analysis.audienceFit + analysis.formatFit) / 3);
  const riskScore = Math.round(100 - analysis.risk);
  const signalBuckets = [
    {
      label: 'Hook',
      value: analysis.hook,
      detail: analysis.hook >= 72 ? 'Opening has clear tension.' : 'First line needs a sharper claim or failure point.',
    },
    {
      label: 'Value',
      value: valueScore,
      detail: valueScore >= 72 ? 'The post has useful substance.' : 'Add proof, a concrete example, or a clearer mechanism.',
    },
    {
      label: 'Risk',
      value: riskScore,
      detail: riskScore >= 72 ? 'Low distribution drag.' : 'Reduce bait, generic phrasing, links, or keyword stacking.',
    },
  ];
  const impactCards = [
    {
      title: 'Add real proof',
      lift: '+6-10',
      detail: analysis.traits.hasFirsthandProof ? 'Already present. Keep it specific.' : 'Add one observed result, number, before/after, or lived scene.',
      active: !analysis.traits.hasFirsthandProof,
    },
    {
      title: 'Attach a visual artifact',
      lift: '+4-7',
      detail: hasMedia ? 'Media is marked attached. Make it prove the point.' : analysis.mediaIdea,
      active: !hasMedia,
    },
    {
      title: 'Sharpen line 1',
      lift: '+2-4',
      detail: analysis.hook >= 72 ? 'Already solid. Do not over-optimize it.' : 'Lead with the failure, risk, or contrarian claim.',
      active: analysis.hook < 72,
    },
  ];
  const bestMove = impactCards.find((card) => card.active) ?? impactCards[0];
  const wordingCanHelp = analysis.hook < 72 || analysis.risk > 32 || analysis.formatFit < 68 || analysis.payload < 70;
  const diagnostic = `X Edge Lab diagnostic

Draft Edge: ${Math.round(analysis.finalScore)}/100 (${readinessLabel})
Audience: ${analysis.audience.label}
Format: ${analysis.format.label}
Ceiling: ${analysis.scoreCeiling.label} (${analysis.scoreCeiling.target}+)

Best next move: ${bestMove.title}
${bestMove.detail}

Signals:
- Hook: ${Math.round(analysis.hook)}/100
- Value: ${valueScore}/100
- Risk safety: ${riskScore}/100

Missing evidence: ${analysis.evidenceGaps.length ? analysis.evidenceGaps.join(', ') : 'None obvious'}
Media idea: ${analysis.mediaIdea}`;

  const aiBrief = useMemo(
    () =>
      buildAiOptimizePrompt({
        text,
        audienceKey,
        objectiveKey,
        sourceMode,
        timeWindow,
        hasMedia,
        hasPremium,
        linkMode,
        formatMode,
        analysis,
      }),
    [analysis, audienceKey, formatMode, hasMedia, hasPremium, linkMode, objectiveKey, sourceMode, text, timeWindow],
  );

  useEffect(() => {
    if (!aiBriefManualOpen) return;

    const frame = window.requestAnimationFrame(() => {
      aiBriefManualRef.current?.focus();
      aiBriefManualRef.current?.select();
    });

    return () => window.cancelAnimationFrame(frame);
  }, [aiBrief, aiBriefManualOpen]);

  async function handleCopyAiBrief() {
    try {
      const method = await copyTextToClipboard(aiBrief);
      setAiBriefCopied(true);
      setAiBriefManualOpen(false);
      toast.success('AI brief copied', {
        description:
          method === 'clipboard'
            ? 'Paste into your AI assistant, then bring the rewrite back here.'
            : 'Copied through the browser fallback. Paste into your AI assistant.',
      });
      window.setTimeout(() => setAiBriefCopied(false), 2400);
    } catch {
      setAiBriefManualOpen(true);
      toast.error('Could not copy automatically', {
        description: 'The prompt is shown below so you can select it manually.',
      });
    }
  }

  async function handleCopyDiagnostic() {
    try {
      await copyTextToClipboard(diagnostic);
      toast.success('Diagnostic copied');
    } catch {
      toast.error('Could not copy diagnostic');
    }
  }

  return (
    <Tooltip.Provider skipDelayDuration={400}>
      <main className="quickShell">
        <Toaster
          theme="dark"
          position="bottom-right"
          toastOptions={{
            style: {
              background: '#16181c',
              border: '1px solid #2f3336',
              color: '#e7e9ea',
            },
          }}
        />

        <header className="quickHeader">
          <div className="brand" aria-label="X Edge Lab">
            <img src="/mark.svg" alt="" aria-hidden="true" />
            <div className="brandCopy">
              <b>X Edge Lab</b>
              <p>Paste a post. Find the bottleneck. Leave.</p>
            </div>
          </div>
          <div className={`quickScore ${readiness}`}>
            <strong>{Math.round(analysis.finalScore)}</strong>
            <div>
              <span>Draft Edge · {grade}</span>
              <meter min="0" max="100" value={analysis.finalScore} aria-label="Draft Edge score" />
            </div>
          </div>
        </header>

        <section className="quickCard" aria-label="Post scoring workbench">
          <div className="quickComposer">
            <div className="quickComposerHead">
              <div>
                <h1>Post scorer</h1>
                <p>{readinessLabel} · Ceiling {targetScore}+ · Reach {reachBand}</p>
              </div>
              <MotionButton type="button" onClick={() => setText(SAMPLE_POST)}>
                <RotateCcw size={16} aria-hidden="true" />
                Reset
              </MotionButton>
            </div>
            <textarea
              aria-label="Post draft"
              value={text}
              onChange={(event) => setText(event.target.value)}
              spellCheck="true"
            />
            <div className="assumptionLine">
              <span>{analysis.audience.label}</span>
              <span>{analysis.format.label}</span>
              <span>{hasMedia ? 'Media on' : 'No media'}</span>
              <span>{linkMode === 'none' ? 'No link' : LINK_MODES[linkMode].label}</span>
            </div>
          </div>

          <aside className="quickAside" aria-label="Score summary">
            <div className="bestMove">
              <span>Best next move</span>
              <h2>{bestMove.title}</h2>
              <p>{bestMove.detail}</p>
            </div>

            <div className="impactGrid" aria-label="Highest-impact changes">
              {impactCards.map((card) => (
                <article className={`impactCard${card.active ? ' active' : ''}`} key={card.title}>
                  <span>{card.lift}</span>
                  <h3>{card.title}</h3>
                  <p>{card.detail}</p>
                </article>
              ))}
            </div>

            <div className="signalBuckets" aria-label="Signal buckets">
              {signalBuckets.map((signal) => (
                <div className="signalBucket" key={signal.label}>
                  <div className="signalBucketHead">
                    <b>{signal.label}</b>
                    <strong>{Math.round(signal.value)}</strong>
                  </div>
                  <p>{signal.detail}</p>
                </div>
              ))}
            </div>

            <div className="quickActions">
              {wordingCanHelp ? (
                <MotionButton className="primaryAction" type="button" onClick={handleCopyAiBrief}>
                  {aiBriefCopied ? <Check size={16} aria-hidden="true" /> : <Sparkles size={16} aria-hidden="true" />}
                  {aiBriefCopied ? 'Prompt copied' : 'Generate rewrite prompt'}
                </MotionButton>
              ) : (
                <div className="aiNotUseful">
                  <b>Wording is not the bottleneck</b>
                  <p>Add evidence before asking AI to rewrite.</p>
                </div>
              )}
              <MotionButton type="button" onClick={handleCopyDiagnostic}>
                <Copy size={16} aria-hidden="true" />
                Copy diagnostic
              </MotionButton>
              {aiBriefManualOpen && (
                <textarea
                  aria-label="AI brief prompt"
                  className="aiBriefManualBox"
                  onFocus={(event) => event.currentTarget.select()}
                  ref={aiBriefManualRef}
                  readOnly
                  value={aiBrief}
                />
              )}
            </div>
          </aside>
        </section>

        <details className="assumptionsPanel" open>
          <summary>
            <span>
              <SlidersHorizontal size={16} aria-hidden="true" />
              Assumptions
            </span>
            <ChevronDown size={16} aria-hidden="true" />
          </summary>
          <div className="assumptionsGrid">
            <div className="controlGroup">
              <LabelWithHelp label="Audience" tip={HELP.audience}>Audience</LabelWithHelp>
              <FieldSelect
                ariaLabel="Audience"
                value={audienceOverride}
                onValueChange={setAudienceOverride}
                options={Object.entries(AUDIENCES).map(([key, audience]) => ({ value: key, label: audience.label }))}
              />
            </div>
            <div className="controlGroup">
              <LabelWithHelp label="Format" tip={HELP.formatMode}>Format</LabelWithHelp>
              <FieldSelect
                ariaLabel="Format"
                value={formatMode}
                onValueChange={setFormatMode}
                options={Object.entries(FORMAT_MODES).map(([key, mode]) => ({ value: key, label: mode.label }))}
              />
            </div>
            <div className="controlGroup">
              <LabelWithHelp label="Optimize for" tip={HELP.optimizeFor}>Goal</LabelWithHelp>
              <FieldSelect
                ariaLabel="Goal"
                value={objectiveKey}
                onValueChange={setObjectiveKey}
                options={Object.entries(OBJECTIVES).map(([key, objective]) => ({ value: key, label: objective.label }))}
              />
            </div>
            <div className="controlGroup">
              <LabelWithHelp label="Links" tip={HELP.links}>Links</LabelWithHelp>
              <FieldSelect
                ariaLabel="Links"
                value={linkMode}
                onValueChange={setLinkMode}
                options={Object.entries(LINK_MODES).map(([key, mode]) => ({ value: key, label: mode.label }))}
              />
            </div>
            <div className="controlGroup">
              <LabelWithHelp label="Timing" tip={HELP.timing}>Timing</LabelWithHelp>
              <FieldSelect
                ariaLabel="Timing"
                value={timeWindow}
                onValueChange={setTimeWindow}
                options={Object.entries(TIME_WINDOWS).map(([key, window]) => ({ value: key, label: window.label }))}
              />
            </div>
            <div className="controlGroup">
              <LabelWithHelp label="Mix" tip={HELP.mix}>Source mix</LabelWithHelp>
              <FieldSelect
                ariaLabel="Source mix"
                value={sourceMode}
                onValueChange={setSourceMode}
                options={Object.entries(SOURCE_MODES).map(([key, mode]) => ({ value: key, label: mode.label }))}
              />
            </div>
            <div className="assumptionToggles">
              <MotionButton active={hasMedia} onClick={() => setHasMedia(!hasMedia)} type="button" title={HELP.media}>
                <Image size={16} aria-hidden="true" />
                Media
              </MotionButton>
              <MotionButton active={hasPremium} onClick={() => setHasPremium(!hasPremium)} type="button" title={HELP.premium}>
                <Zap size={16} aria-hidden="true" />
                Premium
              </MotionButton>
            </div>
          </div>
        </details>

        <footer className="quickFooter">
          <span>Draft-readiness simulator, not a virality oracle.</span>
          <a href="https://github.com/xai-org/x-algorithm" target="_blank" rel="noreferrer">
            Reference <ArrowUpRight size={14} aria-hidden="true" />
          </a>
        </footer>
      </main>
    </Tooltip.Provider>
  );
}

export {
  AUDIENCES,
  FORMAT_MODES,
  LINK_MODES,
  OBJECTIVES,
  SAMPLE_POST,
  SOURCE_MODES,
  TIME_WINDOWS,
  analyzePost,
  buildAiOptimizePrompt,
};

if (typeof document !== 'undefined') {
  createRoot(document.getElementById('root')).render(<App />);
}
