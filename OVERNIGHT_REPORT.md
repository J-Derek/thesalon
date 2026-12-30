# Minnie Miss Spa & Salon: what was found, fixed, and is still pending

The website is complete and works today without any accounts or keys: booking and partner forms open WhatsApp with the details filled in. Online booking, the staff dashboard, deposits and automatic messages are built and tested on local emulators, but **not yet connected to live accounts**.

## 1. Found and fixed

### Bookings

| Found | Fixed |
| --- | --- |
| Without keys, parents saw "Request received" and a reference, but the salon received nothing. The partner form did the same. | Both forms now say the request is not sent yet and open WhatsApp to send it. |
| Two parents could book the same time. | The server holds the time in one transaction. In a test, ten parents raced for one slot and exactly one got it. |
| A tampered request could book for KSh 0, in the past, at 03:00, or for a service that does not exist. | Only the server creates bookings. It sets the price, checks the date, opening hours and service, and database rules refuse every direct write. |
| Long services could run past closing time. Times already passed today were offered. | Both are blocked, using Nairobi time whatever the visitor's phone says. |
| Booking references were easy to guess, with unlimited tries. | References are longer and random. Lookups and bookings are limited per person. |

### Staff dashboard

| Found | Fixed |
| --- | --- |
| Anyone could open the public dashboard with a demo login. | Demo login works only in local development. |
| Cancelling and reopening could create a clash. | Cancelling frees the time. Reopening is refused if someone else has taken it. |
| Uploading one gallery photo would have hidden all the built-in ones. | New photos are added in front of them. |
| Re-running setup would have overwritten prices edited by staff. | Setup only adds what is missing. |

### Payments and messages

| Found | Fixed |
| --- | --- |
| Reopening checkout could turn a paid booking back to unpaid. | Paid bookings stay paid, and a second checkout is refused. |
| The amount and currency received were not checked. | Wrong amounts are marked "payment review" for staff, never counted as paid. |
| Secret keys were not attached to the server code, so live payments would have failed. | Keys attach through Secret Manager. Each service has an on/off switch, so the backend also deploys with no keys. |
| Parents were not told when staff confirmed or cancelled. | Email and WhatsApp messages are sent for both, once connected. |
| WhatsApp messages used free text, which Meta rejects for most customers. | They use approved templates. |
| One failed message stopped the others. | Each is sent independently. |

### Design and content

| Found | Fixed |
| --- | --- |
| The homepage led with a picture of a room that is not this salon. | The homepage, About page and link preview use real photos of the salon. |
| The style did not match the room. | The salon's polka-dot wallpaper is now part of the design. |
| The mobile homepage was 9,026 pixels tall. | It is 3,970, with a Book button always in view. |
| "Book" appeared twice in the menu. | Once. |
| Four prices had been invented: haircuts, natural hair, updos and the combo. | They show "Price on request". |
| Impact figures ("15+ women trained", "200+ children") had no source. | Hidden until confirmed. |
| The Partners page described the stylists as survivors of sexual violence, which could expose them. | Reworded to "young women rebuilding their livelihoods". |
| Pictures of children who are not clients had no label. | Labelled as illustrative on the homepage. |

### Speed and safety

| Found | Fixed |
| --- | --- |
| Every visitor downloaded 384 KB of code. | The first visit downloads 158 KB. Other pages load when opened. |
| 16 known package vulnerabilities in the website and more in the backend. | 0 in both. |
| Every page had two search descriptions. | One each. |
| No caching or security headers. | Added. |
| The previous report said nothing had been pushed to GitHub. The branch had been. | Corrected. This report replaces it. |

## 2. How it was checked

| Check | Result |
| --- | --- |
| Website tests | 20 of 20 pass |
| Backend unit tests | 14 of 14 pass |
| Booking, payment and security-rule tests on Firebase emulators | 15 of 15 pass |
| Lint and production build | Pass |
| All 7 routes at 1440 and 390 pixels wide | No console errors, broken images or sideways scrolling |
| Full run in a browser against the emulators: book, clash, look up, staff confirm, partner inquiry | Pass |
| Payment webhook with forged, underpaid, correct and repeated requests | Pass, with a simulated Paystack key |

**Not checked:** real payments, emails or WhatsApp messages, a live Firebase deploy, Google sign-in, and photo upload through the dashboard screen. These need the live accounts.

## 3. Still pending

### Needs the owner

1. **Firebase account and keys**, to turn on online booking and the dashboard. Steps are in `CONNECT_KEYS.md`.
2. **Four prices:** haircuts, natural hair styling, updos, mani-pedi combo.
3. **Email inbox:** confirm that `hello@minniemisssalon.co.ke` exists and is read. It is shown on the site.
4. **Children per time slot:** set to 1. Raise it if several stylists work at once.
5. **Photos of real clients**, with written consent from parents, to replace the illustrative service pictures.
6. **Privacy notice.** The site collects children's names and ages, and Kenya's Data Protection Act applies. Get it written or reviewed by someone qualified before online booking goes live.
7. **Claims to confirm:** product and treatment descriptions such as "child-safe polish" and "rose-water hand soak" came from the earlier build.
8. **Optional:** Paystack account for deposits, Resend for email, WhatsApp Cloud API with three approved templates, Instagram and Facebook links, real impact figures.

### Not built

1. Rescheduling. Staff cancel and the parent books again.
2. A settings screen for hours, deposits and capacity. These are edited in the Firebase Console.
3. Blocking out holidays or staff leave.
4. Appointment reminders.
5. Refunds from the dashboard. They are made in Paystack.
6. Separate link previews per page. Shared links to any page show the homepage card.
