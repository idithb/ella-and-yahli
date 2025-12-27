
import { Question } from './types';

export const QUESTIONS: Question[] = [
  { id: 'q1', text: 'מה השם הפופולרי בעולם?' },
  { id: 'q2', text: 'כמה אנשים אוהבים כדורסל וספורט?' },
  { id: 'q3', text: 'מה יש יותר בעולם: בנים או בנות?' },
  { id: 'q4', text: 'מה הטרנד הכי עכשווי?' },
  { id: 'q5', text: 'מה החברה הכי טובה בעולם?' },
  { id: 'q6', text: 'כמה אנשים יש בשם שלך?', requiresInput: 'NAME' },
  { id: 'q7', text: 'כמה ילדים יש בבית הספר שלך?', requiresInput: 'SCHOOL' },
  { id: 'q8', text: 'מה המזל שלי באהבה?' }
];

export const COLORS = [
  'bg-red-400', 'bg-blue-400', 'bg-green-400', 
  'bg-yellow-400', 'bg-purple-400', 'bg-pink-400', 
  'bg-indigo-400', 'bg-orange-400'
];
