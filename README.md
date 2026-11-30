# STAMP STAMP STAMP
# Made by Mizoik

Turn Obsidian Markdown checklists into printable thermal **Order Tickets** and gamified **Completion Receipts** with procedural canvas art, elemental DSP synth audio, and collectible rubber stamps.

- **Low-Stimulation Mode (Default):** Soft pastels, matte/corporate layouts, smooth Balatro-style washes, gentle audio, and classic 2nd-grade reward stamps (Gold Stars, Smiley Stamps, Checkmark Seals).
- **Hyper Vivid Mode (Toggleable):** Full high-stimulation VFX (31 procedural shaders, glitch/datamosh, moiré, 3D voxels), screen shake, and 1–100 multi-layer distressed stamps.

> **Desktop Only:** Uses Node.js filesystem, HTTP, and Electron APIs (`isDesktopOnly: true`).
> Inspired by this video - https://www.youtube.com/watch?v=xg45b8UXoZI&list=WL
---

## 1. How to Install

### Option A: Using BRAT (Easiest for Beta Testing)
1. Install the **BRAT** community plugin in Obsidian and enable it.
2. Open Obsidian Settings → **BRAT** → **Add Beta plugin**.
3. Paste this repository URL:
   `https://github.com/Mizoik/STAMP-STAMP-STAMP-OBSIDIAN-PLUGIN`
4. Enable **STAMP STAMP STAMP** in Obsidian Settings → **Community plugins**.

### Option B: Manual Installation
1. Download `main.js` and `manifest.json` from the latest [GitHub Release](../../releases) (or clone/download this repository).
2. Place them in your vault at:
   `<YourVault>/.obsidian/plugins/stamp-stamp-stamp/`
3. *(If `main.js` is not pre-bundled and you cloned the source directly)* Open a terminal in that folder and run:
   ```
   npm install
   ```
4. Reload Obsidian and enable **STAMP STAMP STAMP** under **Settings → Community plugins**.

---

## 2. Quick Start & Commands

1. On any checklist note, add the frontmatter property `OUTBOUND:` (configurable in settings).
2. Wrap your checklist tasks between `---STAMPSTAMPSTAMP---` fence lines:
   ```markdown
   ---
   OUTBOUND:
   ---

   ## Chores
   ---STAMPSTAMPSTAMP---
   Optional intro description before the first task.

   - [ ] Fold the laundry
   	- [ ] Sort socks
   	- [ ] Hang shirts
   	Optional indented subtask note
   - [ ] Empty the dishwasher

   Optional closing note after the tasks.
   ---STAMPSTAMPSTAMP---
   ```
3. Open the Command Palette (`Ctrl/Cmd + P`) and run:
   - **Print Next Ticket** — Picks an unchecked task, generates a Ticket note + `TICKET_PAPER.png`, and prints it in a persistent thermal window.
   - **Slam & Stamp (Full Celebration)** — Interactive sealing ceremony for the active unstamped Ticket (or opens a Ticket picker):
     1. **Smash:** Press `Space` / `Enter` or click the paper to charge.
     2. **Hold (`3... 2... 1... GO!!`):** Wait for the tone, then hold `Space` / `Enter` / Mouse to build pressure and slam the stamp.
     3. **Subtask Stamps:** Press `Space` or click to stamp each subtask and reveal rewards.
   - **Quick Stamp (Silent Batch Close)** — Automatically seals and archives the active/selected Ticket with minimal delay.
   - **... + Start Music** variants — Runs any of the three commands above while triggering Spotify/media playback.

---

## 3. Settings Explained

