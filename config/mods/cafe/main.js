// Agent Café: every agent is a customer at a café table with a laptop.
// Working agents type, blocked ones wave for the barista, done ones jump for
// joy, idle ones sip their coffee. Click a customer to jump to that agent.

import { View, div, image } from "gpui-kit";
import { h_flex, v_flex } from "gpui-base";
import { agents, checking, nextCommand, props, run, setShared, shared, theme } from "herdr";
// Demo customers, for screenshots: open with props { demo: true }.
const DEMO = [
  ["d1", "working", "api", "refactor"],
  ["d2", "blocked", "web", "auth"],
  ["d3", "done", "docs", "readme"],
  ["d4", "idle", "infra", "ci"],
  ["d5", "working", "mobile", "ui"],
].map(([address, status, space_name, tab_name], i) => ({
  address, status, space_name, tab_name, app: "claude-code", program: { name: "Claude Code" },
  pane_name: null, focused: false, seq: i, demo: true,
}));


const ART = "mods/cafe/art";
const WALL = "#4a3328";
const WAINSCOT = "#33231b";
const TRIM = "#6e4420";
const CHALK = "#eae6da";
const BULBS = ["#ffd27a", "#ffb35c", "#fff1c1", "#ff9e7a"];
const SKIN = ["#f1c27d", "#f6d3b3", "#8d5524", "#ffdbac", "#c68642", "#e0ac69"];

const W = 120; // one table
const H = 122; // scene height above the name tag

function hash(s) {
  let h = 7;
  for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h;
}

// "Pause motion" stops the people moving (café and office share it); bubbles keep going.
const STILL = "scene.still";
const move = (el, prop, policy) => (shared(STILL) === true ? el : el.loop(prop, policy));

const at = (x, y) => div().absolute().left(x).top(y);
const pic = (file, w, h) => image(`${ART}/${file}`).w(w).h(h);

export default class Cafe extends View {
  // `<mod>.toggle_motion` (a key or `herdr-app do`) flips "Pause motion" too.
  init(_props, cx) {
    if (checking()) return;
    cx.spawn(async (cx) => {
      for (;;) {
        const c = await nextCommand();
        if (String(c).endsWith("toggle_motion")) setShared(STILL, shared(STILL) !== true);
        cx.notify();
      }
    });
  }

  render() {
    const t = theme();
    const list = props()?.demo ? DEMO : agents();

    const row = h_flex()
      .id("cafe-row")
      .absolute()
      .top(0)
      .left(0)
      .size_full()
      .items_end()
      .gap(12)
      .px(14)
      .pb(6)
      .overflow_x_scroll()
      .child(this.counter(list))
      .child(this.chalkboard())
      .children(list.length ? list.map((a) => this.table(a, t)) : [this.closedSign()])
      .child(div().flex_none().pb(8).child(pic("pastry.svg", 64, 72)))
      .child(div().flex_none().child(pic("plant.svg", 40, 64)));

    return div()
      .id("cafe")
      .relative()
      .size_full()
      .min_h(150)
      .bg(WALL)
      .overflow_hidden()
      .child(div().absolute().left(0).right(0).bottom(48).h(40).bg(WAINSCOT))
      .child(div().absolute().left(0).right(0).bottom(88).h(3).bg(TRIM))
      .child(div().absolute().left(0).bottom(0).h(48).child(pic("floor.svg", 3000, 48)))
      .child(this.lights())
      .child(row)
      .child(this.motionButton());
  }

  motionButton() {
    const still = shared(STILL) === true;
    return h_flex()
      .id("motion")
      .absolute()
      .top(16)
      .right(10)
      .gap(5)
      .items_center()
      .px(7)
      .py(2)
      .rounded(4)
      .bg("#00000055")
      .text_size(10)
      .text_color("#eeeeee")
      .opacity(0.75)
      .cursor_pointer()
      .hover((s) => s.bg("#00000099").opacity(1))
      .on_click(() => setShared(STILL, !still))
      .child(
        still
          ? pic("play.svg", 7, 8)
          : h_flex().gap(2).child(div().w(2).h(8).bg("#eeeeee")).child(div().w(2).h(8).bg("#eeeeee")),
      )
      .child(still ? "Resume motion" : "Pause motion");
  }

  // String lights along the top of the wall: each bulb twinkles on its own beat.
  lights() {
    const bulbs = [];
    for (let i = 0; i < 70; i++) {
      bulbs.push(
        div()
          .flex_none()
          .w(5)
          .h(6)
          .mt(i % 2 ? 3 : 0)
          .rounded(3)
          .bg(BULBS[i % BULBS.length])
          .loop("opacity", { from: 0.45, to: 1, period: 1300 + (i % 5) * 370 }),
      );
    }
    return div()
      .absolute()
      .left(0)
      .right(0)
      .top(4)
      .child(div().absolute().left(0).right(0).top(2).h(1).bg("#1e1410"))
      .child(h_flex().gap(22).px(10).children(bulbs));
  }

