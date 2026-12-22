import React from 'react';
import {
  BookOpen,
  CircleDot,
  Coins,
  Compass,
  Gem,
  KeyRound,
  Mail,
  Map as MapIcon,
  Sparkles,
  Sun,
} from 'lucide-react';
import { ItemIconId } from '../adventure/types';

interface ItemIconProps {
  icon: ItemIconId;
  className?: string;
}

export const ItemIcon: React.FC<ItemIconProps> = ({ icon, className = 'w-6 h-6' }) => {
  switch (icon) {
    case 'compass': return <Compass className={`${className} text-[#E5B44B]`} />;
    case 'map_a': return <MapIcon className={`${className} text-[#C89C62]`} />;
    case 'map_b': return <MapIcon className={`${className} text-[#DC8B4B]`} />;
    case 'key': return <KeyRound className={`${className} text-[#D3A055]`} />;
    case 'emerald': return <Gem className={`${className} text-[#4FD19B]`} />;
    case 'gate_key': return <KeyRound className={`${className} text-[#5EF0AE]`} />;
    case 'diary': return <BookOpen className={`${className} text-[#D9A76A]`} />;
    case 'crystal': return <Gem className={`${className} text-[#56CBE3]`} />;
    case 'coin': return <Coins className={`${className} text-[#F6CF6B]`} />;
    case 'ring': return <CircleDot className={`${className} text-[#E6BE73]`} />;
    case 'sundial': return <Sun className={`${className} text-[#F0A453]`} />;
    case 'star_stone': return <Sparkles className={`${className} text-[#B6D8FA]`} />;
    case 'starlight_relic': return <Sparkles className={`${className} text-[#FFE17A]`} />;
    case 'letter': return <Mail className={`${className} text-[#EAD4AA]`} />;
  }
};
