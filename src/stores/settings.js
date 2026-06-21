import { defineStore } from "pinia";
import fetchNui from "@utils/fetchNui";

/** Estado do radar (exibição + escala de cinza do tema). */
export const useSettingsStore = defineStore("settings", {
  state: () => ({
    display: false,
    focus: false,
    items: [],
    grayscale: false,
  }),
  actions: {
    select(index) {
      const item = this.items[index];
      if (item) {
        fetchNui("Select", {
          event: item.event,
          tunnel: item.tunnel,
          service: item.service,
        });
        this.display = false;
        this.focus = false;
      }
    },
    close() {
      fetchNui("Close");
      this.items = [];
      this.display = false;
      this.focus = false;
    },
  },
});
