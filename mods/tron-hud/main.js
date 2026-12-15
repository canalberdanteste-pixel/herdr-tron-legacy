// TRON // LEGACY HUD for Herdr.
// One mod, several roles: "top" (title bar + light-cycle tabs), "disc" (identity disc),
// "pane" (pane header), "status" (bottom status line).
import { View, div, svg } from "gpui-kit";
import { h_flex, v_flex } from "gpui-base";
import { agents, home, panes, props, run, spaces, theme, window, shared } from "herdr";

const CYAN = "#6ff6ff";
const ICE = "#d9fbff";
const ORANGE = "#ff9a1f";
const DEEP = "#010b10";
const LINE = "#0f4a5a";
const HEAD = "Orbitron";
const BODY = "Rajdhani";
const A = "mods/tron-hud/svg/";

const up = (s) => (s ?? "").toString().toUpperCase();
const pad2 = (n) => String(n).padStart(2, "0");
const short = (cwd) => {
  if (!cwd) return "";
  const h = home();
  return cwd === h ? "~" : cwd.startsWith(h + "/") ? "~" + cwd.slice(h.length) : cwd;
};
const clean = (s) => (s ?? "").replace(/^[^\p{L}\p{N}\p{Ps}\p{Pi}]+/u, "").trim();
const stop = (_e, cx) => cx.stop_propagation();

function statusColor(st, t) {
  if (st === "blocked") return ORANGE;
  if (st === "done") return t.done ?? "#3dffb0";
  if (st === "working") return CYAN;
  return t.dim ?? "#4f9fb0";
}

// A chamfered HUD chip: a thin line on top, a bright notch on the left.
function chip(id, active, color = CYAN) {
  return h_flex().id(id).h(30).px(14).gap(8).items_center().flex_none()
    .border_l(active ? 3 : 1).border_t(1).border_b(active ? 2 : 1)
    .border_color(active ? color : LINE)
    .bg(active ? color + "1f" : "#00000055")
    .cursor_pointer();
}

function iconButton(id, icon, tip, action, t) {
  return h_flex().id(id).size(30).flex_none().items_center().justify_center()
    .border_1().border_color(LINE).bg("#00000066").text_color(t.dim)
    .hover((s) => s.border_color(CYAN).text_color(CYAN).bg(CYAN + "18"))
    .cursor_pointer().tooltip(tip)
    .on_mouse_down("left", stop)
    .on_click((_e, cx) => { cx.stop_propagation(); action(); })
    .child(svg(A + icon).size(13));
}

function textButton(id, label, tip, action, color = CYAN) {
  return h_flex().id(id).h(30).px(12).flex_none().items_center().justify_center()
    .border_1().border_color(LINE).bg("#00000066").text_color(color)
    .font_family(HEAD).text_size(10).font_weight(700)
    .hover((s) => s.border_color(color).bg(color + "22"))
    .cursor_pointer().tooltip(tip)
    .on_mouse_down("left", stop)
    .on_click((_e, cx) => { cx.stop_propagation(); action(); })
    .child(label);
}

export default class TronHud extends View {
  init(_props, cx) {
    this.role = props()?.role ?? "top";
    this.now = new Date();
    this.hovered = false;
    if (this.role === "top" || this.role === "status") {
      // A clock changes once a minute: redraw only then.
      cx.timer.every(15000, (cx) => {
        const n = new Date();
        if (n.getMinutes() !== this.now.getMinutes() && window()?.visible !== false) { this.now = n; cx.notify(); }
      });
    }
  }

  render(cx) {
    const t = theme();
    switch (this.role) {
      case "disc": return this.disc(t);
      case "pane": return this.pane(t);
      case "status": return this.status(t);
      default: return this.top(t);
    }
  }

