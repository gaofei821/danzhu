export class Entity {
    constructor(x, y) {
        this.x = x;
        this.y = y;
    }
}

export class Ball extends Entity {
    constructor(x, y, radius) {
        super(x, y);
        this.radius = radius;
        this.vx = 0;
        this.vy = 0;
    }
}

export class Paddle extends Entity {
    constructor(x, y, width, height, side) {
        super(x, y);
        this.width = width;
        this.height = height;
        this.side = side; // 'left' 或 'right'
        this.angle = 0;
        this.targetAngle = 0;
        this.maxAngle = Math.PI / 4; // 45 度
        this.speed = 0.2;
    }

    update() {
        // 平滑旋转
        if (this.angle < this.targetAngle) {
            this.angle += this.speed;
            if (this.angle > this.targetAngle) this.angle = this.targetAngle;
        } else if (this.angle > this.targetAngle) {
            this.angle -= this.speed;
            if (this.angle < this.targetAngle) this.angle = this.targetAngle;
        }
    }
}

export class Wall extends Entity {
    constructor(x, y, width, height) {
        super(x, y);
        this.width = width;
        this.height = height;
    }
}

export class Bumper extends Entity {
    constructor(x, y, radius) {
        super(x, y);
        this.radius = radius;
    }
}
