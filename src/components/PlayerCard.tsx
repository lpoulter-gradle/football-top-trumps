import React from 'react';
import { Player } from '../types/Player';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Trophy, Target, Zap, Footprints, Shield, Activity } from 'lucide-react';

interface PlayerCardProps {
  player: Player;
  isPlayerTurn: boolean;
  onStatSelect?: (stat: keyof Player['stats']) => void;
  selectedStat?: keyof Player['stats'] | null;
  showAllStats?: boolean;
  isWinner?: boolean;
}

const statIcons = {
  pace: Zap,
  shooting: Target,
  passing: Footprints,
  dribbling: Activity,
  defending: Shield,
  physical: Trophy,
};

const statColors = {
  pace: 'text-yellow-500',
  shooting: 'text-red-500',
  passing: 'text-green-500',
  dribbling: 'text-purple-500',
  defending: 'text-blue-500',
  physical: 'text-gray-500',
};

export const PlayerCard: React.FC<PlayerCardProps> = ({
  player,
  isPlayerTurn,
  onStatSelect,
  selectedStat,
  showAllStats = false,
  isWinner = false,
}) => {
  const getStatColor = (value: number) => {
    if (value >= 90) return 'bg-gold text-black';
    if (value >= 80) return 'bg-green-600 text-white';
    if (value >= 70) return 'bg-blue-600 text-white';
    if (value >= 60) return 'bg-yellow-600 text-white';
    return 'bg-red-600 text-white';
  };

  return (
    <Card className={`w-full max-w-[320px] sm:w-80 ${isWinner ? 'ring-4 ring-purple-400 animate-pulse' : ''} bg-white shadow-xl border-2 border-pastel-purple`}>
      <CardHeader className="pb-2 p-4 sm:p-6">
        <div className="flex justify-between items-start gap-2">
          <div className="flex-1 min-w-0">
            <CardTitle className="text-lg sm:text-2xl font-bold truncate text-gray-800">{player.name}</CardTitle>
            <p className="text-xs sm:text-sm text-gray-600 truncate">{player.team}</p>
            <p className="text-xs text-gray-500">{player.nationality} • {player.position}</p>
          </div>
          <div className={`text-2xl sm:text-3xl font-bold rounded-lg px-2 sm:px-3 py-1 ${getStatColor(player.overall)}`}>
            {player.overall}
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-4 sm:p-6 pt-0">
        <div className="mb-3 sm:mb-4 h-32 sm:h-48 bg-gradient-to-br from-pastel-lavender to-pastel-blue rounded-lg flex items-center justify-center">
          <img
            src={player.image}
            alt={player.name}
            className="w-24 h-24 sm:w-32 sm:h-32 object-contain"
          />
        </div>
        <div className="space-y-1.5 sm:space-y-2">
          {Object.entries(player.stats).map(([stat, value]) => {
            const Icon = statIcons[stat as keyof typeof statIcons];
            const isSelected = selectedStat === stat;
            const isHidden = !showAllStats && !isPlayerTurn && !isSelected;

            return (
              <Button
                key={stat}
                variant={isSelected ? "default" : "outline"}
                className={`w-full justify-between p-2 sm:p-3 text-sm sm:text-base ${
                  isPlayerTurn && onStatSelect ? 'hover:bg-gray-700' : 'cursor-default'
                } ${isSelected ? 'bg-gold text-black hover:bg-gold/90' : ''}`}
                onClick={() => isPlayerTurn && onStatSelect && onStatSelect(stat as keyof Player['stats'])}
                disabled={!isPlayerTurn || !onStatSelect}
              >
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <Icon className={`w-4 h-4 sm:w-5 sm:h-5 ${statColors[stat as keyof typeof statColors]}`} />
                  <span className="capitalize font-semibold text-xs sm:text-sm">{stat}</span>
                </div>
                <div className={`font-bold text-base sm:text-lg ${isHidden ? 'blur-sm' : ''}`}>
                  {isHidden ? '??' : value}
                </div>
              </Button>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
};