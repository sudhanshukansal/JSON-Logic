export type Question = {
  _id?: string;  // MongoDB's _id field
  text: string;
  choices: string[];
  correctAnswer: number;
  explanation: string;
  difficulty: string;
  categories: string[];
}