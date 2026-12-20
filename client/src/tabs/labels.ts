import type { GoalKind, Label } from '../logic/tree';

export const LABEL_TEXT: Record<Label, string> = {
  good: 'Good move',
  alternative: 'Good alternative',
  mistake: 'Mistake',
  punish: 'Punishing move',
  neutral: '',
};

export const GOAL_TEXT: Record<GoalKind, string> = {
  mate: 'Checkmate',
  'win-queen': 'Won the queen',
  'win-rook': 'Won a rook',
  'win-material': 'Won material',
  'better-position': 'Better position',
  'good-position': 'Good position',
};
