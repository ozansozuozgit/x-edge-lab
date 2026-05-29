import {
  Bookmark,
  MessageCircle,
  MousePointerClick,
  Repeat2,
} from 'lucide-react';

const SAMPLE_POST = `I realized I was spending more time remembering model updates than actually using them.

So I built a model cheat sheet.

Now I can compare what each model is good at before I open a dozen tabs.`;

const AUDIENCES = {
  general: {
    label: 'General audience',
    short: 'General',
    tone: 'clear and specific',
    keywords: ['work', 'team', 'product', 'build', 'learn', 'problem'],
  },
  builders: {
    label: 'Building with AI',
    short: 'Builders',
    tone: 'practical and curious',
    keywords: ['agent', 'model', 'llm', 'workflow', 'automation', 'eval'],
  },
  devtools: {
    label: 'Devtools founders',
    short: 'Devtools',
    tone: 'sharp product insight',
    keywords: ['developer', 'debug', 'repo', 'ci', 'workflow', 'platform', 'shipping', 'sdk'],
  },
  frontend: {
    label: 'Frontend/platform',
    short: 'Frontend',
    tone: 'practical craft',
    keywords: ['react', 'frontend', 'design system', 'performance', 'native', 'ui', 'component'],
  },
  operators: {
    label: 'Founder/operator',
    short: 'Operators',
    tone: 'high-leverage clarity',
    keywords: ['growth', 'distribution', 'customer', 'positioning', 'launch', 'moat', 'revenue'],
  },
};

const NEGATIVE_ACTION_WEIGHTS = {
  notInterested: 1.15,
  mute: 0.65,
};

const OBJECTIVES = {
  replies: {
    label: 'Replies',
    icon: MessageCircle,
    weights: { favorite: 0.55, reply: 1.45, repost: 0.75, bookmark: 0.65, click: 0.42, dwell: 0.45, follow: 0.48 },
  },
  bookmarks: {
    label: 'Bookmarks',
    icon: Bookmark,
    weights: { favorite: 0.7, reply: 0.58, repost: 0.75, bookmark: 1.6, click: 0.48, dwell: 0.82, follow: 0.46 },
  },
  reposts: {
    label: 'Reposts',
    icon: Repeat2,
    weights: { favorite: 0.72, reply: 0.7, repost: 1.55, bookmark: 0.72, click: 0.48, dwell: 0.55, follow: 0.5 },
  },
  profile: {
    label: 'Profile visits',
    icon: MousePointerClick,
    weights: { favorite: 0.52, reply: 0.5, repost: 0.52, bookmark: 0.5, click: 1.5, dwell: 0.55, follow: 1.25 },
  },
};

const SOURCE_MODES = {
  balanced: { label: 'Balanced', thunder: 0.5, phoenix: 0.5 },
  network: { label: 'In-network', thunder: 0.72, phoenix: 0.28 },
  discovery: { label: 'Discovery', thunder: 0.3, phoenix: 0.7 },
};

const TIME_WINDOWS = {
  peak: { label: 'Peak window', boost: 9, note: 'High audience overlap' },
  steady: { label: 'Steady window', boost: 2, note: 'Reliable baseline' },
  quiet: { label: 'Quiet window', boost: -8, note: 'Lower competition, lower demand' },
};

const LINK_MODES = {
  none: { label: 'No link' },
  reply: { label: 'Link in reply' },
  root: { label: 'Link in root post' },
};

const FORMAT_MODES = {
  insight: {
    label: 'Insight',
    short: 'Insight',
    help: 'A compact observation with tension and a concrete mechanism.',
  },
  contrarian: {
    label: 'Contrarian',
    short: 'Contrarian',
    help: 'A sharp reversal of a common assumption. Higher upside, higher risk.',
  },
  story: {
    label: 'Story',
    short: 'Story',
    help: 'A firsthand scene or before/after arc. Needs real lived detail.',
  },
  tactical: {
    label: 'Tactical lesson',
    short: 'Tactical',
    help: 'A useful rule, checklist-free lesson, or operational takeaway.',
  },
  question: {
    label: 'Specific question',
    short: 'Question',
    help: 'A concrete question that earns replies without bait.',
  },
  punchy: {
    label: 'Punchy one-liner',
    short: 'One-liner',
    help: 'Short, portable, and memorable. Often viral for reasons outside this model.',
  },
};

const PIPELINE_STAGES = [
  { title: 'Home mixer', detail: 'Request context, goals, viewer history.' },
  { title: 'Candidate sources', detail: 'Thunder in-network vs Phoenix discovery.' },
  { title: 'Hydration', detail: 'Text depth, media, and target terms.' },
  { title: 'Filters', detail: 'Duplicate, low-signal, and link patterns.' },
  { title: 'Phoenix score', detail: 'Multi-action prediction, not one relevance number.' },
  { title: 'Selection', detail: 'Risk, diversity, timing, and objective weights.' },
];

const DETAIL_TABS = [
  { id: 'signals', label: 'Action signals', help: 'Heuristic action probabilities modeled on Phoenix outputs. Negative actions like P(not interested) reduce the final weighted score.' },
  { id: 'sources', label: 'Source mix', help: 'How well the draft fits in-network (Thunder) vs discovery (Phoenix) candidate pools.' },
  { id: 'checks', label: 'Checks', help: 'Heuristic filters that can reduce distribution before ranking even happens.' },
  { id: 'launch', label: 'Launch plan', help: 'Suggested first-hour actions after posting to protect or boost the thread.' },
];

