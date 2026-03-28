/**
 * OMNITRIX PREMIUM INTERFACE LOGIC
 * Features: Stationary Dial, Rotating Icon Wheel, Particle System, DNA Selection
 */

const alienDatabase = [
    {
        name: "Heatblast",
        image: "images/heatblast_nobg.png",
        species: "Pyronite",
        planet: "Pyros",
        powers: ["Pyrokinesis", "Fire Absorption", "Fire Flight"],
        video: "video/transform3.mp4",
        particle: "images/fireball.png",
        damage: 15,
        speed: 10,
        specialMulti: 2.5
    },
    {
        name: "Four Arms",
        image: "images/Fourarms_nobg.png", // Capital F as per disk
        species: "Tetramand",
        planet: "Khoros",
        powers: ["Superhuman Strength", "Sonic Clap", "Enhanced Durability"],
        video: "video/transform.mp4",
        particle: "images/strength_aura.png",
        damage: 25,
        speed: 5,
        specialMulti: 2.0
    },
    {
        name: "XLR8",
        image: "images/xlr8_nobg.png",
        species: "Kineceleran",
        planet: "Kinet",
        powers: ["Superhuman Speed", "Accelerated Thinking", "Reflexes"],
        video: "video/transform2.mp4",
        particle: "images/speed-trail.png",
        damage: 10,
        speed: 25,
        specialMulti: 2.0
    },
    {
        name: "Diamondhead",
        image: "images/diamondhead_nobg.png",
        species: "Petrosapien",
        planet: "Petropia",
        powers: ["Crystallokinesis", "Energy Refraction", "Regeneration"],
        video: "video/transform4.mp4",
        particle: "images/crystal-spike.png",
        damage: 18,
        speed: 8,
        specialMulti: 2.3
    },
    {
        name: "Ghostfreak",
        image: "images/ghostfreak_nobg.png",
        species: "Ectonurite",
        planet: "Anur Phaetos",
        powers: ["Invisibility", "Intangibility", "Possession"],
        video: "video/transform6.mp4",
        particle: "images/ghost_phantom_trail.png",
        damage: 12,
        speed: 15,
        specialMulti: 2.2
    },
    {
        name: "Upgrade",
        image: "images/upgrade.png", // Assuming upgrade doesn't have a nobg yet or isn't used in battle
        species: "Galvanic Mechamorph",
        planet: "Galvan B",
        powers: ["Technokinesis", "Shape-shifting", "Laser Beam"],
        video: "video/transform5.mp4",
        particle: "images/energy-blast.png",
        damage: 15,
        speed: 15,
        specialMulti: 2.0
    }
];

const vilgaxData = {
    particle: "images/explosion.png",
    baseDamage: 12
};

// Elements
const introScreen = document.getElementById('intro-screen');
const loginScreen = document.getElementById('login-screen');
const interfaceScreen = document.getElementById('interface-screen');
const transformStage = document.getElementById('transform-stage');
const alienWheel = document.getElementById('alien-wheel');
const omnitrixDial = document.getElementById('omnitrix-dial');
const startBtn = document.getElementById('start-btn');
const loginBtn = document.getElementById('login-btn');
const clickSound = document.getElementById('click-sound');
const dialButtonSound = document.getElementById('dial-button-sound');
const transformVideo = document.getElementById('transform-video');
const alienResult = document.getElementById('alien-result');
const bgTheme = document.getElementById('bg-theme');
const omnitrixSound = document.getElementById('omnitrix-sound');
const gameStage = document.getElementById('game-stage');

const closeArBtn = document.getElementById('close-ar-btn');
const arActivatedText = document.getElementById('ar-activated-text');

// AR State
let arCamera = null;
let hands = null;
let arActive = false;
let omnitrixImg = new Image();
omnitrixImg.src = 'images/omnitrix_nobg.png';
window.fistTriggered = false;

// Tighter smoothing for more responsive video tracking
let smoothedWrist = { x: 0, y: 0, angle: 0, size: 0, initialized: false };
const SMOOTHING_FACTOR = 0.6;

