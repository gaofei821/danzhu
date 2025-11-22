
import Renderer from './Renderer.js';
import Physics from './Physics.js';
import { Ball, Paddle, Wall, Bumper } from './Entities.js';
import { Particle } from './Particles.js';

export default class Game {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.width = canvas.width;
        this.height = canvas.height;

        // 处理调整大小
        this.resize();
        window.addEventListener('resize', () => this.resize());

        this.renderer = new Renderer(this.ctx, this.width, this.height);
        this.physics = new Physics(this.width, this.height);

        this.entities = [];
        this.particles = [];
        this.score = 0;
        this.lives = 3;
        this.isRunning = false;
        this.lastTime = 0;

        this.initInput();
        // this.reset(); // 不要立即重置，等待开始
    }

    addScore(points) {
        this.score += points;
        document.getElementById('score').innerText = this.score;
    }

    loseLife() {
        this.lives--;
        if (this.lives <= 0) {
            this.gameOver();
        } else {
            // 重置球
            this.spawnBall();
        }
    }

    gameOver() {
        this.isRunning = false;
        document.getElementById('final-score').innerText = this.score;
        document.getElementById('game-over-screen').classList.remove('hidden');
        document.getElementById('game-over-screen').classList.add('active');
    }

    resize() {
        const container = this.canvas.parentElement;
        this.canvas.width = container.clientWidth;
        this.canvas.height = container.clientHeight;
        this.width = this.canvas.width;
        this.height = this.canvas.height;
        if (this.renderer) this.renderer.resize(this.width, this.height);
        if (this.physics) this.physics.resize(this.width, this.height);
    }

    initInput() {
        window.addEventListener('keydown', (e) => {
            if (e.code === 'Space') {
                if (!this.isRunning) {
                    if (document.getElementById('game-over-screen').classList.contains('active')) {
                        document.getElementById('game-over-screen').classList.remove('active');
                        document.getElementById('game-over-screen').classList.add('hidden');
                        this.reset();
                    }
                    this.startGame();
                }
            }
            if (e.code === 'ArrowLeft') {
                this.leftPaddle.targetAngle = this.leftPaddle.activeAngle;
            }
            if (e.code === 'ArrowRight') {
                this.rightPaddle.targetAngle = this.rightPaddle.activeAngle;
            }
        });

        window.addEventListener('keyup', (e) => {
            if (e.code === 'ArrowLeft') {
                this.leftPaddle.targetAngle = this.leftPaddle.restAngle;
            }
            if (e.code === 'ArrowRight') {
                this.rightPaddle.targetAngle = this.rightPaddle.restAngle;
            }
        });
    }

    reset() {
        this.entities = [];
        this.particles = [];
        this.score = 0;
        this.lives = 3;
        document.getElementById('score').innerText = this.score;

        // 挡板
        const paddleWidth = 100;
        const paddleHeight = 20;
        const paddleGap = 20;

        // 左挡板
        this.leftPaddle = new Paddle(this.width / 2 - paddleWidth - paddleGap, this.height - 100, paddleWidth, paddleHeight, 'left');
        this.leftPaddle.angle = Math.PI / 6;
        this.leftPaddle.targetAngle = Math.PI / 6;
        this.leftPaddle.restAngle = Math.PI / 6;
        this.leftPaddle.activeAngle = -Math.PI / 6;

        // 右挡板
        this.rightPaddle = new Paddle(this.width / 2 + paddleGap, this.height - 100, paddleWidth, paddleHeight, 'right');
        this.rightPaddle.angle = Math.PI / 6;
        this.rightPaddle.targetAngle = Math.PI / 6;
        this.rightPaddle.restAngle = Math.PI / 6;
        this.rightPaddle.activeAngle = -Math.PI / 6;

        this.entities.push(this.leftPaddle, this.rightPaddle);

        // 墙壁
        const wallThickness = 20;
        // 左墙
        this.entities.push(new Wall(0, 0, wallThickness, this.height * 0.8));
        // 右墙
        this.entities.push(new Wall(this.width - wallThickness, 0, wallThickness, this.height * 0.8));
        // 顶墙
        this.entities.push(new Wall(0, 0, this.width, wallThickness));

        // 底部倾斜墙
        this.entities.push(new Wall(0, this.height * 0.8, this.width * 0.3, wallThickness));
        this.entities.push(new Wall(this.width * 0.7, this.height * 0.8, this.width * 0.3, wallThickness));

        // 缓冲器
        this.entities.push(new Bumper(this.width * 0.3, this.height * 0.3, 25));
        this.entities.push(new Bumper(this.width * 0.7, this.height * 0.3, 25));
        this.entities.push(new Bumper(this.width * 0.5, this.height * 0.2, 25));

        this.spawnBall();
    }

    spawnBall() {
        // 移除现有的球
        this.entities = this.entities.filter(e => e.constructor.name !== 'Ball');

        // 添加一个新球
        const ball = new Ball(this.width / 2, 100, 10);
        ball.vx = (Math.random() - 0.5) * 10;
        this.entities.push(ball);
    }

    spawnParticles(x, y, color, count = 10) {
        for (let i = 0; i < count; i++) {
            this.particles.push(new Particle(x, y, color));
        }
    }

    startGame() {
        this.isRunning = true;
        document.getElementById('start-screen').classList.remove('active');
        document.getElementById('start-screen').classList.add('hidden');
        if (this.entities.length === 0) {
            this.reset();
        }
        this.loop(0);
    }

    loop(timestamp) {
        if (!this.isRunning) return;

        const deltaTime = timestamp - this.lastTime;
        this.lastTime = timestamp;

        this.update(deltaTime);
        this.draw();

        requestAnimationFrame((t) => this.loop(t));
    }

    update(deltaTime) {
        const events = this.physics.update(deltaTime, this.entities);
        if (events) {
            events.forEach(event => {
                if (event.type === 'score') {
                    this.addScore(event.points);
                } else if (event.type === 'lost_ball') {
                    this.loseLife();
                } else if (event.type === 'collision') {
                    this.spawnParticles(event.x, event.y, event.color || '#ffffff');
                }
            });
        }

        // 更新实体
        this.entities.forEach(entity => {
            if (entity.update) entity.update();
        });

        // 更新粒子
        for (let i = this.particles.length - 1; i >= 0; i--) {
            this.particles[i].update();
            if (this.particles[i].life <= 0) {
                this.particles.splice(i, 1);
            }
        }
    }

    draw() {
        this.renderer.clear();
        this.renderer.drawEntities(this.entities);

        // 绘制粒子
        this.particles.forEach(p => p.draw(this.ctx));
    }
}
