import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ageSexLabel, seasonRows, tally, tallyByHorse } from './my-horse-season.ts';
import type { MyHorse } from './my-horses.ts';

const race = (date: string, finish: number | string, prizeManYen = 0, inFund = true) => ({
  date, finish, prizeManYen, inFund,
});
const horses = [
  { name: 'A', races: [race('2026/03/01', 2, 100), race('2025/12/28', 1, 500)] },
  { name: 'B', races: [race('2026/02/01', 1, 700), race('2026/05/01', '中止'), race('2026/06/01', 1, 50, false)] },
  { name: 'C', races: [] },
] as unknown as MyHorse[];

test('seasonRows: その年の在籍中の出走だけを古い順に返す', () => {
  assert.deepEqual(seasonRows(horses, 2026).map((r) => r.race.date), ['2026/02/01', '2026/03/01', '2026/05/01']);
});

test('tally: 着度数と賞金を足し、中止は着外に数える', () => {
  assert.deepEqual(tally(seasonRows(horses, 2026)), { starts: 3, wins: 1, places: [1, 1, 0, 1], prizeManYen: 800 });
});

test('tallyByHorse: 走った馬だけを賞金の多い順に返す', () => {
  assert.deepEqual(tallyByHorse(seasonRows(horses, 2026)).map((r) => r.horse.name), ['B', 'A']);
});

test('ageSexLabel: 生まれ年からその年の馬齢を出す', () => {
  assert.equal(ageSexLabel({ horseId: '2024106283', sex: '牝' }, 2026), '2牝');
  assert.equal(ageSexLabel({ horseId: '2021105432', sex: '牡' }, 2026), '5牡');
});
