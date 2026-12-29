const puzzles = [
  { answer: "BARK", clues: ["Dog", "Tree", "Sailor", "Baseball", "Cough", "Outside", "Loud", "Seal"], redHerring: 7 },
  { answer: "SPRING", clues: ["Coil", "April", "Water", "Jump", "Mattress", "Season", "Fountain", "Roll"], redHerring: 2 },
  { answer: "CRANE", clues: ["Bird", "Machine", "Neck", "Harbor", "Game", "Lift", "Construction", "Beak"], redHerring: 4 },
  { answer: "MOUSE", clues: ["Click", "Cheese", "House", "Trap", "Computer", "Tiny", "Tail", "Disney"], redHerring: 7 },
  { answer: "JAM", clues: ["Traffic", "Toast", "Band", "Jar", "Session", "Fruit", "Door", "Strawberry"], redHerring: 6 },
  { answer: "BASS", clues: ["Fish", "Guitar", "Low", "Lake", "Treble", "Big", "Electric", "Voice"], redHerring: 5 },
  { answer: "LIGHT", clues: ["Feather", "Day", "Switch", "Weight", "Bright", "Green", "Candle", "Easy"], redHerring: 1 },
  { answer: "RING", clues: ["Finger", "Saturn", "Phone", "Circle", "Boxing", "Wedding", "Tone", "Orbit"], redHerring: 6 }
];

function puzzleForDate(date = new Date(), selectedIndex = null) {
  const utc = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  const start = Date.UTC(2026, 0, 1);
  const day = Math.floor((utc - start) / 86400000);
  const index = Number.isInteger(selectedIndex) ? ((selectedIndex % puzzles.length) + puzzles.length) % puzzles.length : ((day % puzzles.length) + puzzles.length) % puzzles.length;
  return { ...puzzles[index], number: Math.max(1, day + 1), index };
}




<<<<<<< HEAD
=======

>>>>>>> a1b4ba4951c8754cb8660e86b60d134a11e67f38
