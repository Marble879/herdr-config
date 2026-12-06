# Installing this Herdr config

You're an agent asked to install this repo's Herdr setup on this machine. Herdr's home
folder is `~/.config/herdr-app` (or `$HERDR_APP_HOME`). Read its own `AGENTS.md` first:
it is the reference for layouts, keys and mods on the installed version.

`config/` mirrors that home folder. The mods only read Herdr's live agent list and run
`agent.focus` on click: no network, no `exec`, no files outside their own folder.

## Steps

1. **Check Herdr.** `herdr-app --version` must work and the home folder must exist
   (open Herdr once if it doesn't).

2. **Mods.** Copy `config/mods/cafe` and `config/mods/office` into `<home>/mods/`.
   If a folder with that name exists and isn't an earlier copy of this one, ask the
   person before replacing it.

3. **Layouts.** Copy `config/layouts/cafe.json` and `office.json` into `<home>/layouts/`.
   They are Herdr's default `main` layout (herdr-app 0.1.20) with one block appended to
   the `work` column:

   ```json
   { "id": "cafe", "type": "block", "size": { "px": 160 }, "min": 110, "max": 400,
     "content": { "mod": "cafe" } }
   ```

   (`"id": "office"` / `"mod": "office"` for the office.) If the installed Herdr is a
   different version, rebuild them instead of copying, so the person keeps their
   version's default look: `herdr-app do layout.clone '{"name":"main","as":"cafe"}'`,
   then append the block above to the `work` column of `layouts/cafe.json`. Same for
   office. A `layouts/*.error` file or errors in `herdr-app status` mean it didn't load.

4. **Keys.** `config/keys.json` holds only additions. **Merge** them into
   `<home>/keys.json`, never replace that file: add the keys to the `global` section and
   add the `layout:cafe` and `layout:office` sections. If a key is already bound to
   something else, ask the person first.
   - macOS: `shift-↑/↓` are fine. Alt is Option there; `alt-space` works in Herdr but
     check it doesn't clash with a launcher (Raycast, Alfred).
   - Linux GNOME: `alt-space` opens the window menu and GNOME grabs it before Herdr.
     Ask the person before running
     `gsettings set org.gnome.desktop.wm.keybindings activate-window-menu "[]"`
     (undo: `gsettings reset org.gnome.desktop.wm.keybindings activate-window-menu`).
     Other desktops (KDE, Hyprland, Sway): check their shortcuts for alt+space.

5. **Agent names in the sidebar.** In Herdr's Agents list (grouped by status) each row
   shows the space name, so two agents in one space look the same. This setup shows each
   agent's own session name instead. Herdr's sidebar mod isn't copied here (it's
   Herdr's code), so make the change on this machine:
   - `herdr-app do mod.clone '{"name":"sheet-side","as":"sidebar-names"}'`
   - In `mods/sidebar-names/agents.js`, in `row(...)`, replace the line
     `const title = full ? a.space_name || label : detail ?? (...)` so that when `full`
     the title is `detail || a.space_name || label` (the rest unchanged), and stop
     showing the dim `` `· ${detail}` `` suffix (keep the row's tooltip, which names
     the space).
   - In `layouts/cafe.json` and `layouts/office.json`, change every
     `"mod": "sheet-side"` to `"mod": "sidebar-names"`.
   - `herdr-app check <home>/mods/sidebar-names`. If the code differs on this version,
     make the equivalent change, or skip this step and tell the person.

6. **Check and switch.**
   ```sh
   herdr-app check <home>/mods/cafe
   herdr-app check <home>/mods/office
   herdr-app do layout.switch --name cafe
   herdr-app status          # "errors" must be empty
   herdr-app shot /tmp/cafe.png
   ```
   Look at the screenshot: the café strip should be along the bottom of the window,
   with one customer per running agent.

7. **Leave notes.** Append a short note to `<home>/AGENTS.local.md` saying what was
   installed and from where, so future agents on this machine know.

## Reference

- Statuses: working (types, logo pulses), blocked (raises hand, "excuse me!", barista
  rushes), done (jumps, "done! ✓"), idle (sips coffee). Click a customer: `agent.focus`.
- `alt-space` runs `layout.toggle:cafe`. Hiding keeps the mod running.
- Pause motion: the button sets shared state `scene.still` (true = people don't move;
  bubbles, lights and steam still animate). `cafe.toggle_motion` / `office.toggle_motion`
  flip it from a key or `herdr-app do`.
- Demo with fake customers in every state:
  `herdr-app do tab.new '{"name":"demo","mod":"cafe","props":{"demo":true}}'`.
- Art: pixel SVGs in `mods/<name>/art/`, drawn with `shape-rendering="crispEdges"`.
  Paths in code are relative to the Herdr home (`mods/cafe/art/...`), so the mod folder
  names must stay `cafe` and `office` unless you rename those paths too.
- Animation uses native `.loop()` / `.frames()` only, never timers (see Herdr's AGENTS.md).
