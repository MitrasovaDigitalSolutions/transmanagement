"use client";

import { Mail, MapPin, MessageCircle, Phone, User, UserCheck } from "lucide-react";
import { InfoRow } from "@/components/ui/info-row";
import { SectionCard } from "@/components/ui/section-card";
import type { Booking } from "@/types/domain.types";

interface BookingDetailCustomerCardProps {
  booking: Booking;
}

function toWhatsappHref(phone: string): string | null {
  const digits = phone.replace(/\D/g, "");
  if (digits.length < 8) return null;
  if (digits.startsWith("0")) return `https://wa.me/62${digits.slice(1)}`;
  if (digits.startsWith("62")) return `https://wa.me/${digits}`;
  return `https://wa.me/${digits}`;
}

export function BookingDetailCustomerCard({
  booking,
}: BookingDetailCustomerCardProps): React.JSX.Element {
  const phone = booking.customer_phone.trim();
  const hasPhone = Boolean(phone && phone !== "-");
  const waHref = hasPhone && phone ? toWhatsappHref(phone) : null;

  return (
    <SectionCard title="Pemesan & Marketing" icon={User}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <InfoRow
          icon={User}
          label="Nama Pemesan"
          value={booking.customer_name}
          className="min-w-0 flex-1"
        />
        {hasPhone && phone ? (
          <div className="flex shrink-0 items-center gap-1.5">
            <a
              href={`tel:${phone}`}
              className="inline-flex h-8 items-center gap-1 rounded-xl border border-border bg-background px-2.5 text-[11px] font-semibold text-foreground transition-colors hover:bg-muted"
            >
              <Phone className="size-3 text-primary" />
              <span>{phone}</span>
            </a>
            {waHref ? (
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-8 items-center gap-1 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-2.5 text-[11px] font-semibold text-emerald-700 transition-colors hover:bg-emerald-500/20 dark:text-emerald-300"
              >
                <MessageCircle className="size-3" />
                <span>WA</span>
              </a>
            ) : null}
          </div>
        ) : null}
      </div>

      {booking.customer_email ? (
        <InfoRow icon={Mail} label="Email" value={booking.customer_email} />
      ) : null}

      {booking.customer_address ? (
        <InfoRow icon={MapPin} label="Alamat" value={booking.customer_address} />
      ) : null}

      {booking.marketing ? (
        <InfoRow
          icon={UserCheck}
          label="PIC Marketing"
          value={booking.marketing.name}
        />
      ) : null}
    </SectionCard>
  );
}
