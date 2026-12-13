# Amazon Games

A collection of games built for release on the Amazon Appstore.

Each game lives in its own folder and is developed on its own branch.

## Games

| # | Game | Folder | Branch | Status |
|---|------|--------|--------|--------|
| 1 | Color Bus Jam | `color-bus-jam/` | `color-bus-jam` | In development |
| 2 | Tiny Zoo: Learn & Play | `tiny-zoo/` | `tiny-zoo` | In development |

<!-- Add a new row here for each new game. -->

## Repository structure

```
amazone-games/
├── README.md
├── docs/               # game pages and privacy policies (one folder per game)
├── color-bus-jam/      # one folder per game
├── tiny-zoo/
└── <next-game>/
```

## Workflow

1. Start a new branch for the game from `main`:
   ```
   git checkout main
   git pull origin main
   git checkout -b <game-name>
   ```
2. Build the game inside its own folder (`<game-name>/`).
3. Add the game to the **Games** table above.
4. Commit and push the branch:
   ```
   git add .
   git commit -m "Add <game-name>"
   git push -u origin <game-name>
   ```
5. Open a pull request into `main`.

## Status values

- **Planned**: idea only, no code yet
- **In development**: being built
- **In review**: submitted to the Amazon Appstore
- **Live**: published on the Amazon Appstore
