/**
 * Drives the whole signup flow in a real browser at three viewports and
 * screenshots every screen, then exercises the error paths.
 *
 *   node scripts/qa-walkthrough.mjs [baseUrl] [outDir]
 */
import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";

const BASE = process.argv[2] ?? "http://127.0.0.1:3210";
const OUT = process.argv[3] ?? "./screenshots";

const VIEWPORTS = [
  { name: "mobile", width: 390, height: 844 },
  { name: "tablet", width: 834, height: 1112 },
  { name: "desktop", width: 1440, height: 900 },
];

const failures = [];

function check(label, condition) {
  if (condition) {
    console.log(`   ok   ${label}`);
  } else {
    console.log(`   FAIL ${label}`);
    failures.push(label);
  }
}

async function shot(page, name) {
  await page.waitForTimeout(320);
  await page.screenshot({ path: `${OUT}/${name}.png`, fullPage: false });
}

/** Terms screen: tick both required boxes and continue. */
async function acceptTerms(page) {
  await page.waitForSelector("#agree-terms");
  await page.locator("#agree-terms").check();
  await page.locator("#agree-age").check();
  await page.getByRole("button", { name: /Agree & continue/i }).click();
  await page.waitForSelector("#email", { timeout: 15000 });
}

async function walkHappyPath(page, tag) {
  /* --- Landing --- */
  await page.goto(BASE, { waitUntil: "networkidle" });
  check(`${tag}: landing headline visible`, await page.locator("h1").isVisible());
  await shot(page, `${tag}-01-landing`);

  await page.getByRole("button", { name: /^Get started$/i }).click();

  /* --- Terms --- */
  await page.waitForSelector("#agree-terms");
  await shot(page, `${tag}-02-terms`);
  await acceptTerms(page);

  /* --- Step 1: email --- */
  await shot(page, `${tag}-03-email`);
  await page.locator("#email").fill("aarav.mehta@college.edu");
  await page.getByRole("button", { name: /Send verification code/i }).click();

  /* --- Step 1: OTP --- */
  await page.waitForSelector("#otp", { timeout: 15000 });
  await shot(page, `${tag}-04-otp`);
  await page.locator("#otp").fill("123456");

  /* --- Step 2: about --- */
  await page.waitForSelector("#fullName", { timeout: 15000 });
  check(`${tag}: advanced to step 2 after OTP`, await page.locator("#fullName").isVisible());
  await page.locator("#fullName").fill("Aarav Mehta");
  await page.locator("#dobMonth").selectOption("6");
  await page.locator("#dobYear").selectOption(String(new Date().getFullYear() - 21));
  await page.locator("#dobDay").selectOption("14");
  await page.getByText("They / Them", { exact: true }).click();
  await shot(page, `${tag}-05-about`);
  await page.getByRole("button", { name: /^Continue$/i }).click();

  /* --- Step 3: campus cascade --- */
  await page.waitForSelector("#state", { timeout: 15000 });
  await page.locator("#state").selectOption("Karnataka");
  const cityDisabled = await page.locator("#city").isDisabled();
  check(`${tag}: city enabled once state chosen`, cityDisabled === false);
  await page.locator("#city").selectOption("Bengaluru");
  await page.locator("#college").selectOption("Christ University");
  await page.locator("#gradYear").selectOption({ index: 8 });
  await shot(page, `${tag}-06-campus`);
  await page.getByRole("button", { name: /^Continue$/i }).click();

  /* --- Step 4: vibe --- */
  await page.waitForSelector("#phone", { timeout: 15000 });
  await page.locator("#phone").fill("9812345678");
  for (const interest of ["House parties", "Live gigs", "Food crawls"]) {
    await page.getByText(interest, { exact: true }).click();
  }
  await page.locator("#bio").fill("Third-year design student. Always up for filter coffee and bad karaoke.");
  await shot(page, `${tag}-07-vibe`);
  await page.getByRole("button", { name: /Create my profile/i }).click();

  /* --- Success --- */
  await page.waitForSelector("text=/You.re in/", { timeout: 20000 });
  check(`${tag}: reached success screen`, true);
  await shot(page, `${tag}-08-success`);
}