// DNA Selection State
let currentRotation = 0;
let selectedIndex = 0;
const totalAliens = alienDatabase.length;
const angleStep = 360 / totalAliens;

// Input State
let isDragging = false;
let startX = 0;

// Battle State
let playerHealth = 100;
let enemyHealth = 200;
let ultimateMeter = 0;
let isAnimating = false;

// DOM Elements
const playerSprite = document.getElementById('player-sprite');
const enemySprite = document.getElementById('enemy-sprite');
const playerHealthBar = document.getElementById('player-health');
const enemyHealthBar = document.getElementById('enemy-health');
const btnAttack = document.getElementById('btn-attack');
const btnSpecial = document.getElementById('btn-special');
const ultimateFill = document.getElementById('ultimate-bar');
const arena = document.getElementById('arena');
const effectsLayer = document.getElementById('effects-layer');
const overlay = document.getElementById('overlay-screen');
const overlayTitle = document.getElementById('overlay-title');
const overlayDesc = document.getElementById('overlay-desc');
const btnRestart = document.getElementById('btn-restart');

// 1. INITIALIZATION
function init() {
    initParticles();
    createAlienIcons();
    setupEventListeners();
    updateSelection();
    initAR();
}

// 2. PARTICLE SYSTEM (Canvas)
function initParticles() {
    const canvas = document.getElementById('particle-canvas');
    const ctx = canvas.getContext('2d');
    let particles = [];

    function resize() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }

    window.addEventListener('resize', resize);
    resize();

    class Particle {
        constructor() {
            this.reset();
        }
        reset() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.size = Math.random() * 2 + 1;
            this.speedX = Math.random() * 0.5 - 0.25;
            this.speedY = Math.random() * 0.5 - 0.25;
            this.alpha = Math.random() * 0.5 + 0.2;
        }
        update() {
            this.x += this.speedX;
            this.y += this.speedY;
            if (this.x < 0 || this.x > canvas.width || this.y < 0 || this.y > canvas.height) {
                this.reset();
            }
        }
        draw() {
            ctx.fillStyle = `rgba(0, 255, 65, ${this.alpha})`;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    for (let i = 0; i < 50; i++) particles.push(new Particle());

    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        particles.forEach(p => {
            p.update();
            p.draw();
        });
        requestAnimationFrame(animate);
    }
    animate();
}

// 3. SELECTION WHEEL LOGIC
function createAlienIcons() {
    const radius = 260; // Increased radius for larger dial
    const radianStep = (2 * Math.PI) / totalAliens;

    alienDatabase.forEach((alien, i) => {
        const icon = document.createElement('div');
        icon.className = 'alien-icon';
        const angle = i * radianStep - Math.PI / 2; // Start from top
        
        const x = Math.cos(angle) * radius;
        const y = Math.sin(angle) * radius;
        
        icon.style.left = `calc(50% + ${x}px)`;
        icon.style.top = `calc(50% + ${y}px)`;
        
        icon.innerHTML = `<img src="${alien.image}" alt="${alien.name}">`;
        alienWheel.appendChild(icon);
    });
}

