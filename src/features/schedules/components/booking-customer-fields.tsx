"use client";

import { ChevronDown, ChevronUp, UserRound } from "lucide-react";
import { useState } from "react";
import { useFormContext, useWatch } from "react-hook-form";
import { FormInput } from "@/components/forms/form-input";
import { FormInputOption } from "@/components/forms/form-input-option";
import type { OptionItem } from "@/components/ui/input-option";
import type { BookingFormValues } from "@/features/schedules/schemas/booking.schemas";

interface BookingCustomerFieldsProps {
  marketingOptions: OptionItem[];
}

export function BookingCustomerFields({
  marketingOptions,
}: BookingCustomerFieldsProps): React.JSX.Element {
  const { control } = useFormContext<BookingFormValues>();
  const emailVal = useWatch({ control, name: "customer_email" });
  const addressVal = useWatch({ control, name: "customer_address" });
  const [showExtra, setShowExtra] = useState(
    () => Boolean(emailVal || addressVal)
  );

  const isExpanded = showExtra || Boolean(emailVal || addressVal);

  return (
    <section className="space-y-3 rounded-2xl border border-border bg-card p-3.5 shadow-2xs">
      <div className="flex items-center gap-2">
        <span className="flex size-6 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-[11px] font-extrabold text-primary">
          3
        </span>
        <div>
          <h3 className="flex items-center gap-1.5 text-xs font-extrabold text-foreground">
            <UserRound className="size-3.5 text-primary" />
            <span>Customer & Marketing</span>
          </h3>
          <p className="text-[11px] text-muted-foreground">
            Isi nama pemesan dan marketing penanggung jawab.
          </p>
        </div>
      </div>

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
          placeholder="Pilih marketing..."
          searchPlaceholder="Cari nama crew..."
          options={marketingOptions}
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
        onClick={() => {
          setShowExtra((prev) => !prev);
        }}
        className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary hover:underline"
      >
        {isExpanded ? (
          <>
            <ChevronUp className="size-3.5" />
            <span>Sembunyikan email & alamat</span>
          </>
        ) : (
          <>
            <ChevronDown className="size-3.5" />
            <span>Tambah email & alamat customer (opsional)</span>
          </>
        )}
      </button>

      {isExpanded ? (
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
    </section>
  );
}
