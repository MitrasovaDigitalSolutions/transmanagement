import { describe, expect, it } from "vitest";
import { computeRangeAvailability } from "@/features/public-schedules/utils/public-schedule-helpers";
import { bookingSchema } from "@/features/schedules/schemas/booking.schemas";
import {
  bookingToFormValues,
  buildBookingMutationPayload,
  buildBookingVehicleOptions,
  computeBookingPricing,
  countBookingDays,
  isBookingLockedByPaid,
} from "@/features/schedules/utils/booking-helpers";
import {
  buildDailyItemsFromBookings,
  expandBookingsToSchedules,
} from "@/features/schedules/utils/booking-schedule-adapter";
import { monthGridRange } from "@/utils/date";
import type {
  Booking,
  Crew,
  PublicScheduleItem,
  PublicVehicle,
  Vehicle,
} from "@/types/domain.types";

const sampleVehicles: Vehicle[] = [
  {
    id: 1,
    vehicle_type_id: 1,
    code: "BUS-01",
    name: "Mitra Bima",
    plate_number: "B 1111 AA",
    seat_capacity: 47,
    year: 2024,
    status: "active",
    notes: null,
    thumbnail_url: null,
    created_at: "",
    updated_at: "",
  },
  {
    id: 2,
    vehicle_type_id: 1,
    code: "BUS-02",
    name: "Mitra Arjuna",
    plate_number: "B 2222 BB",
    seat_capacity: 59,
    year: 2023,
    status: "active",
    notes: null,
    thumbnail_url: null,
    created_at: "",
    updated_at: "",
  },
];

const sampleCrews: Crew[] = [
  {
    id: 10,
    name: "Budi",
    nik: null,
    phone: "0811111111",
    sim_number: "SIM1",
    sim_type: "B2",
    sim_expires_at: "2028-01-01",
    address: null,
    status: "active",
    created_at: "",
    updated_at: "",
  },
  {
    id: 20,
    name: "Siti",
    nik: null,
    phone: "0822222222",
    sim_number: null,
    sim_type: null,
    sim_expires_at: null,
    address: null,
    status: "active",
    created_at: "",
    updated_at: "",
  },
];

const sampleBooking: Booking = {
  id: 7,
  booking_code: "BK-20261130-0007",
  customer_name: "Rina",
  customer_phone: "081211112222",
  customer_email: "rina@example.com",
  customer_address: "Jl. Contoh 1",
  marketing: { id: 10, name: "Budi" },
  start_date: "2026-11-30",
  end_date: "2026-12-02",
  departure_time: "08:00",
  destination: "Bandung",
  total_price: 5000000,
  dp_amount: 1000000,
  remaining_amount: 4000000,
  payment_status: "dp_paid",
  status: "confirmed",
  notes: "Trip keluarga",
  vehicles: [
    {
      id: 101,
      price: 5000000,
      dp_amount: 1000000,
      vehicle: {
        id: 1,
        code: "BUS-01",
        name: "Mitra Bima",
        plate_number: "B 1111 AA",
        thumbnail_url: null,
      },
      driver: { id: 10, name: "Budi" },
      kondektur: { id: 20, name: "Siti" },
    },
  ],
  schedules: [
    { id: 501, schedule_date: "2026-11-30", status: "booked" },
    { id: 502, schedule_date: "2026-12-01", status: "booked" },
    { id: 503, schedule_date: "2026-12-02", status: "booked" },
  ],
};

