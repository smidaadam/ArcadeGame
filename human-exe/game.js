
// ==========================================
// HUMAN.EXE - ADVANCED GAME ENGINE
// 2046 | Top-down pixel-art stealth game
// ==========================================

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const message = document.getElementById("message");

const livesDisplay = document.getElementById("lives");
const timerDisplay = document.getElementById("timer");
const rescuedDisplay = document.getElementById("rescued");
const cloakDisplay = document.getElementById("cloak");

ctx.imageSmoothingEnabled = false;

// ==========================================
// GAME STATE
// ==========================================

let running = false;
let paused = false;
let gameOver = false;

let levelIndex = 0;
let lives = 3;
let rescuedTotal = 0;
let score = 0;
let timeLeft = 180;

let alarm = 0;
let detectionCount = 0;

let cloakTime = 0;
let cloakCooldown = 0;

let cameraDisabled = 0;
let hacked = false;

let lastTime = 0;
let secondCounter = 0;
let transitionTimer = 0;
let levelTransition = false;

const keys = {};

// ==========================================
// PLAYER
// ==========================================

const player = {
    x: 65,
    y: 65,
    w: 22,
    h: 26,
    speed: 150,
    direction: "down",
    moving: false,
    frame: 0,
    animationTimer: 0,
    invulnerable: 0
};

// ==========================================
// LEVEL DATA
// ==========================================

const levels = [

    // LEVEL 1
    {
        name: "THE ENTRY",
        subtitle: "INFILTRATE THE FACILITY",
        start: {x: 65, y: 65},
        exit: {x: 830, y: 535},
        terminal: {x: 270, y: 70},
        prisoner: {x: 760, y: 300},

        walls: [
            {x: 180, y: 20, w: 20, h: 180},
            {x: 180, y: 280, w: 20, h: 120},
            {x: 320, y: 120, w: 160, h: 20},
            {x: 320, y: 120, w: 20, h: 150},
            {x: 320, y: 350, w: 20, h: 150},
            {x: 500, y: 220, w: 20, h: 180},
            {x: 650, y: 20, w: 20, h: 160}
        ],

        robots: [
            {
                x: 560, y: 260,
                speed: 65,
                patrol: [
                    {x: 560, y: 260},
                    {x: 700, y: 260},
                    {x: 700, y: 450},
                    {x: 560, y: 450}
                ]
            }
        ],

        cameras: [],

        code: "2046"
    },

    // LEVEL 2
    {
        name: "SURVEILLANCE",
        subtitle: "DISABLE THE SECURITY SYSTEM",
        start: {x: 65, y: 65},
        exit: {x: 830, y: 535},
        terminal: {x: 450, y: 70},
        prisoner: {x: 760, y: 300},

        walls: [
            {x: 160, y: 20, w: 20, h: 180},
            {x: 160, y: 300, w: 20, h: 180},
            {x: 300, y: 120, w: 180, h: 20},
            {x: 300, y: 120, w: 20, h: 180},
            {x: 300, y: 420, w: 180, h: 20},
            {x: 520, y: 170, w: 20, h: 240},
            {x: 650, y: 20, w: 20, h: 180},
            {x: 650, y: 380, w: 20, h: 180},
            {x: 730, y: 180, w: 150, h: 20}
        ],

        robots: [
            {
                x: 240, y: 340,
                speed: 75,
                patrol: [
                    {x: 240, y: 340},
                    {x: 240, y: 500},
                    {x: 490, y: 500},
                    {x: 490, y: 340}
                ]
            },
            {
                x: 720, y: 250,
                speed: 85,
                patrol: [
                    {x: 720, y: 250},
                    {x: 830, y: 250},
                    {x: 830, y: 450},
                    {x: 720, y: 450}
                ]
            }
        ],

        cameras: [
            {x: 230, y: 80, angle: 0, sweep: 0.8, range: 180},
            {x: 570, y: 500, angle: Math.PI, sweep: 0.7, range: 180}
        ],

        code: "3815"
    },

    // LEVEL 3
    {
        name: "THE NEXUS CORE",
        subtitle: "THE FINAL RESCUE",
        start: {x: 65, y: 65},
        exit: {x: 830, y: 535},
        terminal: {x: 450, y: 70},
        prisoner: {x: 760, y: 300},

        walls: [
            {x: 150, y: 20, w: 20, h: 190},
            {x: 150, y: 300, w: 20, h: 230},
            {x: 280, y: 100, w: 220, h: 20},
            {x: 280, y: 100, w: 20, h: 200},
            {x: 280, y: 400, w: 20, h: 150},
            {x: 430, y: 200, w: 20, h: 170},
            {x: 560, y: 100, w: 20, h: 250},
            {x: 560, y: 450, w: 20, h: 100},
            {x: 680, y: 20, w: 20, h: 160},
            {x: 680, y: 400, w: 20, h: 180}
        ],

        robots: [
            {
                x: 320, y: 300,
                speed: 95,
                patrol: [
                    {x: 320, y: 300},
                    {x: 405, y: 300},
                    {x: 405, y: 480},
                    {x: 320, y: 480}
                ]
            },
            {
                x: 740, y: 200,
                speed: 105,
                patrol: [
                    {x: 740, y: 200},
                    {x: 820, y: 200},
                    {x: 820, y: 450},
                    {x: 740, y: 450}
                ]
            }
        ],

        cameras: [
            {x: 220, y: 70, angle: 0, sweep: 1, range: 190},
            {x: 610, y: 250, angle: Math.PI / 2, sweep: 0.9, range: 200},
            {x: 610, y: 520, angle: Math.PI, sweep: 1, range: 190}
        ],

        code: "7294"
    }
];

