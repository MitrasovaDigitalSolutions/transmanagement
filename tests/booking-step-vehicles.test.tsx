import { fireEvent, render, screen } from "@testing-library/react";
import { FormProvider, useForm } from "react-hook-form";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { BookingCloseConfirmDialog } from "@/features/schedules/components/booking-close-confirm-dialog";
import { BookingDetailFooter } from "@/features/schedules/components/booking-detail-footer";
import { BookingStepReview } from "@/features/schedules/components/booking-step-review";
import { BookingStepVehicles } from "@/features/schedules/components/booking-step-vehicles";
import type { BookingFormValues } from "@/features/schedules/schemas/booking.schemas";
import type { VehicleRangeAvailability } from "@/features/schedules/utils/booking-availability";
import type { Booking, Vehicle } from "@/types/domain.types";

beforeAll(() => {
  if (typeof globalThis.ResizeObserver === "undefined") {
    globalThis.ResizeObserver = class ResizeObserver {
      observe(): void {
        /* noop */
      }
      unobserve(): void {
        /* noop */
      }
      disconnect(): void {
        /* noop */
      }
    };
  }
});

function makeVehicle(id: number, name: string, plate: string): Vehicle {
  return {
    id,
    vehicle_type_id: 1,
    code: `BUS-0${id}`,
    name,
    plate_number: plate,
    seat_capacity: 47,
    year: 2024,
    status: "active",
    vehicle_type: { id: 1, name: "Big Bus", description: null },
    thumbnail_url: null,
    photos: [],
    notes: null,
    attachments: [],
    created_at: "",
    updated_at: "",
  };
}

function Harness({ availability }: { availability: VehicleRangeAvailability[] }): React.JSX.Element {
  const methods = useForm<BookingFormValues>({
    defaultValues: {
      customer_name: "",
      customer_phone: "",
      customer_email: "",
      customer_address: "",
      destination: "Malang",
      pickup_point: "Solo",
      start_date: "2026-12-20",
      end_date: "2026-12-20",
      departure_time: "07:00",
      passenger_count: "",
      marketing_id: "",
      facility_ids: [],
      notes: "",
      vehicles: [
        { vehicle_id: "", price: "", dp_amount: "", driver_id: "", kondektur_id: "" },
      ],
    },
  });

  return (
    <FormProvider {...methods}>
      <BookingStepVehicles
        vehicles={availability.map((a) => a.vehicle)}
        availability={availability}
        driverOptions={[]}
        kondekturOptions={[]}
        canCreateCrew={false}
        onCreateCrew={vi.fn(() => Promise.resolve())}
      />
    </FormProvider>
  );
}