describe("bookingSchema", () => {
  const validBase = {
    customer_name: "Rina",
    customer_phone: "081211112222",
    customer_email: "",
    customer_address: "",
    marketing_id: "10",
    start_date: "2026-12-10",
    end_date: "2026-12-12",
    departure_time: "08:00",
    destination: "Bandung",
    pickup_point: "Balai Kota",
    passenger_count: "45",
    notes: "",
    facility_ids: [1, 2],
    vehicles: [
      {
        vehicle_id: "1",
        price: "5000000",
        dp_amount: "1000000",
        driver_id: "10",
        kondektur_id: "20",
      },
    ],
  };

  it("accepts a valid single-bus booking", () => {
    expect(bookingSchema.safeParse(validBase).success).toBe(true);
  });

  it("accepts empty customer_phone and empty dp_amount when required fields exist", () => {
    const optionalValues = {
      ...validBase,
      customer_phone: "",
      vehicles: [
        {
          vehicle_id: "1",
          price: "3500000",
          dp_amount: "",
          driver_id: "",
          kondektur_id: "",
        },
      ],
    };
    expect(bookingSchema.safeParse(optionalValues).success).toBe(true);
    const payload = buildBookingMutationPayload(optionalValues);
    expect(payload.customer_phone).toBe("-");
    expect(payload.vehicles[0]?.price).toBe(3500000);
    expect(payload.vehicles[0]?.dp_amount).toBe(0);
  });

  it("requires departure_time, destination, pickup_point, and per-armada price", () => {
    expect(
      bookingSchema.safeParse({ ...validBase, departure_time: "" }).success
    ).toBe(false);
    expect(
      bookingSchema.safeParse({ ...validBase, destination: "" }).success
    ).toBe(false);
    expect(
      bookingSchema.safeParse({ ...validBase, pickup_point: "" }).success
    ).toBe(false);
    expect(
      bookingSchema.safeParse({
        ...validBase,
        vehicles: [{ ...validBase.vehicles[0], price: "" }],
      }).success
    ).toBe(false);
  });

  it("rejects end_date earlier than start_date", () => {
    const res = bookingSchema.safeParse({
      ...validBase,
      end_date: "2026-12-09",
    });
    expect(res.success).toBe(false);
  });

  it("rejects per-armada dp_amount greater than per-armada price", () => {
    const res = bookingSchema.safeParse({
      ...validBase,
      vehicles: [
        {
          vehicle_id: "1",
          price: "5000000",
          dp_amount: "6000000",
          driver_id: "10",
          kondektur_id: "20",
        },
      ],
    });
    expect(res.success).toBe(false);
  });

  it("rejects duplicate vehicles in multi-bus booking", () => {
    const res = bookingSchema.safeParse({
      ...validBase,
      vehicles: [
        { vehicle_id: "1", price: "2500000", dp_amount: "0", driver_id: "", kondektur_id: "" },
        { vehicle_id: "1", price: "2500000", dp_amount: "0", driver_id: "", kondektur_id: "" },
      ],
    });
    expect(res.success).toBe(false);
  });

  it("rejects same crew assigned to two buses", () => {
    const res = bookingSchema.safeParse({
      ...validBase,
      vehicles: [
        { vehicle_id: "1", price: "2500000", dp_amount: "0", driver_id: "10", kondektur_id: "" },
        { vehicle_id: "2", price: "2500000", dp_amount: "0", driver_id: "10", kondektur_id: "" },
      ],
    });
    expect(res.success).toBe(false);
  });
});

describe("booking-helpers", () => {
  it("computes payment status and remaining amount accurately", () => {
    expect(computeBookingPricing(5000000, 0)).toEqual({
      remainingAmount: 5000000,
      paymentStatus: "unpaid",
    });
    expect(computeBookingPricing(5000000, 1500000)).toEqual({
      remainingAmount: 3500000,
      paymentStatus: "dp_paid",
    });
    expect(computeBookingPricing(5000000, 5000000)).toEqual({
      remainingAmount: 0,
      paymentStatus: "paid",
    });
    expect(computeBookingPricing(5000000, 1000000, 4000000)).toEqual({
      remainingAmount: 0,
      paymentStatus: "paid",
    });
  });

  it("counts inclusive booking days and round-trips payload", () => {
    expect(countBookingDays("2026-12-10", "2026-12-12")).toBe(3);
    const formValues = bookingToFormValues(sampleBooking, null, "2026-12-10");
    const payload = buildBookingMutationPayload(formValues);
    expect(payload.vehicles).toEqual([
      {
        vehicle_id: 1,
        price: 5000000,
        dp_amount: 1000000,
        driver_id: 10,
        kondektur_id: 20,
      },
    ]);
  });

  it("moves booked vehicles to bottom as disabled with badge for overlapping dates", () => {
    const options = buildBookingVehicleOptions({
      vehicles: sampleVehicles,
      confirmedBookings: [sampleBooking],
      startDate: "2026-12-01",
      endDate: "2026-12-02",
    });

    expect(options).toHaveLength(2);
    expect(options[0]?.value).toBe("2");
    expect(options[0]?.disabled).toBeUndefined();
    expect(options[1]?.value).toBe("1");
    expect(options[1]?.disabled).toBe(true);
    expect(options[1]?.badge).toBe("Terbooking");
    expect(options[1]?.description).toContain("Sudah dibooking");
  });
});

