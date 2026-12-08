"use client";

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
  return (
    <div className="space-y-2.5 rounded-xl border border-border/80 bg-muted/20 p-3">
      <p className="text-xs font-bold tracking-wide text-foreground uppercase">
        Customer & Marketing
      </p>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        <FormInput<BookingFormValues>
          name="customer_name"
          label="Nama Customer"
          placeholder="Contoh: PT Maju Jaya / Rina"
          maxLength={100}
          required
        />
        <FormInput<BookingFormValues>
          name="customer_phone"
          label="No. Telepon / WA (Opsional)"
          placeholder="Contoh: 081211112222"
          inputMode="tel"
          maxLength={30}
        />
      </div>

      <FormInputOption<BookingFormValues>
        name="marketing_id"
        label="Marketing"
        placeholder="Pilih marketing..."
        searchPlaceholder="Cari nama crew..."
        options={marketingOptions}
        required
      />

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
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
          placeholder="Alamat / titik jemput"
        />
      </div>
    </div>
  );
}
