export type Progress = { trees?: number; points: number; correct: number; attempts: number; mastered: string[]; wrong: string[] };
export const initialProgress: Progress = { trees: 0, points: 0, correct: 0, attempts: 0, mastered: [], wrong: [] };
const storageKey = 'earth-renew-kids-v2';
export const stages = [
  { name: '町', en: 'THE TOWN', description: 'ごみを減らし、緑と澄んだ空を取り戻そう。', color: '#c17d48' },
  { name: '森', en: 'THE FOREST', description: '木々を育て、生き物が暮らせる豊かな森へ。', color: '#3c875d' },
  { name: '海', en: 'THE OCEAN', description: '海のごみをなくし、サンゴと魚が戻る海へ。', color: '#3988a0' },
];
export const stagePoints = 200;
export const totalPoints = stages.length * stagePoints;
export const getStage = (points: number) => Math.min(2, Math.floor(points / stagePoints));
export const getPercent = (points: number, stage: number) => Math.round(Math.min(1, Math.max(0, (points - stage * stagePoints) / stagePoints)) * 100);
export const loadProgress = (): Progress => {
  try {
    const json = localStorage.getItem(storageKey);
    if (!json) return initialProgress;
    const p = JSON.parse(json) as Progress;
    if (![p.points, p.correct, p.attempts].every(n => Number.isInteger(n) && n >= 0) || !Array.isArray(p.mastered) || !Array.isArray(p.wrong)) return initialProgress;
    return p;
  } catch { return initialProgress; }
};
export const saveProgress = (progress: Progress): boolean => {
  try { localStorage.setItem(storageKey, JSON.stringify(progress)); return true; }
  catch { return false; }
};
export const recordAnswer = (p: Progress, id: string, isCorrect: boolean): Progress => ({
  trees: p.trees??0,
  points: p.points + (isCorrect ? 10 : 0),
  correct: p.correct + (isCorrect ? 1 : 0),
  attempts: p.attempts + 1,
  mastered: isCorrect ? [...new Set([...p.mastered, id])] : p.mastered,
  wrong: isCorrect ? p.wrong.filter(x => x !== id) : [...new Set([...p.wrong, id])],
});

export const balance=(p:Progress)=>Math.max(0,p.points-totalPoints)-(p.trees??0)*30;
export function plant(p:Progress):Progress{
  if(balance(p)<30)throw Error('insufficient');
  return {...p,trees:(p.trees??0)+1};
}
