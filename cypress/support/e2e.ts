// Add common Cypress configurations or custom commands here.
import "./commands";

Cypress.on("uncaught:exception", (err) => {
  // Benign Chromium/Electron warning, not an application bug — see
  // https://github.com/cypress-io/cypress/issues/8418. Any component using
  // ResizeObserver (e.g. the build card's export scaling) can trigger it.
  if (err.message.includes("ResizeObserver loop completed")) {
    return false;
  }
  return true;
});

// The v3 UI is the app's default (ADR 0038). Specs that don't seed their own
// settings keep exercising the classic UI, which stays supported until it's
// retired. Registered here, before any spec, so a spec's own cy.visit
// onBeforeLoad runs after this and wins (that's how v3 specs opt in).
//
// The announcement banner starts dismissed too: it shifts the page as it
// settles, which phone scroll checks would race, and most specs aren't about
// it. Settings a spec seeds get the dismissal unless they set
// `dismissedUpdateBannerDate` themselves; uiVersion.cy.ts clears settings to
// see the banner as a new user would.
const BANNER_DISMISSED = "9999-12-31";

function withBannerDismissed(raw: string): string {
  try {
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === "object") {
      parsed.config ??= {};
      if (!("dismissedUpdateBannerDate" in parsed.config)) {
        parsed.config.dismissedUpdateBannerDate = BANNER_DISMISSED;
      }
      return JSON.stringify(parsed);
    }
  } catch {
    // Not JSON: leave it to the spec.
  }
  return raw;
}

Cypress.on("window:before:load", (win) => {
  if (!win.localStorage.getItem("settings")) {
    win.localStorage.setItem(
      "settings",
      JSON.stringify({ config: { useClassicUi: true, dismissedUpdateBannerDate: BANNER_DISMISSED }, labs: {} }),
    );
  }
  // A spec's own onBeforeLoad runs after this, so catch its settings as it writes them.
  // (Patched on the prototype: assigning to localStorage itself would store an item.)
  const proto = win.Storage.prototype;
  const setItem = proto.setItem;
  proto.setItem = function (this: Storage, key: string, value: string) {
    setItem.call(this, key, this === win.localStorage && key === "settings" ? withBannerDismissed(value) : value);
  };
});

beforeEach(() => {
  // Google Fonts (and related) can stall window.load for tens of seconds in
  // Cypress Electron. Stub them so cy.visit resolves promptly.
  cy.intercept("https://fonts.googleapis.com/**", {
    statusCode: 200,
    headers: { "content-type": "text/css" },
    body: "/* stubbed for Cypress */",
  });
  cy.intercept("https://fonts.gstatic.com/**", {
    statusCode: 200,
    body: "",
  });
  cy.intercept("https://va.vercel-scripts.com/**", {
    statusCode: 200,
    headers: { "content-type": "application/javascript" },
    body: "/* stubbed for Cypress */",
  });
});