async function walkErrorPaths(page) {
  const tag = "err";

  /* Direct /signup hit without consent must bounce to /terms. */
  await page.goto(`${BASE}/signup`, { waitUntil: "networkidle" });
  await page.waitForTimeout(700);
  check("guard: /signup without consent redirects to /terms", page.url().includes("/terms"));
  await shot(page, `${tag}-01-consent-guard`);

  /* Continue without ticking anything → inline error + toast. */
  await page.getByRole("button", { name: /Agree & continue/i }).click();
  await page.waitForTimeout(450);
  check(
    "terms: blocked without consent",
    await page.getByText(/Accept the Terms and Privacy Policy/i).first().isVisible(),
  );
  await shot(page, `${tag}-02-terms-error`);

  await acceptTerms(page);

  /* Invalid email on blur. */
  await page.locator("#email").fill("not-an-email");
  await page.locator("#email").blur();
  await page.waitForTimeout(300);
  check(
    "email: invalid format shows inline error",
    await page.getByText(/Enter a valid email/i).first().isVisible(),
  );
  await shot(page, `${tag}-03-email-invalid`);

  /* Typo suggestion. */
  await page.locator("#email").fill("aarav@gmial.com");
  await page.waitForTimeout(300);
  check(
    "email: typo suggestion offered",
    await page.getByText(/Did you mean/i).isVisible(),
  );
  await shot(page, `${tag}-04-email-typo`);

  /* Duplicate-account rejection from the mock API. */
  await page.locator("#email").fill("taken@extroverts.app");
  await page.getByRole("button", { name: /Send verification code/i }).click();
  await page.waitForTimeout(2600);
  check(
    "email: duplicate account reported",
    await page.getByText(/already uses this email/i).first().isVisible(),
  );
  await shot(page, `${tag}-05-email-taken`);

  /* Wrong OTP → error, attempts counter, boxes cleared. */
  await page.locator("#email").fill("fresh.user@college.edu");
  await page.getByRole("button", { name: /Send verification code/i }).click();
  await page.waitForSelector("#otp", { timeout: 15000 });
  await page.locator("#otp").fill("000000");
  await page.waitForTimeout(2600);
  check(
    "otp: wrong code rejected with attempts left",
    await page.getByText(/isn.t right/i).first().isVisible(),
  );
  await shot(page, `${tag}-06-otp-wrong`);

  /* Correct code proceeds. */
  await page.locator("#otp").fill("123456");
  await page.waitForSelector("#fullName", { timeout: 15000 });

  /* Whitespace-only name is rejected. */
  await page.locator("#fullName").fill("   ");
  await page.locator("#fullName").blur();
  await page.waitForTimeout(300);
  check(
    "name: whitespace-only rejected",
    await page.getByText(/name is required/i).first().isVisible(),
  );

  /* Digits in name rejected. */
  await page.locator("#fullName").fill("Aarav 2");
  await page.locator("#fullName").blur();
  await page.waitForTimeout(300);
  check(
    "name: digits rejected",
    await page.getByText(/can.t contain numbers/i).first().isVisible(),
  );
  await shot(page, `${tag}-07-name-invalid`);

  /* Under-18 gate — the app's missing check. */
  await page.locator("#fullName").fill("Aarav Mehta");
  const currentYear = new Date().getFullYear();
  await page.locator("#dobMonth").selectOption("3");
  await page.locator("#dobYear").selectOption(String(currentYear - 16));
  await page.locator("#dobDay").selectOption("10");
  await page.waitForTimeout(400);
  check(
    "dob: under-18 blocked with explanation",
    await page.getByText(/You need to be 18 to join/i).isVisible(),
  );
  const continueDisabled = await page
    .getByRole("button", { name: /^Continue$/i })
    .isDisabled();
  check("dob: continue disabled while underage", continueDisabled);
  await shot(page, `${tag}-08-underage`);

  /* Fix age, then verify the state→city→college cascade resets. */
  await page.locator("#dobYear").selectOption(String(currentYear - 21));
  await page.locator("#dobDay").selectOption("10");
  await page.getByText("He / Him", { exact: true }).click();
  await page.getByRole("button", { name: /^Continue$/i }).click();
  await page.waitForSelector("#state", { timeout: 15000 });

  check(
    "campus: city disabled before a state is chosen",
    await page.locator("#city").isDisabled(),
  );
  await shot(page, `${tag}-09-campus-locked`);

  await page.locator("#state").selectOption("Maharashtra");
  await page.locator("#city").selectOption("Pune");
  await page.locator("#college").selectOption("Fergusson College");
  check(
    "campus: college selected",
    (await page.locator("#college").inputValue()) === "Fergusson College",
  );

  /* Changing state must clear both downstream fields. */
  await page.locator("#state").selectOption("Delhi");
  await page.waitForTimeout(400);
  check(
    "campus: state change clears city",
    (await page.locator("#city").inputValue()) === "",
  );
  check(
    "campus: state change clears college",
    (await page.locator("#college").inputValue()) === "",
  );
  await shot(page, `${tag}-10-cascade-reset`);

  await page.locator("#city").selectOption("New Delhi");
  await page.locator("#college").selectOption("St. Stephen's College");
  await page.locator("#gradYear").selectOption({ index: 8 });
  await page.getByRole("button", { name: /^Continue$/i }).click();
  await page.waitForSelector("#phone", { timeout: 15000 });

  /* Phone must be numeric-only and exactly 10 digits. */
  await page.locator("#phone").fill("abc12");
  await page.waitForTimeout(200);
  const phoneValue = await page.locator("#phone").inputValue();
  check(`phone: letters stripped (got "${phoneValue}")`, /^[\d\s]*$/.test(phoneValue));

  await page.locator("#phone").fill("12345");
  await page.locator("#phone").blur();
  await page.waitForTimeout(300);
  check(
    "phone: leading digit rule enforced",
    await page.getByText(/start with 6, 7, 8 or 9|Enter all 10 digits/i).first().isVisible(),
  );
  await shot(page, `${tag}-11-phone-invalid`);

  /* Interests minimum. */
  await page.locator("#phone").fill("9812345678");
  await page.getByText("Techno", { exact: true }).click();
  await page.getByRole("button", { name: /Create my profile/i }).click();
  await page.waitForTimeout(500);
  check(
    "interests: minimum of 3 enforced",
    await page.getByText(/more interest/i).first().isVisible(),
  );
  await shot(page, `${tag}-12-interests-min`);

  /* Back navigation must preserve everything already entered. */
  await page.getByRole("button", { name: /^Back$/i }).click();
  await page.waitForSelector("#state", { timeout: 15000 });
  check(
    "back nav: campus values preserved",
    (await page.locator("#college").inputValue()) === "St. Stephen's College",
  );
  await shot(page, `${tag}-13-back-preserved`);

  await page.getByRole("button", { name: /^Continue$/i }).click();
  await page.waitForSelector("#phone", { timeout: 15000 });
  check(
    "back nav: vibe values preserved",
    (await page.locator("#phone").inputValue()).replace(/\D/g, "") === "9812345678",
  );

  console.log("\n   (submit-failure path is exercised via the demo panel below)");

  /* Arm a server failure through the demo panel, then submit. */
  await page.getByRole("button", { name: /Demo controls/i }).click();
  await page.getByRole("radio", { name: /Server 500/i }).click();
  await page.keyboard.press("Escape");
  await page.waitForTimeout(200);

  for (const interest of ["House parties", "Live gigs"]) {
    await page.getByText(interest, { exact: true }).click();
  }
  await page.getByRole("button", { name: /Create my profile/i }).click();
  await page.waitForTimeout(400);
  await shot(page, `${tag}-14-submitting-spinner`);
  await page.waitForTimeout(3200);
  check(
    "submit: server failure surfaces a toast",
    await page.getByText(/broke on our side/i).first().isVisible(),
  );
  check(
    "submit: form data survives a failed submit",
    (await page.locator("#phone").inputValue()).replace(/\D/g, "") === "9812345678",
  );
  await shot(page, `${tag}-15-submit-failed`);

  /* Disarm and confirm the retry succeeds. */
  await page.getByRole("button", { name: /Failure armed/i }).click();
  await page.getByRole("radio", { name: /Healthy/i }).click();
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: /Create my profile/i }).click();
  await page.waitForSelector("text=/You.re in/", { timeout: 20000 });
  check("submit: retry after failure succeeds", true);
  await shot(page, `${tag}-16-retry-success`);
}

