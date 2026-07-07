<script setup>
import { ref, onMounted } from "vue";
import { useSettingsStore } from "@stores/settings";
import { useNuiEvent } from "@composables/useNuiEvent";
import registerTheme from "@utils/registerTheme";

const settings = useSettingsStore();
const front = ref({ plate: "", vehicle: "", speed: 0 });
const back = ref({ plate: "", vehicle: "", speed: 0 });

useNuiEvent("Open", () => (settings.display = true));
useNuiEvent("Close", () => (settings.display = false));

useNuiEvent("Top", (payload) => {
  const [plate, vehicle, speed] = payload;
  front.value.plate = plate;
  front.value.vehicle = vehicle;
  front.value.speed = speed;
});

useNuiEvent("Bottom", (payload) => {
  const [plate, vehicle, speed] = payload;
  back.value.plate = plate;
  back.value.vehicle = vehicle;
  back.value.speed = speed;
});

onMounted(() => {
  registerTheme({ main: { rgb: true, grayscale: true } });
});
</script>

<template>
  <Transition name="fade">
    <div
      v-if="settings.display"
      class="absolute bottom-16 left-96 w-72 space-y-2"
    >
      <div class="w-full border border-white/50 rounded-lg p-0.5">
        <div class="size-full rounded-md bg-black/65 space-y-2 p-2">
          <div
            class="rounded text-center p-0.5 text-xs border border-main bg-gradient-to-l from-main/60 to-main/15"
          >
            Frente
          </div>
          <div
            v-if="front.plate && front.vehicle && front.speed"
            class="grid grid-cols-7 gap-2"
          >
            <div
              class="row-span-2 col-span-3 rounded flex items-center justify-center bg-[url('./images/plate.webp')] bg-center bg-[length:100%_100%]"
            >
              <p class="text-[#2c337b] mt-3 font-dealer text-xl font-bold">
                {{ front.plate }}
              </p>
            </div>
            <div
              class="col-span-4 flex items-center justify-between gap-2 bg-white/10 py-1 px-2 rounded text-2xs leading-3"
            >
              <p>{{ parseInt(front.speed) }} KM</p>
              <p class="text-white/45">Velocidade</p>
            </div>
            <div
              class="col-span-4 flex items-center justify-between gap-2 bg-white/10 py-1 px-2 rounded text-2xs leading-3"
            >
              <p class="truncate">{{ front.vehicle }}</p>
              <p class="text-white/45">Modelo</p>
            </div>
          </div>
          <div v-else class="w-full text-center text-xs text-white/30">
            Carregando...
          </div>
        </div>
      </div>

      <div class="w-full border border-white/50 rounded-lg p-0.5">
        <div class="size-full rounded-md bg-black/65 space-y-2 p-2">
          <div
            class="rounded text-center p-0.5 text-xs border border-main bg-gradient-to-l from-main/60 to-main/15"
          >
            Atrás
          </div>
          <div
            v-if="back.plate && back.vehicle && back.speed"
            class="grid grid-cols-7 gap-2"
          >
            <div
              class="row-span-2 col-span-3 rounded flex items-center justify-center bg-[url('./images/plate.webp')] bg-center bg-[length:100%_100%]"
            >
              <p class="text-[#2c337b] mt-3 font-dealer text-xl font-bold">
                {{ back.plate }}
              </p>
            </div>
            <div
              class="col-span-4 flex items-center justify-between gap-2 bg-white/10 py-1 px-2 rounded text-2xs leading-3"
            >
              <p>{{ parseInt(back.speed) }} KM</p>
              <p class="text-white/45">Velocidade</p>
            </div>
            <div
              class="col-span-4 flex items-center justify-between gap-2 bg-white/10 py-1 px-2 rounded text-2xs leading-3"
            >
              <p class="truncate">{{ back.vehicle }}</p>
              <p class="text-white/45">Modelo</p>
            </div>
          </div>
          <div v-else class="w-full text-center text-xs text-white/30">
            Carregando...
          </div>
        </div>
      </div>
    </div>
  </Transition>
</template>
