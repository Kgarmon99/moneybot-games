# MoneyVerse · MoneyBot tycoon games

One shared engine, many games. Each game is a single config file in `games/<name>/cfg.js`;
`core/` holds the shared sim, 3D world, kit UI and engine (forked from BotTube v2 / BotSports).

| Game | Folder | What you run |
|---|---|---|
| BotHotel | `games/hotel` | A motel → resort chain |
| BotFarms | `games/farms` | Grandpa's plot → agri-tech empire |
| BotConstruction | `games/construction` | Fixing fences → stadiums |
| BotEstates (BotRE) | `games/re` | One fixer-upper → a skyline |
| BotLabs | `games/labs` | A garage lab → a science giant |

**Build:** `python3 build.py` (or `python3 build.py hotel labs`) → `dist/<game>/index.html`, one self-contained file per game (no CDNs, runs on Chromebooks).

**The loop every game shares:** pick a job → tap the big button to work it → finish it with a money choice → get paid. Built stations earn on their own, four areas unlock, crew work for you, money lessons appear as cards.

**New game:** copy a `cfg.js`, change the words, stations (props are small shape recipes), jobs, lessons and events.

**BotLife plug:** every game writes a summary to `localStorage['moneyverse-profile']` at the end of each day, so BotLife can read progress from all games later.

Every company and person in the games is made up.
