import assert from 'node:assert/strict';
import {
  SAMPLE_POST,
  analyzePost,
  buildAiOptimizePrompt,
} from '../src/ranking.js';

const defaults = {
  hasMedia: true,
  hasPremium: true,
  linkMode: 'reply',
  timeWindow: 'peak',
  sourceMode: 'balanced',
};

const cases = [
  {
    name: 'sample builders draft',
    audienceKey: 'builders',
    objectiveKey: 'replies',
    original: SAMPLE_POST,
    rejectedRewrite: `The fastest part of most AI workflows is the part most likely to break.

One bad handoff from an agent can wipe out the speed gain you thought you got.

The teams getting value from LLMs aren’t removing human judgment entirely.
They’re building review loops, running evals, and being selective about where automation stops.`,
    rewrite: `AI agents do not lose the speed gain while they work.

They lose it at the handoff.

One unreviewed step can send the work in the wrong direction, so keep review loops, evals, and clear stop conditions close.`,
  },
  {
    name: 'devtools AI cadence',
    audienceKey: 'devtools',
    objectiveKey: 'bookmarks',
    original: `Most devtools products promise to supercharge shipping.

The real unlock isn't more automation. It's better workflows.

Thoughts?`,
    rewrite: `We cut CI debug time after removing one noisy automation step.

The useful signal was not speed.

It was whether a developer could see exactly where the workflow handed off and failed.`,
  },
  {
    name: 'operator keyword stack',
    audienceKey: 'operators',
    objectiveKey: 'reposts',
    original: `Growth is everything.

Launch positioning customer revenue moat.

What is one thing you're doing?`,
    rewrite: `We ran five customer calls before rewriting the launch page.

The better claim was not bigger.

It named the buyer, the switching pain, and the revenue leak they already cared about.`,
  },
  {
    name: 'frontend generic advice',
    audienceKey: 'frontend',
    objectiveKey: 'profile',
    original: `React frontend UI component performance design system.

Use this ultimate guide to supercharge your workflow.`,
    rewrite: `We removed one React component prop before touching performance.

The UI got easier to scan because the design system stopped exposing three ways to do the same action.`,
  },
];

for (const testCase of cases) {
  const originalAnalysis = analyzePost({
    ...defaults,
    text: testCase.original,
    audienceKey: testCase.audienceKey,
    objectiveKey: testCase.objectiveKey,
  });
  const prompt = buildAiOptimizePrompt({
    ...defaults,
    text: testCase.original,
    audienceKey: testCase.audienceKey,
    objectiveKey: testCase.objectiveKey,
    analysis: originalAnalysis,
  });
  const rewriteAnalysis = analyzePost({
    ...defaults,
    text: testCase.rewrite,
    audienceKey: testCase.audienceKey,
    objectiveKey: testCase.objectiveKey,
  });

  assert.match(prompt, /CURRENT DRAFT EDGE STATE/, `${testCase.name}: missing score context`);
  assert.match(prompt, /TARGETS TO OPTIMIZE FOR/, `${testCase.name}: missing target context`);
  assert.match(prompt, /Aim for Draft Edge >= (74|78|82)/, `${testCase.name}: missing score target`);
  assert.match(prompt, /Do not invent numbers/, `${testCase.name}: missing anti-fabrication rule`);
  assert.match(prompt, /MANDATORY SELF-CHECK BEFORE FINAL/, `${testCase.name}: missing self-check contract`);
  assert.match(prompt, /The fastest part of most AI workflows/, `${testCase.name}: missing bad-shape guardrail`);
  assert.match(prompt, /Return exactly 3 variants/, `${testCase.name}: missing output contract`);
  assert.match(prompt, /HIGH UPSIDE/, `${testCase.name}: missing high-upside variant`);
  assert.match(prompt, /OPTIONAL MEDIA IDEA/, `${testCase.name}: missing media suggestion contract`);
  assert.match(prompt, /Do not imply the visual exists/, `${testCase.name}: missing media anti-fabrication rule`);
  assert.ok(prompt.includes(testCase.original.trim()), `${testCase.name}: prompt omitted original draft`);
  if (testCase.rejectedRewrite) {
    const rejectedAnalysis = analyzePost({
      ...defaults,
      text: testCase.rejectedRewrite,
      audienceKey: testCase.audienceKey,
      objectiveKey: testCase.objectiveKey,
    });

    assert.ok(
      rejectedAnalysis.finalScore < originalAnalysis.finalScore,
      `${testCase.name}: rejected rewrite should remain lower-scoring than original`,
    );
  }
  assert.ok(
    rewriteAnalysis.finalScore > originalAnalysis.finalScore,
    `${testCase.name}: rewrite did not improve score (${rewriteAnalysis.finalScore} <= ${originalAnalysis.finalScore})`,
  );
  assert.ok(
    rewriteAnalysis.risk <= originalAnalysis.risk,
    `${testCase.name}: rewrite increased risk (${rewriteAnalysis.risk} > ${originalAnalysis.risk})`,
  );
  assert.ok(
    rewriteAnalysis.payload >= originalAnalysis.payload,
    `${testCase.name}: rewrite reduced payload (${rewriteAnalysis.payload} < ${originalAnalysis.payload})`,
  );
  assert.ok(
    rewriteAnalysis.actionProbabilities.notInterested <= originalAnalysis.actionProbabilities.notInterested,
    `${testCase.name}: rewrite increased P(not interested)`,
  );
}