let currentLevel;
let robots = [];
let cameras = [];
let walls = [];
let terminal;
let prisoner;
let exit;

// ==========================================
// LEVEL INITIALIZATION
// ==========================================

function loadLevel(index) {

    currentLevel = levels[index];

    player.x = currentLevel.start.x;
    player.y = currentLevel.start.y;
    player.direction = "down";
    player.frame = 0;

    walls = currentLevel.walls.map(w => ({...w}));

    terminal = {
        ...currentLevel.terminal
    };

    prisoner = {
        ...currentLevel.prisoner,
        rescued: false
    };

    exit = {...currentLevel.exit};

    robots = currentLevel.robots.map(r => ({
        ...r,
        w: 24,
        h: 24,
        patrolIndex: 0,
        state: "patrol",
        angle: 0,
        lastSeen: null,
        searchTimer: 0,
        investigateTimer: 0,
        animation: 0
    }));

    cameras = currentLevel.cameras.map(c => ({
        ...c,
        baseAngle: c.angle,
        scanDirection: 1,
        animation: 0
    }));

    hacked = false;
    cameraDisabled = 0;
    alarm = 0;
    cloakTime = 0;
    cloakCooldown = 0;

    updateHUD();
}

// ==========================================
// INPUT
// ==========================================

document.addEventListener("keydown", e => {

    const key = e.key.toLowerCase();

    if (hacking) {
        if (key === "escape") closeTerminal("cancel");
        return;
    }

    if (
        ["arrowup", "arrowdown", "arrowleft", "arrowright", " "]
        .includes(key)
    ) {
        e.preventDefault();
    }

    if (e.repeat && ["e", "escape", " "].includes(key)) return;

    keys[key] = true;

    if (key === "escape" && running && !gameOver) {
        paused = !paused;
    }

    if (key === " " && running && !paused) {
        activateCloak();
    }

    if (key === "e" && running && !paused) {
        interact();
    }
});

document.addEventListener("keyup", e => {
    keys[e.key.toLowerCase()] = false;
});

// ==========================================
// COLLISION
// ==========================================

function collides(x, y, w, h) {

    const boundary =
        x < 20 ||
        y < 20 ||
        x + w > 880 ||
        y + h > 580;

    if (boundary) return true;

    return walls.some(wall =>
        x < wall.x + wall.w &&
        x + w > wall.x &&
        y < wall.y + wall.h &&
        y + h > wall.y
    );
}

function hasLineOfSight(x1, y1, x2, y2) {

    const distance = Math.hypot(x2 - x1, y2 - y1);
    const steps = Math.ceil(distance / 4);

    for (let i = 1; i < steps; i++) {

        const t = i / steps;
        const x = x1 + (x2 - x1) * t;
        const y = y1 + (y2 - y1) * t;

        if (walls.some(w =>
            x >= w.x && x <= w.x + w.w &&
            y >= w.y && y <= w.y + w.h
        )) {
            return false;
        }
    }

    return true;
}

// ==========================================
// PLAYER MOVEMENT & ANIMATION
// ==========================================