function setupEventListeners() {
    // Stage Transitions: Intro -> Login
    startBtn.addEventListener('click', () => {
        if (omnitrixSound) {
            omnitrixSound.currentTime = 0;
            omnitrixSound.play().catch(e => console.log("Omnitrix sound play blocked", e));
            
            omnitrixSound.onended = () => {
                if (bgTheme) {
                    bgTheme.volume = 0.5;
                    bgTheme.play().catch(e => console.log("Theme play blocked", e));
                }
            };
        } else {
            playSound();
            if (bgTheme) {
                bgTheme.volume = 0.5;
                bgTheme.play().catch(e => console.log("Theme play blocked", e));
            }
        }
        
        transitionStage(introScreen, loginScreen);
    });

    // Stage Transitions: Login -> Interface
    loginBtn.addEventListener('click', handleLogin);

    // Dial Buttons (Left/Right)
    const dialBtnLeft = document.getElementById('dial-btn-left');
    const dialBtnRight = document.getElementById('dial-btn-right');
    
    if (dialBtnLeft) {
        dialBtnLeft.addEventListener('click', (e) => {
            e.stopPropagation(); // Prevent triggering omnitrixDial click
            playDialButtonSound();
            rotateWheel(-1);
        });
    }
    
    if (dialBtnRight) {
        dialBtnRight.addEventListener('click', (e) => {
            e.stopPropagation(); // Prevent triggering omnitrixDial click
            playDialButtonSound();
            rotateWheel(1);
        });
    }



    // Transformation Trigger: Dial Click
    omnitrixDial.addEventListener('click', () => {
        playSound();
        executeTransformation(interfaceScreen);
    });

    // Video End Logic
    transformVideo.onended = () => {
        revealTransformedAlien();
    };

    // Reset Flow: Click Result Screen - Now transitions to Battle Stage
    alienResult.addEventListener('click', () => {
        transitionStage(transformStage, gameStage);
        setTimeout(() => {
            alienResult.classList.add('hidden');
            document.getElementById('video-overlay').classList.remove('hidden');
            transformVideo.currentTime = 0;
            initBattle();
        }, 1000);
    });
    
    // Battle Controls
    if (btnAttack) {
        btnAttack.addEventListener('click', () => playerAttack('normal'));
    }
    if (btnSpecial) {
        btnSpecial.addEventListener('click', () => playerAttack('special'));
    }
    
    // Battle End - Return to Omnitrix
    if (btnRestart) {
        btnRestart.addEventListener('click', () => {
            playSound();
            overlay.classList.add('hidden');
            transitionStage(gameStage, interfaceScreen);
        });
    }
}

function handleLogin() {
    const idInput = document.getElementById('plumber-id').value.toLowerCase();
    const keyInput = document.getElementById('biometric-key').value;

    if (idInput === 'vishnu' && keyInput === '19') {
        if (omnitrixSound) {
            omnitrixSound.onended = null; // Prevent theme from starting if it was pending
            omnitrixSound.currentTime = 0;
            omnitrixSound.play().catch(e => console.log("Omnitrix sound play blocked", e));
        } else {
            playSound();
        }

        if (bgTheme) {
            bgTheme.pause();
            bgTheme.currentTime = 0; // Optional to reset the music
        }
        transitionStage(loginScreen, interfaceScreen);
    }
}

function rotateWheel(direction) {
    // Update rotation angle
    currentRotation -= direction * angleStep;
    alienWheel.style.transform = `rotate(${currentRotation}deg)`;
    
    // Counter-rotate icons to keep them upright
    const icons = document.querySelectorAll('.alien-icon');
    icons.forEach(icon => {
        icon.style.transform = `translate(-50%, -50%) rotate(${-currentRotation}deg)`;
    });

    // Update index based on rotation (0 is top)
    selectedIndex = (selectedIndex + direction + totalAliens) % totalAliens;
    updateSelection();
}

function updateSelection() {
    const icons = document.querySelectorAll('.alien-icon');
    icons.forEach((icon, i) => {
        icon.classList.toggle('active', i === selectedIndex);
    });
    
    document.getElementById('selected-alien-name').textContent = alienDatabase[selectedIndex].name.toUpperCase();
}

// 4. TRANSFORMATION FLOW
function executeTransformation(fromStage) {
    transitionStage(fromStage || interfaceScreen, transformStage);
    
    // Dynamically set the video source based on the selected alien
    const alien = alienDatabase[selectedIndex];
    if (alien.video) {
        transformVideo.src = alien.video;
        transformVideo.load();
    }
    
    transformVideo.play().catch(e => console.log("Video auto-play blocked", e));
}

