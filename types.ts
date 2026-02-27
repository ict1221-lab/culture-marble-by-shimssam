
export interface CountryData {
  name: string;
  nativeName: string;
  cityName?: string;
  code: string;
  emoji: string;
  color: string;
  isSpecial?: boolean;
  specialType?: 'start' | 'jail' | 'flight' | 'fund' | 'key';
}

export interface Quiz {
  question: string;
  options: string[];
  answerIndex: number;
}

export interface CultureInfo {
  greeting: string;
  landmark: string;
  traditionalFood: string;
  interestingFacts: string[];
  etiquette: string;
  quiz: Quiz;
}

export interface PlayerState {
  position: number;
  money: number; // In units of 10,000 won
  visitedCountries: string[];
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'admin' | 'guide';
  text: string;
  timestamp: number;
}

export type UserRole = 'user' | 'admin';

export interface AppState {
  role: UserRole;
  isLoggedIn: boolean;
}
