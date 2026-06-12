import { capsule, endpoint, mutation, query, string, table, text } from "lakebed/server";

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
    })
  },

  queries: {
    deck: query((ctx) => ctx.db.deck.all()),
    notes: query((ctx) => ctx.db.notes.all())
  },

  mutations: {
    setSlide: mutation((ctx, index: number) => {
      const row = ctx.db.deck.all()[0];
      if (row) ctx.db.deck.update(row.id, { activeSlide: String(index) });
      else ctx.db.deck.insert({ activeSlide: String(index), theme: "light" });
    }),
    setTheme: mutation((ctx, theme: string) => {
      const next = theme === "dark" ? "dark" : "light";
      const row = ctx.db.deck.all()[0];
      if (row) ctx.db.deck.update(row.id, { theme: next });
      else ctx.db.deck.insert({ activeSlide: "0", theme: next });
    }),
    saveNote: mutation((ctx, slideIndex: number, noteText: string) => {
      const key = String(slideIndex);
      const row = ctx.db.notes.where("slideIndex", key).all()[0];
      if (row) ctx.db.notes.update(row.id, { text: noteText });
      else ctx.db.notes.insert({ slideIndex: key, text: noteText });
    })
  },

  endpoints: {
    status: endpoint({ method: "GET", path: "/api/status" }, () => text("ok"))
  }
});
