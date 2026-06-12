let agrinho, aninha, dog, tractor, harvester, drone, silo;
let crops = [], sunflowers = [], particles = [], animals = [], raindrops = [], clouds = [];
let isRaining = false, rainTimer = 0, timeOfDay = 0, score = 0;

function setup() {
  createCanvas(1000, 600); // Tela expandida
  
  // Personagens e Amigos
  agrinho = new Character(150, 420, "Agrinho", color(30, 144, 255));
  aninha = new Character(250, 420, "Aninha", color(255, 105, 180));
  dog = new Dog(100, 435);
  
  // Maquinário e Tecnologia
  tractor = new Tractor(400, 480);
  harvester = new Harvester(600, 480);
  drone = new Drone(100, 100);
  silo = new Silo(920, 450);
  
  // Plantações
  for (let i = 50; i < 250; i += 40) crops.push(new Crop(i, 520));
  for (let i = 300; i < 450; i += 50) sunflowers.push(new Sunflower(i, 530));
  
  // Animais (Vacas e Galinhas)
  for (let i = 0; i < 3; i++) animals.push(new Cow(random(500, 800), 500));
  for (let i = 0; i < 4; i++) animals.push(new Chicken(random(400, 600), 440));
  
  // Efeitos Ambientais
  for (let i = 0; i < 100; i++) raindrops.push(new RainDrop());
  for (let i = 0; i < 5; i++) clouds.push({x: random(width), y: random(50, 150), s: random(0.2, 0.5)});
}

function draw() {
  updateEnvironment();
  drawSky();
  drawClouds();
  drawGround();
  drawLake();
  drawHouse();
  drawWindmill();
  drawFence();
  
  silo.display();
  for (let c of crops) c.display(isRaining);
  for (let s of sunflowers) s.display();
  for (let a of animals) { a.update(); a.display(); }
  
  tractor.update(); tractor.display();
  harvester.update(); harvester.display();
  drone.update(); drone.display();
  
  agrinho.update(); agrinho.display();
  aninha.update(); aninha.display();
  dog.update(agrinho.x); dog.display();
  
  if (isRaining) for (let r of raindrops) { r.update(); r.display(); }
  
  // Partículas
  for (let i = particles.length - 1; i >= 0; i--) {
    particles[i].update(); particles[i].display();
    if (particles[i].isDead()) particles.splice(i, 1);
  }

  drawUI();
  drawNightOverlay();
}

function updateEnvironment() {
  timeOfDay = (timeOfDay + 0.1) % 255;
  rainTimer++;
  if (rainTimer > 1200) { isRaining = !isRaining; rainTimer = 0; }
  
  // Lógica de Colheita
  for (let c of crops) {
    if (c.h > 48 && !c.harvested && dist(harvester.x, harvester.y, c.x, c.y) < 60) {
      c.harvested = true; score += 10;
      for(let i=0; i<5; i++) particles.push(new Particle(c.x, c.y-40, color(255, 215, 0)));
    }
  }
}

function drawSky() {
  let skyCol = (timeOfDay < 128) ? lerpColor(color(135, 206, 235), color(255, 150, 50), timeOfDay/128) : lerpColor(color(20, 24, 82), color(135, 206, 235), (timeOfDay-128)/128);
  background(isRaining ? lerpColor(skyCol, color(50), 0.5) : skyCol);
}

function drawClouds() {
  fill(255, 200); noStroke();
  for (let c of clouds) {
    ellipse(c.x, c.y, 60, 40); c.x += c.s;
    if (c.x > width + 50) c.x = -50;
  }
}

function drawGround() {
  noStroke(); fill(101, 67, 33); rect(0, 450, width, 150);
  fill(isRaining ? color(20, 100, 20) : color(34, 139, 34)); rect(0, 450, width, 20);
}

function drawLake() {
  fill(0, 100, 255, 120); ellipse(800, 530, 200, 80);
  fill(0, 80, 200, 80); ellipse(800, 530, 180, 60);
}

