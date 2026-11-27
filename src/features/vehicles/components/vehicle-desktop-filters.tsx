"use client";

import { InputOption, type OptionItem } from "@/components/ui/input-option";

interface VehicleDesktopFiltersProps {
  statusValue: string;
  onStatusChange: (val: string) => void;
  statusOptions: OptionItem[];
  typeValue: string;
  onTypeChange: (val: string) => void;
  typeOptions: OptionItem[];
  canFilterType: boolean;
}

export function VehicleDesktopFilters({
  statusValue,
  onStatusChange,
  statusOptions,
  typeValue,
  onTypeChange,
  typeOptions,
  canFilterType,
}: VehicleDesktopFiltersProps): React.JSX.Element {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="w-36">
        <InputOption
          size="sm"
          searchable={false}
          value={statusValue}
          options={statusOptions}
          onValueChange={onStatusChange}
        />
      </div>
      {canFilterType ? (
        <div className="w-44">
          <InputOption
            size="sm"
            searchable={false}
            value={typeValue}
            options={typeOptions}
            onValueChange={onTypeChange}
          />
        </div>
      ) : null}
    </div>
  );
}
