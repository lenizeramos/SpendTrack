# SpendTrack

#### Video Demo:
https://www.youtube.com/watch?v=VIIM7Lzr_Uo

#### Description:

SpendTrack is a web app that helps me keep track of my spending. Instead of typing every purchase from my bank statements into a spreadsheet, I download a CSV file from my bank's website and upload it to SpendTrack. The app reads the file, works out which bank it came from, and saves each transaction in a database. From there I can search, sort, edit and delete transactions, add the ones that aren't in a bank file (like cash purchases), and see a monthly summary of my income and expenses.

I built SpendTrack as my final project for CS50, but it is also something I use in my everyday life. Before this project, I had to go through all of my bank accounts, as well as my husband's, and manually enter every expense into an Excel spreadsheet. I kept falling behind. SpendTrack turns that job into a few clicks.

I am a junior software developer, and I also used this project to learn. The frontend uses TypeScript and React, which I had some experience with. The backend is written in C#, a language I wanted to learn because I see it more and more at work.

<img width="1912" height="926" alt="Captura de tela 2026-12-11 163552" src="https://github.com/user-attachments/assets/0a726541-d745-4ace-a8c4-a1896604a075" />

<img width="1572" height="745" alt="Captura de tela 2026-12-11 164431" src="https://github.com/user-attachments/assets/df06b7a5-2ba9-4780-b2bd-043b10647470" />

## Features

- **Import bank CSV files** from TD and PC Financial. The app detects the bank automatically, so you don't have to choose it.
- **Duplicate check.** Before anything is saved, the app looks for transactions that are already in the database. If it finds any, it shows them to you, and you choose which ones (if any) to import again.
- **Add transactions by hand**, marking each one as an expense or income.
- **Transaction table** with search by description, sorting by date, description or amount, page buttons, and a choice of how many rows to show per page.
- **Edit** a transaction's description and **delete** transactions, with a confirmation step.
- **Monthly summary** showing income, expenses, net (income minus expenses), the number of transactions, the 5 largest expenses of the month, and a 6-month comparison table. Arrows let you move between months.
- Pop-up messages confirm when something was saved, updated or deleted.

## Technologies used

- **Frontend:** React, TypeScript, Vite, Mantine, Redux Toolkit / RTK Query, react-icons
- **Backend:** C# with ASP.NET Core on .NET 10, CsvHelper, MongoDB C# Driver
- **Database:** MongoDB

## How it works

The project has two parts that run at the same time. The **frontend** is the website you use in the browser. The **backend** is a server that receives requests from the website, applies the rules, and reads from and writes to MongoDB.

When you upload a CSV file:

1. The backend reads all the rows in the file.
2. Each bank reader looks at the first rows and gives a score for how sure it is that the file came from its bank. The reader with the highest score is used. If no reader scores at least 50%, the file is rejected as an unknown format.
3. The reader turns each row into a transaction with a date, a description and an amount. Expenses are saved as negative numbers and income as positive numbers.
4. Each transaction gets a "fingerprint", a code made from its date, description and amount. The backend checks whether any of those fingerprints are already in the database.
5. If there are matches, the website shows them and waits for you to decide. Otherwise, or after you confirm, the transactions are saved.
6. The website then refreshes the table and summary automatically.

## Project structure

### Backend: `backend/SpendTrack.Api/`

