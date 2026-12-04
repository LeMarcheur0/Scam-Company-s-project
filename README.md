# Scam-Company-s-project
Project of the Scam Company. RDFM !

Please edit the README and follow the markdown norme when you push something.
Please be clear in the message of your commits.

Enjoy the night !

## Requirements
 
- **PHP 8+** with the `pdo_sqlite`, `sqlite3` and `mbstring` extensions
- No database server needed: SQLite automatically creates the `php/scores.sqlite` file
 
## Installing PHP
 
**macOS** (with [Homebrew](https://brew.sh)):
```bash
brew install php
```
 
**Windows** (PowerShell):
```powershell
winget install PHP.PHP.8.5
```
 
**Linux** (Debian / Ubuntu):
```bash
sudo apt install php-cli php-sqlite3 php-mbstring
```
 
Check: `php -v` should show PHP 8.x.
 
## Running the project
 
From the project root:
```bash
php -S localhost:8000
```
Then open http://localhost:8000 (don't double-click `index.html` or use Live Server: PHP won't run).
 