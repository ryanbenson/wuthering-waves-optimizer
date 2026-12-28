// @ts-nocheck
import { createApp } from "vue";
import "./style.css";
import App from "./App.vue";
import { createWebHistory, createRouter } from "vue-router";
import FloatingVue from "floating-vue";
import "floating-vue/dist/style.css";
import { createPinia } from "pinia";
import { createPersistedState } from "pinia-plugin-persistedstate";
import { runMigrations } from "./migrations";
import { injectAnalytics } from "./utils/analytics";
import { i18n } from "./i18n/ui";

import HomeView from "./pages/HomeView.vue";
import UpdatesView from "./pages/UpdatesView.vue";
import InfoView from "./pages/InfoView.vue";
import InfoOverview from "./components/info/InfoOverview.vue";
import InfoGuides from "./components/info/InfoGuides.vue";
import InfoGuideArticle from "./components/info/InfoGuideArticle.vue";
import InfoCvRv from "./components/info/InfoCvRv.vue";
import InfoTuningOdds from "./components/info/InfoTuningOdds.vue";
import InfoFormulas from "./components/info/InfoFormulas.vue";
import InfoCredits from "./components/info/InfoCredits.vue";
import PrivacyView from "./pages/PrivacyView.vue";
import SettingsView from "./pages/SettingsView.vue";
import LegalView from "./pages/LegalView.vue";
import InventoryView from "./pages/InventoryView.vue";
import ConveneView from "./pages/ConveneView.vue";
import TransducerView from "./pages/TransducerView.vue";
import TeamRotationsView from "./pages/TeamRotationsView.vue";
import ScannersView from "./pages/ScannersView.vue";
import LoginView from "./pages/LoginView.vue";
import { useAuth } from "./composables/useAuth";

const routes = [
  { path: "/", component: HomeView, name: "HomeView" },
  // { path: "/calculator", component: HomeView, name: 'HomeView' },
  // The optimizer lives in the calculator; old links to its placeholder page land there.
  { path: "/optimizer", redirect: "/" },
  { path: "/updates", component: UpdatesView, name: "UpdatesView" },
  // Children only render when the liveResultBar "UI Overhaul 3.0" flag is
  // on - InfoView.vue renders the full legacy article on every one of
  // these paths when the flag is off (see docs/adr/0024). This is the
  // first nested route in this router.
  {
    path: "/info",
    component: InfoView,
    name: "InfoView",
    children: [
      { path: "", component: InfoOverview, name: "InfoOverview" },
      { path: "guides", component: InfoGuides, name: "InfoGuides" },
      { path: "guides/:slug", component: InfoGuideArticle, name: "InfoGuideArticle" },
      { path: "cv-echo-rating", component: InfoCvRv, name: "InfoCvRv" },
      { path: "tuning-odds", component: InfoTuningOdds, name: "InfoTuningOdds" },
      { path: "formulas", component: InfoFormulas, name: "InfoFormulas" },
      { path: "credits", component: InfoCredits, name: "InfoCredits" },
    ],
  },
  { path: "/privacy", component: PrivacyView, name: "PrivacyView" },
  { path: "/settings", component: SettingsView, name: "SettingsView" },
  { path: "/legal", component: LegalView, name: "LegalView" },
  { path: "/inventory", component: InventoryView, name: "InventoryView" },
  { path: "/convene", component: ConveneView, name: "ConveneView" },
  { path: "/transducer", component: TransducerView, name: "TransducerView" },
  { path: "/teams", component: TeamRotationsView, name: "TeamRotationsView" },
  { path: "/scanners", component: ScannersView, name: "ScannersView" },
  // Private sign-in (ADR 0064): unlisted, nothing in the app links here.
  { path: "/login", component: LoginView, name: "LoginView" },
];

const router = createRouter({
  history: createWebHistory("/"),
  routes,
  // Back/forward returns to where you were; a new page starts at the top.
  // Query-only changes (e.g. /settings?section=wavescan) keep the position.
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) return savedPosition;
    // Guide links land on a section (/scanners#wavescan); its CSS scroll-margin clears the nav.
    if (to.hash) return { el: to.hash };
    if (to.path !== from.path) return { top: 0 };
    return false;
  },
});

injectAnalytics();

// Who's logged in (ADR 0064); one request, doesn't block the first render.
useAuth().load();

console.time("runMigrations");
// Upgrade persisted localStorage before Pinia hydrates stores from it
runMigrations();
console.timeEnd("runMigrations");

const pinia = createPinia();
pinia.use(
  createPersistedState({
    auto: true,
  }),
);

const app = createApp(App).use(pinia).use(router).use(FloatingVue).use(i18n);

import { useCharacterStore } from "./stores/character";
const characterStore = useCharacterStore();
import { useInventoryStore } from "./stores/inventory";
const inventoryStore = useInventoryStore();

// Count sessions still on the classic UI (ADR 0038). Needs Pinia, so after .use(pinia).
import { reportClassicUiSession } from "./composables/useClassicUi";
reportClassicUiSession();

// prevent bfcache
window.addEventListener("unload", () => {
  console.log("unloading app");
});

app.mount("#app");