| File | What it does |
|---|---|
| `Program.cs` | The starting point. Switches on every part of the server, connects them, allows the website at `http://localhost:5173` to talk to it, and adds a `/health` address to check the server is running. |
| `SpendTrack.Api.csproj` | Project file. Lists the .NET version and the libraries used. |
| `appsettings.json` | General settings, such as logging. The database settings go in `appsettings.Development.json` (see Getting Started). |
| `Properties/launchSettings.json` | The address the server runs on: `http://localhost:5074`. |
| `Controllers/TransactionsController.cs` | The "front desk" for transactions. Receives requests to list, add, upload, edit and delete. |
| `Controllers/DashboardController.cs` | The front desk for the monthly summary. |
| `Services/TransactionService.cs` | The rules for transactions: creating them, importing them with the duplicate check, updating and deleting. |
| `Services/CsvParsingService.cs` | Reads the uploaded CSV into rows, asks each bank reader how confident it is, and uses the best one. |
| `Services/Csv/TdCsvParser.cs` | Reads TD files. |
| `Services/Csv/PcCsvParser.cs` | Reads PC Financial files. |
| `Services/DashboardService.cs` | Calculates income, expenses, net, the 5 largest expenses and the 6-month trend. |
| `Services/Interfaces/` | "Contracts" that list what each service must be able to do, so the parts stay independent of each other. |
| `Repositories/TransactionRepository.cs` | The only part that talks to MongoDB directly. It saves, finds, searches, sorts, pages, updates and deletes transactions. |
| `Repositories/Interfaces/ITransactionRepository.cs` | The contract for the repository. |
| `Data/MongoDbContext.cs` | Opens the connection to MongoDB using the settings, and points to the `transactions` collection. |
| `Entities/Transaction.cs` | What a saved transaction looks like: date, description, amount, notes, creation and update times, source bank, and fingerprint. |
| `Helpers/TransactionHash.cs` | Creates the fingerprint used to spot duplicates. |
| `DTOs/` | The shapes of the messages sent between the website and the server, such as the add form, a page of results, an import result and the summary. |
| `SpendTrack.Api.http` | A file for sending test requests from the code editor. |

### Frontend: `frontend/`

| File | What it does |
|---|---|
| `index.html` | The single HTML page that React fills in. |
| `package.json` | The libraries used and the commands (`npm run dev`, `npm run build`, `npm run lint`). |
| `vite.config.ts` | Settings for Vite, the tool that runs the website during development. |
| `.oxlintrc.json` | Settings for oxlint, a tool that checks the code for common mistakes. |
| `tsconfig*.json` | TypeScript settings. |
| `src/main.tsx` | The starting point. Loads the app with Mantine's styles, pop-up messages and the data store. |
| `src/App.tsx` | Shows the dashboard page. |
| `src/app/store.ts` | Sets up the store that keeps data received from the server. |
| `src/services/api.ts` | Every request the website sends to the backend, in one place. After any change, it tells the table and summary to refresh. |
| `src/pages/DashboardPage.tsx` | The main page: a header with Add and Import buttons, the summary and the table. On small screens the buttons become icons. |
| `src/components/AddTransactionModal.tsx` | The pop-up form for adding a transaction by hand. |
| `src/components/FileUploadModal.tsx` | The pop-up for choosing a CSV file, uploading it and reviewing duplicates. |
| `src/components/summary/FinancialSummary.tsx` | The monthly summary panel, with arrows to change the month. |
| `src/components/transactions/TransactionsTable.tsx` | The transaction table with search, sorting, pages, and the edit and delete pop-ups. |
| `src/types/transaction.ts`, `src/types/dashboard.ts` | Describe the shape of the data coming from the backend, so TypeScript can catch mistakes. |
| `src/utils/formatTransaction.ts` | Shows money in Canadian dollars, formats dates and month names, and adds the + and − signs. |

### Root folder

- `.gitignore` keeps generated folders, private settings and all `.csv` files (real bank data) off GitHub.

## Design choices

- **Separate frontend and backend.** I could build the screens in TypeScript, which I already knew, while learning C# on the server side.
- **Layers in the backend.** Requests come in through *controllers*, the rules live in *services*, and only the *repository* talks to the database. Each part has one job. For example, switching to a different database would only mean changing the repository.
- **One reader per bank, plus a confidence score.** Adding a new bank means writing one new reader file and registering it in `Program.cs`. Nothing else has to change, and the user never has to say which bank a file came from.
- **Asking about duplicates instead of skipping them silently.** Two real purchases can look identical, like two coffees at the same place on the same day. The app can't know for sure, so it lets me decide. The fingerprint ignores extra spaces and upper/lower case, so small differences don't hide a repeat.
- **Signed amounts.** Expenses are negative and income is positive, which keeps the totals simple. Amounts are stored as a decimal type to avoid rounding errors with money.
- **The database does the searching, sorting and paging.** Only the rows needed for the current page are sent to the website, so the app stays fast as transactions pile up.
- **RTK Query on the frontend.** It keeps the server data in one place and refreshes the table and summary automatically after any add, edit, delete or import.
- **MongoDB.** Each transaction is stored as one self-contained record, which fits this project well.
- **Protecting financial data.** CSV files and database settings are kept off GitHub.

