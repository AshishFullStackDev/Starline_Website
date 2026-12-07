import React from 'react';
import {
  GraduationCap,
  Hotel,
  Sprout,
  Compass,
  Globe,
  Gamepad2,
  Trophy,
  Brain,
  Mountain,
  Cpu,
  Sparkles,
  QrCode,
  Users
} from 'lucide-react';

interface CategoryIconProps {
  iconName: string;
  className?: string;
}

export function CategoryIcon({ iconName, className = 'w-6 h-6' }: CategoryIconProps) {
  switch (iconName) {
    case 'GraduationCap':
      return <GraduationCap className={className} />;
    case 'Hotel':
      return <Hotel className={className} />;
    case 'Sprout':
      return <Sprout className={className} />;
    case 'Compass':
      return <Compass className={className} />;
    case 'Globe':
      return <Globe className={className} />;
    case 'Gamepad2':
      return <Gamepad2 className={className} />;
    case 'Trophy':
      return <Trophy className={className} />;
    case 'Brain':
      return <Brain className={className} />;
    case 'Mountain':
      return <Mountain className={className} />;
    case 'Cpu':
      return <Cpu className={className} />;
    case 'QrCode':
      return <QrCode className={className} />;
    case 'Users':
      return <Users className={className} />;
    default:
      return <Sparkles className={className} />;
  }
}
