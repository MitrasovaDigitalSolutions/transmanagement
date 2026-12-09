"use client";

import { InputOption, type OptionItem } from "@/components/ui/input-option";

interface BookingDesktopFiltersProps {
  status: string;
  onStatusChange: (val: string) => void;
  statusOptions: OptionItem[];
  vehicleId: string;
  onVehicleChange: (val: string) => void;
  vehicleOptions: OptionItem[];
  marketingId: string;
  onMarketingChange: (val: string) => void;
  marketingOptions: OptionItem[];
  sortKey: string;
  onSortChange: (val: string) => void;
  sortOptions: OptionItem[];
}

export function BookingDesktopFilters({
  status,
  onStatusChange,
  statusOptions,
  vehicleId,
  onVehicleChange,
  vehicleOptions,
  marketingId,
  onMarketingChange,
  marketingOptions,
  sortKey,
  onSortChange,
  sortOptions,
}: BookingDesktopFiltersProps): React.JSX.Element {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="w-36">
        <InputOption
          size="sm"
          searchable={false}
          value={status}
          options={statusOptions}
          onValueChange={onStatusChange}
        />
      </div>
      <div className="w-40">
        <InputOption
          size="sm"
          value={vehicleId}
          options={vehicleOptions}
          placeholder="Semua Armada"
          onValueChange={onVehicleChange}
        />
      </div>
      <div className="w-40">
        <InputOption
          size="sm"
          value={marketingId}
          options={marketingOptions}
          placeholder="Semua Marketing"
          onValueChange={onMarketingChange}
        />
      </div>
      <div className="w-36">
        <InputOption
          size="sm"
          searchable={false}
          value={sortKey}
          options={sortOptions}
          onValueChange={onSortChange}
        />
      </div>
    </div>
  );
}