function movePlayer(dt) {

    let dx = 0;
    let dy = 0;

    if (keys["w"] || keys["z"] || keys["arrowup"]) dy--;
    if (keys["s"] || keys["arrowdown"]) dy++;
    if (keys["a"] || keys["q"] || keys["arrowleft"]) dx--;
    if (keys["d"] || keys["arrowright"]) dx++;

    player.moving = dx !== 0 || dy !== 0;

    if (dx !== 0 && dy !== 0) {
        dx *= 0.7071;
        dy *= 0.7071;
    }

    if (player.moving) {

        if (Math.abs(dx) > Math.abs(dy)) {
            player.direction = dx > 0 ? "right" : "left";
        } else {
            player.direction = dy > 0 ? "down" : "up";
        }

        player.animationTimer += dt;

        if (player.animationTimer > 0.13) {
            player.frame = (player.frame + 1) % 4;
            player.animationTimer = 0;
        }

    } else {
        player.frame = 0;
    }

    const speed = player.speed * dt;

    const nx = player.x + dx * speed;
    const ny = player.y + dy * speed;

    if (!collides(nx, player.y, player.w, player.h)) {
        player.x = nx;
    }

    if (!collides(player.x, ny, player.w, player.h)) {
        player.y = ny;
    }
}

// ==========================================
// PLAYER VISIBILITY
// ==========================================

function playerVisibleFrom(x, y, angle, range, fov) {

    if (cloakTime > 0) return false;

    const px = player.x + player.w / 2;
    const py = player.y + player.h / 2;

    const dx = px - x;
    const dy = py - y;

    const distance = Math.hypot(dx, dy);

    if (distance > range) return false;

    const angleToPlayer = Math.atan2(dy, dx);

    let difference = angleToPlayer - angle;

    difference = Math.atan2(
        Math.sin(difference),
        Math.cos(difference)
    );

    if (Math.abs(difference) > fov / 2) return false;

    return hasLineOfSight(x, y, px, py);
}

// ==========================================
// ADVANCED ROBOT AI
// ==========================================

function updateRobotAI(robot, dt) {

    if (robot.stunned > 0) {
        robot.stunned -= dt;
        robot.animation += dt;
        return;
    }

    const visible = playerVisibleFrom(
        robot.x + 12,
        robot.y + 12,
        robot.angle,
        robotRange(),
        Math.PI / 2
    );

    // DETECTION
    if (visible) {

        if (robot.state !== "chase") {
            detectionCount++;
        }

        robot.state = "chase";

        robot.lastSeen = {
            x: player.x,
            y: player.y
        };

        robot.searchTimer = 4;

        alarm = Math.min(100, alarm + 35 * dt);
    }

    // PATROL
    if (robot.state === "patrol") {

        const target = robot.patrol[robot.patrolIndex];

        moveRobotTowards(robot, target.x, target.y, dt);

        if (Math.hypot(
            target.x - robot.x,
            target.y - robot.y
        ) < 8) {

            robot.patrolIndex =
                (robot.patrolIndex + 1) % robot.patrol.length;
        }
    }

    // INVESTIGATE
    if (robot.state === "investigate") {

        if (robot.lastSeen) {

            moveRobotTowards(
                robot,
                robot.lastSeen.x,
                robot.lastSeen.y,
                dt
            );

            robot.investigateTimer -= dt;

            if (robot.investigateTimer <= 0) {
                robot.state = "search";
                robot.searchTimer = 3;
            }
        }
    }

    // CHASE
    if (robot.state === "chase") {

        if (robot.lastSeen) {

            moveRobotTowards(
                robot,
                robot.lastSeen.x,
                robot.lastSeen.y,
                dt,
                1.35
            );

            if (!visible) {
                robot.searchTimer -= dt;

                if (robot.searchTimer <= 0) {
                    robot.state = "search";
                    robot.searchTimer = 3;
                }
            }
        }
    }

    // SEARCH
    if (robot.state === "search") {

        robot.angle += 1.8 * dt;
        robot.searchTimer -= dt;

        if (robot.searchTimer <= 0) {
            robot.state = "return";
        }
    }

    // RETURN TO PATROL
    if (robot.state === "return") {

        const target = robot.patrol[robot.patrolIndex];

        moveRobotTowards(robot, target.x, target.y, dt);

        if (Math.hypot(
            target.x - robot.x,
            target.y - robot.y
        ) < 8) {
            robot.state = "patrol";
        }
    }

    // STUCK ON A WALL
    if (robot.blocked > 1.5) {

        robot.blocked = 0;

        if (robot.state === "chase" || robot.state === "investigate") {
            robot.state = "search";
            robot.searchTimer = 2;
        } else if (robot.state === "return") {
            const t = robot.patrol[robot.patrolIndex];
            robot.x = t.x;
            robot.y = t.y;
            robot.state = "patrol";
        } else if (robot.state === "patrol") {
            robot.patrolIndex = (robot.patrolIndex + 1) % robot.patrol.length;
        }
    }

    // COLLISION WITH PLAYER
    const distance = Math.hypot(
        robot.x + 12 - (player.x + 11),
        robot.y + 12 - (player.y + 13)
    );

    if (distance < 20 && cloakTime <= 0 && player.invulnerable <= 0) {
        loseLife();
    }

    robot.animation += dt;
}

