
import { CountryData } from './types';

export const BOARD_COUNTRIES: CountryData[] = [
  // Top Row (0-5)
  { name: "Cultural Fund", nativeName: "문화기금", cityName: "접수처", code: "fund", emoji: "💰", color: "bg-orange-50", isSpecial: true, specialType: 'fund' },
  { name: "France", nativeName: "프랑스", cityName: "파리", code: "fr", emoji: "🇫🇷", color: "bg-blue-100" },
  { name: "United Kingdom", nativeName: "영국", cityName: "런던", code: "gb", emoji: "🇬🇧", color: "bg-indigo-100" },
  { name: "Egypt", nativeName: "이집트", cityName: "카이로", code: "eg", emoji: "🇪🇬", color: "bg-yellow-100" },
  { name: "South Africa", nativeName: "남아공", cityName: "케이프타운", code: "za", emoji: "🇿🇦", color: "bg-green-100" },
  { name: "World Tour", nativeName: "문화여행", cityName: "비행기", code: "flight", emoji: "✈️", color: "bg-blue-50", isSpecial: true, specialType: 'flight' },

  // Right Col (6-9)
  { name: "Mexico", nativeName: "멕시코", cityName: "멕시코시티", code: "mx", emoji: "🇲🇽", color: "bg-green-50" },
  { name: "Brazil", nativeName: "브라질", cityName: "브라질리아", code: "br", emoji: "🇧🇷", color: "bg-yellow-50" },
  { name: "Culture Key", nativeName: "컬쳐열쇠", cityName: "CULTURE KEY", code: "key", emoji: "🔑", color: "bg-slate-50", isSpecial: true, specialType: 'key' },
  { name: "Canada", nativeName: "캐나다", cityName: "오타와", code: "ca", emoji: "🇨🇦", color: "bg-red-50" },

  // Bottom Row (10-15) - 15 is START
  { name: "Greenland", nativeName: "그린란드", cityName: "무인도", code: "gl", emoji: "🐻‍❄️", color: "bg-slate-100", isSpecial: true, specialType: 'jail' },
  { name: "United States", nativeName: "미국", cityName: "워싱턴 D.C", code: "us", emoji: "🇺🇸", color: "bg-blue-100" },
  { name: "South Korea", nativeName: "대한민국", cityName: "서울", code: "kr", emoji: "🇰🇷", color: "bg-red-100" },
  { name: "China", nativeName: "중국", cityName: "상하이", code: "cn", emoji: "🇨🇳", color: "bg-red-100" },
  { name: "Japan", nativeName: "일본", cityName: "도쿄", code: "jp", emoji: "🇯🇵", color: "bg-pink-100" },
  { name: "START", nativeName: "출발", cityName: "START", code: "start", emoji: "🚩", color: "bg-red-50", isSpecial: true, specialType: 'start' },

  // Left Col (16-19)
  { name: "Australia", nativeName: "호주", cityName: "캔버라", code: "au", emoji: "🇦🇺", color: "bg-blue-100" },
  { name: "Singapore", nativeName: "싱가포르", cityName: "싱가포르", code: "sg", emoji: "🇸🇬", color: "bg-red-50" },
  { name: "Culture Key", nativeName: "컬쳐열쇠", cityName: "CULTURE KEY", code: "key", emoji: "🔑", color: "bg-slate-50", isSpecial: true, specialType: 'key' },
  { name: "Italy", nativeName: "이탈리아", cityName: "로마", code: "it", emoji: "🇮🇹", color: "bg-emerald-100" },
];

export const BOARD_SIZE = BOARD_COUNTRIES.length;
