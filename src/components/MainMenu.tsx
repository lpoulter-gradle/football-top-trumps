import React from 'react';
import { Button } from './ui/button';
import { Card, CardContent } from './ui/card';
import { Trophy, User, Users, Smartphone, Monitor } from 'lucide-react';

interface MainMenuProps {
  onSelectMode: (mode: 'single' | 'multiplayer') => void;
}

export const MainMenu: React.FC<MainMenuProps> = ({ onSelectMode }) => {
  return (
    <div className="min-h-screen bg-pastel-gradient flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl bg-white/95 backdrop-blur-sm shadow-2xl border-2 border-pastel-purple">
        <CardContent className="p-8 sm:p-12">
          <div className="text-center space-y-8">
            {/* Title */}
            <div>
              <div className="flex justify-center mb-4">
                <Trophy className="w-20 h-20 text-purple-500 animate-pulse" />
              </div>
              <h1 className="text-4xl sm:text-5xl font-bold mb-2 text-gray-800">
                Football Top Trumps
              </h1>
              <p className="text-lg text-gray-600">
                Battle with the world's best football players!
              </p>
            </div>

            {/* Game Mode Selection */}
            <div className="space-y-4">
              <h2 className="text-2xl font-semibold mb-6">Choose Game Mode</h2>

              {/* Single Player Button */}
              <Button
                onClick={() => onSelectMode('single')}
                className="w-full bg-gradient-to-r from-pastel-purple to-pastel-lavender hover:from-purple-400 hover:to-purple-500 text-gray-800 py-6 text-lg group transition-all duration-300 transform hover:scale-105 border-2 border-purple-300"
              >
                <div className="flex items-center justify-center gap-4">
                  <User className="w-8 h-8" />
                  <div className="text-left">
                    <div className="font-bold text-xl">Single Player</div>
                    <div className="text-sm opacity-90">Play against the computer</div>
                  </div>
                  <Monitor className="w-6 h-6 opacity-60" />
                </div>
              </Button>

              {/* Multiplayer Button */}
              <Button
                onClick={() => onSelectMode('multiplayer')}
                className="w-full bg-gradient-to-r from-pastel-peach to-pastel-coral hover:from-orange-300 hover:to-pink-300 text-gray-800 py-6 text-lg group transition-all duration-300 transform hover:scale-105 border-2 border-orange-200"
              >
                <div className="flex items-center justify-center gap-4">
                  <Users className="w-8 h-8" />
                  <div className="text-left">
                    <div className="font-bold text-xl">Multiplayer</div>
                    <div className="text-sm opacity-90">Challenge real players online</div>
                  </div>
                  <Smartphone className="w-6 h-6 opacity-60" />
                </div>
              </Button>
            </div>

            {/* Features */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 border-t border-gray-700">
              <div className="text-center">
                <div className="text-gold text-2xl font-bold mb-1">16</div>
                <div className="text-sm text-gray-400">Top Players</div>
              </div>
              <div className="text-center">
                <div className="text-gold text-2xl font-bold mb-1">6</div>
                <div className="text-sm text-gray-400">Stats to Compare</div>
              </div>
              <div className="text-center">
                <div className="text-gold text-2xl font-bold mb-1">∞</div>
                <div className="text-sm text-gray-400">Rounds of Fun</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};