function moveRobotTowards(robot, tx, ty, dt, multiplier = 1) {

    const dx = tx - robot.x;
    const dy = ty - robot.y;

    const distance = Math.hypot(dx, dy);

    if (distance < 2) return;

    robot.angle = Math.atan2(dy, dx);

    const speed = robot.speed * multiplier * dt;

    const nx = robot.x + Math.cos(robot.angle) * speed;
    const ny = robot.y + Math.sin(robot.angle) * speed;

    const ox = robot.x;
    const oy = robot.y;

    if (!collides(nx, robot.y, robot.w, robot.h)) {
        robot.x = nx;
    }

    if (!collides(robot.x, ny, robot.w, robot.h)) {
        robot.y = ny;
    }

    if (Math.hypot(robot.x - ox, robot.y - oy) < speed * 0.2) {
        robot.blocked = (robot.blocked || 0) + dt;
    } else {
        robot.blocked = 0;
    }
}

// ==========================================
// SECURITY CAMERAS
// ==========================================

function updateCameras(dt) {

    cameras.forEach(camera => {

        camera.animation += dt;

        // ROTATING SCAN
        camera.angle +=
            camera.scanDirection * camera.sweep * dt;

        if (camera.angle > camera.baseAngle + 0.8) {
            camera.scanDirection = -1;
        }

        if (camera.angle < camera.baseAngle - 0.8) {
            camera.scanDirection = 1;
        }

        // CAMERA DETECTION
        if (cameraDisabled <= 0) {

            const detected = playerVisibleFrom(
                camera.x,
                camera.y,
                camera.angle,
                camera.range,
                Math.PI / 3
            );

            const wasSeen = camera.seen;
            camera.seen = detected;
            if (detected && !wasSeen) detectionCount++;

            if (detected) {

                alarm = Math.min(100, alarm + 45 * dt);

                robots.forEach(robot => {

                    if (robot.state === "patrol" ||
                        robot.state === "return") {

                        robot.state = "investigate";

                        robot.lastSeen = {
                            x: player.x,
                            y: player.y
                        };

                        robot.investigateTimer = 4;
                    }
                });
            }
        }
    });
}

// ==========================================
// QUANTUM CLOAK
// ==========================================

function activateCloak() {

    if (cloakCooldown <= 0 && cloakTime <= 0) {

        cloakTime = 4;
        cloakCooldown = 19; // 4s active + 15s recharge
    }
}

// ==========================================
// INTERACTIONS
// ==========================================

function interact() {

    const px = player.x + player.w / 2;
    const py = player.y + player.h / 2;

    const terminalDistance = Math.hypot(
        px - terminal.x,
        py - terminal.y
    );

    const prisonerDistance = Math.hypot(
        px - prisoner.x,
        py - prisoner.y
    );

    const exitDistance = Math.hypot(
        px - exit.x,
        py - exit.y
    );

    // HACK TERMINAL
    if (!hacked && terminalDistance < 55) {
        openTerminal();
        return;
    }

    // RESCUE PRISONER
    if (hacked && !prisoner.rescued &&
        prisonerDistance < 55) {

        prisoner.rescued = true;
        rescuedTotal++;

        score += 500;

        notify("HUMAN RESCUED! Proceed to the exit.");

        updateHUD();
        return;
    }

    // EXIT
    if (prisonerDistance < 55 && !hacked && !prisoner.rescued) {
        notify("CELL LOCKED: hack the terminal first.");
        return;
    }

    if (exitDistance < 55) {
        if (prisoner.rescued) completeLevel();
        else notify("EXIT LOCKED: rescue the prisoner first.");
    }
}

// ==========================================
// LEVEL TRANSITIONS
// ==========================================

function completeLevel() {

    running = false;
    levelTransition = true;

    

    message.style.display = "flex";

    if (levelIndex < levels.length - 1) {

        message.innerHTML = `
            <h2>LEVEL COMPLETE</h2>
            <p>${currentLevel.name}</p>
            <p>HUMANS RESCUED: ${rescuedTotal}/3</p>
            <p>SCORE: ${score}</p>
            <button id="nextLevelButton">NEXT LEVEL</button>
        `;

        document.getElementById("nextLevelButton")
            .addEventListener("click", () => {

                levelIndex++;
                loadLevel(levelIndex);

                levelTransition = false;
                message.style.display = "none";

                running = true;
                lastTime = performance.now();

                requestAnimationFrame(gameLoop);
            });

    } else {

        endGame(true);
    }
}

