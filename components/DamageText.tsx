import React from 'react';
import { DamageNumber } from '../types';

interface Props {
  numbers: DamageNumber[];
}

export const DamageText: React.FC<Props> = ({ numbers }) => {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-50">
      {numbers.map((n) => (
        <div
          key={n.id}
          className={`absolute damage-number font-bold text-2xl drop-shadow-md ${n.isCrit ? 'text-4xl' : ''}`}
          style={{
            left: `${n.x}%`,
            top: `${n.y}%`,
            color: n.color
          }}
        >
          {n.value}
          {n.isCrit && "!"}
        </div>
      ))}
    </div>
  );
};