### Vault Settings (Folders, Templates & Properties)
| Setting | Default | Description |
| :--- | :--- | :--- |
| **Tickets Directory (Vault)** | `STAMP/Tickets` | Vault folder where Ticket notes and ticket PNGs are saved (organized by date and heading). |
| **Ticket Selection Mode** | `RANDOM` | Choose `Random Unchecked Task` or `Top-to-Bottom`. |
| **Receipts Directory (Vault)** | `STAMP/Receipts` | Vault folder where Receipt notes, exported videos/PNGs, and WAV audio files are saved. |
| **Images Directory (Vault)** | `STAMP/Wallpapers` | Vault folder containing local images (`.jpg`, `.jpeg`, `.png`, `.webp`) to pair with receipts. |
| **Enable Random Vault Note Sentences** | `true` | Extracts a random sentence from your vault's Markdown notes as a task completion reward. |
| **Vault Quotes Directory** | `/` | Limits vault quote sampling to a specific subfolder (`/` scans the whole vault). |
| **Ticket Template Path** | `""` | Optional path to an Obsidian/Templater template for Ticket notes. Uses `+++STAMPSTAMPSTAMP+++` as the body insertion token. |
| **Receipt Template Path** | `""` | Optional path to an Obsidian/Templater template for Receipt notes. |
| **Checklist Outbound Tickets Property** | `OUTBOUND` | Required frontmatter key on checklist notes; stores wikilinks to created Tickets. |
| **Checklist Outbound Receipts Property** | `OUTBOUND` | Required frontmatter key on checklist notes; stores wikilinks to created Receipts. |
| **Receipt Body Backlink to Ticket** | `true` | Adds `Ticket: [[...]]` in the body of saved Receipt notes. |
| **Ticket Body Backlink to Receipt** | `true` | Adds `Receipt: [[...]]` in the body of completed Ticket notes. |
| **Receipt Frontmatter Backlink (to Ticket)** | `TICKET` | Frontmatter property on Receipt notes pointing to the Ticket. |
| **Ticket Frontmatter Link (to Receipt)** | `RECEIPT` | Frontmatter property on Ticket notes pointing to the Receipt. |
| **Stamped Completion Property** | `STATUS` | Frontmatter property tracking whether a Ticket is `UNSTAMPED` or stamped. |
| **Stamped Value** | `STAMPED` | Value written to the completion property once stamped. |
| **Datetime Format** | `YYYY-MM-DD_HH-mm-ss` | Timestamp format used in generated note filenames and receipt metadata. |

### Visual & Audio Settings
| Setting | Default | Description |
| :--- | :--- | :--- |
| **Visual & Sensory Intensity** | `MIXED` | **Mixed:** 50/50 blend pairing 1–2 Hyper VFX/stamp elements with Calm elements.<br>**Calm:** Soft pastels, Balatro swirls, gentle audio/pulse & 1 clean 2nd-grade stamp.<br>**Hyper Vivid:** Full chaotic VFX (31 shaders, glitches, moiré), screen shake & 1–100 eroded stamps. |
| **Receipt Media Export** | `SINGLE_VIDEO` | Save a single `.mp4`/`.webm` video with embedded synth audio, or separate full-res `.png` + `.wav` files. |
| **Sound Loudness** | `0.35` | Master audio volume (`0.0` to `1.0`). |
| **Animation Speed Multiplier** | `1.0` | Speeds up or slows down typing, countdowns, and hold duration (`0.2` to `3.0`). |
| **Printer Min Delay (ms)** | `150` | Minimum typewriter delay per printed line. |
| **Printer Max Delay (ms)** | `300` | Maximum typewriter delay setting. |
| **Smash Strikes Before Hold** | `4` | Number of `[Space]` / click hits before the `3-2-1-GO` hold countdown begins. |
| **Hold Duration (ms)** | `1600` | How long to hold `[Space]` or mouse after `GO!!` to seal the contract. |

### API & External Settings
| Setting | Default | Description |
| :--- | :--- | :--- |
| **Enable NASA Space Images** | `false` | Downloads random NASA APOD space photography onto your receipts. |
| **NASA Directory** | `STAMP/NASA` | Vault folder where downloaded NASA images are saved. |
| **NASA API Key** | `DEMO_KEY` | Your free NASA Open API key (see Section 4). |
| **Enable PDF Book Quotes** | `false` | Samples random passages from local `.pdf` files on your machine using `unpdf`. |
| **PDF Books Directory** | `""` | Absolute OS folder path (e.g., `C:\Users\Name\Books`) containing `.pdf` files. |
| **Enable Random Fact API** | `true` | Fetches random trivia as reward quotes (no API key required). |
| **Spotify Startup Notice** | `true` | Shows an Obsidian notice when triggering a `+ Start Music` command. |
| **Spotify Playlist URI** | `""` | Spotify playlist URL (`https://open.spotify.com/playlist/...`) or URI (`spotify:playlist:...`). |
| **Spicetify Bridge Port** | `48912` | Local loopback port (`127.0.0.1`) used by an optional Spicetify extension to poll shuffle-play commands. |
| **Debug Mode** | `false` | Prints extra diagnostic details (such as video codec fallback messages) to the DevTools console. |

---

## 4. How to Connect APIs & External Sources