function revealTransformedAlien() {
    const videoOverlay = document.getElementById('video-overlay');
    videoOverlay.classList.add('hidden');
    
    const alien = alienDatabase[selectedIndex];
    const resultImg = document.getElementById('result-img');
    
    // FIX: Set source explicitly and handle potential load error
    resultImg.src = alien.image;
    resultImg.onerror = () => {
        console.error("Failed to load image: " + alien.image);
    };
    
    document.getElementById('info-name').textContent = alien.name.toUpperCase();
    document.getElementById('info-species').textContent = alien.species;
    document.getElementById('info-planet').textContent = alien.planet;
    
    const powersList = document.getElementById('info-powers');
    powersList.innerHTML = '';
    alien.powers.forEach(p => {
        const li = document.createElement('li');
        li.textContent = p;
        powersList.appendChild(li);
    });

    alienResult.classList.remove('hidden');
}

function transitionStage(from, to) {
    from.style.opacity = '0';
    setTimeout(() => {
        from.classList.add('hidden');
        to.classList.remove('hidden');
        setTimeout(() => {
            to.style.opacity = '1';
        }, 50);
    }, 1000);
}

function playSound() {
    clickSound.currentTime = 0;
    clickSound.play().catch(e => console.log("Audio play blocked"));
}

function playDialButtonSound() {
    if (dialButtonSound) {
        dialButtonSound.currentTime = 0;
        dialButtonSound.play().catch(e => console.log("Audio play blocked"));
    }
}

// 5. BATTLE SYSTEM
// 5. BATTLE SYSTEM
function initBattle() {
    const alien = alienDatabase[selectedIndex];
    
    // Load character sprites
    if(playerSprite) {
        playerSprite.src = alien.image;
        playerSprite.classList.remove('hidden');
    }
    document.getElementById('player-name').textContent = alien.name.toUpperCase();
    
    // Reset State
    playerHealth = 100;
    enemyHealth = 200;
    ultimateMeter = 0;
    isAnimating = false;
    
    updateHealthBars();
    updateUltimate();
    
    if (btnAttack) btnAttack.disabled = false;
    if (btnSpecial) btnSpecial.disabled = false;
    if (overlay) overlay.classList.add('hidden');
}

function playerAttack(type) {
    if (isAnimating || playerHealth <= 0 || enemyHealth <= 0) return;
    
    const currentAlien = alienDatabase[selectedIndex];

    isAnimating = true;
    if (btnAttack) btnAttack.disabled = true;
    if (btnSpecial) btnSpecial.disabled = true;
    playSound(); // Attack sound

    // 1. Player Attack Animation
    if(playerSprite) playerSprite.classList.add('anim-attack-player');
    
    // 2. Spawn particle
    const isSpecial = type === 'special';
    spawnProjectile('player', currentAlien.particle, isSpecial);

    // 3. Impact logic
    setTimeout(() => {
        if(playerSprite) playerSprite.classList.remove('anim-attack-player');
        
        // Visual effects on hit
        if(arena) arena.classList.add('screen-shake');
        if(enemySprite) enemySprite.classList.add('anim-hit');
        spawnImpact('enemy', currentAlien.particle, isSpecial);

        // Calculate and apply damage
        let dmg = currentAlien.damage;
        if (isSpecial) dmg = Math.floor(dmg * currentAlien.specialMulti);
        
        // Small random variance
        dmg = Math.floor(dmg * (0.8 + Math.random() * 0.4));
        
        enemyHealth = Math.max(0, enemyHealth - dmg);
        updateHealthBars();
        showDamageNumber('enemy', dmg);
        
        // Increase Ultimate
        if (ultimateMeter < 100) {
            ultimateMeter = Math.min(100, ultimateMeter + (isSpecial ? 5 : 15));
            updateUltimate();
        }

        setTimeout(() => {
            if(arena) arena.classList.remove('screen-shake');
            if(enemySprite) enemySprite.classList.remove('anim-hit');
            
            if (enemyHealth <= 0) {
                endBattle(true);
            } else {
                // Vilgax counter attack
                setTimeout(vilgaxAttack, 500 + Math.random() * 1000);
            }
        }, 400);

    }, 600); // Projectile travel time
}