const HELP = {
  readerPull: 'A reader-psychology diagnostic: recognition, specificity, conversation potential, and authenticity. It is not a virality prediction.',
  reach: 'Rough impression band if selected — not a guarantee. Depends on audience size, timing, and competition.',
  readiness: 'How close the draft is to feeling written by a person for a recognizable reader problem.',
  recognition: 'Whether the reader immediately sees their own problem, frustration, or identity in the post.',
  specificity: 'Whether the post contains a real object, artifact, observation, example, number, or firsthand detail.',
  conversationPotential: 'Whether the post creates a genuine opinion gap people can respond to without bait.',
  authenticity: 'Whether the writing sounds lived and plain instead of optimized by a post generator.',
  risk: 'Distribution and voice drag from root links, bait phrasing, hashtag stuffing, keyword stacks, or vague claims. Lower is better.',
  weakSpots: 'Reader signals below 64% — the biggest levers to improve before posting.',
  aiBrief: 'Copies a human rewrite prompt for your AI assistant. It optimizes for recognition, specificity, conversation potential, and authenticity.',
  formatMode: 'The kind of post you are trying to write. This changes how the simulator reads upside: story, tactical, question, one-liner, contrarian, or insight.',
  scoreCeiling: 'Why the app may not ask for a bigger rewrite. Without real proof, numbers, screenshots, timing, or author graph, the honest ceiling is limited.',
  pathTo90: 'What would unlock stronger reader pull. Wording can help, but the biggest gains need real evidence and sometimes outside-model upside.',
  outsideModel: 'Viral posts can win through author reputation, topic heat, humor, controversy, social proof, or timing. The app cannot observe those signals from draft text alone.',
  pLike: 'Heuristic P(favorite) — one of the actions Phoenix predicts.',
  pReply: 'Heuristic P(reply). Your “Optimize for” setting changes its weight, like the real weighted scorer.',
  pRepost: 'Heuristic P(repost).',
  pBookmark: 'Heuristic P(bookmark).',
  pClick: 'Heuristic P(profile_click).',
  pDwell: 'Heuristic P(dwell).',
  pNotInterested: 'Heuristic P(not_interested). Phoenix subtracts negative actions from the final score.',
  blendedSource: 'Combined fit across in-network and discovery sources for your scenario mix.',
  formatFit: 'How naturally the draft fits the selected post format.',
  riskDrag: 'Penalty from risky patterns — external links, slop wording, or low-signal formatting.',
  timingBoost: 'Scenario timing adjustment. Peak windows add overlap; quiet windows reduce competition and demand.',
  thunder: 'In-network score (Thunder). Favors language and topics your existing graph already engages with.',
  phoenix: 'Discovery score (Phoenix). Favors novelty, dwell, bookmarks, and posts that travel outside your graph.',
  audience: 'Who you’re writing for. Changes keyword expectations and tone in the simulation.',
  mix: 'Candidate pool mix. Balanced splits Thunder/Phoenix; In-network or Discovery tilts one direction.',
  timing: 'When you post relative to audience activity in the simulation.',
  links: 'Root-post links often hurt reach. Putting the link in a reply usually performs better.',
  optimizeFor: 'Which reader action lens to keep in mind after the post feels human.',
  media: 'An attached image or video adds dwell and bookmark signal in the model.',
  premium: 'Premium accounts get a small distribution boost in this simulation.',
  pipelineHome: 'Builds the viewer context — who they follow, recent actions, and session goals.',
  pipelineSources: 'Pulls candidates from in-network (Thunder) and discovery (Phoenix) pools.',
  pipelineHydration: 'Enriches each candidate with text depth, media, and topic signals.',
  pipelineFilters: 'Removes duplicates, spam patterns, and low-quality posts before scoring.',
  pipelinePhoenix: 'Predicts multiple actions at once instead of a single “relevance” score.',
  pipelineSelection: 'Final pick weighing score, risk, diversity, timing, and your objective.',
};

const PIPELINE_HELP = {
  'Home mixer': HELP.pipelineHome,
  'Candidate sources': HELP.pipelineSources,
  Hydration: HELP.pipelineHydration,
  Filters: HELP.pipelineFilters,
  'Phoenix score': HELP.pipelinePhoenix,
  Selection: HELP.pipelineSelection,
};

const PROBABILITY_HELP = {
  'P(like)': HELP.pLike,
  'P(reply)': HELP.pReply,
  'P(repost)': HELP.pRepost,
  'P(bookmark)': HELP.pBookmark,
  'P(click)': HELP.pClick,
  'P(dwell)': HELP.pDwell,
  'P(not interested)': HELP.pNotInterested,
};

const SIGNAL_HELP = {
  Recognition: HELP.recognition,
  Specificity: HELP.specificity,
  'Conversation potential': HELP.conversationPotential,
  Authenticity: HELP.authenticity,
  Risk: HELP.risk,
};

const clamp = (value, min = 0, max = 100) => Math.max(min, Math.min(max, value));
const percent = (value) => `${Math.round(value)}%`;

function scoreFlag(value, good = 70, ok = 48) {
  if (value >= good) return 'strong';
  if (value >= ok) return 'watch';
  return 'weak';
}

