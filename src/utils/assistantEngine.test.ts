import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialCampusState } from '../data/seedData';
import { generateAssistantReply } from './assistantEngine';

test('assistant answers campus library FAQ with demo knowledge base metadata', () => {
  const state = createInitialCampusState();
  const reply = generateAssistantReply('What are the library hours during finals?', state);
  assert.equal(reply.modeTag, 'Demo Knowledge Base');
  assert.match(reply.text, /24\/7|Reading Hall B/i);
  assert.ok(reply.actions.length > 0);
});

test('assistant dynamically reads live helpdesk tickets and academic deadlines', () => {
  const state = createInitialCampusState();
  const ticketReply = generateAssistantReply('Check my support ticket status', state);
  assert.match(ticketReply.text, /CC-2026-1041/);
  assert.equal(ticketReply.actions[0].section, 'helpdesk');

  const deadlineReply = generateAssistantReply('Show my upcoming deadlines and exams', state);
  assert.match(deadlineReply.text, /CS301/);
  assert.equal(deadlineReply.actions[0].section, 'academics');
});

test('assistant provides graceful fallback for unrecognized queries', () => {
  const state = createInitialCampusState();
  const reply = generateAssistantReply('quantum toaster calibration recipe', state);
  assert.equal(reply.modeTag, 'Demo Knowledge Base');
  assert.match(reply.sourceLabel, /Fallback/i);
  assert.ok(reply.suggestions.length >= 2);
});