function vilgaxAttack() {
    if (playerHealth <= 0 || enemyHealth <= 0) return;

    if(enemySprite) enemySprite.classList.add('anim-attack-enemy');
    
    // Rage mode check
    const isRage = enemyHealth < 60; // < 30% of 200
    if (isRage && enemySprite) {
        enemySprite.style.filter = "drop-shadow(0 0 30px rgba(255, 0, 0, 0.8)) saturate(2)";
    }

    spawnProjectile('enemy', vilgaxData.particle, isRage);

    setTimeout(() => {
        if(enemySprite) enemySprite.classList.remove('anim-attack-enemy');
        
        if(arena) arena.classList.add('screen-shake');
        if(playerSprite) playerSprite.classList.add('anim-hit');
        spawnImpact('player', vilgaxData.particle, isRage);

        let dmg = vilgaxData.baseDamage;
        if (isRage) dmg = Math.floor(dmg * 1.5);
        dmg = Math.floor(dmg * (0.8 + Math.random() * 0.4));

        playerHealth = Math.max(0, playerHealth - dmg);
        updateHealthBars();
        showDamageNumber('player', dmg);

        setTimeout(() => {
            if(arena) arena.classList.remove('screen-shake');
            if(playerSprite) playerSprite.classList.remove('anim-hit');
            
            if (playerHealth <= 0) {
                endBattle(false);
            } else {
                // Restore player control
                isAnimating = false;
                if(btnAttack) btnAttack.disabled = false;
                if(btnSpecial) btnSpecial.disabled = false;
            }
        }, 400);

    }, 600);
}

// Visual Helpers
function spawnProjectile(sender, imageSrc, isBig) {
    if(!effectsLayer) return;
    const el = document.createElement('div');
    el.classList.add('particle', sender === 'player' ? 'player-projectile' : 'enemy-projectile');
    el.style.backgroundImage = `url('${imageSrc}')`;
    if (isBig) el.style.transform = `scale(1.5) ${sender === 'enemy' ? 'scaleX(-1)' : ''} translateY(-50%)`;
    
    effectsLayer.appendChild(el);
    setTimeout(() => el.remove(), 600);
}

function spawnImpact(target, imageSrc, isBig) {
    if(!effectsLayer) return;
    const el = document.createElement('div');
    el.classList.add('impact-effect', target === 'enemy' ? 'impact-right' : 'impact-left');
    el.style.backgroundImage = `url('${imageSrc}')`;
    if (isBig) el.style.filter = 'brightness(3) hue-rotate(90deg)';
    
    effectsLayer.appendChild(el);
    setTimeout(() => el.remove(), 500);
}

function showDamageNumber(target, amount) {
    const el = document.createElement('div');
    el.classList.add('damage-text', target === 'enemy' ? 'damage-enemy' : 'damage-player');
    el.textContent = `-${amount}`;
    
    const randomY = -20 + Math.random() * 40;
    const randomX = -20 + Math.random() * 40;
    el.style.transform = `translate(${randomX}px, ${randomY}px)`;
    
    const container = target === 'enemy' ? document.getElementById('enemy-damage-container') : document.getElementById('player-damage-container');
    if(container) container.appendChild(el);
    setTimeout(() => el.remove(), 1000);
}

function updateHealthBars() {
    if(playerHealthBar) playerHealthBar.style.width = `${Math.max(0, playerHealth)}%`;
    if(enemyHealthBar) enemyHealthBar.style.width = `${Math.max(0, (enemyHealth / 200) * 100)}%`;
}

function updateUltimate() {
    if(!ultimateFill) return;
    ultimateFill.style.width = `${ultimateMeter}%`;
    if (ultimateMeter >= 100) {
        ultimateFill.style.boxShadow = "0 0 20px #0055ff, 0 0 40px #00dcff";
    } else {
        ultimateFill.style.boxShadow = "none";
    }
}

