# ParkSmart: Smart Parking Management System

A working prototype of a parking app. Drivers can see which slots are free right now, book one, pay, extend or cancel. Lot operators get a live dashboard, a bookings table, and controls for slots and hourly rates.

Built for **CS372 Human Computer Interaction and UI Graphics** (semester project). The focus is interface design and HCI principles, so there is no real backend: all data is demo data kept in the browser.

## Try it in 30 seconds

1. Open `index.html` (the landing page) or `app.html` (the app) in Chrome or Edge. No install, no build.
2. On the sign-in screen press **Use the demo driver account**, then **Sign in**.
3. Pick a lot, tap a green slot, press **Continue**, click the test card link to fill in the payment, then press **Review and pay**.

If your browser blocks anything when opening files directly, serve the folder instead:

```powershell
python -m http.server 8765
```

then open http://127.0.0.1:8765/index.html

### Demo accounts
| Role | Email | Password |
|---|---|---|
| Driver | driver@demo.com | Demo1234 |
| Operator | admin@demo.com | Admin1234 |

Test card: `4242 4242 4242 4242`, expiry `12/29`, code `123`. Nothing is ever charged.
**Help (top bar) > Reset demo data** puts everything back to the starting state. Do this before every usability test and demo.

## What you can do

**Driver**
- Search and filter lots (covered, EV charging, price), sort by distance, price or free slots, see them on a map.
- Open a lot and see every slot with its live status. Free, taken, reserved and closed slots use colour **and** icons. A slot shows as reserved while its booking runs or from 1 hour before it starts.
- Book a slot: choose date, time and duration, enter the number plate, pick card, mobile wallet or pay-at-lot. The price updates as you go, with a 25% peak-hours surcharge (08:00 to 10:00 and 17:00 to 19:00).
- See tickets with an entry code, extend a stay, cancel (with undo), and browse history.

**Operator**
- Dashboard: occupancy ring, per-lot bars, alerts, latest bookings, revenue, updated live.
- Bookings table: search, filter by status, sort by any column, cancel a booking.
- Lots and rates: select a slot to close it for maintenance or remove it, add slots, change a lot's hourly rate.

## The 9 screens
| # | Screen | Address |
|---|---|---|
| 1 | Landing page | `index.html` |
| 2 | Sign in / create account | `app.html#/login` |
| 3 | Find parking (list and map) | `app.html#/find` |
| 4 | Lot slot map | `app.html#/lot/central` |
| 5 | Details and payment | `app.html#/book/central/A9` |
| 6 | My bookings | `app.html#/tickets` |
| 7 | Operator dashboard | `app.html#/admin` |
| 8 | Operator bookings | `app.html#/admin/bookings` |
| 9 | Operator lots, slots and rates | `app.html#/admin/lots` |

## Project layout
```
index.html, css/landing.css   landing page
app.html                      the app shell (every other screen renders inside it)
css/app.css                   design tokens, components, screens, theme
js/store.js                   data, pricing, booking rules, saving, live feed
js/ui.js                      icons, toasts, dialogs, form helpers
js/driver.js                  sign in, find, lot map, booking, tickets
js/admin.js                   dashboard, bookings table, lots and rates
js/app.js                     router and top bar
```
Plain HTML, CSS and JavaScript. No framework, no build step, no dependencies.

## HCI principles at a glance
Visibility of system status (live counters, progress steps, spinners, toasts), consistency (one set of design tokens), error prevention (validation, conflict checks, confirmations), error recovery (undo, plain-language messages), recognition over recall (legend, remembered plate, recent searches), user control (back links, editable confirmation), accessibility (focus rings, keyboard use, 44 px targets, labels, reduced motion, colour never the only cue).

## Known limits
- Data is stored in the browser (`localStorage`). Passwords are stored as plain text because there is no server. This must never be done in a real system.
- The "live" availability is simulated every few seconds. Payments are fake.
- The landing page loads a background video and web fonts from the internet. Without a connection it falls back to a plain dark blue background.

## Credits
The landing page layout follows a free design from MotionSites, with all copy, colours, media choice and behaviour rewritten for this project. The background video is a free MotionSites background clip. Fonts: Inter and Instrument Serif (Google Fonts).
