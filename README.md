# Cambodia Local Travel Guide

Class C · Group 8, JavaScript Team Project, WEP & SNAC Generation 2027

## Team

- Mab Dalin - Team Leader / DevOps
- Noeun Sophanit - Back-end
- Rit Sokkhim - Front-end
- Teacher: Pho Mengheang

## Project

A static front-end and Express API for discovering Cambodian destinations, viewing details, reading and submitting reviews, requesting a local guide, and managing destinations, guides, and bookings from the admin page.

Customer accounts are required to submit requests and view their own bookings.
Customers must sign in to save or view favorites. Saved favorites are tied to
the customer account and follow it across sessions and devices.
Guide accounts are created by an administrator only for reviewed, non-demo guide
profiles. The project does not send email or SMS verification, so account
registration is not proof of a person's real-world identity and does not by
itself prevent scams.

Administrators can issue a one-time temporary password for a customer account
from the dashboard overview. The customer must change it before accessing
bookings; resetting a password invalidates the customer's existing sessions.

## Stack

- Front-end: HTML5, CSS3, vanilla JavaScript
- Back-end: Node.js, Express 4, mysql2, cors, dotenv
- Database: MySQL 8.0.16 or newer

## Setup

1. Install MySQL 8.0.16 or newer and make sure port `3306` is available.
2. From the project root, copy the example environment file and edit the
   database settings and admin key:

```powershell
Copy-Item backend\.env.example backend\.env
notepad backend\.env
```

Set `DB_HOST`, `DB_USER`, `DB_PASSWORD`, and `DB_NAME` for your MySQL setup.
Set `ADMIN_KEY` to a long random value; the example value is only a placeholder.
For example, generate a value with
`node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`.
Keep `backend/.env` private and do not commit it.

3. Run the database scripts:

Run these from Command Prompt in the project root:

```cmd
mysql -u root -p < backend\database\schema.sql
mysql -u root -p < backend\database\seed.sql
```

The seed now contains 264 destination entries across the 25 provinces/areas,
including the team's added locations. It clears and recreates the demo data,
including reviews, guides, and bookings, so back up anything you need before
running it again.

For an existing database created before account sign-in was added, back it up
and apply the one-time migration before starting the API:

```cmd
mysql -u root -p < backend\database\auth-migration.sql
```

The migration marks all currently stored guides as fictional demo profiles.
It does not delete bookings or destination data. Do not run it after the new
account tables and columns already exist. Fresh installs should use
`schema.sql` and `seed.sql` only.

If the account migration was already applied before account favorites were
added, create the favorites table with this one-time migration:

```cmd
mysql -u root -p < backend\database\account-favorites-migration.sql
```

The account migration now creates this table for databases being migrated
from the earlier pre-account schema.

If customer or guide accounts were created with the earlier schema, back up
the database and run the password-hash column fix:

```cmd
mysql -u root -p < backend\database\password-hash-migration.sql
```

Hashes already truncated by the old column cannot be recovered; those accounts
need a new password before they can sign in again.

4. Install and start the API:

```powershell
cd C:\Users\User\Desktop\local-travel-guide\backend
npm install
npm run dev
```

5. Start the static front-end:

```powershell
cd C:\Users\User\Desktop\local-travel-guide\frontend
python -m http.server 5500
```

Open `http://127.0.0.1:5500/index.html`.
Run the API tests from `backend` with `npm test`.

## Province map

The home page includes an interactive map using simplified first-level
administrative boundaries for all 25 areas, province chips and a select
fallback, featured places, and shareable province hashes. The boundary dataset
is the 2017 Cambodia ADM1 release from geoBoundaries, based on OpenStreetMap and
licensed under ODbL 1.0. The browser map displays attribution beside the map.
See `frontend/images/cambodia-map-credits.md` for the source, license, and
modification details; these boundaries should not be treated as legal survey
data.

## Pages

- `index.html` - discovery, search, category filters, sorting, and favorites
- `favorites.html` - saved destinations, synced to the signed-in customer account
- `province.html?id=ID` - province overview, destination search, category filters, sorting, pagination, and guide cards with date availability
- `destination.html?id=ID` - destination information, map link, traveler reviews, and the guide booking request wizard
- `account.html` - customer registration/sign-in, private booking history, cancellations, and password changes
- `booking.html?code=CTG-...` - signed-in customers can look up only bookings owned by their account
- `guide.html` - Admin-issued guide sign-in, private assigned requests, accept/decline actions, and required temporary-password change
- `admin.html` - enter the server's `ADMIN_KEY` to manage destinations and guides, upload destination photos, and review or update booking requests. The key stays in page memory and is not saved in browser storage. Guide management uses the protected `GET /api/guides/admin` route so inactive guides can be reactivated.

