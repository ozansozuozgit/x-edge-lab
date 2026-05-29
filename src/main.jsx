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
  const readerScore = analysis.readerScore;
  const grade = readerScore > 88 ? 'S' : readerScore > 78 ? 'A' : readerScore > 66 ? 'B' : readerScore > 52 ? 'C' : 'D';
  const readiness = readerScore >= 78 ? 'ready' : readerScore >= 64 ? 'pass' : 'rework';
  const readinessLabel = readiness === 'ready' ? 'Human enough to test' : readiness === 'pass' ? 'Has a human angle' : 'Needs reader recognition';

  const signalMetrics = [
    { label: 'Recognition', value: analysis.recognition },
    { label: 'Specificity', value: analysis.specificity },
    { label: 'Conversation potential', value: analysis.conversationPotential },
    { label: 'Authenticity', value: analysis.authenticity },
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
  const signalBuckets = [
    {
      label: 'Recognition',
      value: analysis.recognition,
      detail: analysis.recognition >= 72 ? 'The reader can see their own problem.' : 'Name the frustration in plainer, lived language.',
    },
    {
      label: 'Specificity',
      value: analysis.specificity,
      detail: analysis.specificity >= 72 ? 'There is a concrete object or observation.' : 'Bring forward the artifact, example, or thing you made.',
    },
    {
      label: 'Authenticity',
      value: analysis.authenticity,
      detail: analysis.authenticity >= 72 ? 'The voice feels written, not generated.' : 'Cut template cadence and abstract audience claims.',
    },
    {
      label: 'Conversation potential',
      value: analysis.conversationPotential,
      detail: analysis.conversationPotential >= 72 ? 'There is a real opinion gap.' : 'Make a claim someone could discuss without bait.',
    },
    {
      label: 'Risk',
      value: 100 - analysis.risk,
      detail: analysis.risk <= 28 ? 'Low growth-hack residue.' : 'Reduce bait, generic phrasing, links, or keyword stacking.',
    },
  ];
  const impactCards = [
    {
      title: 'Make it recognizable',
      lift: 'High',
      detail: analysis.recognition >= 70 ? 'The reader problem is visible. Keep the opening plain.' : 'Start with the frustration a real reader already has.',
      active: analysis.recognition < 70,
    },
    {
      title: 'Name the artifact',
      lift: 'High',
      detail: analysis.traits.hasArtifact ? 'The object is present. Make sure it is central to the story.' : 'If there is a tool, sheet, demo, table, or example, make it the post.',
      active: !analysis.traits.hasArtifact,
    },
    {
      title: 'Sound less generated',
      lift: 'Medium',
      detail: analysis.authenticity >= 70 ? 'Voice is clean enough. Do not polish it into a template.' : 'Use the sentence you would say to another person.',
      active: analysis.authenticity < 70,
    },
  ];
  const bestMove = analysis.readerSuggestions[0] ?? impactCards.find((card) => card.active) ?? {
    title: 'Do not over-polish',
    detail: 'The human angle is already clear. Test the post, or add real proof or media only if it exists.',
  };
  const wordingCanHelp =
    analysis.recognition < 72 ||
    analysis.specificity < 68 ||
    analysis.conversationPotential < 66 ||
    analysis.authenticity < 72 ||
    analysis.risk > 32;
  const diagnostic = `X Edge Lab diagnostic

Reader Pull: ${Math.round(readerScore)}/100 (${readinessLabel})
Audience: ${analysis.audience.label}
Format: ${analysis.format.label}

Best next move: ${bestMove.title}
${bestMove.detail}

Signals:
- Recognition: ${Math.round(analysis.recognition)}/100
- Specificity: ${Math.round(analysis.specificity)}/100
- Conversation Potential: ${Math.round(analysis.conversationPotential)}/100
- Authenticity: ${Math.round(analysis.authenticity)}/100
- Risk safety: ${Math.round(100 - analysis.risk)}/100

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
            <p>Paste a post. Find the human angle. Leave.</p>
          </div>
          </div>
          <div className={`quickScore ${readiness}`}>
            <strong>{Math.round(readerScore)}</strong>
            <div>
              <span>Reader Pull · {grade}</span>
              <meter min="0" max="100" value={readerScore} aria-label="Reader Pull diagnostic" />
            </div>
          </div>
        </header>

        <section className="quickCard" aria-label="Post scoring workbench">
          <div className="quickComposer">
            <div className="quickComposerHead">
              <div>
                <h1>Reader check</h1>
                <p>{readinessLabel} · Recognition {Math.round(analysis.recognition)} · Specificity {Math.round(analysis.specificity)}</p>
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
                  {aiBriefCopied ? 'Prompt copied' : 'Generate final rewrite prompt'}
                </MotionButton>
              ) : (
                <div className="aiNotUseful">
                  <b>Wording is not the bottleneck</b>
                  <p>{analysis.traits.hasArtifact ? 'The human angle is already clear. Add proof or media only if it exists.' : 'Add a real artifact, example, or observation before asking AI to rewrite.'}</p>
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
              <LabelWithHelp label="Reader action lens" tip={HELP.optimizeFor}>Action lens</LabelWithHelp>
              <FieldSelect
                ariaLabel="Reader action lens"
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
          <span>Reader-psychology workbench, not a virality oracle.</span>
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
