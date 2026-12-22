# Clocking

![Clocking - Your time. Your schedule. Your control.](public/og-image.png)

[![Angular](https://img.shields.io/badge/Angular-DD0031?logo=angular&logoColor=white)](https://angular.dev/)
[![GitHub release](https://img.shields.io/github/v/release/chinjto/tools-clocking)](https://github.com/chinjto/tools-clocking/releases)
![Backend](https://img.shields.io/badge/Backend-none-success)
![Storage](https://img.shields.io/badge/Storage-localStorage-blue)

**Your time. Your schedule. Your control.**

Clocking is a free, lightweight and privacy-friendly web application
designed to help you track your working hours, manage your schedules
and monitor your overtime.

No account. No backend. No subscription.

**[Launch Clocking](https://chinto.fr/tools/clocking/)**

## Features

### Time tracking

- Quick clock in and clock out
- Manual working time entries
- Multiple work slots per day
- Overnight shift support
- Configurable clocking rounding

### Schedule management

- Weekly schedule planning
- Planning duplication between weeks
- Comparison between scheduled and actual working hours
- Customizable weekly contractual working hours
- Navigation through past and future weeks
- Non-working periods (rest, leave and absences)
- Scheduled slot cancellation without deleting planned hours

### Statistics

- Daily working time
- Weekly cumulative working time
- Scheduled and actual working time
- Absence duration and contractual adjustments
- Projected weekly working time
- Projected overtime or deficit
- Visual progress towards contractual working hours

### Data management

- Automatic local data persistence
- Versioned data schema
- JSON backup and restoration
- Full data replacement or weekly data merging
- Manual data transfer between devices

### User experience

- Responsive interface for desktop, tablet and mobile
- Quick navigation to the current week and day
- Dual theme support (Tokyo Midnight and Kyoto Paper)
- No installation or registration required

## Privacy and data ownership

Clocking stores your working hours, schedules and settings directly
in your browser using local storage.

Your working time data is not sent to a backend.

You remain in control of your data and can export it at any time
as a JSON file for backup or transfer to another device.

> [!IMPORTANT]
> Clearing your browser's local storage may permanently delete your data.
> Regular backups are strongly recommended.

> [!NOTE]
> Data is not automatically synchronized between devices.
> Use the import and export features to transfer your data.
> When merging backups, imported weeks overwrite matching local weeks.

## Technology stack

- Angular
- TypeScript
- Angular Signals
- SCSS
- HTML5
- Web Storage API

Clocking is a standalone client-side application that can be hosted
on any compatible static web server.

## Getting started

### Install dependencies

```bash
npm ci
```

### Start the development server

```bash
ng serve
```

Open `http://localhost:4200/` in your browser.

The application automatically reloads when source files are modified.

### Build for production

```bash
ng build
```

Build artifacts are generated in the `dist/` directory.

### Regenerate design screenshots

Clocking provides deterministic Playwright screenshot generation for:

- Weekly and monthly views
- Light and dark themes
- Desktop (`1440x900`) and mobile (`390x844`) viewports

Install the browser once:

```bash
npx playwright install chromium
```

Generate all reference screenshots:

```bash
npm run screenshots:generate
```

Screenshots are written to `e2e/screenshots/`.

## Roadmap

- [x] Weekly time tracking
- [x] Schedule management
- [x] Quick clocking
- [x] Local data persistence
- [x] Versioned data storage
- [x] Data import and export
- [ ] Monthly overview
- [ ] Configurable monthly reporting periods
- [x] Absence and leave management

## Feedback

Found a bug or have an idea for a new feature?

Feel free to open an issue on the
[GitHub repository](https://github.com/chinjto/tools-clocking/issues).

---

Built with Angular · Hosted on OVHcloud · Made with 🐙 by [Chinto](https://chinto.fr/)