## Getting started

### What you need installed

- [Git](https://git-scm.com/)
- [.NET SDK 10](https://dotnet.microsoft.com/download)
- [Node.js](https://nodejs.org/), LTS version (22 or newer recommended). npm comes with it.
- MongoDB, either:
  - [MongoDB Community Server](https://www.mongodb.com/try/download/community) running on your computer, or
  - a free [MongoDB Atlas](https://www.mongodb.com/atlas) database in the cloud

### 1. Clone the repository

```bash
git clone https://github.com/lenizeramos/SpendTrack.git
cd SpendTrack
git checkout dev
```

The latest code is on the `dev` branch.

### 2. Get a MongoDB connection string

- **On your computer:** install MongoDB, make sure it is running, and use `mongodb://localhost:27017`.
- **Atlas:** create a free cluster, add a database user, allow your IP address, then copy the connection string (it starts with `mongodb+srv://`).

You don't need to create the database or collection yourself. MongoDB creates them the first time a transaction is saved.

### 3. Add the database settings

Create a file named `appsettings.Development.json` inside `backend/SpendTrack.Api/` with this content, using your own connection string:

```json
{
  "MongoDB": {
    "ConnectionString": "mongodb://localhost:27017",
    "DatabaseName": "SpendTrack"
  }
}
```

This file is listed in `.gitignore`, so your connection string and password never end up on GitHub.

### 4. Start the backend

```bash
cd backend/SpendTrack.Api
dotnet run
```

The first run downloads the libraries the project needs. Wait for the line `Now listening on: http://localhost:5074`. To check the server is running, open http://localhost:5074/health in your browser. You should see `"status":"ok"`. This check doesn't test the database connection. Leave this terminal open.

### 5. Start the frontend (in a second terminal)

From the project's main folder:

```bash
cd frontend
npm install
npm run dev
```

Then open **http://localhost:5173** in your browser.

> **Important:** keep these exact addresses. The website expects the backend at `http://localhost:5074`, and the backend only accepts requests from `http://localhost:5173`. If Vite says it is using a different port (because 5173 is busy), close whatever is using that port and run `npm run dev` again.

### 6. Try it out

1. Click **Add transaction** to enter a purchase by hand.
2. Click **Import CSV** and choose a file exported from TD or PC Financial.
3. Import the same file again to see the duplicate review screen.
4. Use the arrows in the **Summary** panel to look at earlier months.

### Supported bank file formats

- **TD:** no header row. Five columns: date (`MM/DD/YYYY`), description, money out, money in, and a fifth column the app doesn't use.
- **PC Financial:** a header row with `Description, Type, Card Holder Name, Date, Time, Amount`, and dates as `MM/DD/YYYY`. The app saves the description, date and amount. The amount keeps the sign it has in the file.

### Other useful commands (inside `frontend/`)

- `npm run build`: checks the TypeScript code and creates a production build
- `npm run lint`: checks the code for common mistakes

## Use of AI tools

As CS50 allows for the final project, I used AI tools as helpers:

- The idea for this project came from a list of suggestions ChatGPT gave me when I asked for final project ideas.
- During development I used AI chat assistants (ChatGPT, Gemini, DeepSeek) as a guide. I asked questions and shared pieces of code and information myself. The AI tools did not have direct access to my code while I built it (I did not use GitHub Copilot or Claude Cowork).
- This README was drafted with help from Claude (Claude Code), which read the project's files to describe them. No code was changed in that process, and I reviewed and edited the result.

## Ideas for the future

- Support more banks by adding new reader files
- Add categories (groceries, rent, transport) and show spending per category
- Allow editing the date, amount and notes of a transaction, not just the description
- Add charts to the monthly summary
