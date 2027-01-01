# Panelwake

Twenty illustrated CSS themes for dashboards and tools. Each has a light and dark palette, distinct panel shapes, control states and animated artwork. The stylesheets use system fonts and embedded SVG, work offline and respect reduced motion.

**Live gallery** · Open the website in this repository’s **About** section. Choose **Examples** to see the selected theme on a full page.

[Use a theme](#use-a-theme) · [Browse all 20](#theme-index) · [Build and verify](#build-and-verify)

![The Phase Chamber gallery in dark mode, with a floating cube between folded planes, a sample chart and palette swatches](screenshots/gallery.png)

Use **←** and **→** to compare themes. Toggle light mode, select a chart channel or click a swatch to copy its color. **Get CSS** opens both export formats.

## See it in an interface

Switch themes while you explore the sample workspace. Change the chart range on Overview, edit a project on the board or adjust preferences in Settings. Edits stay in the current tab.

To open a specific combination, append one of these paths to the gallery’s base URL.

| Example | Path |
| --- | --- |
| Overview · Phase Chamber | `examples/?theme=phase-chamber&page=overview&mode=dark` |
| Projects · Abyssal Deco | `examples/?theme=abyssal-deco&page=projects&mode=light` |
| Settings · Shrine Circuit | `examples/?theme=shrine-circuit&page=settings&mode=dark` |

![The Projects example in the light Abyssal Deco theme](screenshots/projects.png)

To explore offline, download and extract the repository. Open [index.html](index.html) for the gallery or [examples/index.html](examples/index.html) for the sample pages. The gallery embeds both CSS formats. Keep the `examples/` and `full/` directories beside `index.html` for the examples. In local URLs, use `examples/index.html` before the query string.

## Use a theme

### Full CSS

Choose **Get CSS → Full CSS → Download** or copy a file from [full/](full/). Load it after your base styles. Set `data-theme` to the filename without `.css` on the root element or a container. Toggle `class="dark"` on that same element for dark mode.

Save this as `demo.html` beside the `full/` directory and open it in a browser. Remove the `dark` class to see the light version.

```html
<!doctype html>
<html lang="en" data-theme="phase-chamber" class="dark">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Phase Chamber</title>
    <link rel="stylesheet" href="full/phase-chamber.css">
    <style>
      body {
        margin: 0;
        padding: 1rem;
        background: var(--background);
        color: var(--foreground);
        font: 1rem/1.5 var(--font-sans);
      }
      article {
        max-width: 30rem;
        margin: 8vh auto;
        padding: 1.5rem;
        background-color: var(--card);
        color: var(--card-foreground);
        border: 1px solid var(--border);
      }
    </style>
  </head>
  <body>
    <article data-slot="card">
      <div data-slot="theme-art" aria-hidden="true"></div>
      <h1 data-slot="card-title">Phase Chamber</h1>
      <p>Calibration complete.</p>
    </article>
  </body>
</html>
```

Use the CSS variables anywhere in your layout. Add these optional attributes to bring the theme’s details to existing components. Your app manages behavior, keyboard support and accessible state.

| Component | Styling hooks |
| --- | --- |
| Artwork | Empty `div` with `data-slot="theme-art"` and `aria-hidden="true"`. It fills the available width at a 2:1 ratio. |
| Navigation | `data-sidebar="sidebar"` and `data-sidebar="menu-button"` with `data-active="true"` on the current item |
| Header | A `header` directly inside `data-slot="sidebar-inset"` |
| Page title | An `h1` inside `data-slot="page-header"` |
| Card | `data-slot="card"` and `data-slot="card-title"` |
| Action | `data-slot="button"` with `data-variant="default"` or `data-variant="destructive"` |
| Selected tab | `data-slot="tabs-trigger"` with `data-state="active"` |
| Table | `data-slot="table-head"` and `data-slot="table-row"` with `data-state="selected"` |

### tweakcn

Choose **Get CSS → tweakcn → Copy** and paste the entire stylesheet into the tweakcn CSS editor. You can also copy the matching file from [tweakcn/](tweakcn/). Each export contains 44 settings per mode under `:root` and `.dark`, including colors, fonts, spacing, radius and shadows. The editor can convert colors and approximate shadows. Use the full stylesheet for the illustrations, motion and component styling.

## Theme index

Add `#phase-chamber` to the gallery URL to open that theme in dark mode, or `?mode=light#phase-chamber` for light mode. The links below open the CSS files.

| Theme | Artwork | Full CSS | tweakcn |
| --- | --- | --- | --- |
| Paragon Relay (`#paragon-relay`) | Suspended crystal and blue induction rings | [Full](full/paragon-relay.css) | [Editor](tweakcn/paragon-relay.css) |
| Orbit Cathedral (`#orbit-cathedral`) | Violet arches and a tilted orbit | [Full](full/orbit-cathedral.css) | [Editor](tweakcn/orbit-cathedral.css) |
| Blacksite FM (`#blacksite-fm`) | Amber waveform and green signal meters | [Full](full/blacksite-fm.css) | [Editor](tweakcn/blacksite-fm.css) |
| Starboard 47 (`#starboard-47`) | Slanted color bands and a station number | [Full](full/starboard-47.css) | [Editor](tweakcn/starboard-47.css) |
| Periapsis Burn (`#periapsis-burn`) | Flight path around a planet | [Full](full/periapsis-burn.css) | [Editor](tweakcn/periapsis-burn.css) |
| Xeno Visor (`#xeno-visor`) | Jellyfish and cyan optical scales | [Full](full/xeno-visor.css) | [Editor](tweakcn/xeno-visor.css) |
| Gilded Cortex (`#gilded-cortex`) | Faceted gold profile and signal traces | [Full](full/gilded-cortex.css) | [Editor](tweakcn/gilded-cortex.css) |
| Abyssal Deco (`#abyssal-deco`) | Diving bell in a brass sunburst | [Full](full/abyssal-deco.css) | [Editor](tweakcn/abyssal-deco.css) |
| Phase Chamber (`#phase-chamber`) | Floating cube and folded planes | [Full](full/phase-chamber.css) | [Editor](tweakcn/phase-chamber.css) |
| Shrine Circuit (`#shrine-circuit`) | Copper petals and blue circuits | [Full](full/shrine-circuit.css) | [Editor](tweakcn/shrine-circuit.css) |
| Iron Uplink (`#iron-uplink`) | Tracking dish and satellite | [Full](full/iron-uplink.css) | [Editor](tweakcn/iron-uplink.css) |
| Kiln Almanac (`#kiln-almanac`) | Glazed amphora in a ring of firing marks and moon phases | [Full](full/kiln-almanac.css) | [Editor](tweakcn/kiln-almanac.css) |
| Wardian Garden (`#wardian-garden`) | Ferns outgrowing a glass case | [Full](full/wardian-garden.css) | [Editor](tweakcn/wardian-garden.css) |
| Lantern Alley (`#lantern-alley`) | Paper lanterns strung above night-market roofs | [Full](full/lantern-alley.css) | [Editor](tweakcn/lantern-alley.css) |
| Misprint Club (`#misprint-club`) | Two-color print proof with a halftone sun out of register | [Full](full/misprint-club.css) | [Editor](tweakcn/misprint-club.css) |
| Inkstone Ridge (`#inkstone-ridge`) | Ink-wash ridges, a vermilion sun and a seal | [Full](full/inkstone-ridge.css) | [Editor](tweakcn/inkstone-ridge.css) |
| Summit Express (`#summit-express`) | Red aerial tram above woodcut mountain peaks | [Full](full/summit-express.css) | [Editor](tweakcn/summit-express.css) |
| Velvet Cut (`#velvet-cut`) | Spinning record and a brass tonearm | [Full](full/velvet-cut.css) | [Editor](tweakcn/velvet-cut.css) |
| Jelly Reef (`#jelly-reef`) | Translucent jellyfish drifting over a coral reef | [Full](full/jelly-reef.css) | [Editor](tweakcn/jelly-reef.css) |
| Salt City Orange (`#salt-city-orange`) | Orange maples and gabled houses on a commons below navy hills | [Full](full/salt-city-orange.css) | [Editor](tweakcn/salt-city-orange.css) |

## Build and verify

The checked-in pages are ready to open. To change the collection, edit [full/](full/), the ordered [theme manifest](themes.json) or [gallery.html](gallery.html). Run these commands from the repository root with Bun. No package install is required.

```sh
bun scripts/build.ts
bun scripts/build.ts --check
```

The [build script](scripts/build.ts) generates `index.html` and the editor files in `tweakcn/`. The check reports stale outputs without writing files. GitHub Pages serves the repository root from `main`.

## License

[MIT](LICENSE). Keep the copyright and license notice with copies of the collection.
