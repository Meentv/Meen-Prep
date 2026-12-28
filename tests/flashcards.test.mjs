import assert from 'node:assert/strict';
import { scheduleCard } from '../src/utils/flashcards.js';
assert.equal(scheduleCard(null, 'known', 0).dueAt, 86400000);
assert.equal(scheduleCard({ streak: 1 }, 'known', 0).dueAt, 172800000);
assert.equal(scheduleCard({ streak: 8 }, 'again', 0).dueAt, 600000);
assert.equal(scheduleCard({ streak: 8 }, 'again', 0).streak, 0);
console.log('Flashcard scheduling tests passed');