const templateDraft = analyzePost({
  ...defaults,
  text: `The real unlock isn't more automation.

It is knowing where a workflow breaks before an agent runs.`,
  audienceKey: 'builders',
  objectiveKey: 'reposts',
});
const plainDraft = analyzePost({
  ...defaults,
  text: `More automation is not the hard part.

It is knowing where a workflow breaks before an agent runs.`,
  audienceKey: 'builders',
  objectiveKey: 'reposts',
});

assert.ok(templateDraft.traits.hasAiTemplate, 'template draft should trigger AI-template detection');
assert.ok(templateDraft.novelty <= plainDraft.novelty - 8, 'AI-template phrasing should reduce novelty');
assert.ok(templateDraft.finalScore < plainDraft.finalScore, 'AI-template phrasing should not improve final score');

const boxDraft = analyzePost({
  ...defaults,
  text: `I watched a handoff box break the review loop.

The failure was not speed.

It was where automation stopped.`,
  audienceKey: 'builders',
  objectiveKey: 'replies',
});
const bagDraft = analyzePost({
  ...defaults,
  text: `I watched a handoff bag break the review loop.

The failure was not speed.

It was where automation stopped.`,
  audienceKey: 'builders',
  objectiveKey: 'replies',
});

assert.equal(boxDraft.hook, bagDraft.hook, 'words ending in x should not count as numeric proof');
assert.equal(boxDraft.payload, bagDraft.payload, 'words ending in x should not increase payload');
assert.equal(boxDraft.novelty, bagDraft.novelty, 'words ending in x should not increase novelty');

const sampleAnalysis = analyzePost({
  ...defaults,
  text: SAMPLE_POST,
  audienceKey: 'builders',
  objectiveKey: 'replies',
});
const chatGptVariants = [
  `Most AI workflows break at the handoff, not the generation step.

Speed disappears fast when human judgment leaves the loop too early.

Review loops, evals, and clear stop conditions matter more than squeezing out another few seconds of automation.`,
  `The failure mode in most AI workflows isn’t slow output — it’s a bad handoff.

One unchecked step can wipe out the speed gain from the whole workflow.

That’s why review loops, evals, and knowing where automation stops matter more than raw throughput.`,
  `Most AI products optimize for speed, but the risk shows up at the handoff.

A workflow that runs fast without human judgment in the loop can fail harder than a slower one.

Review loops, evals, and explicit stop conditions are what keep automation from undoing its own gains.`,
];

for (const [index, variant] of chatGptVariants.entries()) {
  const variantAnalysis = analyzePost({
    ...defaults,
    text: variant,
    audienceKey: 'builders',
    objectiveKey: 'replies',
  });

  assert.ok(
    variantAnalysis.hook > sampleAnalysis.hook,
    `ChatGPT sample variant ${index + 1} should improve the hook when line 1 carries tension`,
  );
  assert.ok(
    variantAnalysis.finalScore >= sampleAnalysis.finalScore,
    `ChatGPT sample variant ${index + 1} should not score below the original`,
  );
}

console.log(`Prompt contract passed ${cases.length} rewrite scenarios.`);
