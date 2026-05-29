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
    name: 'model cheat sheet',
    audienceKey: 'builders',
    objectiveKey: 'replies',
    original: `Something breaks when model changes become harder to track than the models themselves.

A cheat sheet creates a tighter mechanism for evaluating AI model fit across use cases.`,
    rewrite: `I realized I was spending more time remembering model updates than actually using them.

So I built a model cheat sheet.`,
  },
  {
    name: 'devtools artifact',
    audienceKey: 'devtools',
    objectiveKey: 'bookmarks',
    original: `The problem is not debugging CI.

It is visibility across workflow failures.`,
    rewrite: `I kept losing the exact CI failure after the logs moved.

So I made a tiny debug view that shows the handoff, the failed step, and the retry path.`,
  },
  {
    name: 'operator observation',
    audienceKey: 'operators',
    objectiveKey: 'reposts',
    original: `Growth teams need better positioning.

The market rewards specificity, not generic claims.`,
    rewrite: `I rewrote the launch page after five customer calls.

The better claim was not bigger.
It named the switching pain buyers were already describing.`,
  },
  {
    name: 'frontend lived detail',
    audienceKey: 'frontend',
    objectiveKey: 'profile',
    original: `React frontend UI component performance design system.

Use this ultimate guide to supercharge your workflow.`,
    rewrite: `I removed one React prop before touching performance.

The component got easier to scan because the design system stopped offering three ways to do the same action.`,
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

  assert.match(prompt, /human reader psychology/, `${testCase.name}: missing reader psychology objective`);
  assert.match(prompt, /READER DIAGNOSIS/, `${testCase.name}: missing reader diagnosis`);
  assert.match(prompt, /Recognition/, `${testCase.name}: missing recognition signal`);
  assert.match(prompt, /Specificity/, `${testCase.name}: missing specificity signal`);
  assert.match(prompt, /Conversation Potential/, `${testCase.name}: missing conversation signal`);
  assert.match(prompt, /Authenticity/, `${testCase.name}: missing authenticity signal`);
  assert.match(prompt, /Damn, I have that problem too/, `${testCase.name}: missing recognition objective`);
  assert.match(prompt, /Do not invent numbers/, `${testCase.name}: missing anti-fabrication rule`);
  assert.match(prompt, /identity \+ recognition \+ artifact/, `${testCase.name}: missing identity/artifact direction`);
  assert.match(prompt, /do not return a rewrite that only describes the problem and omits the artifact/i, `${testCase.name}: missing dropped-artifact guardrail`);
  assert.match(prompt, /If an artifact was named, does the final post still mention it clearly/i, `${testCase.name}: missing artifact self-check`);
  assert.match(prompt, /Do not downgrade it to vague notes, bookmarks, or a tracking list/i, `${testCase.name}: missing media downgrade guardrail`);
  assert.match(prompt, /Do not replace a named artifact with a weaker proxy/i, `${testCase.name}: missing proxy replacement guardrail`);
  assert.match(prompt, /Return one best rewrite, not options/, `${testCase.name}: missing single-rewrite output contract`);
  assert.match(prompt, /FINAL POST:/, `${testCase.name}: missing final-post label`);
  assert.match(prompt, /OPTIONAL MEDIA IDEA/, `${testCase.name}: missing media suggestion contract`);
  assert.match(prompt, /Do not imply the visual exists/, `${testCase.name}: missing media anti-fabrication rule`);
  assert.ok(prompt.includes(testCase.original.trim()), `${testCase.name}: prompt omitted original draft`);

  assert.doesNotMatch(prompt, /Return exactly 3 variants/, `${testCase.name}: still asks for variants`);
  assert.doesNotMatch(prompt, /^\d+\. RECOGNITION:/m, `${testCase.name}: still asks for recognition variant`);
  assert.doesNotMatch(prompt, /^\d+\. ARTIFACT-FIRST:/m, `${testCase.name}: still asks for artifact variant`);
  assert.doesNotMatch(prompt, /^\d+\. OPINION GAP:/m, `${testCase.name}: still asks for opinion-gap variant`);
  assert.match(prompt, /Do not return numbered variants/, `${testCase.name}: missing no-variants guardrail`);

  assert.doesNotMatch(prompt, /CURRENT DRAFT EDGE STATE/, `${testCase.name}: still exposes old score context`);
  assert.doesNotMatch(prompt, /Aim for Draft Edge/, `${testCase.name}: still chases old target score`);
  assert.doesNotMatch(prompt, /Hook >=|Payload >=|Audience fit >=/, `${testCase.name}: still optimizes old score trio`);
  assert.doesNotMatch(prompt, /first line must contain scorer-visible tension/i, `${testCase.name}: still forces scorer-visible tension`);

  if (originalAnalysis.artifactName) {
    assert.match(prompt, /NON-NEGOTIABLE FACTS TO PRESERVE/, `${testCase.name}: missing required facts section`);
    assert.match(prompt, /The final post must keep this artifact visible/i, `${testCase.name}: missing named-artifact preservation rule`);
    assert.match(prompt, new RegExp(`The final post must clearly mention ${originalAnalysis.artifactName}`, 'i'), `${testCase.name}: missing final-post artifact rule`);
    assert.match(prompt, new RegExp(`media idea must feature ${originalAnalysis.artifactName}`, 'i'), `${testCase.name}: missing artifact media rule`);
  }

  assert.ok(
    rewriteAnalysis.readerScore > originalAnalysis.readerScore,
    `${testCase.name}: rewrite did not improve reader pull (${rewriteAnalysis.readerScore} <= ${originalAnalysis.readerScore})`,
  );
  assert.ok(
    rewriteAnalysis.recognition >= originalAnalysis.recognition,
    `${testCase.name}: rewrite reduced recognition (${rewriteAnalysis.recognition} < ${originalAnalysis.recognition})`,
  );
  assert.ok(
    rewriteAnalysis.specificity >= originalAnalysis.specificity,
    `${testCase.name}: rewrite reduced specificity (${rewriteAnalysis.specificity} < ${originalAnalysis.specificity})`,
  );
  assert.ok(
    rewriteAnalysis.authenticity >= originalAnalysis.authenticity,
    `${testCase.name}: rewrite reduced authenticity (${rewriteAnalysis.authenticity} < ${originalAnalysis.authenticity})`,
  );
  assert.ok(
    rewriteAnalysis.risk <= originalAnalysis.risk,
    `${testCase.name}: rewrite increased risk (${rewriteAnalysis.risk} > ${originalAnalysis.risk})`,
  );
}