// ==========================================
// LIVES AND GAME OVER
// ==========================================

function loseLife() {

    if (player.invulnerable > 0) return;

    lives--;

    player.invulnerable = 2;
    alarm = 0;
    cloakTime = 0;

    player.x = currentLevel.start.x;
    player.y = currentLevel.start.y;

    robots.forEach(robot => {
        robot.state = "patrol";
        robot.x = robot.patrol[0].x;
        robot.y = robot.patrol[0].y;
        robot.patrolIndex = 0;
        robot.blocked = 0;
        robot.lastSeen = null;
        robot.searchTimer = 0;
        robot.investigateTimer = 0;
    });

    updateHUD();

    if (lives <= 0) {
        endGame(false);
    }
}

function endGame(won) {

    if (gameOver) return;

    running = false;
    gameOver = true;

    if (won) {
        score += 500;
        if (detectionCount === 0) score += 1000;
    }

    message.style.display = "flex";

    let rating = "C";

    if (won && detectionCount === 0) rating = "S";
    else if (won && detectionCount <= 3) rating = "A";
    else if (won) rating = "B";

    message.innerHTML = won
        ? `
            <h2>HUMANITY RESTORED</h2>
            <p>ALL THREE HUMANS RESCUED!</p>
            <p>FINAL SCORE: ${score}</p>
            <p>DETECTIONS: ${detectionCount}</p>
            <p>MISSION RATING: ${rating}</p>
            <button onclick="location.reload()">PLAY AGAIN</button>
          `
        : `
            <h2>MISSION FAILED</h2>
            <p>HUMANS RESCUED: ${rescuedTotal}/3</p>
            <p>FINAL SCORE: ${score}</p>
            <button onclick="location.reload()">TRY AGAIN</button>
          `;
}

// ==========================================
// DRAW LABORATORY
// ==========================================

function drawMap() {

    ctx.fillStyle = "#101a2b";
    ctx.fillRect(0, 0, 900, 600);

    // FLOOR TILES
    for (let x = 20; x < 880; x += 32) {
        for (let y = 20; y < 580; y += 32) {

            ctx.fillStyle =
                (((x - 20) / 32) + ((y - 20) / 32)) % 2 === 0
                ? "#142238"
                : "#17263c";

            ctx.fillRect(x, y, Math.min(32, 880 - x), Math.min(32, 580 - y));
        }
    }

    // WALLS
    walls.forEach(w => {

        ctx.fillStyle = "#344c68";
        ctx.fillRect(w.x, w.y, w.w, w.h);

        ctx.fillStyle = "#54738f";
        ctx.fillRect(w.x, w.y, w.w, 4);

        ctx.strokeStyle = "#263c55";
        ctx.strokeRect(w.x, w.y, w.w, w.h);
    });

    // LEVEL TITLE
    ctx.fillStyle = "#00eaff";
    ctx.font = "bold 14px monospace";
    ctx.fillText(
        "NEXUS // " + currentLevel.name,
        35, 40
    );

    // TERMINAL
    ctx.fillStyle = hacked ? "#36f59c" : "#00cfff";

    ctx.fillRect(
        terminal.x - 12,
        terminal.y - 12,
        24, 24
    );

    ctx.fillStyle = "#ffffff";
    ctx.font = "10px monospace";

    ctx.fillText(
        hacked ? "UNLOCKED" : "TERMINAL",
        terminal.x - 28,
        terminal.y + 28
    );

    // PRISONER CELL
    if (!prisoner.rescued) {

        ctx.fillStyle = "#51356f";
        ctx.fillRect(
            prisoner.x - 20,
            prisoner.y - 20,
            40, 40
        );

        ctx.strokeStyle = "#bd55ff";
        ctx.strokeRect(
            prisoner.x - 20,
            prisoner.y - 20,
            40, 40
        );

        ctx.fillStyle = "#ffffff";
        ctx.fillRect(
            prisoner.x - 5,
            prisoner.y - 5,
            10, 10
        );

        ctx.fillStyle = "#bd55ff";
        ctx.fillText(
            "PRISONER",
            prisoner.x - 27,
            prisoner.y + 32
        );
    }

    // EXIT
    ctx.strokeStyle = prisoner.rescued
        ? "#36f59c"
        : "#a67b37";

    ctx.lineWidth = 3;

    ctx.strokeRect(
        exit.x - 17,
        exit.y - 17,
        34, 34
    );

    ctx.fillStyle = "#ffffff";
    ctx.fillText("EXIT", exit.x - 12, exit.y + 30);

    ctx.lineWidth = 1;
}

