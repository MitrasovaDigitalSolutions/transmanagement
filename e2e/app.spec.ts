import { expect, test } from "@playwright/test";

const SUPERADMIN_EMAIL = process.env.E2E_SUPERADMIN_EMAIL;
const SUPERADMIN_PASSWORD = process.env.E2E_SUPERADMIN_PASSWORD;
const ADMIN_EMAIL = process.env.E2E_ADMIN_EMAIL;
const ADMIN_PASSWORD = process.env.E2E_ADMIN_PASSWORD;
const CREW_EMAIL = process.env.E2E_CREW_EMAIL;
const CREW_PASSWORD = process.env.E2E_CREW_PASSWORD;

test.describe("TransManagement E2E Flows", () => {
  test("1. Login page renders and rejects invalid credentials", async ({
    page,
  }) => {
    await page.goto("/login");
    await expect(
      page.getByRole("heading", { name: "TransManagement" })
    ).toBeVisible();
    await page.getByLabel("Alamat Email").fill("salah@example.com");
    await page.getByLabel("Kata Sandi").fill("salahbanget");
    await page.getByRole("button", { name: "Masuk" }).click();
    await expect(page.getByRole("alert")).toBeVisible();
  });

  test("2. Unauthenticated user redirects to /login", async ({ page }) => {
    await page.goto("/vehicles");
    await expect(page).toHaveURL(/\/login/);
  });

  test("3. Superadmin login -> dashboard & full menu", async ({ page }) => {
    test.skip(
      !SUPERADMIN_EMAIL || !SUPERADMIN_PASSWORD,
      "Set E2E_SUPERADMIN_EMAIL and E2E_SUPERADMIN_PASSWORD to run."
    );
    await page.goto("/login");
    await page.getByLabel("Alamat Email").fill(SUPERADMIN_EMAIL ?? "");
    await page.getByLabel("Kata Sandi").fill(SUPERADMIN_PASSWORD ?? "");
    await page.getByRole("button", { name: "Masuk" }).click();
    await expect(page).toHaveURL("/");
    await expect(page.getByText("Dashboard Operasional")).toBeVisible();
    await expect(page.getByRole("link", { name: "Role & Akses" })).toBeVisible();
  });

  test("4. Admin login -> dashboard without role CRUD buttons", async ({
    page,
  }) => {
    test.skip(
      !ADMIN_EMAIL || !ADMIN_PASSWORD,
      "Set E2E_ADMIN_EMAIL and E2E_ADMIN_PASSWORD to run."
    );
    await page.goto("/login");
    await page.getByLabel("Alamat Email").fill(ADMIN_EMAIL ?? "");
    await page.getByLabel("Kata Sandi").fill(ADMIN_PASSWORD ?? "");
    await page.getByRole("button", { name: "Masuk" }).click();
    await expect(page).toHaveURL("/");
    await page.goto("/roles");
    await expect(
      page.getByRole("button", { name: "Tambah Role" })
    ).toHaveCount(0);
  });

  test("5. Crew login -> daily schedules & read-only mobile view", async ({
    page,
  }) => {
    test.skip(
      !CREW_EMAIL || !CREW_PASSWORD,
      "Set E2E_CREW_EMAIL and E2E_CREW_PASSWORD to run."
    );
    await page.goto("/login");
    await page.getByLabel("Alamat Email").fill(CREW_EMAIL ?? "");
    await page.getByLabel("Kata Sandi").fill(CREW_PASSWORD ?? "");
    await page.getByRole("button", { name: "Masuk" }).click();
    await expect(page).toHaveURL(/\/schedules\/daily/);
    await expect(page.getByRole("link", { name: "Crew" })).toHaveCount(0);
  });
});
