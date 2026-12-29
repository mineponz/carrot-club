/** 出資馬の1年ぶんの集計（`/my-horses/<年>/` 用）。 */
import type { MyHorse, MyRace } from './my-horses.ts';

export interface SeasonRow {
  horse: MyHorse;
  race: MyRace;
}

export interface SeasonTally {
  starts: number;
  wins: number;
  /** [1着, 2着, 3着, 着外]。中止・除外などの文字列は着外に数える。 */
  places: [number, number, number, number];
  prizeManYen: number;
}

/** その年の在籍中の出走を日付の古い順に。解散後（移籍先）の走りは含めない。 */
export function seasonRows(horses: MyHorse[], year: number): SeasonRow[] {
  return horses
    .flatMap((horse) => horse.races.map((race) => ({ horse, race })))
    .filter(({ race }) => race.inFund && race.date?.startsWith(`${year}/`))
    .sort((a, b) => a.race.date!.localeCompare(b.race.date!));
}

export function tally(rows: SeasonRow[]): SeasonTally {
  const places: SeasonTally['places'] = [0, 0, 0, 0];
  let prizeManYen = 0;
  for (const { race } of rows) {
    const f = race.finish;
    places[f === 1 ? 0 : f === 2 ? 1 : f === 3 ? 2 : 3] += 1;
    prizeManYen += race.prizeManYen;
  }
  return { starts: rows.length, wins: places[0], places, prizeManYen };
}

/** その年に走った馬ごとの集計。賞金の多い順。 */
export function tallyByHorse(rows: SeasonRow[]): { horse: MyHorse; tally: SeasonTally }[] {
  return [...new Set(rows.map((r) => r.horse))]
    .map((horse) => ({ horse, tally: tally(rows.filter((r) => r.horse === horse)) }))
    .sort((a, b) => b.tally.prizeManYen - a.tally.prizeManYen);
}

/** その年の馬齢と性別（「2牝」）。netkeibaの馬IDは先頭4桁が生まれた年。 */
export function ageSexLabel(horse: Pick<MyHorse, 'horseId' | 'sex'>, year: number): string {
  return `${year - Number(horse.horseId.slice(0, 4))}${horse.sex}`;
}