  // ───────────────────────────── title bar ─────────────────────────────
  top(t) {
    const sp = spaces();
    const space = sp.find((s) => s.active) ?? sp[0];
    const tabs = space?.tabs ?? [];
    const ag = agents();
    const lights = window()?.platform === "macos" && !window()?.fullscreen;

    const logo = h_flex().flex_none().items_center().gap(10)
      .child(div().w(3).h(26).bg(CYAN).loop("opacity", { from: 0.35, to: 1, period: 1800 }))
      .child(v_flex().gap(0)
        .child(div().font_family(HEAD).font_weight(900).text_size(15).text_color(ICE).child("T R O N"))
        .child(div().font_family(HEAD).font_weight(500).text_size(7.5).text_color(CYAN).child("ENCOM · OS 12 · GRID")));

    const tabChips = tabs.map((tab, i) => {
      const lead = ag.find((a) => a.tab === tab.id);
      const prog = lead?.program?.name;
      const live = lead?.program?.agent ? clean(lead.title) : "";
      const name = tab.named ? tab.name : (live && live.length < 40 && !live.includes("/") ? live : prog ?? "terminal");
      const col = tab.status === "blocked" ? ORANGE : CYAN;
      return chip(`tron-tab-${tab.id}`, tab.active, col)
        .on_mouse_down("left", stop)
        .on_click((_e, cx) => { cx.stop_propagation(); run("tab.select", { id: tab.id }); })
        .hover((s) => s.border_color(col).bg(col + "14"))
        .child(div().font_family(HEAD).text_size(9).font_weight(700).text_color(tab.active ? col : t.dim).child(pad2(i + 1)))
        .child(div().max_w(170).truncate().font_family(BODY).font_weight(600).text_size(14)
          .text_color(tab.active ? ICE : t.muted).child(up(name)))
        .when(tab.status === "working", (el) => el.child(div().size(6).bg(CYAN).loop("opacity", { from: 0.2, to: 1, period: 700 })))
        .when(tab.status === "blocked", (el) => el.child(div().size(6).bg(ORANGE).loop("opacity", { from: 0.3, to: 1, period: 400 })))
        .when(tab.status === "done", (el) => el.child(div().size(6).bg(t.done)));
    });

    const hh = pad2(this.now.getHours()), mm = pad2(this.now.getMinutes());

    const w = this.width ?? 1600;
    const trail = div().absolute().left(0).top(55).w(w).h(1).overflow_hidden()
      .child(div().absolute().top(0).w(180).h(1).bg(ORANGE).opacity(0.9)
        .loop("left", { from: -180, to: w, period: 7000, easing: "linear" }));
    return h_flex().id("tron-top").relative().size_full().items_center().gap(14)
      .pl(lights ? 88 : 16).pr(14)
      .bg("#000306cc").border_b(1).border_color(CYAN + "66")
      .on_size_change((size, cx) => { if (Math.abs((this.width ?? 0) - size.width) > 4) { this.width = size.width; cx.notify(); } })
      .child(trail)
      .child(logo)
      .child(div().w(1).h(28).bg(LINE).flex_none())
      .child(h_flex().flex_1().min_w(0).gap(6).items_center().overflow_x_hidden()
        .children(tabChips)
        .child(iconButton("tron-newtab", "plus.svg", "New tab", () => run("tab.new", {}), t)))
      .child(h_flex().flex_none().gap(6).items_center()
        .child(textButton("tron-palette", "⌘ RUN", "Command palette", () => run("app.palette")))
        .child(textButton("tron-chat", "MEGAMIND", "Megamind panel", () => run("layout.toggle", { id: "space-side" })))
        .child(textButton("tron-look", "LOOK", "Settings › Look", () => run("app.settings", { section: "look" })))
        .child(v_flex().pl(10).items_end()
          .child(div().font_family(HEAD).font_weight(700).text_size(15).text_color(ICE).child(`${hh}:${mm}`))
          .child(div().font_family(HEAD).text_size(7.5).text_color(CYAN).child("GRID TIME"))));
  }

