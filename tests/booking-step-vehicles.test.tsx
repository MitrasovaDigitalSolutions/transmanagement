import { fireEvent, render, screen } from "@testing-library/react";
import { FormProvider, useForm } from "react-hook-form";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { BookingStepVehicles } from "@/features/schedules/components/booking-step-vehicles";
import type { BookingFormValues } from "@/features/schedules/schemas/booking.schemas";
import type { VehicleRangeAvailability } from "@/features/schedules/utils/booking-availability";
import type { Vehicle } from "@/types/domain.types";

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

    const trigger = screen.getByRole("button", { name: /Pilih Armada/i });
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
});
