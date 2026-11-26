// Definice hratelných postav a jejich unikátních schopností
window.PrijdteZitra = window.PrijdteZitra || {};

window.PrijdteZitra.Characters = {
  citizen: {
    id: "citizen",
    name: "Zkušený občan",
    title: "Zkušený občan",
    sprite: "player_citizen",
    patience: 12,
    damage: 2,
    desc: "Vyvážený úřední veterán. Vykryje první zásah na každém patře díky neprůstřelnému euroobalu.",
    stats: "Trpělivost: 12 • Útok: 2 • Štít: 1x / patro"
  },
  lawyer: {
    id: "lawyer",
    name: "Právník",
    title: "Právník",
    sprite: "player_lawyer",
    patience: 10,
    damage: 3,
    desc: "Slabší na těle, ale argumentačně drtivý. 20% šance na kritický zásah zákonem.",
    stats: "Trpělivost: 10 • Útok: 3 • Krit: 20 % (2x)"
  },
  pensioner: {
    id: "pensioner",
    name: "Důchodce s holí",
    title: "Důchodce s holí",
    sprite: "player_pensioner",
    patience: 16,
    damage: 2,
    desc: "Nezdolný čekatel. Každý zásah odhodí nepřítele o 1 pole a každých 5 tahů zregeneruje 1 trpělivost.",
    stats: "Trpělivost: 16 • Útok: 2 • Odhození + Léčení"
  }
};
