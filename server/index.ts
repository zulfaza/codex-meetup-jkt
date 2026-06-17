import { capsule, endpoint, mutation, query, string, table, text } from "lakebed/server";
import { config } from "../shared/config";

export default capsule({
  name: "codex-presentation",

  schema: {
    deck: table({
      activeSlide: string().default("0"),
      theme: string().default("light")
    }),
    notes: table({
      slideIndex: string(),
      text: string()
    }),
    pointer: table({
      x: string().default("0"),
      y: string().default("0"),
      on: string().default("false")
    })
  },

  queries: {
    deck: query((ctx) => ctx.db.deck.all()),
    notes: query((ctx) => ctx.db.notes.all()),
    pointer: query((ctx) => ctx.db.pointer.all())
  },

  mutations: {
    setSlide: mutation((ctx, index: number) => {
      if (!config.syncPresenterAndViewer) return;
      const row = ctx.db.deck.all()[0];
      if (row) ctx.db.deck.update(row.id, { activeSlide: String(index) });
      else ctx.db.deck.insert({ activeSlide: String(index), theme: "light" });
    }),
    setTheme: mutation((ctx, theme: string) => {
      if (!config.syncPresenterAndViewer) return;
      const next = theme === "dark" ? "dark" : "light";
      const row = ctx.db.deck.all()[0];
      if (row) ctx.db.deck.update(row.id, { theme: next });
      else ctx.db.deck.insert({ activeSlide: "0", theme: next });
    }),
    saveNote: mutation((ctx, slideIndex: number, noteText: string) => {
      if (!config.syncPresenterAndViewer) return;
      const key = String(slideIndex);
      const row = ctx.db.notes.where("slideIndex", key).all()[0];
      if (row) ctx.db.notes.update(row.id, { text: noteText });
      else ctx.db.notes.insert({ slideIndex: key, text: noteText });
    }),
    setPointer: mutation((ctx, x: number, y: number, on: boolean) => {
      if (!config.syncPresenterAndViewer) return;
      const next = { x: String(x), y: String(y), on: on ? "true" : "false" };
      const row = ctx.db.pointer.all()[0];
      if (row) ctx.db.pointer.update(row.id, next);
      else ctx.db.pointer.insert(next);
    })
  },

  endpoints: {
    status: endpoint({ method: "GET", path: "/api/status" }, () => text("ok"))
  }
});
