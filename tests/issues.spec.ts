import { test, expect, type Page } from "@playwright/test";

// Each test uses a unique title so the shared in-memory store doesn't cause
// cross-test interference (tests run serially, workers: 1).
function uniqueTitle(prefix: string): string {
  return `${prefix} ${test.info().testId}-${test.info().title}`.slice(0, 80);
}

async function createIssue(
  page: Page,
  opts: { title: string; body?: string; type?: "bug" | "feature"; status?: "open" | "in_progress" | "done" }
) {
  await page.getByRole("button", { name: "New Issue", exact: true }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await dialog.getByTestId("new-title").fill(opts.title);
  if (opts.body) await dialog.getByTestId("new-body").fill(opts.body);
  if (opts.type) await dialog.getByTestId("new-type").selectOption(opts.type);
  if (opts.status) await dialog.getByTestId("new-status").selectOption(opts.status);
  await dialog.getByTestId("create-issue").click();
  await expect(dialog).toBeHidden();
}

function rowByTitle(page: Page, title: string) {
  return page.getByTestId("issue-row").filter({ hasText: title });
}

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Issue Tracker" })).toBeVisible();
});

// AC1: Creating an issue persists it; it survives a page refresh.
test("creating an issue persists it across a page refresh", async ({ page }) => {
  const title = uniqueTitle("Persisted");
  await createIssue(page, { title, body: "Should survive reload", type: "feature" });

  await expect(rowByTitle(page, title)).toBeVisible();

  await page.reload();
  await expect(rowByTitle(page, title)).toBeVisible();
});

// AC2: Changing an issue's status updates instantly and is reflected after reload.
test("changing status updates instantly and persists after reload", async ({ page }) => {
  const title = uniqueTitle("StatusFlip");
  await createIssue(page, { title, type: "bug", status: "open" });

  const row = rowByTitle(page, title);
  await expect(row.getByTestId("status-select")).toHaveValue("open");

  // Wait for the PATCH to land so the "after reload" assertion tests real
  // persistence, not a race against the in-flight write.
  const patched = page.waitForResponse(
    (r) => r.url().includes("/api/issues/") && r.request().method() === "PATCH"
  );
  await row.getByTestId("status-select").selectOption("done");
  // Instant: value reflects without a manual reload (optimistic UI).
  await expect(row.getByTestId("status-select")).toHaveValue("done");
  await patched;

  await page.reload();
  await expect(rowByTitle(page, title).getByTestId("status-select")).toHaveValue("done");
});

// AC3: Status/type filters correctly narrow the visible list.
test("status and type filters narrow the visible list", async ({ page }) => {
  const bugTitle = uniqueTitle("FilterBug");
  const featTitle = uniqueTitle("FilterFeature");
  await createIssue(page, { title: bugTitle, type: "bug", status: "open" });
  await createIssue(page, { title: featTitle, type: "feature", status: "done" });

  // Both visible with no filter.
  await expect(rowByTitle(page, bugTitle)).toBeVisible();
  await expect(rowByTitle(page, featTitle)).toBeVisible();

  // Type filter: feature only.
  await page.getByTestId("filter-type").selectOption("feature");
  await expect(rowByTitle(page, featTitle)).toBeVisible();
  await expect(rowByTitle(page, bugTitle)).toHaveCount(0);

  // Reset type, apply status filter: done only.
  await page.getByTestId("filter-type").selectOption("all");
  await page.getByTestId("filter-status").selectOption("open");
  await expect(rowByTitle(page, bugTitle)).toBeVisible();
  await expect(rowByTitle(page, featTitle)).toHaveCount(0);
});

// AC4: Hitting /api/issues returns typed JSON matching the UI data.
test("GET /api/issues returns typed JSON matching the UI", async ({ page, request }) => {
  const title = uniqueTitle("ApiShape");
  await createIssue(page, { title, type: "feature", status: "in_progress" });

  const res = await request.get("/api/issues");
  expect(res.ok()).toBeTruthy();
  const body = await res.json();
  expect(Array.isArray(body)).toBeTruthy();

  const found = body.find((i: { title: string }) => i.title === title);
  expect(found).toBeTruthy();
  expect(typeof found.id).toBe("string");
  expect(typeof found.title).toBe("string");
  expect(found.type).toBe("feature");
  expect(found.status).toBe("in_progress");
  expect(typeof found.createdAt).toBe("string");
});

// AC5: Deleting an issue removes it from both the list and the API response.
test("deleting an issue removes it from the list and the API", async ({ page, request }) => {
  const title = uniqueTitle("ToDelete");
  await createIssue(page, { title, type: "bug" });

  const row = rowByTitle(page, title);
  await expect(row).toBeVisible();
  await row.getByTestId("delete-issue").click();

  await expect(rowByTitle(page, title)).toHaveCount(0);

  const res = await request.get("/api/issues");
  const body = await res.json();
  const found = body.find((i: { title: string }) => i.title === title);
  expect(found).toBeFalsy();
});

// Edge case: empty title is rejected by server validation (create button stays / error shown).
test("creating an issue with an empty title is rejected", async ({ page }) => {
  await page.getByRole("button", { name: "New Issue", exact: true }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByTestId("new-title").fill("   ");
  await dialog.getByTestId("create-issue").click();
  await expect(dialog.getByTestId("form-error")).toBeVisible();
  await expect(dialog).toBeVisible();
});