async function main() {
  await mkdir(OUT, { recursive: true });
  // The image ships one Chromium build; point at it rather than downloading
  // whatever revision this playwright version would otherwise expect.
  const browser = await chromium.launch({
    executablePath:
      process.env.CHROMIUM_PATH ??
      "/opt/pw-browsers/chromium-1194/chrome-linux/chrome",
  });

  for (const viewport of VIEWPORTS) {
    console.log(`\n▶ ${viewport.name} (${viewport.width}×${viewport.height})`);
    const context = await browser.newContext({
      viewport: { width: viewport.width, height: viewport.height },
      deviceScaleFactor: 2,
      isMobile: viewport.name === "mobile",
      hasTouch: viewport.name !== "desktop",
    });
    const page = await context.newPage();
    page.on("pageerror", (error) => {
      console.log(`   FAIL console error: ${error.message}`);
      failures.push(`${viewport.name} console error: ${error.message}`);
    });
    await walkHappyPath(page, viewport.name);
    await context.close();
  }

  console.log("\n▶ error paths (desktop)");
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 2,
  });
  const page = await context.newPage();
  page.on("pageerror", (error) => {
    console.log(`   FAIL console error: ${error.message}`);
    failures.push(`error-path console error: ${error.message}`);
  });
  await walkErrorPaths(page);
  await context.close();

  await browser.close();

  console.log(
    failures.length === 0
      ? "\n✓ all checks passed"
      : `\n✗ ${failures.length} check(s) failed:\n${failures.map((f) => `  - ${f}`).join("\n")}`,
  );
  process.exit(failures.length === 0 ? 0 : 1);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