function drawHouse() {
  push(); translate(850, 400);
  fill(200, 50, 50); rect(-60, -80, 120, 80); // Paredes
  fill(100, 30, 30); triangle(-70, -80, 0, -130, 70, -80); // Telhado
  fill(255, 255, 200); rect(-15, -40, 30, 40); // Porta
  fill(135, 206, 250); rect(-45, -60, 20, 20); rect(25, -60, 20, 20); // Janelas
  if (timeOfDay > 100 && timeOfDay < 200) { fill(255, 255, 0, 150); rect(-45, -60, 20, 20); rect(25, -60, 20, 20); }
  pop();
}

function drawWindmill() {
  push(); translate(400, 350);
  fill(150); rect(-10, 0, 20, 100); // Base
  translate(0, 0); rotate(frameCount * 0.05);
  fill(220); stroke(100);
  for(let i=0; i<3; i++) { rotate(TWO_PI/3); rect(0, -5, 60, 10); }
  pop();
}

function drawFence() {
  stroke(100, 50, 0); strokeWeight(4);
  for (let x = 450; x < 950; x += 40) {
    line(x, 430, x, 460);
    if (x < 910) line(x, 440, x + 40, 440);
  }
}

function drawNightOverlay() {
  let nightAlpha = map(abs(timeOfDay - 128), 0, 128, 150, 0);
  fill(0, 0, 50, nightAlpha); rect(0, 0, width, height);
}

function drawUI() {
  textAlign(LEFT); fill(255); stroke(0); strokeWeight(2); textSize(18);
  text("FAZENDA AGRINHO 2026 | PONTOS: " + score, 20, 30);
}

// --- CLASSES DOS ELEMENTOS ---

class Character {
  constructor(x, y, name, c) { this.x = x; this.y = y; this.name = name; this.c = c; this.jumpForce = 0; this.isGrounded = true; }
  update() {
    if (this.name === "Agrinho") {
      if (keyIsDown(LEFT_ARROW)) this.x -= 5; if (keyIsDown(RIGHT_ARROW)) this.x += 5;
      if (keyIsDown(UP_ARROW) && this.isGrounded) { this.jumpForce = -12; this.isGrounded = false; }
    } else {
      if (keyIsDown(65)) this.x -= 5; if (keyIsDown(68)) this.x += 5;
      if (keyIsDown(87) && this.isGrounded) { this.jumpForce = -12; this.isGrounded = false; }
    }
    this.y += this.jumpForce; if (!this.isGrounded) this.jumpForce += 0.8;
    if (this.y >= 420) { this.y = 420; this.jumpForce = 0; this.isGrounded = true; }
    this.x = constrain(this.x, 20, width - 20);
  }
  display() {
    push(); translate(this.x, this.y);
    fill(255, 224, 189); ellipse(0, 0, 30, 30); fill(this.c); rect(-10, 15, 20, 30, 5);
    fill(210, 180, 140); arc(0, -10, 50, 30, PI, TWO_PI); rect(-25, -10, 50, 5);
    pop();
  }
}

class Cow {
  constructor(x, y) { this.x = x; this.y = y; this.vx = 0.3; this.moo = 0; }
  update() { this.x += this.vx; if (this.x < 480 || this.x > 750) this.vx *= -1; if (mouseIsPressed && dist(mouseX, mouseY, this.x, this.y) < 40) this.moo = 255; if (this.moo > 0) this.moo -= 5; }
  display() {
    push(); translate(this.x, this.y);
    fill(255); stroke(0); rect(-25, -15, 50, 30, 5); fill(0); ellipse(-10, -5, 12, 8);
    fill(255); rect(20, -25, 15, 15, 3); if (this.moo > 0) { fill(0, this.moo); noStroke(); text("Moo!", 20, -35); }
    pop();
  }
}

