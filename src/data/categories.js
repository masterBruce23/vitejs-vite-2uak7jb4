export const BROAD_CATEGORIES = [
  "History & Civics",
  "Culture & Lifestyle",
  "Sports & Schools",
  "Places & Nature",
  "Music & Entertainment",
];
export const CATEGORIES = [
  // History & Civics
  "HISTORY",
  "CIVICS",
  "POLITICS",
  "LAW",
  "CIVIL RIGHTS",
  "MILITARY",
  "NATIVE HISTORY",

  // Culture & Lifestyle
  "FOOD",
  "SLANG",
  "TRADITIONS",
  "ART",
  "FASHION",
  "WEIRD FLORIDA",
  "DAILY LIFE",

  // Sports & Schools
  "SPORTS",
  "COLLEGE SPORTS",
  "HIGH SCHOOL SPORTS",
  "HBCU",
  "RIVALRIES",

  // Places & Nature
  "CITIES",
  "BEACHES",
  "PARKS",
  "WILDLIFE",
  "WATERWAYS",
  "LANDMARKS",
  "ATTRACTIONS",

  // Music & Entertainment
  "MUSIC",
  "FESTIVALS",
  "MOVIES & TV",
  "CELEBRITIES",
  "THEME PARK CULTURE"
];

export function broadCategory(raw){
  const c = String(raw || '').trim().toUpperCase();

  if (
    c.includes("SPORT") || c.includes("NFL") || c.includes("NBA") || c.includes("HOCKEY") ||
    c.includes("SOCCER") || c.includes("TENNIS") || c.includes("BASEBALL") ||
    c.includes("HIGH SCHOOL") || c.includes("SCHOOL") || c.includes("HBCU") || c.includes("COLLEGE")
  ) return "Sports & Schools";

  if (
    c.includes("MUSIC") || c.includes("RAP") || c.includes("HIP") || c.includes("EDM") ||
    c.includes("FEST") || c.includes("THEATER") || c.includes("TV") || c.includes("FILM") ||
    c.includes("ENTERTAIN")
  ) return "Music & Entertainment";

  if (
    c.includes("NATURE") || c.includes("PARK") || c.includes("SPRING") || c.includes("BEACH") ||
    c.includes("RIVER") || c.includes("ISLAND") || c.includes("NATIONAL PARK") ||
    c.includes("LANDMARK") || c.includes("ARCHITECT") || c.includes("ATTRACTION") ||
    c.includes("TRANSPORT") || c.includes("RAIL") || c.includes("ROAD") || c.includes("BRIDGE") ||
    c.includes("GEOGRAPH") || c.includes("CITY") || c.includes("STADIUM")
  ) return "Places & Nature";

  if (
    c.includes("HISTORY") || c.includes("CIVIC") || c.includes("CIVIL") || c.includes("COLONIAL") ||
    c.includes("GOVERN") || c.includes("LAW") || c.includes("POLIT") || c.includes("COURT") ||
    c.includes("HERITAGE") || c.includes("IMMIGRANT") || c.includes("AFRICAN AMERICAN") ||
    c.includes("WORKING WATERFRONT")
  ) return "History & Civics";

  return "Culture & Lifestyle";
}