// Game Over
function endBattle(playerWon) {
    setTimeout(() => {
        if(!overlay) return;
        
        if (playerWon) {
            overlayTitle.textContent = "VICTORY";
            overlayTitle.style.color = "#00ff00";
            overlayTitle.style.textShadow = "0 0 30px #00ff00";
            overlayDesc.textContent = "Vilgax has been defeated!";
        } else {
            overlayTitle.textContent = "DEFEAT";
            overlayTitle.style.color = "#ff0000";
            overlayTitle.style.textShadow = "0 0 30px #ff0000";
            overlayDesc.textContent = "Vilgax has crushed you and claimed the Omnitrix.";
        }
        
        overlay.classList.remove('hidden');
    }, 1000);
}

// 5. AR WRIST WATCH FEATURE
function initAR() {
    const arScanBtn = document.getElementById('ar-scan-btn');
    if (!arScanBtn) return;

    arScanBtn.addEventListener('click', () => {
        playSound();
        startAR();
    });

    closeArBtn.addEventListener('click', () => {
        playSound();
        stopAR();
    });

    // Initialize MediaPipe Hands
    hands = new Hands({
        locateFile: (file) => {
            return `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`;
        }
    });

    hands.setOptions({
        maxNumHands: 1,
        modelComplexity: 1,
        minDetectionConfidence: 0.7,
        minTrackingConfidence: 0.7
    });

    hands.onResults(onARResults);
}

function startAR() {
    const arView = document.getElementById('ar-view');
    if (!arView) return;
    
    arView.classList.remove('hidden');
    arActive = true;
    document.getElementById('ar-status-text').textContent = "INITIALIZING SCANNER...";
    
    const arCanvas = document.getElementById('ar-canvas');
    const arVideo = document.getElementById('ar-video');

    // Explicitly request camera permissions first
    navigator.mediaDevices.getUserMedia({ video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 720 } } })
        .then((stream) => {
            arVideo.srcObject = stream;
            arVideo.onloadedmetadata = () => {
                arVideo.play();
                document.getElementById('ar-status-text').textContent = "SCANNING FOR WRIST...";

                // CRITICAL FIX: Match canvas resolution to raw video resolution.
                // Because both canvas and video are styled with `object-fit: cover`,
                // matching their internal resolutions guarantees MediaPipe bounding-box 
                // tracking perfectly overlays the video without coordinate shifting.
                arCanvas.width = arVideo.videoWidth;
                arCanvas.height = arVideo.videoHeight;

                let lastVideoTime = -1;
                const processVideo = async () => {
                    if (!arActive) return;
                    
                    if (arVideo.currentTime !== lastVideoTime) {
                        lastVideoTime = arVideo.currentTime;
                        await hands.send({image: arVideo});
                    }
                    requestAnimationFrame(processVideo);
                };
                
                requestAnimationFrame(processVideo);
            };
        })
        .catch(err => {
            document.getElementById('ar-status-text').textContent = "CAMERA ACCESS DENIED";
            console.error("getUserMedia error:", err);
        });
}

function stopAR() {
    const arView = document.getElementById('ar-view');
    if (arView) arView.classList.add('hidden');
    
    arActive = false;
    smoothedWrist.initialized = false;
    
    // Stop webcam tracks
    const arVideo = document.getElementById('ar-video');
    if (arVideo && arVideo.srcObject) {
        arVideo.srcObject.getTracks().forEach(track => track.stop());
        arVideo.srcObject = null;
    }
    
    const arCanvas = document.getElementById('ar-canvas');
    const ctx = arCanvas.getContext('2d');
    ctx.clearRect(0, 0, arCanvas.width, arCanvas.height);
}

