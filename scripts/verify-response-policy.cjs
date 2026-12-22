#!/usr/bin/env node
'use strict';

// Holds the shared response block identical across every runtime skill and
// English mirror. The block used to be hand-copied and had drifted into three
// variants by 6.2.0; this gate is what keeps one canonical text.
//
// 8.3.0 removed four style bullets the current models already follow. They are
// listed here so a stale copy of the old block cannot come back in a skill that
// also carries the new one.
const RETIRED_RULES = ['Simplicity', 'Brevity', 'Clarity', 'Humanity'];

const fs = require('fs');
const path = require('path');

const REPO_ROOT = path.join(__dirname, '..');
const CONTRACT = require(path.join(REPO_ROOT, 'contracts', 'workflows.json'));

// Reported paths stay POSIX-style on every platform. path.join would emit
// backslashes on Windows and make this gate's output platform-dependent.
function targetsFor(skill) {
  return [
    path.posix.join('plugins', 'spk', 'skills', skill.id, 'SKILL.md'),
    path.posix.join(skill.sources.en, 'SKILL.md'),
  ];
}

// A native Thai source may phrase its rules in Thai and skip the English block.
// One that keeps the English heading must keep the canonical block under it.
function thaiSourceFor(skill) {
  return skill.sources && skill.sources.th ? path.posix.join(skill.sources.th, 'SKILL.md') : null;
}

function escapeRegExp(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Any Markdown list item (-, * or + marker, any indent) whose label is a retired
// rule, bold or not, so a different marker or emphasis cannot slip one back in.
// The label must end at a colon or a spaced dash, so "Clarity-focused" is prose.
function retiredRuleErrors(relative, text) {
  return RETIRED_RULES
    .filter((rule) => new RegExp(
      `^[ \\t]*[-*+][ \\t]+(?:\\*\\*|__)?${rule}(?:\\*\\*|__)?(?::|[ \\t]+[—–-](?:[ \\t]|$))`, 'm',
    ).test(text))
    .map((rule) => `${relative}: still carries the retired "${rule}" response rule`);
}

// Every ATX heading (levels 1-6, up to 3 spaces of indent, optional closing #s,
// trailing whitespace) whose text is the policy heading's text.
function headingPattern(heading) {
  const title = heading.replace(/^#+\s*/, '').trim();
  return new RegExp(`^ {0,3}#{1,6}[ \\t]+${escapeRegExp(title)}(?:[ \\t]+#+)?[ \\t]*$`, 'gm');
}

function collectResponsePolicyErrors(rootDir = REPO_ROOT, contract = CONTRACT) {
  const policy = contract.responsePolicy;
  const errors = [];

  if (!policy || !policy.heading || !policy.block || !policy.choicePromptAddendum) {
    return ['contracts/workflows.json: responsePolicy must define heading, block, and choicePromptAddendum'];
  }

  const section = `${policy.heading}\n\n${policy.block}`;
  const withAddendum = `${section}\n\n${policy.choicePromptAddendum}`;

  for (const skill of contract.skills) {
    for (const relative of targetsFor(skill)) {
      const file = path.join(rootDir, ...relative.split('/'));
      if (!fs.existsSync(file)) {
        errors.push(`MISSING skill file: ${relative}`);
        continue;
      }
      const text = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');

      if (!text.includes(section)) {
        errors.push(`${relative}: missing the canonical "${policy.heading}" block verbatim`);
        continue;
      }
      // the addendum is optional, but when present it must be verbatim and sit
      // directly after the block rather than floating elsewhere in the file
      if (text.includes(policy.choicePromptAddendum) && !text.includes(withAddendum)) {
        errors.push(`${relative}: choicePromptAddendum must directly follow the block`);
      }
      if (text.includes('## Thai-first Experience')) {
        errors.push(`${relative}: still carries the retired "## Thai-first Experience" heading`);
      }
      errors.push(...retiredRuleErrors(relative, text));
    }

    const thai = thaiSourceFor(skill);
    const thaiFile = thai && path.join(rootDir, ...thai.split('/'));
    if (thaiFile && fs.existsSync(thaiFile)) {
      const text = fs.readFileSync(thaiFile, 'utf8').replace(/\r\n/g, '\n');
      // exactly one heading, and the canonical block directly under it: a second
      // heading, or a canonical copy elsewhere in the file, must not vouch for it
      const headings = [...text.matchAll(headingPattern(policy.heading))];
      const underHeading = (match) => text.startsWith(`\n\n${policy.block}`, match.index + match[0].length);
      if (headings.length > 0 && (headings.length !== 1 || !underHeading(headings[0]))) {
        errors.push(`${thai}: carries "${policy.heading}" without the canonical block verbatim`);
      }
      errors.push(...retiredRuleErrors(thai, text));
    }
  }

  return errors;
}

function main() {
  const errors = collectResponsePolicyErrors();
  if (errors.length > 0) {
    console.error('Response policy FAILED:');
    for (const error of errors) console.error(`  - ${error}`);
    process.exit(1);
  }
  const count = CONTRACT.skills.length;
  console.log(`Response policy OK (${count} skills × 2 locales carry the canonical block; Thai sources that keep the heading match it; no retired rule remains)`);
}

if (require.main === module) main();

module.exports = { collectResponsePolicyErrors, RETIRED_RULES };