describe("BookingStepVehicles InputOption selector", () => {
  it("lists available buses first and places booked buses disabled at the bottom", () => {
    const vReady = makeVehicle(1, "Bima SHD", "AD 1001 AA");
    const vReadyTwo = makeVehicle(3, "Arjuna HDD", "AD 3003 CC");
    const vBooked = makeVehicle(2, "Sadewa JB3", "AD 2002 BB");

    render(
      <Harness
        availability={[
          { vehicle: vReady, available: true, conflictDateLabel: null },
          { vehicle: vReadyTwo, available: true, conflictDateLabel: null },
          { vehicle: vBooked, available: false, conflictDateLabel: "20 Des" },
        ]}
      />
    );

    const trigger = screen.getByRole("button", {
      name: /^Armada/i,
    });
    fireEvent.click(trigger);

    const options = screen.getAllByRole("option");
    expect(options).toHaveLength(3);
    expect(options[0]).toHaveTextContent("Bima SHD");
    expect(options[0]).toHaveTextContent("Tersedia");
    expect(options[0]).not.toBeDisabled();

    expect(options[2]).toHaveTextContent("Sadewa JB3");
    expect(options[2]).toHaveTextContent("Terbooking");
    expect(options[2]).toHaveTextContent("Sudah dibooking · 20 Des");
    expect(options[2]).toBeDisabled();

    fireEvent.click(options[2]);
    expect(screen.getByText("Pilih armada yang tersedia...")).toBeInTheDocument();

    fireEvent.click(options[0]);
    expect(screen.getAllByText("Bima SHD").length).toBeGreaterThan(0);

    fireEvent.click(screen.getByRole("button", { name: /Tambah Armada/i }));
    const titles = screen.getAllByText(/^(Armada #2|Bima SHD)$/);
    expect(titles[0]).toHaveTextContent("Armada #2");
    expect(titles[1]).toHaveTextContent("Bima SHD");
  });

  it("hides edit & cancel on paid booking footer and links payment summary edit to step 2", () => {
    const vReady = makeVehicle(1, "Bima SHD", "AD 1001 AA");
    const paidBooking: Booking = {
      id: 10,
      booking_code: "BK-20261220-0010",
      customer_name: "Budi",
      customer_phone: "08123456789",
      customer_email: null,
      customer_address: null,
      marketing: { id: 1, name: "Mkt" },
      start_date: "2026-12-20",
      end_date: "2026-12-20",
      departure_time: "07:00",
      destination: "Malang",
      pickup_point: "Solo",
      passenger_count: 40,
      total_price: 5_000_000,
      dp_amount: 1_000_000,
      settlement_amount: 4_000_000,
      remaining_amount: 0,
      payment_status: "paid",
      status: "confirmed",
      notes: null,
      vehicles: [],
      schedules: [],
    };

    render(
      <BookingDetailFooter
        booking={paidBooking}
        vehicle={vReady}
        canUpdate
        canDelete
        onClose={vi.fn()}
        onEdit={vi.fn()}
        onRequestSettle={vi.fn()}
        onRequestCancel={vi.fn()}
      />
    );

    expect(screen.queryByRole("button", { name: /Edit Booking/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Tandai Lunas/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /Kwitansi/i })).not.toBeInTheDocument();
    expect(screen.getByText("Booking Lunas")).toBeInTheDocument();

    const jumpSpy = vi.fn();
    render(
      <BookingStepReview
        values={{
          customer_name: "Budi",
          customer_phone: "08123",
          customer_email: "",
          customer_address: "",
          destination: "Malang",
          pickup_point: "Solo",
          start_date: "2026-12-20",
          end_date: "2026-12-20",
          departure_time: "07:00",
          passenger_count: "40",
          marketing_id: "1",
          facility_ids: [],
          notes: "",
          vehicles: [
            {
              vehicle_id: "1",
              price: "5000000",
              dp_amount: "1000000",
              driver_id: "",
              kondektur_id: "",
            },
          ],
        }}
        vehicles={[vReady]}
        crews={[]}
        facilities={[]}
        isEdit
        canCancel
        onJumpToStep={jumpSpy}
      />
    );

    const editButtons = screen.getAllByRole("button", { name: /Ubah/i });
    expect(editButtons).toHaveLength(4);
    fireEvent.click(editButtons[3]);
    expect(jumpSpy).toHaveBeenCalledWith(1);
  });

  it("renders unsaved booking close confirmation choices cleanly", () => {
    const onContinue = vi.fn();
    const onKeepDraft = vi.fn();
    const onDiscard = vi.fn();

    render(
      <BookingCloseConfirmDialog
        open
        onOpenChange={vi.fn()}
        onContinueEditing={onContinue}
        onCloseKeepDraft={onKeepDraft}
        onDiscardDraftAndClose={onDiscard}
      />
    );

    expect(screen.getByText("Data Booking Belum Disimpan")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Lanjut Isi Form" }));
    expect(onContinue).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole("button", { name: "Simpan Draft & Tutup" }));
    expect(onKeepDraft).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole("button", { name: "Buang Draft" }));
    expect(onDiscard).toHaveBeenCalledTimes(1);
  });
});