class Chicken {
  constructor(x, y) { this.x = x; this.y = y; this.vx = random(-1, 1); }
  update() { this.x += this.vx; if (this.x < 350 || this.x > 650) this.vx *= -1; }
  display() {
    push(); translate(this.x, this.y);
    fill(255, 255, 0); ellipse(0, 0, 15, 12); fill(255, 0, 0); triangle(5, -5, 10, 0, 5, 5);
    pop();
  }
}

class Drone {
  constructor(x, y) { this.x = x; this.y = y; }
  update() { this.x = width/2 + cos(frameCount * 0.02) * 400; this.y = 80 + sin(frameCount * 0.04) * 30; }
  display() { push(); translate(this.x, this.y); fill(40); rect(-20, -5, 40, 10); stroke(0, 255, 0, 50); line(0, 0, 0, 400); pop(); }
}

class Dog {
  constructor(x, y) { this.x = x; this.y = y; }
  update(targetX) { this.x = lerp(this.x, targetX - 50, 0.07); this.y = 435 + sin(frameCount * 0.3) * 3; }
  display() { push(); translate(this.x, this.y); fill(160, 82, 45); rect(-15, 0, 25, 12, 4); ellipse(12, -4, 14, 14); pop(); }
}

class Sunflower {
  constructor(x, y) { this.x = x; this.y = y; }
  display() {
    push(); translate(this.x, this.y); stroke(34, 139, 34); strokeWeight(4); line(0, 0, 0, -60);
    translate(0, -60); rotate(atan2(mouseY - (this.y-60), mouseX - this.x));
    fill(255, 215, 0); for (let i = 0; i < 8; i++) { rotate(PI/4); ellipse(15, 0, 20, 10); }
    fill(101, 67, 33); ellipse(0, 0, 20, 20); pop();
  }
}

class Crop {
  constructor(x, y) { this.x = x; this.y = y; this.h = 20; this.harvested = false; }
  display(isRaining) {
    if (this.harvested) return; if (isRaining) this.h = lerp(this.h, 55, 0.005);
    push(); translate(this.x, this.y); stroke(34, 139, 34); strokeWeight(3); line(0, 0, 0, -this.h);
    if (this.h > 45) { fill(255, 215, 0); noStroke(); ellipse(0, -this.h, 10, 15); } pop();
  }
}

class Tractor {
  constructor(x, y) { this.x = x; this.y = y; }
  update() { this.x = lerp(this.x, mouseX - 120, 0.05); }
  display() { push(); translate(this.x, this.y); fill(34, 139, 34); rect(-50, -20, 100, 50, 5); fill(20); ellipse(-35, 25, 50, 50); pop(); }
}

class Harvester {
  constructor(x, y) { this.x = x; this.y = y; }
  update() { this.x = lerp(this.x, mouseX + 80, 0.05); }
  display() { push(); translate(this.x, this.y); fill(200, 30, 30); rect(-60, -20, 110, 60, 5); fill(50); ellipse(-40, 40, 45, 45); pop(); }
}

class Silo {
  constructor(x, y) { this.x = x; this.y = y; }
  display() { push(); translate(this.x, this.y); fill(180); rect(-40, -150, 80, 150); fill(150); triangle(-45, -150, 0, -190, 45, -150); pop(); }
}

class RainDrop {
  constructor() { this.x = random(width); this.y = random(-500, 0); this.speed = random(6, 12); }
  update() { this.y += this.speed; if (this.y > 450) { this.y = random(-100, 0); this.x = random(width); } }
  display() { stroke(173, 216, 230, 150); line(this.x, this.y, this.x, this.y + 10); }
}

class Particle {
  constructor(x, y, c) { this.x = x; this.y = y; this.c = c; this.vx = random(-2, 2); this.vy = random(-2, -4); this.alpha = 255; }
  update() { this.x += this.vx; this.y += this.vy; this.alpha -= 5; }
  display() { noStroke(); fill(red(this.c), green(this.c), blue(this.c), this.alpha); ellipse(this.x, this.y, 10); }
  isDead() { return this.alpha <= 0; }
}
