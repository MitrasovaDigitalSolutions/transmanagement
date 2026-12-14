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
  return `https://wa.me/${digits}`;
}

/** Compact customer contact, WA shortcut, and marketing PIC card. */
export function BookingDetailCustomerCard({
  booking,
}: BookingDetailCustomerCardProps): React.JSX.Element {
  const phone = booking.customer_phone.trim();
  const hasPhone = Boolean(phone && phone !== "-");
  const waHref = hasPhone ? toWhatsappHref(phone) : null;

  return (
    <SectionCard title="Pemesan & Marketing" icon={User} className="p-3 sm:p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="min-w-0 truncate text-xs font-bold text-foreground">
          {booking.customer_name}
        </p>
        {hasPhone ? (
          <div className="flex shrink-0 items-center gap-1.5">
            <a
              href={`tel:${phone}`}
              className="inline-flex h-7 items-center gap-1 rounded-lg border border-border bg-background px-2 text-[11px] font-semibold text-foreground transition-colors hover:bg-muted"
            >
              <Phone className="size-3 text-primary" />
              <span>{phone}</span>
            </a>
            {waHref ? (
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-7 items-center gap-1 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2 text-[11px] font-semibold text-emerald-700 transition-colors hover:bg-emerald-500/20 dark:text-emerald-300"
              >
                <MessageCircle className="size-3" />
                <span>WA</span>
              </a>
            ) : null}
          </div>
        ) : null}
      </div>

      {booking.marketing || booking.customer_email || booking.customer_address ? (
        <div className="space-y-1.5 border-t border-border/60 pt-2">
          {booking.marketing ? (
            <InfoRow
              icon={UserCheck}
              label="PIC Marketing"
              value={booking.marketing.name}
            />
          ) : null}
          {booking.customer_email ? (
            <InfoRow icon={Mail} label="Email" value={booking.customer_email} />
          ) : null}
          {booking.customer_address ? (
            <InfoRow icon={MapPin} label="Alamat" value={booking.customer_address} />
          ) : null}
        </div>
      ) : null}
    </SectionCard>
  );
}