function analyzePost({ text, audienceKey, objectiveKey, hasMedia, hasPremium, linkMode, timeWindow, sourceMode, formatMode = 'insight' }) {
  const clean = text.trim();
  const lower = clean.toLowerCase();
  const lines = clean.split(/\n+/).filter(Boolean);
  const words = clean.split(/\s+/).filter(Boolean);
  const firstLine = lines[0] || '';
  const audience = AUDIENCES[audienceKey];
  const objective = OBJECTIVES[objectiveKey];
  const format = FORMAT_MODES[formatMode] || FORMAT_MODES.insight;
  const keywordHits = audience.keywords.filter((keyword) => lower.includes(keyword)).length;
  const keywordStackLine = lines.some((line) => {
    const lineLower = line.toLowerCase();
    const lineKeywordHits = audience.keywords.filter((keyword) => lineLower.includes(keyword)).length;
    return lineKeywordHits >= 3 && /[,/|]/.test(line);
  });
  const bareKeywordLines = lines.filter((line) => {
    const stripped = line.replace(/^\s*[*•-]\s+/, '').trim().toLowerCase();
    return audience.keywords.some((keyword) => stripped.includes(keyword) && stripped.split(/\s+/).length <= 5);
  }).length;
  const bulletLines = lines.filter((line) => /^\s*[*•-]\s+\S/.test(line) || /^\s*\d+[.)]\s+\S/.test(line)).length;
  const hasListicle = bulletLines >= 2;
  const hasQuestion = /\?/.test(clean) || /what do you think|agree|disagree|which|why do|how do/i.test(clean);
  const hasEngagementBait =
    /what(?:'s| is) one (?:step|thing|part|area)|what do you think|thoughts\?|agree\?|who else|am i the only|drop (?:your|a)|share yours|where are you (?:still )?(?:keeping|using|holding|leaving)|who here (?:still |actually )?/i.test(lower);
  const hasAbstractVoice =
    /(?:one|a single) bad (?:decision|call|mistake)|teams (?:building|shipping) good|teams (?:getting value from|using|adopting|building with) (?:llms|ai)|aren[’']t removing human judgment entirely|seem obsessed|usually costs more|can still beat|in the middle of the chain|the fastest part of most/i.test(lower);
  const hasNumbers = /\d|%|\d+x\b|\bvs\b/i.test(clean);
  const hasTension = /but|however|wrong|mistake|not | vs |instead|real|hard|problem|edge|myth|tradeoff|break|fail|failure|risk|risky|wipe out|disappear/i.test(lower);
  const hasFirstLineTension = /but|however|wrong|mistake|not | vs |instead|real|hard|problem|edge|myth|tradeoff|break|fail|failure|risk|risky|wipe out|disappear/i.test(firstLine.toLowerCase());
  const hasFirsthandProof =
    /(?:^|\s)(?:we|i|our team|my team) (?:built|shipped|cut|saved|saw|kept|added|removed|ran|tested|moved|launched|caught|found|learned|measured|changed)/i.test(clean) ||
    /\d+%|\$\d|\d{1,3}(?:,\d{3})+\+?|\d+ (?:hours|days|weeks|months|tickets|users|customers|replies|posts|calls|steps)/i.test(clean) ||
    /before .{8,80} after/i.test(clean);
  const hasAiTemplate =
    /(?:^|\n)most [\w\s"']{0,48}(?:products|tools|teams|companies|startups) (?:brag|promise|claim|sell|talk about)/i.test(clean) ||
    /then you (?:watch|see)/i.test(lower) ||
    /the (?:real )?unlock isn't/i.test(lower) ||
    /it's not about .+ it's about/i.test(lower) ||
    /isn't (?:removing|adding|building|shipping|automating) .+\. it's /i.test(lower);
  const hasSlop =
    /(game[- ]changer|revolutionary|unlock your potential|in today's fast-paced|delve|seamless|leverage synergies|supercharge|ultimate guide|the real unlock|better teams optimize|useful .+ usually has)/i.test(lower) ||
    hasAiTemplate;
  const hasTemplateShape = lines.length >= 4 && hasQuestion && (hasListicle || bulletLines >= 1) && keywordHits >= 2;
  const keywordStuffing =
    bareKeywordLines >= 2 ||
    keywordStackLine ||
    (keywordHits >= 4 && hasListicle) ||
    (keywordHits >= 3 && hasTemplateShape) ||
    (keywordHits >= 3 && hasListicle);
  const hasGroundedOpinion =
    lines.length >= 3 &&
    hasTension &&
    !hasAbstractVoice &&
    !hasEngagementBait &&
    !hasSlop &&
    !hasAiTemplate &&
    !keywordStuffing &&
    keywordHits >= 1;
  const hasConcreteDetail =
    hasFirsthandProof ||
    /for example|for instance|e\.g\./i.test(clean) ||
    /\b(?:handoff|review loops?|evals?|stop conditions?|rollback paths?|unreviewed agent step|automation stops|human judgment in the loop)\b/i.test(clean);
  const hasCTA = /(reply|tell me|drop|share|try|save|bookmark|follow|dm)/i.test(lower);
  const hasFirstPerson = /(?:^|\s)(?:i|we|our|my)\b/i.test(clean);
  const hasBeforeAfter = /before .{8,80} after/i.test(clean);
  const hasMediaCue = /screenshot|screen shot|diagram|chart|graph|table|image|photo|video|demo|recording|artifact|rubric|dashboard|report/i.test(lower);
  const hasArtifact =
    /(?:^|\s)(?:i|we|our team|my team) (?:built|made|created|launched|published|wrote|shipped|designed)/i.test(clean) ||
    /\b(?:artifact|cheat sheet|cheatsheet|spreadsheet|dashboard|tool|demo|repo|rubric|framework|map|calculator|template|guide|notebook|worksheet|checklist|screen|chart|table|report)\b/i.test(lower);
  const artifactMatches = [
    ...clean.matchAll(/\b(?:model cheat sheet|cheat sheet|cheatsheet|spreadsheet|dashboard|debug view|tool|demo|repo|rubric|framework|map|calculator|template|guide|notebook|worksheet|checklist|screen|chart|table|report)\b/gi),
  ].map((match) => match[0]);
  const artifactName = artifactMatches[0] || (hasArtifact ? 'the artifact/object from the draft' : '');
  const artifactLine = artifactName
    ? lines.find((line) => line.toLowerCase().includes(artifactName.toLowerCase())) ||
      lines.find((line) => /(?:^|\s)(?:i|we|our team|my team) (?:built|made|created|launched|published|wrote|shipped|designed)/i.test(line)) ||
      ''
    : '';
  const hasEverydayFriction =
    /\b(?:spending more time|remembering|keeping up|keep up|tracking|track|forgot|forget|forgetting|lost|hard to know|hard to tell|which model|model updates?|model changes?|actually using|using them|breaks?|problem|annoying|messy|can't tell|cannot tell|stopped trusting)\b/i.test(lower);
  const hasLivedRecognition =
    hasFirstPerson &&
    /\b(?:realized|noticed|kept|found|learned|spending|started|built|made|needed|couldn't|could not|stopped|wrote|using|remembering|tracking|checking)\b/i.test(lower);
  const hasOpinionGap =
    /(?:not .+ but|not .+\.|instead|wrong|actually|more .+ than|less .+ than|the mistake|the hard part|the problem)/i.test(lower);
  const hashtags = (clean.match(/#/g) || []).length;
  const mentions = (clean.match(/(^|\s)@/g) || []).length;
  const hasExternalLink = /(https?:\/\/|www\.)/i.test(clean) || linkMode === 'root';
  const repeatedLineCount = lines.length - new Set(lines.map((line) => line.toLowerCase())).size;

  const hook = clamp(
    30 +
      (firstLine.length >= 24 && firstLine.length <= 118 ? 18 : -8) +
      (hasTension ? 18 : 0) +
      (hasFirstLineTension ? 8 : 0) +
      (hasNumbers ? 8 : 0) +
      (firstLine.includes(':') ? 5 : 0) +
      (hasSlop ? -18 : 0) -
      (hasAiTemplate ? 12 : 0) -
      (hasTemplateShape ? 10 : 0),
  );
  const payload = clamp(
    28 +
      (hasConcreteDetail ? 22 : 0) +
      (hasGroundedOpinion ? 10 : 0) +
      (lines.length >= 3 && hasConcreteDetail ? 8 : 0) +
      (hasNumbers ? 10 : 0) +
      (words.length > 42 && hasConcreteDetail ? 9 : 0) -
      (hasSlop ? 15 : 0) -
      (hasListicle ? 14 : 0) -
      (hasAiTemplate ? 10 : 0) -
      (hasAbstractVoice ? 12 : 0),
  );
  const audienceKeywordBonus =
    keywordHits === 0 ? 0 : keywordHits === 1 ? 18 : keywordHits === 2 ? 26 : keywordHits === 3 ? 28 : 20;
  const audienceFit = clamp(
    38 +
      audienceKeywordBonus +
      (hasConcreteDetail ? 12 : 0) +
      (hasGroundedOpinion ? 4 : 0) +
      (hasFirsthandProof ? 5 : 0) -
      (words.length < 18 ? 9 : 0) -
      (keywordStuffing ? 22 : 0) -
      (hasAbstractVoice ? 8 : 0),
  );
  const hasReplyHook =
    !hasEngagementBait &&
    ((hasQuestion && hasConcreteDetail) ||
      (hasTension && hasConcreteDetail && !hasAbstractVoice) ||
      /(?:which|what) .{8,48}\?$/.test(clean.trim()));
  const conversation = clamp(
    28 +
      (hasReplyHook ? 24 : hasEngagementBait ? 4 : 0) +
      (hasTension && hasConcreteDetail ? 16 : 0) +
      (hasFirsthandProof ? 4 : 0) +
      (hasCTA ? 7 : 0) -
      (words.length < 16 ? 9 : 0) -
      (hasAbstractVoice ? 10 : 0),
  );
  const dwell = clamp(24 + (words.length > 36 ? 16 : 0) + (lines.length >= 3 ? 12 : 0) + (hasMedia ? 11 : 0) + (hasConcreteDetail ? 10 : 0) + (hasFirsthandProof ? 5 : 0) - (hasListicle ? 10 : 0));
  const novelty = clamp(
    32 +
      (hasTension ? 16 : 0) +
      (hasNumbers ? 10 : 0) +
      (keywordHits <= 1 ? 7 : 0) +
      (hasSlop ? -16 : 0) -
      (hasAiTemplate ? 10 : 0) -
      (keywordStuffing ? 14 : 0) -
      (hasListicle ? 10 : 0) -
      (hasTemplateShape ? 8 : 0),
  );
  const hydration = clamp(36 + Math.min(clean.length / 11, 24) + (hasMedia ? 12 : 0) + (keywordHits >= 1 ? 6 : 0) + (keywordHits >= 2 ? 4 : 0) + (hasConcreteDetail ? 12 : 0) + (hasFirsthandProof ? 6 : 0) - (keywordStuffing ? 10 : 0));
  const risk = clamp(
    14 +
      (hasExternalLink ? 18 : 0) +
      Math.max(0, hashtags - 1) * 8 +
      mentions * 5 +
      repeatedLineCount * 9 +
      (hasSlop ? 24 : 0) +
      (hasAiTemplate ? 16 : 0) +
      (keywordStuffing ? 18 : 0) +
      (hasListicle ? 12 : 0) +
      (hasEngagementBait ? 14 : 0) +
      (hasAbstractVoice ? 16 : 0) +
      (hasTemplateShape ? 10 : 0) +
      (clean.length > 1100 ? 8 : 0),
  );
  const recognition = clamp(
    30 +
      (hasEverydayFriction ? 24 : 0) +
      (hasLivedRecognition ? 16 : 0) +
      (hasFirstPerson ? 8 : 0) +
      (hasTension ? 8 : 0) +
      (hasConcreteDetail ? 8 : 0) +
      (hasArtifact ? 6 : 0) -
      (hasAbstractVoice ? 14 : 0) -
      (hasSlop ? 18 : 0) -
      (hasAiTemplate ? 16 : 0) -
      (keywordStuffing ? 8 : 0) -
      (hasEngagementBait ? 10 : 0),
  );
  const specificity = clamp(
    26 +
      (hasArtifact ? 22 : 0) +
      (hasFirsthandProof ? 20 : 0) +
      (hasConcreteDetail ? 16 : 0) +
      (hasNumbers ? 8 : 0) +
      (hasMediaCue ? 10 : 0) +
      (hasBeforeAfter ? 8 : 0) -
      (hasAbstractVoice ? 10 : 0) -
      (hasSlop ? 12 : 0) -
      (keywordStuffing ? 8 : 0),
  );
  const conversationPotential = clamp(
    28 +
      (hasOpinionGap ? 18 : 0) +
      (hasGroundedOpinion ? 16 : 0) +
      (hasTension ? 10 : 0) +
      (hasArtifact ? 10 : 0) +
      (hasQuestion && !hasEngagementBait ? 8 : 0) +
      (hasEverydayFriction ? 6 : 0) -
      (hasEngagementBait ? 18 : 0) -
      (hasAbstractVoice ? 10 : 0) -
      (hasSlop ? 10 : 0),
  );
  const authenticity = clamp(
    42 +
      (hasLivedRecognition ? 18 : 0) +
      (hasFirstPerson ? 10 : 0) +
      (hasArtifact ? 8 : 0) +
      (hasConcreteDetail ? 6 : 0) -
      (hasSlop ? 22 : 0) -
      (hasAiTemplate ? 18 : 0) -
      (hasAbstractVoice ? 12 : 0) -
      (keywordStuffing ? 12 : 0) -
      (hasEngagementBait ? 10 : 0) -
      (hasListicle ? 6 : 0),
  );
  const readerScore = clamp(
    recognition * 0.32 +
      specificity * 0.24 +
      conversationPotential * 0.22 +
      authenticity * 0.22 -
      risk * 0.05,
  );
  const formatFit = clamp(
    formatMode === 'story'
      ? 24 + (hasFirstPerson ? 18 : 0) + (hasFirsthandProof ? 26 : 0) + (hasBeforeAfter ? 10 : 0) + (lines.length >= 3 ? 10 : 0) - (hasAbstractVoice ? 12 : 0)
      : formatMode === 'contrarian'
        ? 28 + (hasTension ? 24 : 0) + (/wrong|not |instead|myth|tradeoff|but/i.test(lower) ? 14 : 0) + (hasConcreteDetail ? 10 : 0) - (hasSlop ? 14 : 0)
        : formatMode === 'tactical'
          ? 28 + (hasConcreteDetail ? 24 : 0) + (hasFirsthandProof ? 10 : 0) + (/rule|check|step|condition|loop|path|mechanism|because/i.test(lower) ? 10 : 0) - (hasListicle ? 8 : 0)
          : formatMode === 'question'
            ? 22 + (hasQuestion ? 24 : 0) + (hasConcreteDetail ? 18 : 0) + (hasReplyHook ? 18 : 0) - (hasEngagementBait ? 24 : 0)
            : formatMode === 'punchy'
              ? 30 + (words.length <= 34 ? 24 : words.length <= 54 ? 10 : -8) + (hasTension ? 18 : 0) + (hasSlop ? -16 : 0) - (hasListicle ? 10 : 0)
              : 34 + (hasTension ? 18 : 0) + (hasConcreteDetail ? 18 : 0) + (hasGroundedOpinion ? 10 : 0) - (hasSlop ? 12 : 0),
  );

  const actionProbabilities = {
    favorite: clamp(31 + hook * 0.18 + audienceFit * 0.15 + (hasPremium ? 3 : 0) - risk * 0.08),
    reply: clamp(20 + conversation * 0.42 + (objectiveKey === 'replies' && !hasEngagementBait ? 6 : 0) - risk * 0.1 - (hasEngagementBait ? 8 : 0)),
    repost: clamp(23 + hook * 0.18 + novelty * 0.18 + (objectiveKey === 'reposts' ? 6 : 0) - risk * 0.09),
    bookmark: clamp(22 + payload * 0.42 + dwell * 0.12 + (objectiveKey === 'bookmarks' ? 8 : 0) - risk * 0.08),
    click: clamp(22 + audienceFit * 0.18 + hook * 0.1 + (objectiveKey === 'profile' ? 8 : 0) + (hasPremium ? 3 : 0) - risk * 0.08),
    dwell: clamp(20 + dwell * 0.45 + (hasMedia ? 5 : 0) - risk * 0.05),
    follow: clamp(18 + audienceFit * 0.16 + novelty * 0.12 + (objectiveKey === 'profile' ? 6 : 0) - risk * 0.09),
    notInterested: clamp(
      10 +
        (hasAbstractVoice ? 20 : 0) +
        (hasEngagementBait ? 14 : 0) +
        (!hasConcreteDetail && !hasGroundedOpinion ? 8 : !hasConcreteDetail ? 3 : 0) +
        (payload < 32 && !hasGroundedOpinion ? 6 : payload < 38 && !hasConcreteDetail ? 3 : 0) -
        (hasConcreteDetail ? 18 : 0),
    ),
    mute: clamp(8 + (hasSlop ? 14 : 0) + (hasEngagementBait ? 8 : 0) + (keywordStuffing ? 8 : 0) - (hasConcreteDetail ? 8 : 0)),
  };

  const weightedPositive = Object.entries(objective.weights).reduce(
    (total, [key, weight]) => total + actionProbabilities[key] * weight,
    0,
  );
  const maxWeight = Object.values(objective.weights).reduce((total, weight) => total + weight, 0);
  const weightedNegative =
    (actionProbabilities.notInterested / 100) * NEGATIVE_ACTION_WEIGHTS.notInterested +
    (actionProbabilities.mute / 100) * NEGATIVE_ACTION_WEIGHTS.mute;
  const source = SOURCE_MODES[sourceMode];
  const thunderScore = clamp(30 + audienceFit * 0.44 + conversation * 0.22 + (hasPremium ? 5 : 0) - risk * 0.1);
  const phoenixScore = clamp(26 + novelty * 0.36 + payload * 0.22 + dwell * 0.15 + (hasMedia ? 5 : 0) - risk * 0.09);
  const sourceScore = thunderScore * source.thunder + phoenixScore * source.phoenix;
  const timingBoost = TIME_WINDOWS[timeWindow].boost;
  const finalScore = clamp(
    (weightedPositive / maxWeight) * 1.3 -
      weightedNegative * 18 +
      sourceScore * 0.06 +
      (formatFit - 60) * 0.05 +
      timingBoost * 0.35 +
      (hasMedia ? 2 : 0) +
      (hasPremium ? 2 : 0) -
      risk * 0.05 -
      (linkMode === 'root' ? 7 : linkMode === 'reply' ? 1 : 0),
  );
  const diversity = clamp(76 - Math.max(0, mentions - 1) * 8 - repeatedLineCount * 12 + (hasTension ? 6 : 0));
  const negativeSignals = clamp(weightedNegative * 0.42 + risk * 0.18 + actionProbabilities.notInterested * 0.12);
  const baseReach = hasPremium ? 4200 : 1500;
  const multiplier = 0.38 + finalScore / 60 + (timingBoost / 100) + (hasMedia ? 0.16 : 0) - risk / 240;
  const lowReach = Math.max(90, Math.round(baseReach * multiplier * 0.6));
  const highReach = Math.max(lowReach + 140, Math.round(baseReach * multiplier * 1.48));

  const filters = [
    {
      title: 'Link placement',
      status: hasExternalLink ? 'watch' : 'pass',
      detail: hasExternalLink ? 'Root links can reduce distribution. Put source links in a reply when possible.' : 'No root link penalty detected.',
    },
    {
      title: 'Generic AI phrasing',
      status: hasSlop ? 'block' : 'pass',
      detail: hasSlop
        ? hasAiTemplate
          ? 'Template patterns like “Most products…”, “Then you watch…”, or “The unlock isn’t…” read rewritten, not written.'
          : 'Remove generic promise words and make the claim more concrete.'
        : 'Voice reads specific enough to avoid generic phrasing flags.',
    },
    {
      title: 'Keyword stacking',
      status: keywordStuffing ? 'watch' : 'pass',
      detail: keywordStuffing ? 'Several audience terms packed together reads optimized, not natural.' : 'Audience terms appear naturally spaced.',
    },
    {
      title: 'List formatting',
      status: hasListicle ? 'watch' : 'pass',
      detail: hasListicle ? 'Bullet lists often read like generic AI output on X.' : 'No listicle formatting detected.',
    },
    {
      title: 'Engagement bait',
      status: hasEngagementBait ? 'watch' : 'pass',
      detail: hasEngagementBait ? 'Broad audience questions (“Where are you still keeping…”) feel templated. Skip them or make them specific to your story.' : 'No obvious engagement bait detected.',
    },
    {
      title: 'Abstract voice',
      status: hasAbstractVoice ? 'watch' : 'pass',
      detail: hasAbstractVoice ? 'Hypothetical scenes and “teams building good workflows” read generated. Use something you actually saw or did.' : 'The draft sounds grounded enough to score.',
    },
    {
      title: 'Hydration completeness',
      status: hydration >= 68 ? 'pass' : 'watch',
      detail: hydration >= 68 ? 'The draft has enough context to score with confidence.' : 'Add concrete details, a visual, or audience-specific terms.',
    },
    {
      title: 'Repetition',
      status: repeatedLineCount > 0 ? 'watch' : 'pass',
      detail: repeatedLineCount > 0 ? 'Repeated lines weaken diversity and dwell.' : 'No duplicate lines detected.',
    },
  ];

  const suggestions = [];
  if (hook < 72) suggestions.push({ title: 'Sharpen the first line', detail: 'Open with a specific claim, result, or scene — not a generic setup line.' });
  if (payload < 68 && !hasGroundedOpinion) suggestions.push({ title: 'Add a concrete detail', detail: 'One real example, number, or before/after beats a bullet list of abstract ideas.' });
  if (payload < 72 && hasGroundedOpinion && !hasConcreteDetail) suggestions.push({ title: 'Add one proof point', detail: 'The take reads clean. One number or moment you actually saw would push it from pass to ready.' });
  if (audienceFit < 64) suggestions.push({ title: `Sound like ${audience.short}`, detail: 'Use one or two natural terms from your world — stacking buzzwords makes the draft feel optimized, not written.' });
  if (conversation < 65 && objectiveKey === 'replies') suggestions.push({ title: 'Earn replies with specifics', detail: 'Broad questions without a concrete detail usually underperform. Say what actually happened first.' });
  if (risk > 38) suggestions.push({ title: 'Reduce distribution drag', detail: 'Remove root links, extra hashtags, mentions, bait wording, and broad claims.' });
  if (!hasMedia) suggestions.push({ title: 'Attach one visual proof point', detail: 'A diagram, screenshot, or tiny table gives the model more dwell and bookmark signal.' });
  if (formatFit < 58) suggestions.push({ title: `Commit to the ${format.short.toLowerCase()} format`, detail: `Right now it only partly reads like a ${format.label.toLowerCase()} post. Change the structure or pick a better format mode.` });

  const readerSuggestions = [];
  if (recognition < 70) readerSuggestions.push({ title: 'Make the problem recognizable', detail: 'Open with the frustration in plain language so the reader thinks, “I have that problem too.”' });
  if (specificity < 68) readerSuggestions.push({ title: 'Put a real object on the page', detail: 'Name the artifact, example, observation, or thing you made. Humans treat that as the story, not support material.' });
  if (authenticity < 70) readerSuggestions.push({ title: 'Sound more lived', detail: 'Use the sentence you would say to another person. Cut generator cadence, keyword stacks, and abstract “teams/products” claims.' });
  if (conversationPotential < 66) readerSuggestions.push({ title: 'Create a real opinion gap', detail: 'Make a defensible claim someone could agree or disagree with. Do not bolt on “thoughts?” or a broad CTA.' });
  if (risk > 38) readerSuggestions.push({ title: 'Remove growth-hacker residue', detail: 'Drop bait, root links, hashtags, and over-optimized phrasing before asking for a rewrite.' });
  if (!hasArtifact && hasEverydayFriction) readerSuggestions.push({ title: 'Attach the artifact if it exists', detail: 'If you built a tool, chart, sheet, or demo, make it central. That is often the most interesting part.' });

  const scoreCeiling = hasFirsthandProof
    ? {
        label: 'Proof-backed ceiling',
        target: 82,
        detail: 'The draft has firsthand proof or a measurable detail, so higher scores are realistic if the hook and risk stay clean.',
        lift: 'Meaningful lift can still come from sharper structure, but the biggest gains need the proof to stay credible.',
      }
    : hasConcreteDetail
      ? {
          label: 'Mechanism-limited ceiling',
          target: 78,
          detail: 'The draft has a real mechanism, but no proof, number, screenshot, or lived result. Rewrites can improve structure more than evidence.',
          lift: 'Expect small score moves from wording alone. A material jump needs a real result, number, screenshot, or firsthand scene.',
        }
      : {
          label: 'Fact-light ceiling',
          target: 74,
          detail: 'The draft is mostly abstract. The app should not pressure ChatGPT to invent evidence just to lift the score.',
          lift: 'A rewrite can improve clarity, but a material jump needs a concrete mechanism or real example from you.',
        };

  const outsideModelFactors = [
    'Author reputation and follower graph',
    'Topic heat, news timing, and meme fit',
    'Humor, controversy, and ambiguity',
    'Social proof from early replies, reposts, and quote posts',
    'Screenshot or media quality beyond the media toggle',
  ];
  const evidenceGaps = [
    !hasFirsthandProof ? 'firsthand result or observed scene' : '',
    !hasNumbers ? 'real number or before/after magnitude' : '',
    !hasMedia && !hasMediaCue ? 'screenshot, diagram, tiny table, or artifact' : '',
    !hasConcreteDetail ? 'concrete mechanism or example' : '',
  ].filter(Boolean);
  const pathTo90 = [
    {
      band: '82+',
      status: hasFirsthandProof ? 'unlocked' : 'locked',
      detail: hasFirsthandProof ? 'Real proof is present. Keep the hook sharp and risk low.' : 'Add one true observed result, scene, before/after, or number.',
    },
    {
      band: '88+',
      status: hasFirsthandProof && (hasMedia || hasMediaCue || hasNumbers) ? 'unlocked' : 'locked',
      detail: hasFirsthandProof && (hasMedia || hasMediaCue || hasNumbers) ? 'Proof plus a visible artifact/numeric detail gives the draft a stronger ceiling.' : 'Pair proof with a visual artifact, small table, screenshot, or specific metric.',
    },
    {
      band: '90+',
      status: 'outside',
      detail: 'Usually needs outside-model lift: author fit, topic timing, social proof, media novelty, or a very timely idea.',
    },
  ];
  const mediaIdea = hasMedia
    ? 'Media is already marked as attached. Make sure it visibly proves the mechanism or result.'
    : hasConcreteDetail
      ? 'Attach a simple diagram, screenshot, or tiny table that shows the mechanism in the post.'
      : 'None needed until the draft includes a concrete mechanism worth visualizing.';

  return {
    actionProbabilities,
    audience,
    audienceFit,
    conversation,
    diversity,
    dwell,
    filters,
    finalScore,
    format,
    formatFit,
    highReach,
    hook,
    hydration,
    keywordHits,
    lowReach,
    negativeSignals,
    novelty,
    payload,
    phoenixScore,
    readerScore,
    recognition,
    specificity,
    conversationPotential,
    authenticity,
    readerSuggestions: readerSuggestions.slice(0, 5),
    risk,
    source,
    sourceScore,
    scoreCeiling,
    suggestions: suggestions.slice(0, 5),
    thunderScore,
    timingBoost,
    outsideModelFactors,
    evidenceGaps,
    pathTo90,
    mediaIdea,
    artifactName,
    artifactLine,
    traits: { hasExternalLink, hasQuestion, hasSlop, hasAiTemplate, hasAbstractVoice, hasGroundedOpinion, hasConcreteDetail, hasFirsthandProof, hasTension, keywordStuffing, keywordStackLine, hasListicle, hasEngagementBait, hasArtifact, hasEverydayFriction, hasLivedRecognition },
  };
}

function buildAiOptimizePrompt({
  text,
  audienceKey,
  objectiveKey = 'replies',
  sourceMode = 'balanced',
  timeWindow = 'steady',
  hasMedia = false,
  hasPremium = false,
  linkMode = 'none',
  formatMode = 'insight',
  analysis,
}) {
  const audience = AUDIENCES[audienceKey];
  const objective = OBJECTIVES[objectiveKey];
  const source = SOURCE_MODES[sourceMode];
  const timing = TIME_WINDOWS[timeWindow];
  const link = LINK_MODES[linkMode];
  const format = FORMAT_MODES[formatMode] || FORMAT_MODES.insight;
  const failingSignals = analysis
    ? [
        ['Recognition', analysis.recognition, 70],
        ['Specificity', analysis.specificity, 68],
        ['Conversation Potential', analysis.conversationPotential, 66],
        ['Authenticity', analysis.authenticity, 70],
        ['Risk', analysis.risk, 32, true],
      ].filter(([, value, target, inverted]) => (inverted ? value > target : value < target))
    : [];
  const failedChecks = analysis?.filters
    .filter((filterItem) => filterItem.status !== 'pass')
    .map((filterItem) => `- ${filterItem.title}: ${filterItem.detail}`);
  const priorityFixes = (analysis?.readerSuggestions ?? analysis?.suggestions ?? [])
    .slice(0, 4)
    .map((suggestion) => `- ${suggestion.title}: ${suggestion.detail}`);
  const readerAction =
    objectiveKey === 'replies'
      ? 'replies: create a genuine opinion gap people can respond to without bait'
      : objectiveKey === 'bookmarks'
        ? 'bookmarks: make the artifact, example, or rule useful enough to save'
        : objectiveKey === 'reposts'
          ? 'reposts: make the claim portable enough to quote without sounding manufactured'
          : 'profile visits: make the reader want the author context without adding a sales CTA';
  const diagnosisContext = analysis
    ? `READER DIAGNOSIS
- Reader pull: ${Math.round(analysis.readerScore)}/100
- Recognition: ${Math.round(analysis.recognition)}/100
- Specificity: ${Math.round(analysis.specificity)}/100
- Conversation Potential: ${Math.round(analysis.conversationPotential)}/100
- Authenticity: ${Math.round(analysis.authenticity)}/100
- Risk drag: ${Math.round(analysis.risk)}/100
- Format fit (${analysis.format.label}): ${Math.round(analysis.formatFit)}/100
`
    : '';
  const requiredFactsContext = analysis?.artifactName
    ? `NON-NEGOTIABLE FACTS TO PRESERVE
- Artifact: ${analysis.artifactName}
${analysis.artifactLine ? `- Artifact sentence from the draft: "${analysis.artifactLine}"\n` : ''}- Every post variant must clearly mention ${analysis.artifactName}. If a variant drops ${analysis.artifactName}, it is invalid and must be rewritten before you answer.
- The media idea must feature ${analysis.artifactName}. Do not suggest vague notes, bookmarks, update lists, or tracking lists unless that is the artifact named above.
`
    : '';
  const targetContext = `WHAT TO OPTIMIZE FOR
- Recognition: the reader should immediately think, "I have that problem too."
- Specificity: foreground the real object, artifact, observation, example, or mechanism.
- Conversation Potential: create a genuine opinion gap, not a fake question or CTA.
- Authenticity: sound like a person who noticed or made something, not a growth-hacker prompt.
- Reader action lens: ${readerAction}.
- Scenario: ${audience.label} audience, ${source.label.toLowerCase()} source mix, ${timing.label.toLowerCase()}, ${link.label.toLowerCase()}, ${format.label.toLowerCase()} format, media ${hasMedia ? 'attached' : 'not attached'}, premium ${hasPremium ? 'on' : 'off'}.
${analysis?.traits?.hasArtifact ? '- An artifact/object is present. Treat it as the story, not as supporting evidence.' : '- If the original contains or implies an artifact/object, bring it forward. If it does not, do not invent one.'}
${analysis?.artifactName ? `- The artifact to preserve is: ${analysis.artifactName}. Every variant must keep this artifact visible unless the original draft itself removes it.` : ''}
${analysis?.evidenceGaps?.length ? `- Missing evidence that would strengthen the post if true: ${analysis.evidenceGaps.join(', ')}.` : ''}
`;
  const weakContext = [
    failingSignals.length
      ? `WEAK READER SIGNALS\n${failingSignals
          .map(([label, value, target, inverted]) => `- ${label}: ${Math.round(value)}/100 ${inverted ? `should drop below ${target}` : `should feel stronger than ${target}`}`)
          .join('\n')}`
      : '',
    priorityFixes?.length ? `PRIORITY FIXES\n${priorityFixes.join('\n')}` : '',
    failedChecks?.length ? `FAILED CHECKS\n${failedChecks.join('\n')}` : '',
  ]
    .filter(Boolean)
    .join('\n\n');

  return `You are rewriting one X post for human reader psychology, not for a simulator score.

The goal is to make the right reader feel immediate recognition:
"Damn, I have that problem too."

Do not reverse-engineer the ranking system. Reverse-engineer the reader.

CURRENT DRAFT
"""
${text.trim()}
"""

${requiredFactsContext ? `${requiredFactsContext}\n` : ''}${diagnosisContext}${targetContext}${weakContext ? `${weakContext}\n\n` : ''}REWRITE RULES
- Preserve my facts, point of view, and technical meaning.
- Do not invent numbers, companies, users, scenes, outcomes, or personal experience.
- The first line should sound lived, plain, and recognizable. It does not need an aggressive hook word.
- Prefer identity + recognition + artifact over hook + mechanism + proof + reply trigger.
- If I built, made, wrote, launched, or found an artifact, make that the center of the story.
- If the original names an artifact, do not return variants that only describe the problem and omit the artifact. That is a failed rewrite.
- Do not replace a named artifact with a weaker proxy like "a running list", "notes", "bookmarks", or "tracking doc".
- Use the simplest true sentence over the most optimized sentence.
- Use only as many lines as the idea needs. Short is good, but do not force a template.
- Use at most two natural ${audience.short} terms: ${audience.keywords.join(', ')}.
- Include one concrete thing already present in the draft: artifact, example, observation, mechanism, friction, or before/after.
- Do not add hashtags, root links, broad CTAs, "thoughts?", "agree?", "drop yours", or keyword stacks.
- Avoid polished AI cadence: "the real unlock", "it's not about X, it's about Y", "game-changer", "supercharge", and generic LinkedIn phrasing.
- Do not generalize into abstract audience claims like "teams/products/companies are..." unless the draft already includes proof about them.
- Avoid the generated-post shape where every sentence sounds engineered to maximize tension.
- If the draft has no number, named example, or firsthand result, do not fake one. Optimize structure and mechanism instead.
- If a visual would materially improve the post, suggest one concrete image, screenshot, diagram, table, or artifact I could attach. Do not imply the visual exists. Do not invent results, numbers, or proof.
- The optional media idea must use the actual artifact when one is named. Do not downgrade it to vague notes, bookmarks, or a tracking list unless those are the named artifact in the draft.

MANDATORY SELF-CHECK BEFORE FINAL
- Would the right reader recognize themselves in the first sentence?
- Is the artifact, object, observation, or example treated as the story when it exists?
- If an artifact was named, does every variant still mention it clearly?
- Does it create a real opinion gap without bait?
- Does it sound like a person wrote it from lived experience?
- Did you preserve the facts and avoid fake proof?

Before returning, internally check each variant against recognition, specificity, conversation potential, and authenticity. If one still sounds like a post generator wrote it, revise it once more.

Return exactly 3 variants:
1. RECOGNITION: the plainest version that makes the reader see their own problem${analysis?.artifactName ? ` while still mentioning ${analysis.artifactName}` : ''}.
2. ARTIFACT-FIRST: the version that foregrounds the real thing built, seen, made, or noticed. ${analysis?.artifactName ? `This variant must directly mention ${analysis.artifactName}.` : 'If no artifact exists, make it example-first.'}
3. OPINION GAP: the sharpest version that still sounds human and avoids fake proof or bait${analysis?.artifactName ? ` while still mentioning ${analysis.artifactName}` : ''}.
4. OPTIONAL MEDIA IDEA: one concrete visual I could attach${analysis?.artifactName ? ` featuring ${analysis.artifactName}` : ''}, or "None needed".

Put only the post text under the variant labels. Put only one sentence under OPTIONAL MEDIA IDEA. Do not add analysis, explanations, or score guesses.`;
}

export {
  SAMPLE_POST,
  AUDIENCES,
  NEGATIVE_ACTION_WEIGHTS,
  OBJECTIVES,
  SOURCE_MODES,
  TIME_WINDOWS,
  LINK_MODES,
  FORMAT_MODES,
  PIPELINE_STAGES,
  DETAIL_TABS,
  HELP,
  PIPELINE_HELP,
  PROBABILITY_HELP,
  SIGNAL_HELP,
  clamp,
  percent,
  scoreFlag,
  analyzePost,
  buildAiOptimizePrompt,
};