describe("booking-schedule-adapter", () => {
  it("expands cross-month bookings cleanly within the requested month range", () => {
    const expanded = expandBookingsToSchedules({
      bookings: [
        sampleBooking,
        { ...sampleBooking, id: 8, status: "cancelled" },
      ],
      vehicles: sampleVehicles,
      crews: sampleCrews,
      fromYmd: "2026-12-01",
      toYmd: "2026-12-31",
    });

    expect(expanded).toHaveLength(2);
    expect(expanded.map((s) => s.schedule_date)).toEqual([
      "2026-12-01",
      "2026-12-02",
    ]);
    expect(expanded[0]?.status).toBe("booked");
    expect(expanded[0]?.bookingDetail?.customer_name).toBe("Rina");
  });

  it("assigns unique schedule IDs for multi-bus multi-day bookings", () => {
    const multiBusBooking: Booking = {
      ...sampleBooking,
      vehicles: [
        sampleBooking.vehicles[0],
        {
          id: 102,
          vehicle: {
            id: 2,
            code: "BUS-02",
            name: "Mitra Arjuna",
            plate_number: "B 2222 BB",
            thumbnail_url: null,
          },
          driver: null,
          kondektur: null,
        },
      ],
    };

    const expanded = expandBookingsToSchedules({
      bookings: [multiBusBooking],
      vehicles: sampleVehicles,
      crews: sampleCrews,
      fromYmd: "2026-12-01",
      toYmd: "2026-12-31",
    });

    expect(expanded).toHaveLength(4);
    const ids = new Set(expanded.map((s) => s.id));
    expect(ids.size).toBe(4);
  });

  it("includes trailing next-month days in December calendar grid range", () => {
    const grid = monthGridRange("2026-12");
    expect(grid).toEqual({ from: "2026-11-30", to: "2027-01-03" });

    const newYearBooking: Booking = {
      ...sampleBooking,
      id: 9,
      start_date: "2026-12-31",
      end_date: "2027-01-01",
    };
    const expanded = expandBookingsToSchedules({
      bookings: [newYearBooking],
      vehicles: sampleVehicles,
      crews: sampleCrews,
      fromYmd: grid.from,
      toYmd: grid.to,
    });
    expect(expanded.map((s) => s.schedule_date)).toEqual([
      "2026-12-31",
      "2027-01-01",
    ]);
  });

  it("builds daily items separating booked and ready vehicles", () => {
    const daily = buildDailyItemsFromBookings({
      bookings: [sampleBooking],
      vehicles: sampleVehicles,
      crews: sampleCrews,
      dateYmd: "2026-12-01",
    });

    expect(daily.meta).toEqual({
      date: "2026-12-01",
      total: 2,
      ready: 1,
      recorded: 1,
    });
    expect(daily.data[0]?.status).toBe("booked");
    expect(daily.data[1]?.status).toBe("ready");
  });
});

describe("public schedule booked status compatibility", () => {
  it("marks vehicles with status booked as unavailable and hasBooked=true", () => {
    const publicVehicles: PublicVehicle[] = [
      {
        id: 1,
        code: "BUS-01",
        name: "Mitra Bima",
        plate_number: "B 1111 AA",
        seat_capacity: 47,
        year: 2024,
        vehicle_type: { id: 1, name: "Big Bus" },
        thumbnail_url: null,
      },
    ];
    const publicSchedules: PublicScheduleItem[] = [
      {
        id: 502,
        schedule_date: "2026-12-01",
        departure_time: "08:00",
        destination: "Bandung",
        status: "booked",
        vehicle: publicVehicles[0],
      },
    ];

    const result = computeRangeAvailability(
      publicVehicles,
      publicSchedules,
      "2026-12-01",
      "2026-12-02"
    );
    expect(result.available).toHaveLength(0);
    expect(result.unavailable).toHaveLength(1);
    expect(result.unavailable[0]?.hasBooked).toBe(true);
  });

  it("locks editing/cancellation only when booking has pricing and is fully paid", () => {
    expect(
      isBookingLockedByPaid({
        total_price: 5_000_000,
        dp_amount: 1_000_000,
        settlement_amount: 4_000_000,
        payment_status: "paid",
      })
    ).toBe(true);
    expect(
      isBookingLockedByPaid({
        total_price: 5_000_000,
        dp_amount: 1_000_000,
        settlement_amount: 0,
        payment_status: "dp_paid",
      })
    ).toBe(false);
    expect(
      isBookingLockedByPaid({
        total_price: 0,
        dp_amount: 0,
        settlement_amount: 0,
        payment_status: "paid",
      })
    ).toBe(false);
  });
});