### 1. NASA Astronomy Picture of the Day (APOD)
1. Get a free API key at [https://api.nasa.gov/](https://api.nasa.gov/) (the built-in `DEMO_KEY` also works for light testing, but has strict hourly rate limits).
2. In plugin settings, open **API & External Settings**:
   - Turn **Enable NASA Space Images** ON.
   - Paste your key into **NASA API Key**.
   - Set **NASA Directory** (default `STAMP/NASA`).

### 2. Random Fact API
- Enabled by default (`Enable Random Fact API`).
- Queries `https://uselessfacts.jsph.pl/api/v2/facts/random?language=en`—no account or API key needed. Turn it OFF if you want 100% offline usage.

### 3. Local PDF Books
1. Turn **Enable PDF Book Quotes** ON.
2. Paste an **absolute filesystem path** into **PDF Books Directory** (e.g., `D:\Library\Books` on Windows or `/Users/you/Documents/Books` on macOS/Linux).
3. The plugin scans `.pdf` files recursively and extracts a clean excerpt from a random page when you stamp a task.

### 4. Spotify / Spicetify Music Bridge
- **Standard Spotify (No extra setup):** Paste a playlist URL or `spotify:playlist:...` URI into **Spotify Playlist URI**. Running any `+ Start Music` command opens the playlist in your Spotify desktop app (or sends a Windows Media Play/Pause keypress if no URI is set).
- **Spicetify Shuffle+ Bridge (Optional):** The plugin runs a lightweight local HTTP server at `http://127.0.0.1:<SPICETIFY_BRIDGE_PORT>/poll` (default `48912`). A custom Spicetify client extension can poll `/poll` every few seconds; when a `+ Start Music` command fires, `/poll` returns:
  ```json
  {
    "ACTION": "SHUFFLE_PLAY",
    "PLAYLIST_URI": "spotify:playlist:...",
    "TIMESTAMP": 1700000000000
  }
  ```

---

## 5. How the Plugin Works Inside

1. **Deterministic Seed Pipeline:**
   Every Ticket hashes `filePath | heading | taskText | datetime | timestamp` using an FNV-1a hash (`computeSeedHash`) to produce a 32-bit `STAMP_SEED`, stored in the Ticket's YAML frontmatter. All themes, gradients, barcodes, stamps, and audio tracks for that Ticket are driven by a Mulberry32 PRNG (`createPrng`) seeded from that number.
2. **Checklist Parsing (`SCAN_CHECKLIST`):**
   Scans the active Markdown file for `---STAMPSTAMPSTAMP---` blocks, tracks the closest preceding heading, collects top-level unchecked tasks (`- [ ] ...`) along with their nested subtasks/notes, and captures text before/after tasks as description/commentary.
3. **Procedural Visual Engine (`renderBackgroundArtwork` & `drawVfxStyleLayer`):**
   - Computes 2D Perlin/FBM/Billow/Ridge/Worley/Curl scalar fields (`computeScalarFields`) and multi-stop gradients (`buildMultiStopGradient`).
   - In **Calm Mode (`HYPER_VIVID: false`)**, routes artwork through `drawCalmStyleLayer` (solid stationery, pastel mesh washes, smooth Balatro-style swirls, minimal geometry, and softened versions of all 31 existing styles) and generates a single crisp 2nd-grade reward stamp (`buildCalmStampImages`).
   - In **Hyper Vivid Mode (`HYPER_VIVID: true`)**, layers 1–7 procedural solvers (raytraced glass, Barnes-Hut gravity, 3D isometric voxels, L-trees, phyllotaxis, datamosh, op-art, halftone Unicode matrices, etc.) with optional B&W luminance-to-alpha masking and 1–100 noise-eroded stamps.
4. **Modular DSP Audio Synthesizer (`buildModularAudioTrack`):**
   Synthesizes a unique `44.1 kHz` mono track per receipt using 8 elemental stems (`EARTH`, `WATER`, `WIND`, `FIRE`, `METAL`, `WOOD`, `ELECTRICITY`, `COSMIC`)—combining Karplus-Strong plucked strings, state-variable filtered noise, FM metallic harmonics, Euclidean rhythm gates, and delay lines—exported as `.wav` or muxed directly into the video.
5. **Video / Media Export & Cross-Linking (`recordReceiptVideo` & `SAVE_RECEIPT`):**
   Pre-renders progressive subtask frames, draws the full contract onto an offscreen canvas with the synthesized WebAudio stream via `MediaRecorder` (`mp4` / `webm`, falling back to `.png` + `.wav` if unsupported), writes the Receipt note, checks off the tasks in the original checklist note, updates Ticket `STATUS` to `STAMPED`, and synchronizes Ticket ↔ Receipt ↔ Checklist frontmatter backlinks.

---

## License

MIT License — see [LICENSE](LICENSE) for details.