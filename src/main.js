import { createApp } from "vue";
import { createPinia } from "pinia";
import isBrowser from "@utils/isBrowser";
import "./style.css";
import App from "./App.vue";

async function bootstrap() {
  // Mock de NUI só no dev em navegador. Em produção o branch é removido e o
  // módulo nem entra no grafo do bundle. `await` garante o patch ativo antes
  // do mount (onMounted -> registerTheme).
  if (import.meta.env.DEV && isBrowser()) {
    await import("./mock/browser");
  }
  createApp(App).use(createPinia()).mount("#app");
}

bootstrap();