  // ─────────────────────────── identity disc ───────────────────────────
  disc(t) {
    const ag = agents();
    const working = ag.filter((a) => a.status === "working").length;
    const blocked = ag.filter((a) => a.status === "blocked").length;
    const user = up(home().split("/").pop());
    const hot = blocked > 0 ? ORANGE : CYAN;
    const S = 132;
    const ring = (file, size, color, ms, opacity = 1) => {
      const off = (S - size) / 2;
      let el = svg(A + file).size(size).text_color(color).opacity(opacity);
      if (ms) el = el.spin(ms);
      return div().absolute().top(off).left(off).size(size).child(el);
    };
    const rings = div().relative().size(S).flex_none()
      .child(div().absolute().top(10).left(10).size(S - 20).rounded(S).bg(hot + "10"))
      .child(ring("ring-outer.svg", S, hot, 14000))
      .child(ring("ring-ticks.svg", S, hot, 0, 0.5))
      .child(ring("ring-mid.svg", S - 10, ICE, working ? 2600 : 9000, 0.9))
      .child(ring("ring-inner.svg", S - 30, hot, 6000, 0.8))
      .child(ring("ring-core.svg", S - 40, hot, 0, 0.7))
      .child(v_flex().absolute().top(0).left(0).size(S).items_center().justify_center()
        .child(div().font_family(HEAD).font_weight(900).text_size(26).text_color(ICE).child(String(ag.length)))
        .child(div().font_family(HEAD).text_size(6).text_color(hot).child("PRGM")));

    const stat = (label, value, color) => h_flex().justify_between().w_full()
      .child(div().font_family(HEAD).text_size(8).text_color(t.dim).child(label))
      .child(div().font_family(HEAD).font_weight(700).text_size(10).text_color(color).child(String(value)));

    return h_flex().id("tron-disc").size_full().items_center().gap(14).px(14)
      .bg("#000306aa").border_b(1).border_color(LINE)
      .child(rings)
      .child(v_flex().flex_1().min_w(0).gap(5)
        .child(div().font_family(HEAD).text_size(8).text_color(CYAN).child("IDENTITY DISC"))
        .child(div().truncate().font_family(HEAD).font_weight(800).text_size(13).text_color(ICE).child(user))
        .child(div().h(1).w_full().bg(LINE))
        .child(stat("ACTIVE", working, CYAN))
        .child(stat("DEREZZ RISK", blocked, blocked ? ORANGE : t.dim))
        .child(stat("SPACES", spaces().length, t.muted))
        .child(div().font_family(BODY).text_size(11).text_color(blocked ? ORANGE : t.dim)
          .when(blocked > 0, (el) => el.loop("opacity", { from: 0.4, to: 1, period: 600 }))
          .child(blocked ? "▲ USER REQUIRED" : "◆ NOMINAL")));
  }

