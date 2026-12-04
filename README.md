# Future Arcade

A side feature of the Time Traveler's Museum. The traveler brought back more than technology from the future: they also brought back three games. Visitors reach this arcade from a button on the main museum site and can play each game right in the browser.

Built with plain HTML, CSS and JavaScript. No build step, no dependencies, no installs.

## The games

### HUMAN.EXE
A top-down stealth mission set in the year 2046. Infiltrate the Nexus facility, rescue 3 humans and reach the exit before the 180-second timer runs out. You have 3 lives, and you can briefly turn invisible to slip past the machines, but the cloak needs time to recharge.

| Key | Action |
| --- | --- |
| WASD / Arrow keys | Move |
| E | Interact |
| Space | Invisibility cloak |
| Esc | Pause |

### Tether Tower
A 2-player co-op platformer. Two robots, Bread and Fred, are joined by a tether and have to climb a 200 m tower together. Standing on a platform anchors your partner while they swing or climb. Along the way you will find bounce pads and checkpoints. From the first checkpoint onward, a chasing drone and side attacks start to threaten you. If either robot falls or gets hit, you both restart from the last checkpoint. The goal is to get both robots to the summit as fast as possible, with as few falls as possible.

| Player | Keys |
| --- | --- |
| Bread | W, A, D |
| Fred | Arrow keys (up, left, right) |
| Both | R to restart |

### AI: The Last Human
A Pac-Man-style survival game. Move through a maze, collect data and avoid the security robots. Robots enter one at a time from the top of the maze and chase you using A* pathfinding. As your score climbs, the threat level rises, so more robots appear and they move faster. Your best score is saved in the browser.

- **Dots:** small points.
- **Chips:** worth more, and often hidden in dead ends.
- **Gold:** rare and worth the most, and it appears for a short time.

| Key | Action |
| --- | --- |
| WASD, ZQSD or Arrow keys | Move |
| Esc or P | Pause |

## Run it

Open `index.html` in any modern browser. That's it.

To run it from a local server instead (optional):

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Project structure

```
index.html, style.css        Hub page with a button for each game
human-exe/                   HUMAN.EXE (index.html, style.css, game.js)
tether-tower/                Tether Tower (single index.html)
ai-the-last-human/           AI: The Last Human
  index.html, style.css
  js/                        maze, pathfinding, player, robots, collectibles, UI, game loop
```

Each game lives in its own folder and works independently, so the hub page only needs to link to them.

## Integrating with the museum site

- Link to `index.html` from the main museum site's button.
- Each game has a link back to this hub. To add a link from the hub to the main museum page, edit `index.html` in the root folder.
- In `ai-the-last-human/js/main.js`, the `MUSEUM_URL` constant controls the button on the game-over screen. It currently points to the hub (`../index.html`).

## Customizing

- **AI: The Last Human balance:** player speed is in `js/player.js`, the difficulty table is in `js/difficulty.js`, and the robot entry delay is in `js/robot.js`.
- **AI: The Last Human sprites:** the characters are drawn in code by default. To use your own art, add `assets/player.png` and `assets/robot.png` sprite sheets in the `ai-the-last-human` folder and set the frame size in `js/sprites.js`.

## Deploying

Because the site is static, it works on any static host. On GitHub Pages: go to **Settings → Pages**, choose the `main` branch and the root folder, then save.

## Tech

- HTML5 Canvas for rendering
- Vanilla JavaScript (no frameworks or libraries)
- CSS for the hub page and menus
"# ArcadeGame" 
