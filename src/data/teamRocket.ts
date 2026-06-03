import { Operation } from '@/hooks/useGameState';

export type TeamRocketMemberId = 'jessie' | 'james' | 'cassidy' | 'meowth' | 'giovanni';

export interface TeamRocketMember {
  id: TeamRocketMemberId;
  name: string;
  title: string;
  image: string;
  difficulty: 1 | 2 | 3 | 4 | 5;
  rewardPoints: number;
  equationLength: 2 | 3 | 4;
  numberRange: [number, number];
  operations: Operation[];
  exclusivePokemonIds: string[];
  catchphrase: string;
  defeatMessage: string;
  battleType?: 'equation' | 'wordProblem';
}

// Team Rocket member portraits - using their signature Pokemon
const TEAM_ROCKET_IMAGES = {
  jessie: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/24.png', // Arbok
  james: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/110.png', // Weezing
  cassidy: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/354.png', // Banette (Cassidy's tricky/ghostly theme)
  meowth: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/52.png', // Meowth
  giovanni: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/53.png', // Persian
};

export const teamRocketMembers: TeamRocketMember[] = [
  {
    id: 'jessie',
    name: 'Jessie',
    title: 'Team Rocket Agent',
    image: TEAM_ROCKET_IMAGES.jessie,
    difficulty: 1,
    rewardPoints: 25,
    equationLength: 2,
    numberRange: [1, 10],
    operations: ['addition'],
    exclusivePokemonIds: ['tr-seviper', 'tr-wobbuffet', 'tr-dustox', 'tr-yanmega', 'tr-garbodor', 'tr-toxicroak', 'tr-salazzle', 'tr-naganadel'],
    catchphrase: "Prepare for trouble!",
    defeatMessage: "Team Rocket's blasting off again!",
  },
  {
    id: 'james',
    name: 'James',
    title: 'Team Rocket Agent',
    image: TEAM_ROCKET_IMAGES.james,
    difficulty: 2,
    rewardPoints: 40,
    equationLength: 2,
    numberRange: [1, 15],
    operations: ['addition', 'subtraction'],
    exclusivePokemonIds: ['tr-victreebel', 'tr-cacnea', 'tr-cacturne', 'tr-carnivine', 'tr-roserade', 'tr-trevenant', 'tr-ferrothorn', 'tr-dhelmise', 'tr-zarude'],
    catchphrase: "Make it double!",
    defeatMessage: "Looks like we're blasting off again!",
  },
  {
    id: 'cassidy',
    name: 'Cassidy',
    title: 'Word Problem Specialist',
    image: TEAM_ROCKET_IMAGES.cassidy,
    difficulty: 2,
    rewardPoints: 50,
    equationLength: 2,
    numberRange: [1, 15],
    operations: ['addition', 'subtraction', 'multiplication'],
    exclusivePokemonIds: ['tr-banette', 'tr-dialga', 'tr-palkia', 'tr-chandelure', 'tr-mimikyu', 'tr-houndoom', 'tr-absol', 'tr-spiritomb', 'tr-gengar', 'tr-umbreon', 'tr-rayquaza', 'tr-ho-oh', 'tr-dragapult', 'tr-hydreigon', 'tr-necrozma', 'tr-zoroark', 'tr-eternatus', 'tr-giratina', 'tr-lunala'],
    catchphrase: "!אֲנִי אֶתְפֹּס אֶתְכֶם בְּעֶזְרַת חִידוֹת",
    defeatMessage: "...לֹא יִיתָּכֵן! פְּתַרְתֶּם אֶת כָּל הַחִידוֹת שֶׁלִּי",
    battleType: 'wordProblem',
  },
  {
    id: 'meowth',
    name: 'Meowth',
    title: 'The Talking Pokemon',
    image: TEAM_ROCKET_IMAGES.meowth,
    difficulty: 3,
    rewardPoints: 60,
    equationLength: 3,
    numberRange: [1, 20],
    operations: ['addition', 'subtraction', 'multiplication'],
    exclusivePokemonIds: ['tr-meowth-alola', 'tr-meowth-galar', 'tr-perrserker', 'tr-purrloin', 'tr-liepard', 'tr-glameow', 'tr-purugly', 'tr-espurr', 'tr-meowstic', 'tr-zeraora'],
    catchphrase: "Meowth, that's right!",
    defeatMessage: "I'm going to need a nap after this...",
  },
  {
    id: 'giovanni',
    name: 'Giovanni',
    title: 'Team Rocket Boss',
    image: TEAM_ROCKET_IMAGES.giovanni,
    difficulty: 5,
    rewardPoints: 100,
    equationLength: 4,
    numberRange: [1, 25],
    operations: ['addition', 'subtraction', 'multiplication', 'division'],
    exclusivePokemonIds: ['tr-rhyperior', 'tr-garchomp', 'tr-hippowdon', 'tr-krookodile', 'tr-excadrill', 'tr-landorus', 'tr-groudon', 'tr-zygarde', 'tr-mewtwo-shadow', 'tr-mewtwo-armor', 'tr-darkrai', 'tr-arceus'],
    catchphrase: "I am the Team Rocket Boss!",
    defeatMessage: "You've earned my respect, young trainer.",
  },
];

export const getTeamRocketMember = (id: TeamRocketMemberId): TeamRocketMember | undefined => {
  return teamRocketMembers.find(member => member.id === id);
};

export const getTeamRocketMemberOrder = (): TeamRocketMemberId[] => {
  return ['jessie', 'james', 'cassidy', 'meowth', 'giovanni'];
};

// All members are always available - no progression requirement
export const isMemberAvailable = (
  memberId: TeamRocketMemberId,
  defeatedMembers: Record<TeamRocketMemberId, boolean>
): boolean => {
  return true; // All battles open from the start
};
