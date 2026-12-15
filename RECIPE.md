# Tron Legacy

Um layout para o Herdr/Megamind inspirado em *TRON: O Legado*. A janela vira o Grid: um chão neon em perspectiva brilha atrás de terminais translúcidos, um Identity Disc gira no topo da sidebar, e um rastro de light cycle corre por baixo da barra de título. O visual é todo preto, ciano (`#6ff6ff`) e gelo (`#d9fbff`), com laranja (`#ff9a1f`) para alertas, à maneira do Clu.

![Tron Legacy](preview.png)

## What you see

Top to bottom:

1. **Title bar, 56px** (`tron-hud`, role `top`, window drag). Its background is `#000306cc` with a 1px `#6ff6ff66` line beneath it. From the left:
   - a 3px pulsing cyan bar beside "T R O N" (Orbitron 900, 15px) and "ENCOM · OS 12 · GRID" (7.5px cyan);
   - the active space's tabs as HUD chips: a two-digit number in Orbitron, the name uppercase in Rajdhani 600 14px, and a status dot;
   - a `+` new-tab button;
   - ⌘ RUN, MEGAMIND and LOOK buttons;
   - a `HH:MM` clock labelled "GRID TIME".
   An orange 180px light-cycle trail loops along the bottom edge every 7s.
2. **Grid row** (10px padding, 10px gaps), over a full-window background image (`mods/tron-hud/img/grid.jpg`, cover):
   - **Sidebar, 280px** (200–460), `#010b10d9`, 1px `#1d7f94` border:
     - the Identity Disc block, 156px: five SVG rings (segmented outer, ticks, mid arcs, inner dashes, core) spinning at different speeds, with the agent count in the centre and "PRGM" under it. Beside it: IDENTITY DISC, the user name, ACTIVE / DEREZZ RISK / SPACES counters and NOMINAL or USER REQUIRED;
     - the shipped `sheet-side` spaces list;
     - the shipped `sheet-side` agents list.
   - **Main**: the active tab. Every pane gets a frame: 10px gap, `#00050866` background, 1px `#14687a` border, a 2px `#6ff6ff` border when focused, veil 0.25. Each pane has a 28px `tron-hud` header (role `pane`) showing the program name uppercase in Orbitron, `//`, then the folder and `⟐ branch`.
   - **Megamind panel, 310px** (`mm-space`, block id `space-side`), toggled by the MEGAMIND button.
3. **Status bar, 30px**: a row with background `#000306d9` and a 1px `#6ff6ff55` border, holding:
   - `tron-hud` role `status`: a pulsing square, GRID ONLINE, a 120px scanner track with a cyan blip, ACTIVE/BLOCKED/DONE/IDLE counts, `SECTOR ▸ <space>  ⟐ <branch>`, and END OF LINE;
   - `mm-usage`, 420px.

Terminals use `terminal_opacity: 0.7`, so the Grid glows faintly through them. Fonts: JetBrains Mono 13.5 for terminals, Rajdhani for the UI, Orbitron for the HUD.

## How it behaves

- **working**: the tab dot and the pane-header bar pulse cyan (700ms), and the pane header shows a `▰▱` loader (`frames`, 110ms). The disc's mid ring speeds up from 9s to 2.6s per turn.
- **blocked**: the tab chip turns orange and its dot blinks (400ms). The pane header shows a blinking NEEDS USER badge. The whole disc turns orange, DEREZZ RISK counts the blocked agents, and "▲ USER REQUIRED" blinks.
- **done**: a green `#3dffb0` dot on the tab, and "◆ COMPLETE" in the pane header.
- **idle**: dim (`#4f9fb0`).
- **Clicks**:
  - a tab chip runs `tab.select`; `+` runs `tab.new`;
  - ⌘ RUN runs `app.palette`; MEGAMIND runs `layout.toggle {id:"space-side"}`; LOOK runs `app.settings {section:"look"}`;
  - hovering a pane header shows split right, split down, zoom and close (`pane.split`, `pane.zoom`, `pane.close`); clicking the header focuses the pane.
- The clock checks every 15s and redraws only when the minute changes. Every other animation is native (`loop`, `spin`, `frames`); none uses a timer.

## Built from

- `layouts/tron.json`, a root `column`:
  - `tron-top` block;
  - `grid` row: `sidebar` column (`disc`, `spaces`, `agents`), `main` tab block, `space-side`;
  - `tron-bottom` row: `tron-status`, `usage`.
  Root settings: `titlebar: "none"`, `traffic_lights: [16, 20]`, `theme: "tron"`, `preview: "layouts/tron.svg"`.
- `themes/tron.json`: the layout's own theme (terminal background `#02080c`, ANSI in cyan/orange/green, and panel colors).
- `mods/tron-hud/`: one mod with four roles (`top`, `disc`, `pane`, `status`).
  - It uses `spaces()`, `agents()`, `panes()`, `theme()`, `home()`, `window()` and `run()`.
  - Its art: `svg/` (rings and icons, tinted), `img/grid.jpg` (2880×1800, a perspective grid with a horizon glow, city outlines and light-cycle trails, rendered from a canvas script), and `fonts/` (Orbitron and Rajdhani, OFL).
- Shipped mods it uses: `sheet-side`, `mm-space`, `mm-usage`.

## Watch out

- `mm-space` and `mm-usage` ship only with Megamind's Herdr. On plain Herdr, remove the `space-side` and `usage` blocks.
- Copy `themes/tron.json` along with the layout. Without it, the theme falls back to the default.
- The title bar leaves 88px on the left for the macOS window buttons (not in fullscreen).
- The orange trail needs the bar's width: it is measured with `on_size_change`.
- Keep the background image dark. With brighter lines, the terminal text loses contrast at opacity 0.7.

## Done when

- `herdr-app check mods/tron-hud` passes.
- `herdr-app do layout.switch '{"name":"tron"}'` shows the Grid behind the panes, the disc spinning and the trail running.
- Starting an agent makes its tab and header pulse cyan; a blocked agent turns the disc orange.
- Tron Legacy shows up in Settings → Look with its preview.
