# Installation and Run Guide — from zero to a running app

This guide assumes a computer with **nothing installed** for development. It takes you from an empty machine to the
app running at `http://localhost:3000`, with demo data ready to use. Expect about **20–30 minutes**, most of it downloads.

The main instructions are for **Windows 10/11**. Where macOS or Linux differ, it is noted in a box like this:

> **macOS / Linux:** …

You will install three programs — **Node.js**, **PostgreSQL** and (optionally) **Git** — and then run a few commands.

---

## Contents

0. [What you will end up with](#0-what-you-will-end-up-with)
1. [Open a terminal](#1-open-a-terminal)
2. [Install Node.js](#2-install-nodejs)
3. [Install PostgreSQL](#3-install-postgresql)
4. [Get the project files](#4-get-the-project-files)
5. [Install the project's packages](#5-install-the-projects-packages)
6. [Create the `.env` settings file](#6-create-the-env-settings-file)
7. [Create the database and load demo data](#7-create-the-database-and-load-demo-data)
8. [Run the app](#8-run-the-app)
9. [Try it out](#9-try-it-out)
10. [Stopping, restarting and resetting](#10-stopping-restarting-and-resetting)
11. [Troubleshooting](#11-troubleshooting)
12. [Quick reference](#12-quick-reference)

---

## 0. What you will end up with

- A local PostgreSQL database called `tour_leader` holding users, tours and bookings.
- The website running on your own computer at **http://localhost:3000** (only you can open it).
- Demo accounts, all with the password **`demo1234`**:

| Role | Email |
|------|-------|
| Traveller | `user@demo.ir` |
| Tour leader | `leader@demo.ir` |
| Second tour leader | `leader2@demo.ir` |

Nothing is sent to the internet while the app runs. Payments in the app are **simulated**; no money is involved.

---

## 1. Open a terminal

A terminal is a window where you type commands. Every command in this guide is typed there and confirmed with **Enter**.

**Windows:** press the **Windows key**, type **PowerShell**, and open **Windows PowerShell**.

> **macOS:** press **Cmd + Space**, type **Terminal**, press Enter.
> **Linux:** open your distribution's **Terminal** app (often **Ctrl + Alt + T**).

Tips:
- To paste into PowerShell, **right-click** inside the window (or Ctrl + V).
- If a command says "not recognized" right after you installed something, **close the terminal and open a new one** — new installations only become visible to newly opened terminals.

---

## 2. Install Node.js

Node.js runs the website. You need **version 20 or newer**.

1. Go to **https://nodejs.org**.
2. Download the **LTS** version (the button marked "LTS", recommended for most users).
3. Run the installer and keep clicking **Next** with the default options. You do **not** need to tick "Automatically install the necessary tools" (Chocolatey / build tools).
4. Close any open terminal, open a **new** PowerShell, and check:

```powershell
node -v
npm -v
```

You should see something like `v22.x.x` (any number **20 or higher** is fine) and a version for npm.

> **macOS:** the nodejs.org `.pkg` installer works the same way. (Homebrew users: `brew install node`.)
> **Linux (Ubuntu/Debian):** the version in `apt` is often too old. Use the instructions on nodejs.org → "Download" → "Package manager", or install via `nvm`.

---

## 3. Install PostgreSQL

PostgreSQL is the database where all data is stored.

### 3.1 Download and install

1. Go to **https://www.postgresql.org/download/** and choose your operating system.
2. **Windows:** click "Download the installer" (by EDB) and download the latest version (16, 17 or 18 all work).
3. Run the installer and follow these choices:

| Installer screen | What to do |
|------------------|-----------|
| Installation directory | Keep the default. |
| Select components | Keep **PostgreSQL Server**, **pgAdmin 4** and **Command Line Tools** ticked. *Stack Builder* is not needed (you may untick it). |
| Data directory | Keep the default. |
| **Password** | Choose a password for the database superuser **`postgres`**. **Write it down** — you need it in step 6. Tip: use only letters and numbers to avoid problems later. |
| **Port** | Keep **5432**. |
| Locale | Keep the default. |
| Finish | If asked to launch Stack Builder, untick it and finish. |

The database server now runs automatically in the background, also after you restart the computer.

> **macOS:** the easiest option is **Postgres.app** (https://postgresapp.com): download, move it to Applications, open it and click **Initialize**. The default user is your macOS username with **no password**, so in step 6 you would use
> `postgresql://YOUR_MAC_USERNAME@localhost:5432/tour_leader`.
> The EDB installer from postgresql.org also works and behaves like the Windows one.
>
> **Linux (Ubuntu/Debian):**
> ```bash
> sudo apt update
> sudo apt install postgresql
> sudo -u postgres psql -c "ALTER USER postgres PASSWORD 'choose-a-password';"
> ```

### 3.2 Check that PostgreSQL is running (Windows)

In PowerShell:

```powershell
Get-Service *postgres*
```

You should see a service such as `postgresql-x64-18` with status **Running**. If it says *Stopped*, start it:

```powershell
Start-Service postgresql-x64-18    # use the exact name shown by the previous command
```

(Or open the **Services** app, find "postgresql-x64-…", right-click → **Start**.)

> You do **not** need to create the database yourself. The setup command in step 7 creates the `tour_leader` database automatically.

---

## 4. Get the project files

Choose **one** of the two options.

### Option A — Download a ZIP (no Git needed)

1. Open the project's GitHub page. (The repository is **private**: the owner must first add your GitHub account as a collaborator, or send you the ZIP file directly.)
2. Click the green **Code** button → **Download ZIP**.
3. Extract the ZIP to a simple path **without spaces or Persian characters**, for example `C:\projects\tour-leader`.

### Option B — Clone with Git

1. Install Git from **https://git-scm.com/downloads** (default options are fine), then open a new terminal.
2. Run:

```powershell
mkdir C:\projects
cd C:\projects
git clone https://github.com/Esmaeili-Ali/tour-leader.git
```

Because the repository is private, Git will ask you to sign in to GitHub in a browser window the first time.

### Go into the project folder

From now on **every command is run inside the project folder**:

```powershell
cd C:\projects\tour-leader
```

Check you are in the right place — this should list files such as `package.json` and `README.md`:

```powershell
dir
```

> **macOS / Linux:** use a path like `~/projects/tour-leader`, and `ls` instead of `dir`.

---

## 5. Install the project's packages

This downloads all the libraries the project needs into a `node_modules` folder (a few hundred MB) and prepares the database client.

```powershell
npm install
```

It takes 1–3 minutes. Warnings (lines starting with `npm warn`) are normal. At the end you should see a line like
`Generated Prisma Client … to .\generated\prisma`.

If you see `npm : File …\npm.ps1 cannot be loaded because running scripts is disabled on this system`, see
[Troubleshooting](#11-troubleshooting).

---

## 6. Create the `.env` settings file

The app reads two private settings from a file called `.env` in the project folder. A template is provided.

### 6.1 Copy the template

```powershell
copy .env.example .env
```

> **macOS / Linux:** `cp .env.example .env`

### 6.2 Edit it

Open `.env` in a text editor:

```powershell
notepad .env
```

> **macOS:** `open -e .env`  **Linux:** `nano .env` (save with Ctrl + O, Enter, exit with Ctrl + X)

It contains:

```env
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/tour_leader"
SESSION_SECRET="change-me-to-a-long-random-string-at-least-32-chars"
```

1. **DATABASE_URL** — replace `YOUR_PASSWORD` with the PostgreSQL password you chose in step 3. Keep everything else.
   Example: if your password is `Pg2026pass`, the line becomes
   `DATABASE_URL="postgresql://postgres:Pg2026pass@localhost:5432/tour_leader"`
   - If your password contains special characters such as `@ : / ? # %`, they must be URL-encoded (`@` → `%40`, `#` → `%23`, `%` → `%25`, `:` → `%3A`, `/` → `%2F`, `?` → `%3F`). Easier: change the password to letters and numbers only (see Troubleshooting).
2. **SESSION_SECRET** — replace the text between the quotes with any random string of **at least 32 characters**. You can generate one with:

   ```powershell
   node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"
   ```

   and paste the output between the quotes.

Save the file and close the editor.

Make sure the file is really named `.env` (not `.env.txt`). In PowerShell, `dir -Force` should show `.env`.

---

## 7. Create the database and load demo data

One command creates the `tour_leader` database, creates all tables and fills them with demo accounts, tours and bookings:

```powershell
npm run db:setup
```

Success looks like this (among other lines):

```
All migrations have been successfully applied.
Seeded 8 tours. Demo password for all accounts: demo1234
```

If you get an authentication or connection error, see [Troubleshooting](#11-troubleshooting) — it almost always means the password in `.env` is wrong or PostgreSQL is not running.

---

## 8. Run the app

There are two ways to run it. For a presentation or a normal demo, use **production mode**.

### Production mode (recommended — fastest)

```powershell
npm run build
npm start
```

`npm run build` takes about a minute the first time and must be repeated only if the code changes.
When you see `✓ Ready`, the app is running.

### Development mode (for changing the code)

```powershell
npm run dev
```

Pages are compiled the first time they are opened, so they are slower at first. Code changes reload automatically.

### Open it

Open a browser (Chrome, Edge, Firefox) and go to:

**http://localhost:3000**

Keep the terminal window open — closing it stops the app.

> If port 3000 is already used by another program, run on another port: `npm start -- -p 3001` (or `npm run dev -- -p 3001`) and open http://localhost:3001.

---

## 9. Try it out

1. **As a guest:** on the homepage use the search box, open **«تورها»**, filter by a destination, open a tour.
2. **As a traveller:** click **«ورود»**, sign in with `user@demo.ir` / `demo1234`. Open «اصفهان، نصف جهان», tick some optional services (the final price updates), click **«پرداخت آزمایشی و رزرو»**. You get a success page; the booking appears under **«سفرهای من»**.
3. **As a tour leader:** sign out («خروج»), sign in with `leader@demo.ir` / `demo1234`. Open **«پنل تورلیدر»** — the Isfahan tour now shows one more booking and one less free seat. Click **«تور جدید»** to create a tour, add a day and an optional service, choose a cover photo and click **«ذخیره و انتشار»**. It now appears under «تورها».

Tip: use a normal window for the traveller and a private/incognito window for the leader, so both stay signed in at the same time.

A full step-by-step demonstration script is in the **"Recording the demo"** section of [README.md](README.md).

---

## 10. Stopping, restarting and resetting

| I want to… | Do this |
|------------|---------|
| Stop the app | Click the terminal window and press **Ctrl + C** (answer `Y` if asked). |
| Start it again later | Open a terminal, `cd C:\projects\tour-leader`, then `npm start` (or `npm run dev`). No need to build again unless the code changed. |
| Prove data is saved | Make a booking, stop the app with Ctrl + C, start it again, refresh the browser — the booking is still there (it is stored in PostgreSQL). |
| Reset to the original demo data | `npm run db:seed` — **deletes all data** (including your own bookings and tours) and reloads the demo data. Dates are recalculated from today. |
| Update after the code changed | `git pull` (or download the new ZIP), then `npm install`, `npx prisma migrate deploy`, `npm run build`, `npm start`. |
| Remove everything | Stop the app, delete the project folder. To remove the database too, delete `tour_leader` in pgAdmin (right-click the database → Delete). |

After restarting the computer you only need: open a terminal → `cd` into the folder → `npm start`. PostgreSQL starts by itself.

---

## 11. Troubleshooting

**`'node' is not recognized` / `'npm' is not recognized`**
Close the terminal and open a new one after installing Node.js. If it still fails, reinstall Node.js and make sure "Add to PATH" is selected (it is by default).

**`npm.ps1 cannot be loaded because running scripts is disabled on this system`** (Windows PowerShell)
Run this once, then try again:
```powershell
Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned
```
Answer `Y`. (Alternatively use **Command Prompt** instead of PowerShell.)

**`P1000: Authentication failed against database server` / `password authentication failed for user "postgres"`**
The password in `.env` is wrong. Check for typos and extra spaces. If you have pgAdmin access, you can set a new password: open **pgAdmin 4**, connect to the server, open **Query Tool** and run
`ALTER USER postgres PASSWORD 'NewPassword123';`
Put the new password in `.env` and run `npm run db:setup` again.

**`P1001: Can't reach database server at localhost:5432` / `ECONNREFUSED`**
PostgreSQL is not running or uses another port. Start it (step 3.2). If you chose a different port during installation, change `5432` in `DATABASE_URL` to that port.

**`Environment variable not found: DATABASE_URL` / `Cannot resolve environment variable: DATABASE_URL`**
The `.env` file is missing, misnamed (`.env.txt`) or not in the project folder. Repeat step 6 and check with `dir -Force`.

**Signing in shows «مشکلی پیش آمد» and the terminal says `SESSION_SECRET must be set (32+ chars)`**
`SESSION_SECRET` in `.env` is missing or shorter than 32 characters. Fix it (step 6.2) and restart the app.

**`Port 3000 is already in use` / `EADDRINUSE`**
Another program (or another copy of this app) uses port 3000. Stop it, or run on another port: `npm start -- -p 3001`.

**`psql` is not recognized**
You do not need `psql` for this project. If you want to use it, run it via its full path, e.g.
`& "C:\Program Files\PostgreSQL\18\bin\psql.exe" -U postgres` (adjust the version number), or use pgAdmin instead.

**`npm install` fails with network errors**
Check your internet connection or VPN/proxy and run `npm install` again. If downloading Prisma's engine fails, run `npm install` again; it resumes.

**Prisma: `Cannot find module '…/generated/prisma/client'`**
Generate the database client: `npx prisma generate`, then start again.

**`npm run build` fails right after `git pull`**
Run `npm install` first (dependencies may have changed), then `npx prisma migrate deploy`, then build again.

**The page looks unstyled or shows old data after a code change**
Stop the app, run `npm run build`, then `npm start`. In development mode just refresh the browser.

**Tours show "registration closed" or no tours are listed**
The demo tours' dates are calculated from the day you seeded. If a long time has passed, reload the demo data with `npm run db:seed`.

**Persian text shows as boxes**
Make sure the project files were copied completely (the font files are in `app/fonts/`) and refresh with Ctrl + F5.

---

## 12. Quick reference

```powershell
# one-time setup (inside the project folder)
npm install
copy .env.example .env        # then edit .env: password + SESSION_SECRET
npm run db:setup

# every time you want to run it
npm run build                 # only needed after code changes
npm start                     # → http://localhost:3000   (stop with Ctrl + C)

# useful
npm run dev                   # development mode
npm run db:seed               # reset to demo data (deletes all data)
```

Demo logins: `user@demo.ir`, `leader@demo.ir`, `leader2@demo.ir` — password `demo1234`.