// ==========================================
// CAMERA ANIMATION
// ==========================================

function drawCameras() {

    cameras.forEach(camera => {

        if (cameraDisabled > 0) return;

        ctx.save();

        ctx.translate(camera.x, camera.y);
        ctx.rotate(camera.angle);

        // Vision cone
        ctx.beginPath();
        ctx.moveTo(0, 0);

        ctx.arc(
            0, 0,
            camera.range,
            -Math.PI / 6,
            Math.PI / 6
        );

        ctx.closePath();

        ctx.fillStyle = "rgba(255, 60, 70, 0.12)";
        ctx.fill();

        // Camera body
        ctx.fillStyle = "#e64a58";
        ctx.fillRect(-8, -7, 16, 14);

        ctx.fillStyle = "#ffffff";
        ctx.fillRect(2, -3, 5, 6);

        ctx.restore();
    });
}

// ==========================================
// ROBOT ANIMATION
// ==========================================

function drawRobots() {

    robots.forEach(robot => {

        // Vision cone
        ctx.save();

        ctx.translate(robot.x + 12, robot.y + 12);
        ctx.rotate(robot.angle);

        ctx.beginPath();
        ctx.moveTo(0, 0);

        ctx.arc(
            0, 0,
            robotRange(),
            -Math.PI / 4,
            Math.PI / 4
        );

        ctx.closePath();

        ctx.fillStyle =
            robot.state === "chase"
            ? "rgba(255, 30, 50, 0.20)"
            : robot.stunned > 0 ? "rgba(0, 0, 0, 0)" : "rgba(255, 190, 30, 0.10)";

        ctx.fill();

        ctx.restore();

        // Robot body
        const color =
            robot.state === "chase" ? "#ff334f" :
            robot.state === "investigate" ? "#ff9c35" :
            robot.state === "search" ? "#f6df43" :
            "#ffc04d";

        ctx.fillStyle = robot.stunned > 0 ? "#6f7c94" : color;

        const bounce =
            Math.sin(robot.animation * 9) * 1.5;

        ctx.fillRect(
            robot.x,
            robot.y + bounce,
            robot.w,
            robot.h
        );

        // Robot eyes
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(robot.x + 5, robot.y + 6, 5, 5);
        ctx.fillRect(robot.x + 14, robot.y + 6, 5, 5);

        // State indicator
        ctx.fillStyle =
            robot.state === "chase" ? "#ff334f" :
            robot.state === "patrol" ? "#36f59c" :
            "#ffcc40";

        ctx.fillRect(robot.x + 8, robot.y - 7, 8, 3);
    });
}

// ==========================================
// PLAYER PIXEL ANIMATION
// ==========================================

function drawPlayer() {

    ctx.save();

    // Invisibility
    if (cloakTime > 0) {
        ctx.globalAlpha = 0.3;
    }

    // Damage flicker
    if (
        player.invulnerable > 0 &&
        Math.floor(performance.now() / 100) % 2 === 0
    ) {
        ctx.globalAlpha *= 0.3;
    }

    const x = player.x;
    const y = player.y;

    // Walking animation
    const step = player.moving
        ? (player.frame % 2) * 2
        : 0;

    // Legs
    ctx.fillStyle = "#324b87";
    ctx.fillRect(x + 4, y + 17 + step, 5, 8);
    ctx.fillRect(x + 13, y + 17 - step, 5, 8);

    // Body
    ctx.fillStyle = "#00bcd4";
    ctx.fillRect(x + 3, y + 7, 16, 13);

    // Head
    ctx.fillStyle = "#f1c69a";
    ctx.fillRect(x + 5, y, 12, 10);

    // Hair
    ctx.fillStyle = "#252d45";
    ctx.fillRect(x + 5, y - 1, 12, 4);

    // Backpack
    ctx.fillStyle = "#8c54c7";
    ctx.fillRect(x, y + 9, 4, 9);

    ctx.restore();
}

// ==========================================
// EFFECTS AND HUD
// ==========================================

function drawAlarm() {

    ctx.fillStyle = "#263348";
    ctx.fillRect(680, 28, 180, 12);

    ctx.fillStyle =
        alarm > 65 ? "#ff334f" :
        alarm > 30 ? "#ffb93f" :
        "#36f59c";

    ctx.fillRect(680, 28, 180 * alarm / 100, 12);

    ctx.fillStyle = "#ffffff";
    ctx.font = "10px monospace";
    ctx.fillText("AI ALERT", 680, 20);
}

