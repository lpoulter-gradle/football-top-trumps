export interface Player {
  id: string;
  name: string;
  image: string;
  team: string;
  nationality: string;
  position: string;
  stats: {
    pace: number;
    shooting: number;
    passing: number;
    dribbling: number;
    defending: number;
    physical: number;
  };
  overall: number;
}