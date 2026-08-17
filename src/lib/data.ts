/**
 * Static reference data for the signup wizard.
 *
 * The real app talks to an API for these lists; this is a front-end-only
 * exercise, so the hierarchy lives here and is queried through the same
 * async shape (see `mockApi.ts`) that a network call would use.
 */

export type CityRecord = {
  name: string;
  colleges: string[];
};

export type StateRecord = {
  name: string;
  cities: CityRecord[];
};

export const STATES: StateRecord[] = [
  {
    name: "Delhi",
    cities: [
      {
        name: "New Delhi",
        colleges: [
          "Delhi Technological University",
          "Hansraj College, DU",
          "Indian Institute of Technology Delhi",
          "Jawaharlal Nehru University",
          "Lady Shri Ram College for Women",
          "Netaji Subhas University of Technology",
          "Shri Ram College of Commerce",
          "St. Stephen's College",
        ],
      },
      {
        name: "Dwarka",
        colleges: [
          "Guru Gobind Singh Indraprastha University",
          "Maharaja Agrasen Institute of Technology",
        ],
      },
    ],
  },
  {
    name: "Karnataka",
    cities: [
      {
        name: "Bengaluru",
        colleges: [
          "Christ University",
          "Indian Institute of Science",
          "Mount Carmel College",
          "National Institute of Fashion Technology, Bengaluru",
          "PES University",
          "R. V. College of Engineering",
          "St. Joseph's University",
        ],
      },
      {
        name: "Manipal",
        colleges: ["Manipal Institute of Technology", "Kasturba Medical College"],
      },
      {
        name: "Mysuru",
        colleges: ["National Institute of Engineering", "University of Mysore"],
      },
    ],
  },
  {
    name: "Maharashtra",
    cities: [
      {
        name: "Mumbai",
        colleges: [
          "Indian Institute of Technology Bombay",
          "Institute of Chemical Technology",
          "Jai Hind College",
          "K. J. Somaiya College of Engineering",
          "St. Xavier's College, Mumbai",
          "Veermata Jijabai Technological Institute",
        ],
      },
      {
        name: "Pune",
        colleges: [
          "College of Engineering Pune",
          "Fergusson College",
          "Symbiosis Institute of Technology",
          "Vishwakarma Institute of Technology",
        ],
      },
      {
        name: "Nagpur",
        colleges: [
          "Indian Institute of Management Nagpur",
          "Visvesvaraya National Institute of Technology",
        ],
      },
    ],
  },
  {
    name: "Tamil Nadu",
    cities: [
      {
        name: "Chennai",
        colleges: [
          "Anna University",
          "Indian Institute of Technology Madras",
          "Loyola College",
          "Madras Christian College",
          "SRM Institute of Science and Technology",
        ],
      },
      {
        name: "Coimbatore",
        colleges: [
          "Amrita Vishwa Vidyapeetham",
          "PSG College of Technology",
        ],
      },
      {
        name: "Vellore",
        colleges: ["Vellore Institute of Technology"],
      },
    ],
  },
  {
    name: "Telangana",
    cities: [
      {
        name: "Hyderabad",
        colleges: [
          "Chaitanya Bharathi Institute of Technology",
          "Indian Institute of Technology Hyderabad",
          "International Institute of Information Technology Hyderabad",
          "Osmania University",
          "St. Francis College for Women",
        ],
      },
      {
        name: "Warangal",
        colleges: ["National Institute of Technology Warangal"],
      },
    ],
  },
  {
    name: "Uttar Pradesh",
    cities: [
      {
        name: "Noida",
        colleges: [
          "Amity University, Noida",
          "Jaypee Institute of Information Technology",
          "Shiv Nadar University",
        ],
      },
      {
        name: "Kanpur",
        colleges: ["Indian Institute of Technology Kanpur", "HBTU Kanpur"],
      },
      {
        name: "Varanasi",
        colleges: ["Indian Institute of Technology (BHU) Varanasi"],
      },
    ],
  },
  {
    name: "West Bengal",
    cities: [
      {
        name: "Kolkata",
        colleges: [
          "Jadavpur University",
          "Presidency University",
          "St. Xavier's College, Kolkata",
        ],
      },
      {
        name: "Kharagpur",
        colleges: ["Indian Institute of Technology Kharagpur"],
      },
    ],
  },
  {
    name: "Rajasthan",
    cities: [
      {
        name: "Jaipur",
        colleges: [
          "LNM Institute of Information Technology",
          "Malaviya National Institute of Technology Jaipur",
          "Manipal University Jaipur",
        ],
      },
      {
        name: "Pilani",
        colleges: ["BITS Pilani"],
      },
    ],
  },
];

export const PRONOUN_OPTIONS = [
  { value: "he/him", label: "He / Him" },
  { value: "she/her", label: "She / Her" },
  { value: "they/them", label: "They / Them" },
  { value: "other", label: "Prefer to self-describe" },
] as const;

export const INTERESTS = [
  "House parties",
  "Techno",
  "Bollywood nights",
  "Live gigs",
  "Stand-up",
  "Karaoke",
  "Café hopping",
  "Board games",
  "Trekking",
  "Football",
  "Cricket",
  "Photo walks",
  "Open mics",
  "Food crawls",
  "Beach days",
  "Road trips",
] as const;

export const MIN_INTERESTS = 3;
export const MAX_INTERESTS = 8;

export const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

/* --- Derived lookups ------------------------------------------------------ */

export function citiesForState(state: string): CityRecord[] {
  return STATES.find((s) => s.name === state)?.cities ?? [];
}

export function collegesFor(state: string, city: string): string[] {
  return citiesForState(state).find((c) => c.name === city)?.colleges ?? [];
}

/** Graduation years span a plausible window around the current session. */
export function graduationYears(): string[] {
  const now = new Date().getFullYear();
  const years: string[] = [];
  for (let y = now - 6; y <= now + 7; y += 1) years.push(String(y));
  return years;
}

export function birthYears(): string[] {
  const now = new Date().getFullYear();
  const years: string[] = [];
  for (let y = now - 5; y >= now - 90; y -= 1) years.push(String(y));
  return years;
}

export function daysInMonth(month: string, year: string): number {
  const m = Number(month);
  const y = Number(year);
  if (!m) return 31;
  if (!y) return m === 2 ? 29 : [4, 6, 9, 11].includes(m) ? 30 : 31;
  return new Date(y, m, 0).getDate();
}
