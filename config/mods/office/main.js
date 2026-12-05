// The Office: every agent herdr knows about gets a desk and a little pixel
// worker. Working agents type, blocked ones wave for help, done ones jump,
// idle ones doze off. Click a worker to jump to that agent.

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


const ART = "mods/office/art";
// "Pause motion" stops the people moving (café and office share it); bubbles keep going.
const STILL = "scene.still";
const move = (el, prop, policy) => (shared(STILL) === true ? el : el.loop(prop, policy));
const pic = (file, w, h) => image(`${ART}/${file}`).w(w).h(h);
const WALL = "#2f3440";
const WALL_TRIM = "#3a4150";
const FLOOR = "#5b4636";
const FLOOR_LINE = "#4e3c2e";
const SKIN = ["#f1c27d", "#f6d3b3", "#8d5524", "#ffdbac", "#c68642", "#e0ac69"];

const DESK_W = 120;
const HEIGHT = 150;

function hash(s) {
  let h = 7;
  for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h;
}

export default class Office extends View {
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

    const cubicles = list.map((a) => this.cubicle(a, t));
    const row = h_flex()
      .id("office-row")
      .absolute()
      .top(0)
      .left(0)
      .size_full()
      .items_end()
      .gap(14)
      .px(16)
      .pb(6)
      .overflow_x_scroll()
      .child(this.decor("window.svg", 64, 48, 70))
      .children(
        cubicles.length
          ? cubicles
          : [
              v_flex()
                .h(HEIGHT - 20)
                .justify_center()
                .px(20)
                .text_color("#d8d0c0")
                .text_size(13)
                .child("The office is empty.")
                .child(div().text_color("#9aa3b2").child("Start an agent and someone will show up for work.")),
            ],
      )
      .child(this.decor("cooler.svg", 32, 72, 0))
      .child(this.decor("plant.svg", 40, 64, 0));

    return div()
      .id("office")
      .relative()
      .size_full()
      .min_h(HEIGHT)
      .bg(WALL)
      .overflow_hidden()
      // wall trim + floor
      .child(div().absolute().left(0).right(0).bottom(46).h(4).bg(WALL_TRIM))
      .child(
        div()
          .absolute()
          .left(0)
          .right(0)
          .bottom(0)
          .h(46)
          .bg(FLOOR)
          .child(div().absolute().left(0).right(0).top(15).h(1).bg(FLOOR_LINE))
          .child(div().absolute().left(0).right(0).top(31).h(1).bg(FLOOR_LINE)),
      )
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

  decor(file, w, h, lift) {
    return div().flex_none().pb(lift).child(image(`${ART}/${file}`).w(w).h(h));
  }

  cubicle(a, t) {
    const n = hash(a.address) % 6;
    const skin = SKIN[n];
    const st = a.status;
    const color =
      { working: t.working, blocked: t.blocked, done: t.done, idle: t.idle }[st] ?? t.unknown;

    const charLeft = 48;
    const deskTop = 70;
    const charTop = st === "idle" ? 34 : 26;

    // the worker
    let person = div()
      .absolute()
      .left(charLeft)
      .top(charTop)
      .child(image(`${ART}/p${n}.svg`).w(40).h(48));
    if (st === "done") person = move(person, "top", { from: charTop, to: charTop - 8, period: 650 });
    if (st === "blocked") person = move(person, "left", { from: charLeft - 2, to: charLeft + 2, period: 300 });
    if (st === "idle") person = person.opacity(0.85);

    // hands on the desk (typing when working)
    const hand = (x, period) => {
      let h = div().absolute().left(x).top(deskTop - 3).w(7).h(4).bg(skin);
      return st === "working" ? move(h, "top", { from: deskTop - 3, to: deskTop - 7, period }) : h;
    };

    // raised hand when blocked
    const raised =
      st === "blocked"
        ? div()
            .absolute()
            .left(charLeft + 38)
            .top(14)
            .w(6)
            .h(18)
            .bg(skin)
            .when(shared(STILL) !== true, (el) => el.loop("top", { from: 10, to: 16, period: 400 }))
        : null;

    // monitor + screen glow
    const glow =
      st === "working"
        ? div().absolute().left(10).top(deskTop - 28).w(28).h(16).bg(color).loop("opacity", { from: 0.35, to: 0.8, period: 500 })
        : st === "idle"
          ? null
          : div().absolute().left(10).top(deskTop - 28).w(28).h(16).bg(color).opacity(0.55);

    // speech bubble
    const bubble = this.bubble(st, color);

    const where = `${a.space_name} / ${a.tab_name}`;
    const name = a.pane_name ?? a.program?.name ?? a.app ?? "agent";

    return v_flex()
      .id(`desk-${a.address}`)
      .flex_none()
      .w(DESK_W)
      .items_center()
      .cursor_pointer()
      .on_click(() => a.demo || run("agent.focus", { terminal: a.address }))
      .child(
        div()
          .relative()
          .w(DESK_W)
          .h(HEIGHT - 28)
          .when(Boolean(bubble), (el) => el.child(bubble))
          .child(person)
          .when(Boolean(raised), (el) => el.child(raised))
          .child(div().absolute().left(6).top(deskTop - 32).child(image(`${ART}/monitor.svg`).w(36).h(32)))
          .when(Boolean(glow), (el) => el.child(glow))
          .child(div().absolute().left(0).top(deskTop).child(image(`${ART}/desk.svg`).w(DESK_W).h(48)))
          .child(hand(charLeft + 4, 220))
          .child(hand(charLeft + 29, 260))
          .child(div().absolute().left(98).top(deskTop - 12).child(image(`${ART}/mug.svg`).w(12).h(12))),
      )
      .child(
        h_flex()
          .gap(5)
          .items_center()
          .px(6)
          .py(1)
          .rounded(3)
          .bg("#00000055")
          .border(a.focused ? 1 : 0)
          .border_color(color)
          .hover((s) => s.bg("#00000088"))
          .max_w(DESK_W)
          .child(div().w(6).h(6).rounded_full().bg(color).flex_none())
          .child(
            div()
              .text_size(10)
              .text_color("#eeeeee")
              .truncate()
              .child(`${name} · ${where}`),
          ),
      );
  }

  bubble(st, color) {
    const box = (content) =>
      div()
        .absolute()
        .left(70)
        .top(0)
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

    if (st === "working") return box(div().w(44).frames(["typing", "typing.", "typing..", "typing..."], 300));
    if (st === "blocked")
      return box(div().font_semibold().text_color("#c0392b").child("need you!")).left(0).loop("opacity", { from: 0.5, to: 1, period: 700 });
    if (st === "done") return box(div().font_semibold().child("done! ✓"));
    if (st === "idle") return box(div().w(20).frames(["z", "zZ", "zZz", "zZ"], 500));
    return null;
  }
}
