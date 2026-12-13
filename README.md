# YES EDU Lite

A local prototype for school and madrasa websites and staff apps. Institutions keep their own branding, pages, student records, and message queues.

## Run locally

Use Node.js 22 or later. The prototype has no package dependencies.

```sh
YES_EDU_EDITOR_PASSWORDS='{"as-sunna":"as-sunna-local-demo","progoti-school":"progoti-local-demo"}' npm start
```

- Directory at <http://127.0.0.1:4173/>
- Sample cadet madrasa at <http://127.0.0.1:4173/schools/as-sunna>
- Website editor at <http://127.0.0.1:4173/schools/as-sunna/manage>
- Second institution at <http://127.0.0.1:4173/schools/progoti-school>

The editor supports theme previews, publishing, logo and photo uploads, page visibility, notices, and an inquiry inbox. Configure the institution’s existing results or school-app HTTPS URL in the editor to show its link. The published sample is generic. Client-specific website content can be stored under the ignored data directory. The campus image is illustrative.

## Add a school

```sh
npm run add-school -- new-school "নতুন স্কুল" "New School" modern
```

Set a distinct value for the new slug in `YES_EDU_EDITOR_PASSWORDS` and restart to activate its editor. The starter site is available at `/schools/new-school`. Website changes and incoming messages are stored in separate files for each institution under `data/`. Set `YES_EDU_DATA_DIR` to use a separate local data directory.

The prototype binds to localhost. Client domains and production staff account management are pending.

## Demo image

[Campus illustration](public/demo-campus.jpg) was created with the built-in ImageGen tool. Prompt used

> Photorealistic editorial architecture hero photograph for a fictional Bangladesh school and madrasa website, generic illustration only. Wide landscape 3:2. A tidy two-storey warm brick and cream learning campus in Dhaka with shaded tall windows, tropical rain trees, a landscaped courtyard and gentle afternoon sun. Camera at pedestrian height, veranda recedes toward right, clear warm cream architecture and mature foliage, calm welcoming scholarly atmosphere, natural photography, subtle film contrast. No people, text, signs, logos or watermarks.

## School app and SMS pilot

Run the staff app with a simulated gateway in addition to the existing website editor.

```sh
YES_EDU_APP_DEMO=1 \
YES_EDU_SMS_GATEWAYS='{"as-sunna":{"mode":"simulate"}}' \
YES_EDU_EDITOR_PASSWORDS='{"as-sunna":"as-sunna-local-demo","progoti-school":"progoti-local-demo"}' \
npm start
```

Open <http://127.0.0.1:4173/schools/as-sunna/app>. Use `admin` / `demo-admin-local` for the full app or `teacher` / `demo-teacher-local` for the sample class. The second institution has a separate demo admin with `admin` / `demo-progoti-local`.

1. Edit a sample student and enter a test mobile number. SMS requires a guardian number and that student's SMS permission.
2. In **এসএমএস**, turn alerts on, set a daily cap, and choose a class start time, grace period, and attendance alert delay. Set the delay to zero for a quick simulation.
3. Open **উপস্থিতি**, choose a class and date, and mark attendance. For a class-specific late rule, expand **এই শ্রেণির সময়সূচি**. The threshold is the class start time plus its grace period.
4. Open **উপস্থিতির প্রতিবেদন** to filter saved attendance and download a Bangla or English CSV for up to 31 days. Teachers can only see their assigned class. If two staff members open the same sheet, the second save prompts the user to review the newer record.
5. Check the message log for simulated, queued, skipped, or cancelled absence and late alerts.

The fee assignment screen is a separate pilot workflow and also supports guardian SMS.

Each institution has its own staff accounts, attendance, fee assignments, and SMS queue. Add staff credentials in `YES_EDU_APP_ACCOUNTS` as a JSON object keyed by institution slug. Each value is an array of objects containing `username`, `password`, and `role` (`admin` or `teacher`). A teacher also needs a `group` matching the assigned class and section. The app uses an institution-scoped session. App accounts are separate from website editor credentials.

For a live MiMSMS account, set that institution's entry in `YES_EDU_SMS_GATEWAYS` to an object with `"mode":"mimsms"`, `userName`, `apiKey`, and `senderName`. The server reads the credentials from its environment. Run with demo accounts disabled, then enable SMS from the school settings after the gateway is configured. [MiMSMS API reference](https://apidoc.mimsms.com/)

- Daily caps count gateway submission attempts in the Asia/Dhaka timezone. The provider can bill one Bangla message as multiple SMS segments.
- Alerts are deduplicated per student and attendance event, or per student and fee assignment. Correcting attendance during the delay cancels or updates a queued alert. Attendance alerts expire at midnight, and fee alerts can wait for the next day's cap for up to 48 hours.
- **Gateway accepted** means MiMSMS accepted the request. Handset delivery receipts are pending. A timeout or interrupted submission is recorded for review and kept out of automatic retries.
- The pilot uses local files and a single worker process. Keep one server per data directory. PostgreSQL, production account management, hosting, and the subscription dashboard are pending.

Run `npm test` for the attendance, SMS queue, and gateway contract checks.