Guide prices are in USD per group and cover the guide fee only. Entrance
tickets, transport, and meals are not included. Booking requests are unpaid;
customers pay guides directly. All seeded guide profiles and sample bookings
are fictional demo data. Seed guides cannot sign in. To issue a guide account,
create a real reviewed guide profile in Admin, choose it in the Guide tab's
"Issue a guide sign-in" panel, and privately give the one-time temporary
password to that guide. The guide must change that password on first sign-in.
Customer registration uses an email as a sign-in name but does not verify it;
do not use this demo system as identity or fraud verification.

## Verification

```powershell
curl.exe -i http://localhost:3000/api/health
curl.exe -i http://localhost:3000/api/provinces
curl.exe -i http://localhost:3000/api/destinations
curl.exe -i "http://localhost:3000/api/destinations?search=angkor&province=17&category=temple"
curl.exe -i http://localhost:3000/api/destinations/1/reviews
curl.exe -i "http://localhost:3000/api/guides?province=17"
```

The Postman collection is at `backend/tests/travel-guide.postman_collection.json`.
Create a customer in `account.html`, set `authEmail` and `authPassword` in the
Postman collection, and run its **Customer login** request before booking
requests. Authenticated API calls use `Authorization: Bearer <token>`.

### Booking and admin demo

1. Create a customer account at `http://127.0.0.1:5500/account.html`, then open
   a destination, choose a future date and guide, and submit a request. The
   confirmation shows a `CTG-...` code. View or cancel the request from the
   account page, or use `booking.html?code=YOUR_CODE` while signed in. Requests
   are unpaid: customers pay the guide directly.
2. To demonstrate double-booking protection, choose a guide and destination
   from the same province and use the same future date and session. Send two
   identical authenticated `POST /api/bookings` requests at nearly the same
   time from two terminals (use the request shape and customer token in the
   Postman collection). Exactly one request should return `201`; the other
   should return `409 GUIDE_NOT_AVAILABLE`.
   Pending requests reserve a guide's slot just like confirmed requests.
3. To use the admin page, set `ADMIN_KEY` in `backend/.env`, restart the API,
   and open `http://127.0.0.1:5500/admin.html`. Enter the key when prompted; it
   stays in page memory and is not saved in browser storage. Booking confirmation
   rechecks availability. Guides that already have bookings cannot be deleted
   and should be deactivated instead.
4. To sign in as a guide, the Admin must create a non-demo guide profile and
   issue the login from the Guides tab. The guide signs in at
   `account.html?role=guide`, changes the temporary password, and can then see
   only their own requests at `guide.html`. A guide may accept or decline only
   pending requests assigned to that guide.

### Seed-data checks

After importing the schema and seed, these MySQL checks should report 25
provinces, exactly one capital, and no rows in the final query:

```sql
SELECT COUNT(*) AS province_count,
       SUM(is_capital = 1) AS capital_count
FROM provinces;

SELECT p.id, p.name,
       COUNT(DISTINCT d.id) AS destination_count,
       COUNT(DISTINCT CASE WHEN g.is_active = 1 THEN g.id END) AS active_guide_count
FROM provinces AS p
LEFT JOIN destinations AS d ON d.province_id = p.id
LEFT JOIN guides AS g ON g.province_id = p.id
GROUP BY p.id, p.name
HAVING destination_count < 2 OR active_guide_count < 2
ORDER BY p.id;
```

The expected summary is `province_count = 25` and `capital_count = 1`; each
province should have at least two destinations and two active guides. The seed
also marks factual and Khmer-text review as team checks before the demo.

## Photo setup

The original photo filenames and the naming rule for the added province
destinations are listed in `frontend/images/README.md`. Add free-licence images
with author credits before the presentation. The site uses
`frontend/images/placeholder.svg` until those files are available.

Destination photos can also be uploaded from the Admin destination form. The API
accepts JPEG, PNG, and WebP files up to 5 MB and saves them outside the workspace
in `%LOCALAPPDATA%\CambodiaTravelGuide\destination-uploads\` on Windows. The API
serves each uploaded photo and stores its API URL with the destination. Keeping
uploads outside the Live Server workspace prevents its file watcher from
reloading the Admin page and clearing the in-memory admin key. Keep the API
running and make sure its process can write to that folder.
