<template>
  <Nav cur-page="login" :disable-mobile-nav="true"></Nav>

  <!-- Private sign-in (ADR 0064): only reachable by typing /login; nothing links here. -->
  <div class="page-login flex flex-col gap-5" data-test-login-page>
    <header class="flex flex-col gap-2">
      <h1 class="text-3xl font-extrabold text-base-content">Sign in</h1>
      <p class="leading-relaxed opacity-80">
        Invite-only access to early features, for members of the Wuthering Tools Discord with the right role.
      </p>
    </header>

    <div v-if="errorMessage" role="alert" class="alert alert-error" data-test-login-error>
      <span>{{ errorMessage }}</span>
    </div>

    <div v-if="status !== 'ready'" class="flex items-center gap-2 opacity-70" data-test-login-loading>
      <span class="loading loading-spinner loading-sm"></span>
      Checking your session…
    </div>

    <div v-else-if="isLoggedIn" class="flex flex-col gap-3 p-4 bg-base-200 rounded-xl" data-test-login-signed-in>
      <p class="m-0">
        You're signed in as <strong class="text-base-content">{{ user?.name }}</strong>.
      </p>
      <RouterLink to="/" class="btn btn-primary btn-sm self-start">Back to the calculator</RouterLink>
    </div>

    <div v-else-if="!configured" class="alert" data-test-login-not-configured>
      <span>Sign-in isn't set up on this site.</span>
    </div>

    <a v-else href="/api/auth/discord/start" class="btn btn-primary self-start" data-test-login-discord>
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="size-5" aria-hidden="true">
        <path d="M20.32 4.37A19.8 19.8 0 0 0 15.4 2.8a13.7 13.7 0 0 0-.63 1.3 18.4 18.4 0 0 0-5.53 0 13.6 13.6 0 0 0-.64-1.3 19.7 19.7 0 0 0-4.92 1.53C.56 9.04-.29 13.58.13 18.06a19.9 19.9 0 0 0 6.03 3.05c.49-.67.92-1.37 1.3-2.11a12.9 12.9 0 0 1-2.04-.98l.5-.39a14.2 14.2 0 0 0 12.16 0l.5.39c-.65.39-1.34.71-2.05.98.38.74.82 1.44 1.3 2.11a19.8 19.8 0 0 0 6.04-3.05c.5-5.18-.84-9.68-3.55-13.69ZM8.02 15.33c-1.18 0-2.16-1.09-2.16-2.42s.96-2.42 2.16-2.42c1.21 0 2.18 1.1 2.16 2.42 0 1.33-.96 2.42-2.16 2.42Zm7.96 0c-1.18 0-2.16-1.09-2.16-2.42s.96-2.42 2.16-2.42c1.21 0 2.18 1.1 2.16 2.42 0 1.33-.95 2.42-2.16 2.42Z" />
      </svg>
      Log in with Discord
    </a>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted } from "vue";
import { useRoute } from "vue-router";
import Nav from "../components/navigation/Nav.vue";
import { useAuth } from "../composables/useAuth";
import { useDocumentTitle } from "../composables/useDocumentTitle";

defineOptions({ name: "LoginView" });

useDocumentTitle("Sign in — Wuthering Tools");

const ERROR_MESSAGES: Record<string, string> = {
  "not-authorized":
    "Your Discord account doesn't have access yet. You need to be in the Wuthering Tools Discord server with the invite role.",
  cancelled: "Sign-in was cancelled on Discord.",
  failed: "Something went wrong signing in with Discord. Please try again.",
  "not-configured": "Sign-in isn't set up on this site.",
};

const route = useRoute();
const { status, configured, user, isLoggedIn, load } = useAuth();

const errorMessage = computed(() => {
  const error = route.query.error;
  return typeof error === "string" ? (ERROR_MESSAGES[error] ?? ERROR_MESSAGES.failed) : null;
});

// Keep this unlisted page out of search results.
let robotsMeta: HTMLMetaElement | null = null;
onMounted(() => {
  load();
  robotsMeta = document.createElement("meta");
  robotsMeta.name = "robots";
  robotsMeta.content = "noindex, nofollow";
  document.head.appendChild(robotsMeta);
});
onBeforeUnmount(() => {
  robotsMeta?.remove();
});
</script>

<style scoped>
.page-login {
  padding: 2rem 3rem;
  max-width: 560px;
}
@media (max-width: 768px) {
  .page-login {
    padding: 1.25rem 1rem;
  }
}
</style>
