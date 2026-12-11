import { SKD_2026_POLICY } from '../../shared/constants/policy.js';

export function evaluateSimulationPass(
  scoreTwk: number,
  scoreTiu: number,
  scoreTkp: number
): boolean {
  const { passingGrade } = SKD_2026_POLICY.simulation;
  return (
    scoreTwk >= passingGrade.TWK &&
    scoreTiu >= passingGrade.TIU &&
    scoreTkp >= passingGrade.TKP
  );
}

export function computeTotalScore(
  scoreTwk: number,
  scoreTiu: number,
  scoreTkp: number
): number {
  return scoreTwk + scoreTiu + scoreTkp;
}
