'use client';

import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';

interface DistrictSelectorProps {
  value?: string;
  onChange?: (district: string) => void;
}

const DISTRICTS = [
  { id: 'all', name: 'All Districts', count: 6 },
  { id: 'manhattan', name: 'Manhattan', count: 3 },
  { id: 'brooklyn', name: 'Brooklyn', count: 1 },
  { id: 'queens', name: 'Queens', count: 1 },
  { id: 'staten-island', name: 'Staten Island', count: 1 },
];

export default function DistrictSelector({
  value = 'all',
  onChange,
}: DistrictSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);

  const selectedDistrict = DISTRICTS.find((d) => d.id === value);

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="
          glass-panel px-4 py-2 rounded-lg
          flex items-center gap-2
          text-sm text-white hover:bg-white/8
          transition-colors duration-200
          w-full sm:w-auto
        "
      >
        <span className="hidden sm:inline">{selectedDistrict?.name}</span>
        <span className="sm:hidden">{selectedDistrict?.name?.split(' ')[0]}</span>
        <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute top-full mt-2 z-50 glass-panel rounded-lg border border-white/10 w-full sm:w-56 shadow-xl animate-in fade-in slide-in-from-top-2">
          <div className="p-1">
            {DISTRICTS.map((district) => (
              <button
                key={district.id}
                onClick={() => {
                  onChange?.(district.id);
                  setIsOpen(false);
                }}
                className={`
                  w-full px-3 py-2 text-left rounded-md text-sm
                  transition-colors duration-200 flex items-center justify-between
                  ${
                    value === district.id
                      ? 'bg-white/15 text-white'
                      : 'text-gray-300 hover:bg-white/5 hover:text-white'
                  }
                `}
              >
                <span>{district.name}</span>
                <span className="text-xs text-gray-400">({district.count})</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
