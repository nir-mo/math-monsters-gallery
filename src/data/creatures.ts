import flameFoxImg from '@/assets/creatures/flame-fox.png';
import starDragonImg from '@/assets/creatures/star-dragon.png';
import galaxyUnicornImg from '@/assets/creatures/galaxy-unicorn.png';
import rainbowDragonImg from '@/assets/creatures/rainbow-dragon.png';
import puffCloudImg from '@/assets/creatures/puff-cloud.png';
import iceBunnyImg from '@/assets/creatures/ice-bunny.png';

export type Rarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';

export interface Creature {
  id: string;
  name: string;
  rarity: Rarity;
  cost: number;
  image: string;
  description: string;
  type: string;
}

export const creatures: Creature[] = [
  // Common (10 points)
  { id: 'c1', name: 'Sparkle Mouse', rarity: 'common', cost: 10, image: '', description: 'A tiny mouse that leaves sparkles wherever it goes!', type: 'Normal' },
  { id: 'c2', name: 'Puff Cloud', rarity: 'common', cost: 10, image: puffCloudImg, description: 'A fluffy cloud creature that loves to float around.', type: 'Air' },
  { id: 'c3', name: 'Leaf Buddy', rarity: 'common', cost: 10, image: '', description: 'A friendly leaf that dances in the wind.', type: 'Nature' },
  { id: 'c4', name: 'Bubble Fish', rarity: 'common', cost: 10, image: '', description: 'A cute fish surrounded by magical bubbles.', type: 'Water' },
  { id: 'c5', name: 'Sunny Bee', rarity: 'common', cost: 10, image: '', description: 'A happy bee that spreads sunshine!', type: 'Light' },
  { id: 'c6', name: 'Rock Pebble', rarity: 'common', cost: 10, image: '', description: 'A smiling rock with a heart of gold.', type: 'Earth' },
  
  // Uncommon (25 points)
  { id: 'u1', name: 'Flame Fox', rarity: 'uncommon', cost: 25, image: flameFoxImg, description: 'A swift fox with a fiery tail!', type: 'Fire' },
  { id: 'u2', name: 'Ice Bunny', rarity: 'uncommon', cost: 25, image: iceBunnyImg, description: 'A cool bunny that loves snow days.', type: 'Ice' },
  { id: 'u3', name: 'Thunder Cat', rarity: 'uncommon', cost: 25, image: '', description: 'A playful cat with electric whiskers!', type: 'Electric' },
  { id: 'u4', name: 'Rainbow Bird', rarity: 'uncommon', cost: 25, image: '', description: 'A beautiful bird with colorful feathers.', type: 'Light' },
  { id: 'u5', name: 'Coral Turtle', rarity: 'uncommon', cost: 25, image: '', description: 'A wise turtle from the ocean depths.', type: 'Water' },
  
  // Rare (50 points)
  { id: 'r1', name: 'Star Dragon', rarity: 'rare', cost: 50, image: starDragonImg, description: 'A young dragon learning to fly among stars!', type: 'Cosmic' },
  { id: 'r2', name: 'Moon Wolf', rarity: 'rare', cost: 50, image: '', description: 'A mysterious wolf that howls at the moon.', type: 'Dark' },
  { id: 'r3', name: 'Crystal Deer', rarity: 'rare', cost: 50, image: '', description: 'A majestic deer with crystal antlers.', type: 'Ice' },
  { id: 'r4', name: 'Phoenix Chick', rarity: 'rare', cost: 50, image: '', description: 'A baby phoenix with warm, golden feathers.', type: 'Fire' },
  
  // Epic (100 points)
  { id: 'e1', name: 'Galaxy Unicorn', rarity: 'epic', cost: 100, image: galaxyUnicornImg, description: 'A magical unicorn from a distant galaxy!', type: 'Cosmic' },
  { id: 'e2', name: 'Storm Titan', rarity: 'epic', cost: 100, image: '', description: 'A powerful being that controls storms.', type: 'Electric' },
  { id: 'e3', name: 'Ancient Tree Spirit', rarity: 'epic', cost: 100, image: '', description: 'A wise spirit of the ancient forest.', type: 'Nature' },
  
  // Legendary (200 points)
  { id: 'l1', name: 'Cosmic Phoenix', rarity: 'legendary', cost: 200, image: '', description: 'The legendary phoenix reborn from stardust!', type: 'Cosmic' },
  { id: 'l2', name: 'Rainbow Dragon', rarity: 'legendary', cost: 200, image: rainbowDragonImg, description: 'The rarest dragon with all colors of the rainbow!', type: 'Light' },
];

export const getRarityColor = (rarity: Rarity): string => {
  const colors = {
    common: 'rarity-common',
    uncommon: 'rarity-uncommon',
    rare: 'rarity-rare',
    epic: 'rarity-epic',
    legendary: 'rarity-legendary',
  };
  return colors[rarity];
};

export const getRarityLabel = (rarity: Rarity): string => {
  return rarity.charAt(0).toUpperCase() + rarity.slice(1);
};