function onARResults(results) {
    if (!arActive) return;

    const arCanvas = document.getElementById('ar-canvas');
    const arStatusText = document.getElementById('ar-status-text');
    const ctx = arCanvas.getContext('2d');
    
    ctx.save();
    ctx.clearRect(0, 0, arCanvas.width, arCanvas.height);

    if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
        arStatusText.style.opacity = '0'; // hide scanning text
        
        const landmarks = results.multiHandLandmarks[0];

        // 0 is wrist. 5 is index base, 17 is pinky base, 9 is middle base.
        const wrist = landmarks[0];
        const indexBase = landmarks[5];
        const middleBase = landmarks[9];

        // Convert normalized coordinates to canvas pixels
        const wX = wrist.x * arCanvas.width;
        const wY = wrist.y * arCanvas.height;
        
        // Calculate wrist angle based on wrist to index finger base
        const iX = indexBase.x * arCanvas.width;
        const iY = indexBase.y * arCanvas.height;
        const angle = Math.atan2(iY - wY, iX - wX);

        // Estimate size based on the width of the wrist (distance between index base and pinky base coordinates)
        const pX = landmarks[17].x * arCanvas.width;
        const pY = landmarks[17].y * arCanvas.height;
        const handWidth = Math.hypot(pX - iX, pY - iY);
        
        // Finalize watch size: 2.5x the width of the knuckles is a physically accurate span for a bulky watch
        const watchSize = handWidth * 2.5; 

        // Refine offset: Anchor explicitly to the center between the wrist joints (not the top of the hand)
        // MediaPipe landmark 0 is the center root of the wrist.
        // We will move it *slightly* down the arm towards the elbow.
        // The angle points from wrist (0) to index base (5). We want to move in the OPPOSITE direction.
        // The watch needs to sit directly behind the palm, over the ulna/radius.
        // So we add Math.PI to the angle to move backward down the arm.
        const offsetX = Math.cos(angle + Math.PI) * (watchSize * 0.45);
        const offsetY = Math.sin(angle + Math.PI) * (watchSize * 0.45);

        // Calculate a faux 3D perspective scale based on how much the hand is tilted towards/away from the camera
        // (Using distance between wrist and middle finger to estimate depth tilt)
        const mX = middleBase.x * arCanvas.width;
        const mY = middleBase.y * arCanvas.height;
        const handLength = Math.hypot(mX - wX, mY - wY);
        const ratio = handWidth / handLength;
        // If ratio is high, hand is tilted forward (perspective squeeze). If low, hand is flat.
        const perspectiveScaleY = Math.max(0.4, Math.min(1.0, ratio * 1.5)); 

        // Apply smoothing
        const targetX = wX + offsetX;
        const targetY = wY + offsetY;
        
        // The watch image needs to be perpendicular to the arm direction.
        // So we add Math.PI/2 (90 degrees) to the arm angle.
        const targetAngle = angle + (Math.PI / 2);
        
        if (!smoothedWrist.initialized) {
            smoothedWrist.x = targetX;
            smoothedWrist.y = targetY;
            smoothedWrist.angle = targetAngle;
            smoothedWrist.size = watchSize;
            smoothedWrist.initialized = true;
        } else {
            smoothedWrist.x += (targetX - smoothedWrist.x) * SMOOTHING_FACTOR;
            smoothedWrist.y += (targetY - smoothedWrist.y) * SMOOTHING_FACTOR;
            
            // Handle angle wrap-around for smooth rotation
            let angleDiff = targetAngle - smoothedWrist.angle;
            while (angleDiff > Math.PI) angleDiff -= 2 * Math.PI;
            while (angleDiff < -Math.PI) angleDiff += 2 * Math.PI;
            smoothedWrist.angle += angleDiff * SMOOTHING_FACTOR;
            
            smoothedWrist.size += (watchSize - smoothedWrist.size) * SMOOTHING_FACTOR;
        }

        // Place Omnitrix watch on wrist
        ctx.translate(smoothedWrist.x, smoothedWrist.y);
        ctx.rotate(smoothedWrist.angle); 
        
        // Apply our 3D perspective compression to make the watch look flat on the arm
        ctx.scale(1, perspectiveScaleY);
        
        // Glow effect - pulse animation
        const pulse = Math.sin(Date.now() / 200) * 10 + 20; // Pulsing between 10 and 30
        ctx.shadowColor = '#00ff41';
        ctx.shadowBlur = pulse;
        
        // Draw the high-quality transparent image watch, centered on the wrist offset
        if (omnitrixImg.complete) {
            ctx.drawImage(omnitrixImg, -smoothedWrist.size/2, -smoothedWrist.size/2, smoothedWrist.size, smoothedWrist.size);
        }
        
        ctx.restore();
    } else {
        arStatusText.style.opacity = '1';
        arStatusText.textContent = "SCANNING FOR WRIST...";
        ctx.restore();
    }
}

