export type CityLocationId =
  | 'midnight-pub'
  | 'neon-disco'
  | 'royal-restaurant'
  | 'grand-cinema'
  | 'arcade-boulevard'
  | 'secret-mystery-house';

export interface CityRoomProps {
  onBackToCity: () => void;
  onBackToCastle: () => void;
  onExitCity: () => void;
  discoveries: ReadonlySet<string>;
  markDiscovered: (key: string) => void;
  playEffect: (success?: boolean) => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
}
