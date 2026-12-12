# YES EDU Lite discovery

This document maps the existing YES EDU School & College application before the Lite scope is chosen. The [companion screen inventory](YES%20EDU%20Screen%20Inventory.md) follows the Super Admin menu order and records reachable pages, visible actions, form fields, tabs, and report columns.

## Access and coverage

- Admin review used the Super Admin account at [YES EDU](https://edu.yesbangladesh.net/login). The account exposes 245 sidebar entries across ten sections. All 245 reached a screen, including the Payment Gateways entry that redirects to Payment Settings. The inventory also covers 39 linked pages, forms, or filtered views.
- The review covered the signed-in screens and HTML controls exposed by the application. Production records, payments, notifications, permissions, and configuration were left untouched.
- Screen controls establish that a workflow is presented. Submission, background processing, integration delivery, mobile rendering, and access boundaries for other roles require separate functional verification.
- The public site has a Bangla login page and a mixed Bangla–English school website. The signed-in shell exposes academic-session and language selectors, global search, notifications, profile and password screens, chat, a theme toggle, and an AI assistant.
- Rebuild priorities and implementation decisions are open for the user's follow-up tasks.

## Module map

| Area | What the application exposes |
| --- | --- |
| Dashboard | Academic-session overview, student/teacher/parent/staff totals, attendance overview, finance summaries and charts, transactions, notices, to-dos, and a calendar. The shell includes quick links, search, notifications, language and session switching, and AI assistance. |
| Administration | Admission inquiries with assignment and follow-up dates; visitor records; complaints; incoming and outgoing post; phone call log; lookup setup; ID card and certificate templates and generation. Library covers the catalogue, categories, membership, and lending. Transport covers routes, fares, vehicles and assignments. Dormitory covers buildings, room types, capacity and cost per bed. |
| Academics | Classes, sections, subjects and optional subjects, classrooms, class teachers, subject assignments and timetable. Study Material and Download Center expose overlapping content workflows. Download Center includes attachments or YouTube links, share links with expiration, and individual, role-group or class targeting. Lesson Plan includes lessons, topics, plans and completion overviews. Teacher AI has its own entry point. |
| Students | Admission and roster, multi-class and unassigned records, categories and groups, promotion, disabled records, record deletion, and export. Class and subject attendance have separate screens. Absence messaging, incident assignment and reports, and homework creation, listing and evaluation are also present. |
| Examinations | Exams, exam names, grading scales, final result, progress card, question bank and online exams. Signature, admit-card and seat-plan settings appear separately under Settings. |
| Human resources | Staff registration, directory, departments and designations, attendance, payroll, and leave. Biometric attendance separates devices, agent setup, raw punches, unmapped punches and attendance settings. Teacher evaluation separates pending, approved and teacher-wise reports. |
| Accounts | Fee collection, generation, structures, discounts, numbering, due items, payment history, pending payments, refunds and gateway setup. Donation management includes funds, donors, groups, collection history, audit and student sponsorship. Wallet distinguishes deposit review, transactions and refund requests. General accounting covers ledger categories, bank accounts, income, expense, fund transfers, balances and profit/loss. Inventory tracks consumable stock transactions. Asset Management tracks individual assets through assignment, maintenance, depreciation and disposal. |
| Utilities | Direct chat, invitations and blocked users. Notices and events, academic calendar, email and SMS delivery screens, logs and message templates. Bulk printing covers ID cards, certificates, payroll and fee invoices. |
| Reports | Student attendance, homework evaluation, guardians, history, login and user logs, class and timetable, previous records, transport and dormitory. Staff attendance and payroll. Fee collections, cashier, fee type, class/month dues, arrears, discounts and refunds. Accounts transactions and wallet reports. |
| Settings | Custom registration fields, student and staff settings, academic years, holidays and weekends, localization, currency, notifications, email and SMS, payment setup, API permissions, backup, utilities and cron. Frontend CMS manages the public theme, home slider, pages and menus, teachers, media, news, testimonials, courses, results, routines, calendar, donor content and downloadable forms. Configuration also covers exam documents, fee invoices, login access, roles, fee-related login restrictions, styling and subscription invoices. |

## Cross-module workflows and dependencies

These are workflow relationships for the Lite project to consider. They are inferred from the screens, their filters, and visible dependencies. Exact backend rules and calculation formulas are outside this review.

| Workflow | Observed screens and handoffs |
| --- | --- |
| Academic structure and enrollment | Academic year, class, section, and subject feed registration, class-teacher and subject assignment, timetable, attendance, content targeting, homework, fees and reports. Student management exposes promotion, multi-class enrollment, and unassigned records. |
| Admissions and identity | Admission Query manages an inquiry and follow-up. Add Student captures enrollment. Student List exposes records and actions. ID cards and certificates use configurable templates, role or class criteria, and individual or bulk print screens. |
| Fees, collections and reversals | Define fee structures and discounts, generate charges, inspect dues, collect payment, and view payment history or pending payments. Settings cover invoice/receipt numbering and gateways. Refunds and reporting have separate screens. Donation and wallet functions have their own approval and transaction views. |
| Attendance and communication | Daily attendance and subject-wise attendance feed separate reports. An absence SMS scheduling screen exists. Staff attendance and raw biometric punches are separate views, with unmapped punches exposed as an enrollment queue. Notices, events, message templates, and email/SMS logs are shared communication surfaces. |
| Exams and printed records | Exam names and grading scales support exam workflows. Final results, progress cards and online exams are distinct entry points. The public website also links to results and individual result lookup. Admin and public publishing behavior requires verification on a test instance. |
| Website publishing | Frontend CMS exposes ways to manage pages, navigation, homepage content, galleries, news, courses, public result/routine/calendar content, and downloadable material. Public visitors reach the pages from the school site menu. |

## Public website

The public menu links to Home, About, Course, Blog, Gallery, Result, Contact, Teacher List, Academic Calendar, Class Routine, Exam Routine, Events, Facilities, Individual Result, Noticeboard, Tuition Fees, Donor List, Book a Visit, Form Download, Archive, and Student List. The homepage renders notices, image and video galleries, leadership messages, teacher profiles, news and opening hours. [Public homepage](https://edu.yesbangladesh.net/)

## Functional follow-up boundaries

- Super Admin navigation establishes the visible inventory for that role. Additional role sessions are required to verify teacher, account staff, parent and student workflows or permission boundaries.
- The live walkthrough shows page structure and available controls. End-to-end validation needs a test instance or test records for enrollment and promotion, attendance, publishing, grading, billing, refunds, payroll, messaging, and biometric processing.
- Report formulas, data retention, API contracts, and integration behavior require implementation access or controlled functional testing before they can become parity requirements.

## Workflow details from the signed-in screens

- **Student admission.** The form has six steps for personal information, parents and guardians, documents, previous school, other information, and custom fields. It exposes sibling and staff links for parent information, optional transport and dormitory assignments, and a separate bulk import screen with a sample file. Staff registration and both student and staff attendance have separate upload screens.
- **Exam design.** The exam form captures exam name, class and section, then sets subject, teacher, full marks, pass marks, and optional paper parts. The question bank separates question groups and supports options, true/false and accepted-answer fields. Online exams expose an opening and closing window, duration, pass percentage, instructions, and an option to show correct answers after submission.
- **Fees and donations.** Bulk invoice generation narrows students by academic year, period, class and section, then uses a fee type or custom name and amount. Parent payment review shows submission method, transaction reference and submission date. A refund request starts with receipt number, amount and reason. Donation collection captures donor, fund, amount, payment details and anonymity, with a receipt-print option.
- **Teaching AI.** Teacher AI exposes conversations and prompt templates. Its linked teaching-material workspace can start a draft from a confirmed source chapter, with class, subject, academic year, language and learning level inputs. It also exposes existing lesson and topic links, time allocation, and practice settings.
- **Public notices and documents.** The notice form includes audience selection and a separate website publishing control. ID card and certificate creation begin with a template gallery. The standalone profile page includes Payroll, Leave, Documents and Timeline tabs alongside Profile.
- **Biometric attendance.** The device page links to registration and a user-provisioning screen. Provisioning can search by name or ID and filter by person type, and exposes a path to map an existing terminal user. The raw punch log and unmapped queue are separate screens.


## Access issue found

The Parent List link on the dashboard returned HTTP 500 on both attempts. The Guardian Reports page in the sidebar remained reachable. The Parent List workflow could only be identified from the dashboard link.

## Read-only sample checks

- Selecting a student on Collect Fee showed Due Fees, Payment History, and Discounts tabs, plus manual fee creation and receipt printing controls.
- Selecting a class exposed the Section filter on Final Result and Progress Card. Progress Card also exposed a print-all action.
- The CMS header and footer editors opened their individual preview frames and exposed Elements, Settings, and Advanced tabs.
