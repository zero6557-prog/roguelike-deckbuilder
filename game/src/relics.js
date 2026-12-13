// relics.js — permanent treasures that bend a run's rules.

export const RELICS = {
  'ember-charm': { name: 'Ember Charm', icon: '🧿', text: 'Gain 1 extra Energy on the first turn of each combat.' },
  'iron-bell': { name: 'Iron Bell', icon: '🔔', text: 'Start each combat with 8 Block.' },
  'whetstone': { name: 'Whetstone', icon: '🪨', text: 'Your attacks deal 1 extra damage.' },
  'silk-boots': { name: 'Silk Boots', icon: '👢', text: 'Draw 2 extra cards on the first turn of each combat.' },
  'blood-vial': { name: 'Blood Vial', icon: '🧪', text: 'Heal 3 HP after each combat.' },
  'lucky-coin': { name: 'Lucky Coin', icon: '🪙', text: 'Gain 30% more gold from fights.' },
  'merchant-seal': { name: "Merchant's Seal", icon: '🏷', text: 'Shop prices are 25% lower.' },
  'glass-heart': { name: 'Glass Heart', icon: '💗', text: 'Gain 12 Max HP and heal 12.' },
  'ashen-crown': { name: 'Ashen Crown', icon: '👑', text: 'Start each combat with 1 Strength.' },
  'soot-filter': { name: 'Soot Filter', icon: '🧹', text: 'Soot cards draw a card when they exhaust.' },
  'war-horn': { name: 'War Horn', icon: '📯', text: 'Elite rewards offer 4 cards instead of 3.' },
  'phoenix-egg': { name: 'Phoenix Egg', icon: '🥚', text: 'Once per run, revive at 50% HP instead of dying.' },
  'bottomless-pouch': { name: 'Bottomless Pouch', icon: '👝', text: 'Gain 90 gold now, and potions drop twice as often.' },
  'stone-skin-idol': { name: 'Stoneskin Idol', icon: '🗿', text: 'Start each combat with 1 Dexterity.' },
};

export function rollRelic(rng, owned) {
  const options = Object.keys(RELICS).filter((id) => !owned.includes(id));
  if (!options.length) return null;
  return rng.pick(options);
}

export const POTIONS = {
  'healing-draught': { name: 'Healing Draught', icon: '🧪', text: 'Heal 18 HP.' },
  'energy-tonic': { name: 'Energy Tonic', icon: '⚡', text: 'Gain 2 Energy.' },
  'firebomb': { name: 'Firebomb', icon: '💣', text: 'Deal 14 damage to ALL enemies.' },
  'iron-elixir': { name: 'Iron Elixir', icon: '🛡', text: 'Gain 14 Block.' },
  'fury-draught': { name: 'Fury Draught', icon: '😤', text: 'Gain 2 Strength.' },
};

export function rollPotion(rng) {
  return rng.pick(Object.keys(POTIONS));
}
