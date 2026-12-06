# herdr-config

My [Herdr](https://herdr.dev) setup: a pixel-art **Agent Café** where every coding agent
I'm running is a customer at a table, plus an **Office** version of the same idea.

![Agent Café](images/cafe.png)

Each customer is a live agent. What they do tells you its status at a glance:

| Agent status | In the café | In the office |
|---|---|---|
| **working** | types on their laptop, logo pulses, "typing..." | types, screen flickers |
| **blocked** (needs you) | raises a hand, "excuse me!", the barista rushes over: "coming!" | waves, "need you!" |
| **done** | jumps for joy, "done! ✓" | jumps, "done! ✓" |
| **idle** | sips coffee, steam rising, "sip... ahh" | dozes off, "zZz" |

Click a customer to jump straight to that agent's terminal.

Too lively? The **Pause motion** button in the top-right corner freezes the people
(no typing, jumping, fidgeting or pacing). Speech bubbles like "excuse me!" and
"coming!" keep going, so you still see who needs you. The choice is saved and shared
by the café and the office.

![Office](images/office.png)

## What's in here

```
config/                      mirrors ~/.config/herdr-app
  mods/cafe/                 the café scene (main.js + pixel-art SVGs)
  mods/office/               the office scene
  layouts/cafe.json          Herdr's default layout + a 160px café strip at the bottom
  layouts/office.json        same, with the office
  keys.json                  only my additions, to merge into your own keys.json
images/                      screenshots
AGENTS.md                    step-by-step install guide for an AI agent
```

### Agent names in the sidebar

Herdr's Agents list normally leads with the space name, so two agents in the same
space look the same. Here each row shows the agent's session name instead (what it's
working on), with the space in the tooltip. This is a small edit to a copy of Herdr's
own sidebar mod, so it isn't in this repo: [AGENTS.md](AGENTS.md) tells the
installing agent how to make it.

### Keys

| Key | Does |
|---|---|
| `alt-space` | show / hide the café (or office) strip |
| `shift-↑` / `shift-↓` | previous / next agent |
| `alt-←` / `alt-→` | pane left / right *(Herdr default)* |
| `alt-↑` / `alt-↓` | previous / next agent *(Herdr default)* |
| `alt-1` … `alt-9` | jump to space 1–9 *(Herdr default)* |

`ctrl-shift-l` cycles layouts: café, office, and Herdr's normal one.

## Install

**With an AI agent (easiest):** clone this repo, open your agent in it and say:

> Install this Herdr config on this machine.

It follows [AGENTS.md](AGENTS.md): it copies the mods and layouts, merges the keys
without touching your own, checks everything loads and switches to the café.

**By hand (Linux):**

```sh
git clone git@github.com:Marble879/herdr-config.git
cd herdr-config
cp -r config/mods/cafe config/mods/office ~/.config/herdr-app/mods/
cp config/layouts/*.json ~/.config/herdr-app/layouts/
# merge config/keys.json into ~/.config/herdr-app/keys.json by hand
herdr-app do layout.switch --name cafe
```

On GNOME, `alt-space` is taken by the window menu. To free it:
`gsettings set org.gnome.desktop.wm.keybindings activate-window-menu "[]"`
(undo: `gsettings reset org.gnome.desktop.wm.keybindings activate-window-menu`).

### Demo mode

Both scenes take a `demo` prop that shows five made-up customers in every state.
That's how the screenshots above were taken:

```sh
herdr-app do tab.new '{"name":"demo","mod":"cafe","props":{"demo":true}}'
```

## Credits

- **[Herdr](https://herdr.dev)**: the app, its mod API, and the default `main` layout.
  `layouts/cafe.json` and `layouts/office.json` are copies of Herdr's `main` layout
  (from herdr-app 0.1.20) with one block added.
- **Pixel art and mod code**: original, made for this repo with
  [Claude Code](https://claude.com/claude-code). No third-party sprites or assets are used.
- Inspired by the people in the Herdr community who turned their agents into little
  office workers.
