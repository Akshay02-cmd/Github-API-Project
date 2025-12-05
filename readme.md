# GitHub Repository Finder

A simple tool to search and view GitHub repositories. You can use it through command line or as a web server.

## What It Does

- Get all repositories from any GitHub user
- Search repositories by language, stars, and more
- View detailed information about a repository
- Cache results to make it faster

## Before You Start

You need:
- **Node.js** installed on your computer (download from https://nodejs.org)
- That's it!

## Installation

1. **Open the project folder in terminal**

2. **Install required packages:**
   ```
   npm install
   ```

3. **Done!** You're ready to use it.

## How to Use

### Easy Way - Interactive Menu

Just type:
```
npm start
```

You'll see a menu with 2 options:
- **1** = Use command line version (CLI)
- **2** = Start web server (API)

### Option 1: Command Line (CLI)

Run this command:
```
npm run cli
```

Then follow the on-screen menu:
- Choose option 1 to list all repos from a user
- Choose option 2 to get details of a specific repo
- Choose option 3 to search with filters
- Choose option 4 to find repo by ID
- Choose option 5 to manage cache

### Option 2: Web Server (API)

Start the server:
```
npm run server
```

The server starts at: `http://localhost:3000`

Open your web browser and try these links:

**See all repos from a user (example: microsoft):**
```
http://localhost:3000/api/repos/microsoft
```

**Search JavaScript repos with 100+ stars:**
```
http://localhost:3000/api/repos/facebook?language=javascript&minStars=100
```

**Get details of a specific repository:**
```
http://localhost:3000/api/repos/microsoft/vscode
```

**Check cache status:**
```
http://localhost:3000/api/cache/stats
```

## Filter Options

When searching repositories, you can add these filters:

| Filter | What it does | Example |
|--------|-------------|---------|
| `language` | Filter by programming language | `language=javascript` |
| `minStars` | Minimum star count | `minStars=100` |
| `fork` | Show or hide forks | `fork=false` |
| `sortBy` | Sort results by | `sortBy=stars` |
| `order` | Sort order (asc/desc) | `order=desc` |
| `limit` | Maximum results | `limit=10` |

### Examples

**Top 10 Python repos:**
```
http://localhost:3000/api/repos/google?language=python&sortBy=stars&order=desc&limit=10
```

**JavaScript repos without forks:**
```
http://localhost:3000/api/repos/facebook?language=javascript&fork=false
```

## Optional: GitHub Token (Recommended)

To avoid rate limits, you can add a GitHub token:

1. Go to: https://github.com/settings/tokens
2. Click "Generate new token (classic)"
3. Give it a name (like "my-repo-finder")
4. Select scope: **public_repo**
5. Click "Generate token" and copy it

6. Create a file named `.env` in the project folder and add:
```
GITHUB_TOKEN=paste_your_token_here
PORT=3000
```

## Common Problems

**Error: Cannot find module**
- Solution: Run `npm install` again

**Error: Port 3000 is already in use**
- Solution: Close other programs using port 3000, or change PORT in `.env` file

**Error: Rate limit exceeded**
- Solution: Add a GitHub token in `.env` file (see above)

**Nothing happens when I run npm start**
- Solution: Make sure you ran `npm install` first
- Check if Node.js is installed: type `node --version`

## Project Files

```
src/
├── index.js          # Start here - choose CLI or Server
├── server.js         # Web server code
├── cli.js            # Command line code
├── config/           # Settings
├── controllers/      # Handle requests
├── services/         # Talk to GitHub API
├── middleware/       # Security and validation
├── routes/           # Web routes
└── errors/           # Error messages
```

## What I Built

- ✅ Fetches data from GitHub API
- ✅ Filters repositories by language, stars, etc.
- ✅ Caches results for faster loading
- ✅ Two ways to use it (CLI and Web)
- ✅ Error handling
- ✅ Input validation
- ✅ Rate limiting

## Technologies

- Node.js - JavaScript runtime
- Express - Web framework
- Axios - HTTP requests

## License

ISC
