import { describe, expect, it } from "vitest";
import { getDefaultHomePath, getRequiredPermission } from "@/config/route-permissions";
import {
  can,
  canAccessDashboard,
  canAny,
  isCrewOnly,
} from "@/lib/auth/permissions";

describe("permission helpers", () => {
  const crewPerms = ["vehicles.view", "schedules.view"];
  const adminPerms = [
    "vehicles.view",
    "vehicles.create",
    "crews.view",
    "schedules.view",
    "schedules.create",
    "roles.view",
  ];

  it("checks single and multi permissions", () => {
    expect(can(crewPerms, "vehicles.view")).toBe(true);
    expect(can(crewPerms, "vehicles.create")).toBe(false);
    expect(canAny(crewPerms, ["crews.view", "schedules.view"])).toBe(true);
  });

  it("identifies dashboard access and crew-only role", () => {
    expect(canAccessDashboard(crewPerms)).toBe(false);
    expect(canAccessDashboard(adminPerms)).toBe(true);
    expect(isCrewOnly(crewPerms)).toBe(true);
    expect(isCrewOnly(adminPerms)).toBe(false);
  });

  it("resolves route permissions and default home paths", () => {
    expect(getRequiredPermission("/vehicles/new")).toBe("vehicles.create");
    expect(getRequiredPermission("/vehicles/12")).toBe("vehicles.view");
    expect(getRequiredPermission("/roles")).toBe("roles.view");
    expect(getDefaultHomePath(crewPerms)).toBe("/schedules/daily");
    expect(getDefaultHomePath(adminPerms)).toBe("/");
  });
});