const generatedShape = analyzePost({
  ...defaults,
  text: `The problem is not using models.

It's keeping up with how fast they change.`,
  audienceKey: 'builders',
  objectiveKey: 'replies',
});
const livedShape = analyzePost({
  ...defaults,
  text: SAMPLE_POST,
  audienceKey: 'builders',
  objectiveKey: 'replies',
});

assert.ok(livedShape.traits.hasArtifact, 'sample draft should foreground an artifact');
assert.equal(livedShape.artifactName, 'model cheat sheet', 'sample draft should extract the named artifact');
assert.equal(livedShape.artifactLine, 'So I built a model cheat sheet.', 'sample draft should extract the artifact sentence');
assert.ok(livedShape.traits.hasLivedRecognition, 'sample draft should read as lived recognition');
assert.ok(livedShape.recognition > generatedShape.recognition, 'lived recognition should beat generic problem framing');
assert.ok(livedShape.specificity > generatedShape.specificity, 'artifact-first draft should improve specificity');
assert.ok(livedShape.authenticity > generatedShape.authenticity, 'firsthand draft should improve authenticity');
assert.ok(livedShape.readerScore > generatedShape.readerScore, 'human draft should beat generic generated shape');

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
assert.ok(templateDraft.authenticity < plainDraft.authenticity, 'AI-template phrasing should reduce authenticity');
assert.ok(templateDraft.readerScore < plainDraft.readerScore, 'AI-template phrasing should not improve reader pull');

console.log(`Reader prompt contract passed ${cases.length} rewrite scenarios.`);
