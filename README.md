# Vessel tracker

[![CI and deploy status](https://github.com/mattmyne/vessel-tracker/actions/workflows/deploy.yml/badge.svg?branch=main)](https://github.com/mattmyne/vessel-tracker/actions/workflows/deploy.yml)

A small web app that shows a vessel moving live around Poole Harbour, with its
track, position, speed and heading.

**Live demo:** <https://mattmyne.github.io/vessel-tracker/>

## Purpose

This is a demonstration project showing how I would structure a small,
real-time, map-based front end: a clean separation between the data source and
the UI, tested logic, and attention to accessibility and security.

The vessel and its route are simulated. The route is approximate and is **not
for navigation**.

### Features

- A full-screen map centred on Poole Harbour, using OpenStreetMap tiles.
- A simulated vessel that reports its position once per second, following a
  route from Poole Quay out through the harbour entrance into Poole Bay and
  back.
- The vessel's track drawn as a line, with an arrow marker showing its
  current position and heading.
- A panel showing live telemetry: latitude and longitude, speed, heading and
  time since the last update.
- Start, pause and reset controls.
- A responsive layout: the panel sits beside the map on wide screens and
  below it on narrow ones.

## Running it

You need [Node.js](https://nodejs.org/) 22 or later (Vite requires at least
20.19 or 22.12).

```sh
npm install        # install dependencies
npm run dev        # start the dev server at http://localhost:5173/vessel-tracker/
```

Other scripts:

| Script                 | What it does                                           |
| ---------------------- | ------------------------------------------------------ |
| `npm test`             | Runs the unit tests once (Vitest).                     |
| `npm run test:watch`   | Re-runs the tests whenever a file changes.             |
| `npm run lint`         | Checks the code with ESLint.                           |
| `npm run format`       | Formats all files with Prettier.                       |
| `npm run format:check` | Checks formatting without changing files (used in CI). |
| `npm run build`        | Type-checks, then builds the site into `dist/`.        |
| `npm run preview`      | Serves the built site locally, to check the build.     |

The app is built to be served from `/vessel-tracker/`, the path GitHub Pages
uses for this repository. This is set by `base` in `vite.config.ts`.

## Structure

```text
src/
├── App.vue                     Root component: chooses the data source, lays out the page
├── main.ts                     Entry point: mounts App and loads the styles
├── style.css                   Tailwind import and full-height page rule
├── components/
│   ├── VesselMap.vue           MapLibre map: tiles, track line and vessel marker
│   ├── TelemetryPanel.vue      Position, speed, heading and time since last update
│   └── TrackingControls.vue    Start/Pause toggle, Reset and a status message
├── composables/
│   ├── useVesselTracking.ts    Turns any VesselFeed into reactive state for the UI
│   └── useNow.ts               A clock that ticks every second
├── feed/
│   ├── vesselFeed.ts           The VesselFeed interface and VesselReport type
│   ├── simulatedVesselFeed.ts  VesselFeed implementation driven by a timer
│   ├── route.ts                Pure functions for moving along a looping route
│   └── pooleHarbourRoute.ts    The simulated route's waypoints
├── format/
│   └── format.ts               Display text for coordinates, speed, heading and time
└── geo/
    └── geo.ts                  Distance, bearing and interpolation between points
```

Unit tests sit next to the code they test, as `*.test.ts`.

### How the parts fit together

```mermaid
flowchart LR
  Feed["SimulatedVesselFeed<br/>(implements VesselFeed)"]
  Tracking["useVesselTracking"]
  Map["VesselMap"]
  Panel["TelemetryPanel"]
  Controls["TrackingControls"]

  Feed -- "VesselReport every second" --> Tracking
  Tracking -- "track and latest report" --> Map
  Tracking -- "latest report" --> Panel
  Tracking -- "isRunning" --> Controls
  Controls -- "start / pause / reset" --> Tracking
  Tracking -- "start / pause / reset" --> Feed
```

- **The data source sits behind an interface.** `VesselFeed` has five members:
  `subscribe`, `start`, `pause`, `reset` and `isRunning`. Everything else
  depends only on that interface, so the simulator can be replaced without
  touching the UI. The tests for `useVesselTracking` use a hand-written fake
  feed for the same reason.
- **The components are presentational.** They receive data as props and
  report clicks as events. State lives in one composable,
  `useVesselTracking`.
- **The movement maths is pure.** `route.ts` has no timers, so it can be
  tested directly. The simulator only adds a timer around it.

### Design decisions

- **Vue 3 with `<script setup>` and strict TypeScript**, as the brief asks. No
  router or state library: with one screen and one data source, a composable
  is enough.
- **MapLibre GL JS** draws the map with WebGL, which handles frequent updates
  well. It is called directly rather than through a Vue wrapper, and the map
  object is kept out of Vue's reactivity system. Vue's proxies would slow
  MapLibre down and can break it.
- **OpenStreetMap raster tiles** need no API key. The attribution is always
  shown in full, as the licence requires.
- **Time is accelerated.** Each one-second update moves the vessel ten
  seconds' worth of travel, so movement is visible on the map. Reported
  speeds are real (8 knots in the harbour, 15 in the bay).
- **The track is capped** at the newest 1,000 points, so memory use stays
  bounded if the page is left open.
- **Coordinates are shown in degrees and decimal minutes**
  (`50° 42.600′ N`) and headings as three digits (`090°`), the conventions
  used at sea.
- **Few dependencies.** At runtime there are only two, Vue and MapLibre. Each
  development tool was added for a stated reason.

## Accessibility

- **Semantic HTML:** the page has `header`, `main` and `aside` landmarks,
  headings, and a description list (`dl`) for the telemetry values.
- **Labelled controls:**
  - The zoom buttons are labelled "Zoom in" and "Zoom out", and the
    vessel marker has the label "Vessel position".
  - MapLibre makes the map canvas a landmark region. Its label describes
    the map and how to use it from the keyboard.
- **Keyboard operable:**
  - The map can be focused, then panned with the arrow keys and zoomed
    with + and −.
  - Start and Pause share one toggle button, so focus does not jump when
    it is pressed (disabling a button that has just been pressed would
    lose focus).
  - Focus rings are visible.
- **Screen readers:** a polite status message announces "running" or
  "stopped" when tracking changes. The telemetry is deliberately not a live
  region, because announcing it every second would be overwhelming.
- **Colour contrast:** all text meets WCAG AA. For example, the main button
  is white on blue-700 (6.7:1), and labels are slate-700 on white (about
  10:1).

The map itself is visual. The same information is available as text in the
telemetry panel.

## Connecting to a real back end

In production, positions would come from a server rather than from the
simulator. That server might combine AIS data, the vessel's own GPS
telemetry or a fleet management system. The change would be a new class
that implements `VesselFeed`, and one line in `App.vue`:

```ts
const feed = new WebSocketVesselFeed('wss://example.org/vessels/ABC123')
```

An outline of that class (a sketch, not production code):

```ts
class WebSocketVesselFeed implements VesselFeed {
  private readonly url: string
  private socket: WebSocket | undefined
  private readonly listeners = new Set<VesselReportListener>()

  constructor(url: string) {
    this.url = url
  }

  get isRunning() {
    return this.socket !== undefined
  }

  subscribe(listener: VesselReportListener) {
    this.listeners.add(listener)
    return () => this.listeners.delete(listener)
  }

  start() {
    if (this.socket) return
    this.socket = new WebSocket(this.url)
    this.socket.onmessage = (event) => {
      const report = parseVesselReport(event.data) // validate; returns null if invalid
      if (report) this.listeners.forEach((listener) => listener(report))
    }
    this.socket.onclose = () => {
      /* reconnect with exponential back-off while still running */
    }
  }

  pause() {
    this.socket?.close()
    this.socket = undefined
  }

  reset() {
    this.pause()
  }
}
```

Points to handle in a real implementation:

- **Validation:** check every message before using it. The JSON should have
  the expected shape, the numbers should be finite and in range, and the
  timestamp should be sensible. Malformed messages should be rejected, not
  displayed. A schema library such as Zod would make this tidy.
- **Reconnection:** reconnect after a dropped connection, with exponential
  back-off and some randomness, so that many clients don't reconnect at the
  same moment.
- **Staleness:** the panel's "time since last update" already makes stale
  data visible. A real app would also warn clearly when no update has
  arrived for a set time.
- **History on connect:** the server could send the recent track when a
  client connects, so the line isn't empty after a page reload.
- **Pause:** with a live feed, Pause might keep the connection open and
  simply stop updating the screen. That is a product decision.
- **Several vessels:** a fleet view would need a feed keyed by vessel ID,
  which is a natural extension of the same interface.
- **Server-Sent Events** may suit this better than WebSockets. The data
  flows one way only, from server to browser. SSE runs over plain HTTP,
  reconnects automatically, and works with normal cookie-based
  authentication.

## Security considerations

A vessel tracker for a lifesaving service handles operational data, so
security matters even for a read-only display.

**Who can see the data**

- **Authentication:** live lifeboat positions during a rescue may be
  sensitive. Users should sign in through the organisation's identity
  provider (OpenID Connect), with short-lived tokens.
- **Authorisation on the server:** the server decides which vessels each
  user may see. The front end is never trusted to filter.
- **WebSocket authentication:** browsers cannot set headers on WebSocket
  connections. Authenticate with a secure, `HttpOnly`, `SameSite` cookie,
  or a token sent in the first message. Never put the token in the URL,
  where it ends up in logs. The server must also check the `Origin`
  header, to prevent cross-site WebSocket hijacking.

**Trusting the data**

- **Treat incoming data as untrusted:** validate it (see above) and never
  insert it into the page as HTML. Vue escapes text in templates by
  default. This app only uses `innerHTML` for a fixed SVG icon, never for
  data.
- **Position data can be wrong or spoofed:** AIS has no authentication,
  and GPS can be jammed or spoofed. Plausibility checks (for example,
  rejecting impossible jumps in position) and a clearly shown data age
  help users judge how far to trust what they see. A display like this
  should support decisions, not be the only source of truth.

**Transport and hosting**

- **Encryption:** use HTTPS and `wss://` only, with HTTP Strict Transport
  Security (HSTS).
- **Content Security Policy:** limit scripts and workers to the site
  itself, network connections to the API and tile server, and images to
  the tile server. GitHub Pages cannot set response headers, so a real
  deployment would sit behind a host or CDN that can. A `<meta>` tag
  policy is a partial alternative.
- **Third parties:** the map tiles come from OpenStreetMap's servers,
  which therefore see users' IP addresses and the areas they view. The
  OpenStreetMap tile policy also does not allow heavy use. A production
  service should use its own or a commercial tile server.

**Secrets and data handling**

- **No secrets in the front end:** everything in the built JavaScript is
  public. Any API key in the bundle must be restricted to what is safe to
  expose.
- **Personal data:** positions can reveal where crew members are, so they
  may count as personal data under UK GDPR. Collect only what is needed,
  set retention periods, and log access.

**Availability**

- Rate-limit connections and messages on the server.
- Make sure the client degrades gracefully, showing clearly that data is
  stale rather than silently freezing.

**Supply chain and build pipeline**

- **Dependencies:** keep them few. Commit the lockfile, install with
  `npm ci` in CI, and run `npm audit` and Dependabot alerts.
- **GitHub Actions:** give the workflow only the permissions it needs.

## Licence

[MIT](LICENSE)

Map data © [OpenStreetMap](https://www.openstreetmap.org/copyright)
contributors, available under the Open Database Licence.
