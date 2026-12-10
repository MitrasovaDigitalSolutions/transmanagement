"use client";

import { Check, ChevronDown, ChevronUp, FileText, Sparkles, UserRound } from "lucide-react";
import { useState } from "react";
import { useFormContext, useWatch } from "react-hook-form";
import { FormInput } from "@/components/forms/form-input";
import { FormInputOption } from "@/components/forms/form-input-option";
import { FormTextarea } from "@/components/forms/form-textarea";
import type { OptionItem } from "@/components/ui/input-option";
import { SectionCard } from "@/components/ui/section-card";
import type { BookingFormValues } from "@/features/schedules/schemas/booking.schemas";
import { cn } from "@/lib/utils";
import type { Facility } from "@/types/domain.types";

interface BookingStepCustomerProps {
  marketingOptions: OptionItem[];
  facilities: Facility[];
  canCreateCrew: boolean;
  onCreateMarketing: (name: string) => Promise<void>;
}

function renderFacilityChips(
  facilities: Facility[],
  selectedIds: number[],
  onToggle: (id: number) => void
): React.JSX.Element {
  return (
    <SectionCard title="Fasilitas Tambahan (Opsional)" icon={Sparkles}>
      <div className="flex flex-wrap gap-1.5">
        {facilities.map((facility) => {
          const active = selectedIds.includes(facility.id);
          return (
            <button
              key={facility.id}
              type="button"
              aria-pressed={active}
              onClick={() => { onToggle(facility.id); }}
              className={cn(
                "inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-[11px] font-semibold transition-colors",
                active
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border bg-muted/30 text-muted-foreground hover:border-primary/40 hover:text-foreground"
              )}
            >
              {active ? <Check className="size-3" /> : null}
              <span>{facility.name}</span>
            </button>
          );
        })}
      </div>
    </SectionCard>
  );
}

export function BookingStepCustomer({
  marketingOptions,
  facilities,
  canCreateCrew,
  onCreateMarketing,
}: BookingStepCustomerProps): React.JSX.Element {
  const { control, setValue } = useFormContext<BookingFormValues>();
  const emailVal = useWatch({ control, name: "customer_email" });
  const addressVal = useWatch({ control, name: "customer_address" });
  const notesVal = useWatch({ control, name: "notes" });
  const selectedFacilityIds = useWatch({ control, name: "facility_ids" });

  const [showContactExtra, setShowContactExtra] = useState(
    () => Boolean(emailVal || addressVal)
  );
  const [showNotes, setShowNotes] = useState(() => Boolean(notesVal));

  const isContactExtraOpen = showContactExtra || Boolean(emailVal || addressVal);
  const isNotesOpen = showNotes || Boolean(notesVal);

  const toggleFacility = (id: number): void => {
    const exists = selectedFacilityIds.includes(id);
    const next = exists
      ? selectedFacilityIds.filter((item) => item !== id)
      : [...selectedFacilityIds, id];
    setValue("facility_ids", next, { shouldValidate: true });
  };

  return (
    <div className="space-y-3">
      <SectionCard
        title="Data Pemesan & Marketing"
        subtitle="Nama customer dan marketing wajib diisi."
        icon={UserRound}
      >
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <FormInput<BookingFormValues>
            name="customer_name"
            label="Nama Customer"
            placeholder="Contoh: PT Maju Jaya / Rina"
            maxLength={100}
            required
          />
          <FormInputOption<BookingFormValues>
            name="marketing_id"
            label="Marketing"
            placeholder="Pilih atau ketik marketing..."
            searchPlaceholder="Ketik nama marketing..."
            searchable
            options={marketingOptions}
            onCreateOption={canCreateCrew ? onCreateMarketing : undefined}
            createLabel={(q) => `Tambah marketing "${q}"`}
            required
          />
        </div>

        <FormInput<BookingFormValues>
          name="customer_phone"
          label="No. Telepon / WA (Opsional)"
          placeholder="Contoh: 081211112222"
          inputMode="tel"
          maxLength={30}
        />

        <button
          type="button"
          onClick={() => { setShowContactExtra((prev) => !prev); }}
          className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary hover:underline"
        >
          {isContactExtraOpen ? <ChevronUp className="size-3.5" /> : <ChevronDown className="size-3.5" />}
          <span>
            {isContactExtraOpen
              ? "Sembunyikan email & alamat"
              : "Tambah email & alamat customer (opsional)"}
          </span>
        </button>

        {isContactExtraOpen ? (
          <div className="grid grid-cols-1 gap-2.5 border-t border-border/60 pt-2.5 sm:grid-cols-2">
            <FormInput<BookingFormValues>
              name="customer_email"
              label="Email (Opsional)"
              placeholder="contoh@email.com"
              type="email"
              maxLength={100}
            />
            <FormInput<BookingFormValues>
              name="customer_address"
              label="Alamat (Opsional)"
              placeholder="Alamat domisili customer"
            />
          </div>
        ) : null}
      </SectionCard>

      {facilities.length > 0 ? renderFacilityChips(facilities, selectedFacilityIds, toggleFacility) : null}

      <SectionCard title="Catatan Tambahan" icon={FileText}>
        {!isNotesOpen ? (
          <button
            type="button"
            onClick={() => { setShowNotes(true); }}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary hover:underline"
          >
            <ChevronDown className="size-3.5" />
            <span>Tambah catatan perjalanan (opsional)</span>
          </button>
        ) : (
          <FormTextarea<BookingFormValues>
            name="notes"
            label="Catatan (Opsional)"
            placeholder="Catatan rute, jam standby, request khusus, dll."
            rows={2}
          />
        )}
      </SectionCard>
    </div>
  );
}
