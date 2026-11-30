"use client";

import { ChoiceChip } from "@solid-connect/ui/choice-chip";
import { RegionEnumExtend } from "@/types/university";

const REGIONS = [
  { value: RegionEnumExtend.ALL, label: "전체" },
  { value: RegionEnumExtend.AMERICAS, label: "미주권" },
  { value: RegionEnumExtend.EUROPE, label: "유럽권" },
  { value: RegionEnumExtend.ASIA, label: "아시아권" },
  { value: RegionEnumExtend.CHINA, label: "중국권" },
] as const;

interface RegionFilterProps {
  selectedRegions: RegionEnumExtend[];
  onRegionChange: (region: RegionEnumExtend) => void;
}

const RegionFilter = ({ selectedRegions, onRegionChange }: RegionFilterProps) => {
  return (
    <div className="mb-4 flex gap-2 overflow-x-auto pb-1 md:flex-wrap md:overflow-visible xl:flex-col">
      {REGIONS.map(({ value, label }) => {
        const isSelected = selectedRegions.includes(value);

        return (
          <ChoiceChip
            key={value}
            selected={isSelected}
            tone="strong"
            onClick={() => onRegionChange(value)}
            className={isSelected ? "text-primary typo-medium-4" : "typo-medium-4"}
          >
            {label}
          </ChoiceChip>
        );
      })}
    </div>
  );
};

export default RegionFilter;