function updateHUD() {

    livesDisplay.textContent = lives;
    rescuedDisplay.textContent = rescuedTotal + "/3";

    cloakDisplay.textContent =
        cloakTime > 0
        ? "ACTIVE " + Math.ceil(cloakTime) + "s"
        : cloakCooldown > 0
        ? Math.ceil(cloakCooldown) + "s"
        : "READY";

    timerDisplay.textContent = timeLeft;
}

// ==========================================
// MAIN UPDATE
// ==========================================

function update(dt) {

    if (player.invulnerable > 0) {
        player.invulnerable = Math.max(
            0,
            player.invulnerable - dt
        );
    }

    if (cloakTime > 0) {
        cloakTime = Math.max(0, cloakTime - dt);
    }

    if (cloakCooldown > 0) {
        cloakCooldown = Math.max(0, cloakCooldown - dt);
    }

    if (cameraDisabled > 0) {
        cameraDisabled = Math.max(0, cameraDisabled - dt);
    }

    // Alarm slowly decreases
    alarm = Math.max(0, alarm - 5 * dt);

    movePlayer(dt);

    // Check every robot
    robots.forEach(robot => {
        if (running) updateRobotAI(robot, dt);
    });

    // Check cameras
    if (running) updateCameras(dt);

    // Timer
    if (alarm >= 100) {

        alarm = 60;

        robots.forEach(robot => {
            if (robot.stunned > 0) return;
            robot.state = "investigate";
            robot.lastSeen = { x: player.x, y: player.y };
            robot.investigateTimer = 5;
        });

        notify("ALARM! ALL UNITS ALERTED");
    }

    secondCounter += dt;

    if (secondCounter >= 1) {
        timeLeft--;
        secondCounter -= 1;
    }

    if (timeLeft <= 0) {
        endGame(false);
    }

    updateHUD();
}

// ==========================================
// MAIN DRAW
// ==========================================

function draw() {

    drawMap();
    drawCameras();
    drawRobots();
    drawPlayer();
    drawAlarm();

    if (cameraDisabled > 0) {

        ctx.fillStyle = "#36f59c";
        ctx.font = "12px monospace";

        ctx.fillText(
            "SECURITY DISABLED: " +
            Math.ceil(cameraDisabled) + "s",
            680, 55
        );
    }

    if (paused) {

        ctx.fillStyle = "rgba(0,0,0,0.75)";
        ctx.fillRect(0, 0, 900, 600);

        ctx.fillStyle = "#00eaff";
        ctx.font = "bold 40px monospace";
        ctx.textAlign = "center";
        ctx.fillText("PAUSED", 450, 300);
        ctx.textAlign = "left";
    }
}

// ==========================================
// GAME LOOP
// ==========================================

function gameLoop(timestamp) {

    if (!running) return;

    requestAnimationFrame(gameLoop);

    const dt = Math.max(0, Math.min((timestamp - lastTime) / 1000, 0.05));

    lastTime = timestamp;

    if (!paused && !hacking) {
        update(dt);
    }

    draw();
}

// ==========================================
// START GAME
// ==========================================

function startGame() {

    lives = 3;
    rescuedTotal = 0;
    score = 0;
    timeLeft = 180;
    alarm = 0;
    detectionCount = 0;

    levelIndex = 0;
    gameOver = false;
    paused = false;

    loadLevel(levelIndex);

    message.style.display = "none";

    running = true;
    lastTime = performance.now();

    requestAnimationFrame(gameLoop);
}

document.getElementById("startButton")
    .addEventListener("click", startGame);

// ==========================================
// FOCUS HANDLING
// ==========================================

function resetKeys() {
    for (const k in keys) keys[k] = false;
}

window.addEventListener("blur", () => {
    resetKeys();
    if (running && !gameOver && !hacking) paused = true;
});

// ==========================================
// ROBOT VISION RANGE (same value for drawing and detection)
// ==========================================

function robotRange() {
    return levelIndex === 2 ? 205 : 170;
}

// ==========================================
// IN-GAME TERMINAL (memory-sequence hacking) + TOASTS
// ==========================================

let hacking = false;
let hackTimer = null;
let hackPhase = "show";
let hackClock = 0;
let hackCode = "";
let toastTimeout = null;

