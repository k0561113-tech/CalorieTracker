// Static definition of the sports and their sub-categories for the
// Sport Training section. Categories with real seeded videos (see
// api/management/commands/seed_sport_videos.py) are marked `seeded: true`;
// others are shown but will simply display an "add videos via admin" message
// if there's nothing in the DB yet for them.
export const SPORTS = [
  {
    slug: "cricket",
    name: "Cricket",
    tagline: "Batting, bowling, fielding & keeping",
    image: "https://images.unsplash.com/photo-1531415074968-036ba1b575da?q=80&w=1000&auto=format&fit=crop",
    categories: [
      { slug: "batting", name: "Batting", seeded: true },
      { slug: "bowling", name: "Bowling", seeded: true },
      { slug: "fielding", name: "Fielding", seeded: true },
      { slug: "wicket-keeping", name: "Wicket-Keeping", seeded: false },
      { slug: "fitness", name: "Fitness for Cricket", seeded: false },
    ],
  },
  {
    slug: "football",
    name: "Football (Soccer)",
    tagline: "Attacking, defending & set pieces",
    image: "https://images.unsplash.com/photo-1489944440615-453fc2b6a9a9?q=80&w=1000&auto=format&fit=crop",
    categories: [
      { slug: "attacking", name: "Attacker", seeded: true },
      { slug: "midfielder", name: "Midfielder", seeded: false },
      { slug: "defending", name: "Defender", seeded: true },
      { slug: "goalkeeper", name: "Goalkeeper", seeded: false },
      { slug: "set-pieces", name: "Set Pieces", seeded: false },
    ],
  },
  {
    slug: "basketball",
    name: "Basketball",
    tagline: "Shooting, dribbling & defense",
    image: "https://images.unsplash.com/photo-1546519638-68e109498ffc?q=80&w=1000&auto=format&fit=crop",
    categories: [
      { slug: "shooting", name: "Shooting", seeded: true },
      { slug: "dribbling", name: "Dribbling", seeded: true },
      { slug: "defense", name: "Defense", seeded: false },
      { slug: "rebounding", name: "Rebounding", seeded: false },
      { slug: "agility", name: "Agility", seeded: false },
    ],
  },
  {
    slug: "tennis",
    name: "Tennis",
    tagline: "Forehand, backhand & serve",
    image: "https://images.unsplash.com/photo-1595435934249-5df7ed86e1c0?q=80&w=1000&auto=format&fit=crop",
    categories: [
      { slug: "forehand", name: "Forehand", seeded: true },
      { slug: "backhand", name: "Backhand", seeded: false },
      { slug: "serve", name: "Serve", seeded: true },
      { slug: "volley", name: "Volley", seeded: false },
      { slug: "footwork", name: "Footwork", seeded: false },
    ],
  },
  {
    slug: "baseball",
    name: "Baseball",
    tagline: "Hitting, pitching & fielding",
    image: "https://images.unsplash.com/photo-1508344928928-7165b67de128?q=80&w=1000&auto=format&fit=crop",
    categories: [
      { slug: "hitting", name: "Hitting", seeded: true },
      { slug: "pitching", name: "Pitching", seeded: true },
      { slug: "fielding", name: "Fielding", seeded: false },
      { slug: "base-running", name: "Base Running", seeded: false },
    ],
  },
  {
    slug: "rugby",
    name: "Rugby",
    tagline: "Tackling, passing & kicking",
    image: "https://images.unsplash.com/photo-1544298621-35a1b1acce8f?q=80&w=1000&auto=format&fit=crop",
    categories: [
      { slug: "tackling", name: "Tackling", seeded: true },
      { slug: "passing", name: "Passing", seeded: true },
      { slug: "kicking", name: "Kicking", seeded: false },
      { slug: "scrummaging", name: "Scrummaging", seeded: false },
    ],
  },
  {
    slug: "golf",
    name: "Golf",
    tagline: "Swing, putting & chipping",
    image: "https://images.unsplash.com/photo-1587174486073-ae5e5cff23aa?q=80&w=1000&auto=format&fit=crop",
    categories: [
      { slug: "swing", name: "Swing", seeded: true },
      { slug: "putting", name: "Putting", seeded: true },
      { slug: "chipping", name: "Chipping", seeded: false },
      { slug: "bunker-play", name: "Bunker Play", seeded: false },
    ],
  },
  {
    slug: "swimming",
    name: "Swimming",
    tagline: "Freestyle, backstroke & breaststroke",
    image: "https://images.unsplash.com/photo-1560089000-7433a4ebbd64?q=80&w=1000&auto=format&fit=crop",
    categories: [
      { slug: "freestyle", name: "Freestyle", seeded: true },
      { slug: "backstroke", name: "Backstroke", seeded: true },
      { slug: "breaststroke", name: "Breaststroke", seeded: false },
      { slug: "butterfly", name: "Butterfly", seeded: false },
    ],
  },
  {
    slug: "athletics",
    name: "Athletics (Track & Field)",
    tagline: "Sprinting, jumps & distance running",
    image: "https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?q=80&w=1000&auto=format&fit=crop",
    categories: [
      { slug: "sprinting", name: "Sprinting", seeded: true },
      { slug: "long_jump", name: "Long Jump", seeded: true },
      { slug: "distance-running", name: "Distance Running", seeded: false },
      { slug: "throws", name: "Throws", seeded: false },
    ],
  },
  {
    slug: "volleyball",
    name: "Volleyball",
    tagline: "Serving, spiking & blocking",
    image: "https://images.unsplash.com/photo-1592656094267-764a45160876?q=80&w=1000&auto=format&fit=crop",
    categories: [
      { slug: "serving", name: "Serving", seeded: true },
      { slug: "spiking", name: "Spiking", seeded: true },
      { slug: "blocking", name: "Blocking", seeded: false },
      { slug: "digging", name: "Digging", seeded: false },
    ],
  },
];

export function getSport(slug) {
  return SPORTS.find((s) => s.slug === slug) || null;
}