init();
function onARResults(results) {
if (!arActive) return;


const arCanvas = document.getElementById('ar-canvas');
const arStatusText = document.getElementById('ar-status-text');
const ctx = arCanvas.getContext('2d');

ctx.save();
ctx.clearRect(0, 0, arCanvas.width, arCanvas.height);

if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {

    arStatusText.style.opacity = "0";

    const lm = results.multiHandLandmarks[0];

    const wrist = lm[0];
    const indexBase = lm[5];
    const pinkyBase = lm[17];
    const middleBase = lm[9];

    const wX = wrist.x * arCanvas.width;
    const wY = wrist.y * arCanvas.height;

    const iX = indexBase.x * arCanvas.width;
    const iY = indexBase.y * arCanvas.height;

    const pX = pinkyBase.x * arCanvas.width;
    const pY = pinkyBase.y * arCanvas.height;

    const mX = middleBase.x * arCanvas.width;
    const mY = middleBase.y * arCanvas.height;

    // center of knuckles
    const kX = (iX + pX) / 2;
    const kY = (iY + pY) / 2;

    // arm direction (knuckles -> wrist)
    const armAngle = Math.atan2(wY - kY, wX - kX);

    // hand size
    const handWidth = Math.hypot(pX - iX, pY - iY);
    const handLength = Math.hypot(mX - wX, mY - wY);

    // depth
    const depth = wrist.z || 0;

    // watch size
    let watchSize = handWidth * 2.3;
    watchSize *= (1 - depth * 0.7);

    // move slightly toward elbow
    const offset = handWidth * 0.25;

    const targetX = wX + Math.cos(armAngle) * offset;
    const targetY = wY + Math.sin(armAngle) * offset;

    const targetAngle = armAngle + Math.PI / 2;

    if (!smoothedWrist.initialized) {

        smoothedWrist.x = targetX;
        smoothedWrist.y = targetY;
        smoothedWrist.angle = targetAngle;
        smoothedWrist.size = watchSize;

        smoothedWrist.initialized = true;

    } else {

        smoothedWrist.x += (targetX - smoothedWrist.x) * SMOOTHING_FACTOR;
        smoothedWrist.y += (targetY - smoothedWrist.y) * SMOOTHING_FACTOR;

        let angleDiff = targetAngle - smoothedWrist.angle;

        while (angleDiff > Math.PI) angleDiff -= 2 * Math.PI;
        while (angleDiff < -Math.PI) angleDiff += 2 * Math.PI;

        smoothedWrist.angle += angleDiff * SMOOTHING_FACTOR;

        smoothedWrist.size += (watchSize - smoothedWrist.size) * SMOOTHING_FACTOR;
    }

    const ratio = handWidth / handLength;
    const perspectiveScaleY = Math.max(0.45, Math.min(1.0, ratio * 1.4));

    ctx.translate(smoothedWrist.x, smoothedWrist.y);
    ctx.rotate(smoothedWrist.angle);
    ctx.scale(1, perspectiveScaleY);

    const pulse = Math.sin(Date.now() / 200) * 10 + 20;

    ctx.shadowColor = "#00ff41";
    ctx.shadowBlur = pulse;

    if (omnitrixImg.complete) {
        ctx.drawImage(
            omnitrixImg,
            -smoothedWrist.size / 2,
            -smoothedWrist.size / 2,
            smoothedWrist.size,
            smoothedWrist.size
        );
    }

    ctx.restore();

} else {

    arStatusText.style.opacity = "1";
    arStatusText.textContent = "SCANNING FOR WRIST...";

    ctx.restore();
}


}