  counter(list) {
    const blocked = list.some((a) => a.status === "blocked");
    const busy = list.some((a) => a.status === "working");
    let bubble = null;
    if (blocked) bubble = this.box("#c0392b", div().font_semibold().text_color("#c0392b").child("coming!")).loop("opacity", { from: 0.6, to: 1, period: 600 });
    else if (busy) bubble = this.box("#1f5c45", div().w(48).frames(["brewing", "brewing.", "brewing..", "brewing..."], 350));

    // The barista paces behind the counter; hurries when someone needs them.
    const barista = move(
      at(52, 30).child(pic("barista.svg", 40, 48)),
      "left",
      blocked ? { from: 50, to: 96, period: 900 } : { from: 46, to: 76, period: 4200 },
    );

    return v_flex()
      .flex_none()
      .w(144)
      .items_center()
      .child(
        div()
          .relative()
          .w(144)
          .h(H)
          .when(Boolean(bubble), (el) => el.child(bubble.left(84).top(6)))
          .child(barista)
          .child(at(0, 26).child(pic("counter.svg", 144, 96))),
      )
      .child(this.tag("#1f5c45", "Agent Café", false));
  }

  chalkboard() {
    const line = (l, r) =>
      h_flex().justify_between().gap(6).child(div().child(l)).child(div().child(r));
    return div()
      .flex_none()
      .pb(58)
      .child(
        v_flex()
          .w(104)
          .p(5)
          .bg("#24302a")
          .border(4)
          .border_color(TRIM)
          .text_size(9)
          .text_color(CHALK)
          .child(div().w_full().text_center().font_semibold().text_color("#ffd27a").child("~ MENU ~"))
          .child(line("latte", "4"))
          .child(line("flat white", "4"))
          .child(line("tokens", "∞"))
          .child(line("bug fixes", "free")),
      );
  }

  closedSign() {
    return v_flex()
      .h(H - 20)
      .justify_center()
      .px(16)
      .text_size(13)
      .text_color(CHALK)
      .child("No customers yet.")
      .child(div().text_color("#bfae98").child("Start an agent and they'll grab a table."));
  }

  table(a, t) {
    const n = hash(a.address) % 6;
    const skin = SKIN[n];
    const st = a.status;
    const color = { working: t.working, blocked: t.blocked, done: t.done, idle: t.idle }[st] ?? t.unknown;

    const top = st === "idle" ? 32 : 30;
    let person = at(40, top).child(pic(`p${n}.svg`, 40, 48));
    if (st === "done") person = move(person, "top", { from: top, to: top - 8, period: 650 });
    if (st === "blocked") person = move(person, "left", { from: 38, to: 42, period: 320 });

    const hand = (x, period) => {
      const h = at(x, 70).w(6).h(4).bg(skin);
      return st === "working" ? move(h, "top", { from: 70, to: 66, period }) : h;
    };

    // The laptop's logo glows in the agent's status color.
    const logo = at(58, 60).w(4).h(4).bg(color);
    const glow = st === "working" ? logo.loop("opacity", { from: 0.3, to: 1, period: 450 }) : st === "idle" ? logo.opacity(0.25) : logo;

    // Coffee steam, gently rising.
    const steam = (x, period) =>
      at(x, 52).w(2).h(5).rounded(1).bg("#ffffff").loop("opacity", { from: 0, to: 0.6, period });

    const bits = [
      at(36, 48).child(pic("chair.svg", 48, 36)),
      person,
      st === "blocked" ? move(at(80, 14).w(6).h(18).bg(skin), "top", { from: 14, to: 22, period: 380 }) : null,
      at(0, 74).child(pic("table.svg", W, 48)),
      at(42, 52).child(pic("laptop.svg", 36, 24)),
      glow,
      hand(36, 220),
      hand(78, 260),
      at(88, 64).child(pic("cup.svg", 15, 12)),
      st !== "working" ? steam(91, 1500) : null,
      st !== "working" ? steam(96, 1900) : null,
      this.bubble(st, color),
    ].filter(Boolean);

    const where = `${a.space_name} / ${a.tab_name}`;
    const name = a.pane_name ?? a.program?.name ?? a.app ?? "agent";

    return v_flex()
      .id(`table-${a.address}`)
      .flex_none()
      .w(W)
      .items_center()
      .cursor_pointer()
      .on_click(() => a.demo || run("agent.focus", { terminal: a.address }))
      .child(div().relative().w(W).h(H).children(bits))
      .child(this.tag(color, `${name} · ${where}`, a.focused));
  }

  tag(color, text, focused) {
    return h_flex()
      .gap(5)
      .items_center()
      .px(6)
      .py(1)
      .rounded(3)
      .bg("#00000066")
      .border(focused ? 1 : 0)
      .border_color(color)
      .hover((s) => s.bg("#00000099"))
      .max_w(W)
      .child(div().w(6).h(6).rounded_full().bg(color).flex_none())
      .child(div().text_size(10).text_color("#eeeeee").truncate().child(text));
  }

  box(color, content) {
    return div()
      .absolute()
      .px(5)
      .py(1)
      .rounded(6)
      .bg("#fdfdf6")
      .border(1)
      .border_color(color)
      .text_size(10)
      .text_color("#222222")
      .whitespace_nowrap()
      .child(content);
  }

  bubble(st, color) {
    let b = null;
    if (st === "working") b = this.box(color, div().w(44).frames(["typing", "typing.", "typing..", "typing..."], 300));
    else if (st === "blocked")
      b = this.box(color, div().font_semibold().text_color("#c0392b").child("excuse me!")).loop("opacity", { from: 0.5, to: 1, period: 700 });
    else if (st === "done") b = this.box(color, div().font_semibold().child("done! ✓"));
    else if (st === "idle") b = this.box(color, div().w(28).frames(["sip", "sip.", "sip..", "ahh"], 700));
    // Blocked customers raise their right hand, so their bubble goes on the left.
    return b ? b.left(st === "blocked" ? 0 : 70).top(4) : null;
  }
}