  // ──────────────────────────── pane header ────────────────────────────
  pane(t) {
    const id = props()?.pane;
    const all = panes();
    const p = all.find((x) => x.pane === id);
    if (!p) return div();
    const title = p.title && p.title !== p.terminal && !/^t\d+$/.test(p.title) ? p.title : null;
    const name = p.name || ((p.program?.agent || p.program?.shell) && p.program.name) || title || p.program?.name || "terminal";
    const st = p.status;
    const col = st === "blocked" ? ORANGE : p.focused ? CYAN : t.dim;
    const btn = (key, icon, command, args) => h_flex().id(`tron-ph-${key}-${id}`).size(20).items_center().justify_center()
      .text_color(t.dim).hover((s) => s.text_color(CYAN).bg(CYAN + "1a"))
      .on_click((_e, cx) => { cx.stop_propagation(); run(command, args); })
      .child(svg(A + icon).size(12));
    return h_flex().id(`tron-ph-${id}`).size_full().px(10).gap(8).items_center()
      .bg(p.focused ? "#021a22" : "#01090d")
      .border_b(1).border_color(p.focused ? CYAN + "99" : LINE)
      .on_hover((h, cx) => { this.hovered = h; cx.notify(); })
      .on_click(() => run("pane.focus", { pane: id }))
      .child(div().w(2).h(14).bg(col).when(st === "working", (el) => el.loop("opacity", { from: 0.25, to: 1, period: 700 })))
      .child(div().flex_none().font_family(HEAD).font_weight(700).text_size(9.5).text_color(p.focused ? ICE : t.muted).child(up(name)))
      .child(div().flex_none().font_family(HEAD).text_size(8).text_color(LINE).child("//"))
      .child(div().flex_1().min_w(0).truncate().font_family(BODY).font_weight(500).text_size(12.5).text_color(t.dim)
        .child(p.branch ? `${short(p.cwd)}  ⟐ ${p.branch}` : short(p.cwd)))
      .when(st === "working", (el) => el.child(div().flex_none().font_family(HEAD).text_size(8).text_color(CYAN)
        .frames(["▰▱▱▱", "▰▰▱▱", "▰▰▰▱", "▰▰▰▰", "▱▰▰▰", "▱▱▰▰", "▱▱▱▰", "▱▱▱▱"], 110)))
      .when(st === "blocked", (el) => el.child(div().flex_none().px(6).border_1().border_color(ORANGE).bg(ORANGE + "22")
        .font_family(HEAD).text_size(8).font_weight(700).text_color(ORANGE)
        .loop("opacity", { from: 0.45, to: 1, period: 500 }).child("NEEDS USER")))
      .when(st === "done", (el) => el.child(div().flex_none().font_family(HEAD).text_size(8).text_color(t.done).child("◆ COMPLETE")))
      .when(p.zoomed, (el) => el.child(div().flex_none().font_family(HEAD).text_size(8).text_color(CYAN).child("[ ZOOM ]")))
      .when(this.hovered, (el) => el
        .child(btn("r", "split-right.svg", "pane.split", { direction: "right", pane: id }))
        .child(btn("d", "split-down.svg", "pane.split", { direction: "down", pane: id }))
        .child(btn("z", p.zoomed ? "unzoom.svg" : "zoom.svg", "pane.zoom", { pane: id }))
        .child(btn("x", "close.svg", "pane.close", { pane: id })));
  }

  // ──────────────────────────── status line ────────────────────────────
  status(t) {
    const ag = agents();
    const count = (s) => ag.filter((a) => a.status === s).length;
    const sp = spaces();
    const space = sp.find((s) => s.active);
    const seg = (label, value, color) => h_flex().gap(5).items_center().flex_none()
      .child(div().font_family(HEAD).text_size(7.5).text_color(t.dim).child(label))
      .child(div().font_family(HEAD).font_weight(700).text_size(9.5).text_color(color).child(String(value)));
    const sep = () => div().w(1).h(12).bg(LINE).flex_none();
    const scanner = div().relative().w(120).h(2).bg(LINE).flex_none().overflow_hidden()
      .child(div().absolute().top(0).w(28).h(2).bg(CYAN).loop("left", { from: -28, to: 120, period: 2400, easing: "linear" }));
    return h_flex().id("tron-status").size_full().px(14).gap(12).items_center()
      .child(div().size(6).bg(CYAN).flex_none().loop("opacity", { from: 0.2, to: 1, period: 1400 }))
      .child(div().flex_none().font_family(HEAD).font_weight(700).text_size(8.5).text_color(CYAN).child("GRID ONLINE"))
      .child(scanner)
      .child(sep())
      .child(seg("ACTIVE", count("working"), CYAN))
      .child(seg("BLOCKED", count("blocked"), count("blocked") ? ORANGE : t.dim))
      .child(seg("DONE", count("done"), t.done))
      .child(seg("IDLE", count("idle"), t.muted))
      .child(sep())
      .child(div().flex_1().min_w(0).truncate().font_family(BODY).font_weight(600).text_size(12).text_color(t.muted)
        .child(space ? `SECTOR ▸ ${up(space.name)}${space.branch ? "  ⟐ " + space.branch : ""}` : ""))
      .child(div().flex_none().font_family(HEAD).text_size(8).text_color(t.dim).child("END OF LINE"));
  }
}