const extraStyle = document.createElement("style");
extraStyle.textContent = `
#terminal {
    position: absolute; inset: 0; z-index: 5; display: none;
    flex-direction: column; justify-content: center; align-items: center;
    gap: 14px; background: #050a14f2; color: #36f59c;
    font-family: "Courier New", monospace;
}
#terminal h3 { color: #36f59c; letter-spacing: 4px; font-size: 24px; }
#terminal .digits {
    font-size: 48px; letter-spacing: 18px; color: #ffffff;
    text-shadow: 0 0 12px #36f59c; min-height: 60px;
}
#terminal input {
    background: #0b1626; border: 2px solid #36f59c; color: #ffffff;
    font: inherit; font-size: 28px; letter-spacing: 10px;
    text-align: center; width: 280px; padding: 8px; display: none;
}
#terminal .info { color: #a7bbd5; font-size: 13px; letter-spacing: 2px; }
#toast {
    position: absolute; left: 50%; top: 60px; transform: translateX(-50%);
    z-index: 4; background: #050a14ee; border: 1px solid #00eaff;
    color: #00eaff; padding: 8px 16px; font-size: 13px; opacity: 0;
    transition: opacity 0.25s; pointer-events: none; white-space: nowrap;
}
button:hover { animation: none !important; }
`;
document.head.appendChild(extraStyle);

const terminalEl = document.createElement("div");
terminalEl.id = "terminal";
terminalEl.innerHTML = `
    <h3>NEXUS TERMINAL</h3>
    <div class="info" id="termInfo"></div>
    <div class="digits" id="termDigits"></div>
    <input id="termInput" type="text" inputmode="numeric" autocomplete="off" maxlength="8">
    <div class="info" id="termTimer"></div>
    <div class="info">ENTER: CONFIRM / ESC: CANCEL</div>
`;
canvas.parentElement.appendChild(terminalEl);

const toastEl = document.createElement("div");
toastEl.id = "toast";
canvas.parentElement.appendChild(toastEl);

const termInfo = document.getElementById("termInfo");
const termDigits = document.getElementById("termDigits");
const termInput = document.getElementById("termInput");
const termTimer = document.getElementById("termTimer");

termInput.addEventListener("input", () => {
    termInput.value = termInput.value.replace(/\D/g, "");
});

termInput.addEventListener("keydown", e => {
    if (e.key === "Enter") submitHack();
});

function notify(text) {
    toastEl.textContent = text;
    toastEl.style.opacity = "1";
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
        toastEl.style.opacity = "0";
    }, 2200);
}

function openTerminal() {

    const length = 4 + levelIndex;

    hackCode = Array.from(
        { length },
        () => Math.floor(Math.random() * 10)
    ).join("");

    hacking = true;
    resetKeys();

    hackPhase = "show";
    hackClock = 3;

    termInfo.textContent = "MEMORIZE THE SEQUENCE";
    termDigits.textContent = hackCode;
    termInput.value = "";
    termInput.style.display = "none";
    termTimer.textContent = "";

    terminalEl.style.display = "flex";

    clearInterval(hackTimer);

    hackTimer = setInterval(() => {

        hackClock -= 0.1;

        if (hackPhase === "show") {

            termTimer.textContent =
                "HIDING IN " + Math.max(0, Math.ceil(hackClock)) + "s";

            if (hackClock <= 0) {
                hackPhase = "input";
                hackClock = 12;
                termInfo.textContent = "ENTER THE SEQUENCE";
                termDigits.textContent = "* ".repeat(length).trim();
                termInput.style.display = "block";
                termInput.focus();
            }

        } else {

            termTimer.textContent =
                "TIME LEFT: " + Math.max(0, Math.ceil(hackClock)) + "s";

            if (hackClock <= 0) closeTerminal("fail");
        }

    }, 100);
}

function submitHack() {

    if (hackPhase !== "input") return;

    closeTerminal(termInput.value === hackCode ? "ok" : "fail");
}

function closeTerminal(result) {

    clearInterval(hackTimer);

    hacking = false;
    terminalEl.style.display = "none";
    termInput.blur();

    resetKeys();
    lastTime = performance.now();

    if (result === "ok") {

        hacked = true;
        cameraDisabled = 25;
        score += 200;
        alarm = Math.max(0, alarm - 25);

        robots.forEach(robot => {
            robot.stunned = 15;
            robot.state = "patrol";
            robot.lastSeen = null;
        });

        notify("ACCESS GRANTED: cameras and robots offline");

    } else if (result === "fail") {

        alarm = Math.min(100, alarm + 20);
        notify("ACCESS DENIED: security alert increased");
    }
}
