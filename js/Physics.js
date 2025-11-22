export default class Physics {
    constructor(width, height) {
        this.width = width;
        this.height = height;
        this.gravity = 0.5;
        this.friction = 0.99;
    }

    resize(width, height) {
        this.width = width;
        this.height = height;
    }

    update(deltaTime, entities) {
        const events = [];
        entities.forEach(entity => {
            if (entity.constructor.name === 'Ball') {
                // 应用重力
                entity.vy += this.gravity;

                // 应用速度
                entity.x += entity.vx;
                entity.y += entity.vy;

                // 简单的地面碰撞（重置球）
                if (entity.y + entity.radius > this.height) {
                    // 球丢失
                    events.push({ type: 'lost_ball' });
                    // 暂时将球移出视野以避免重复事件
                    entity.y = this.height + 100;
                    entity.vy = 0;
                    entity.vx = 0;
                }

                // 墙壁碰撞
                if (entity.x - entity.radius < 0) {
                    entity.x = entity.radius;
                    entity.vx *= -0.8;
                }
                if (entity.x + entity.radius > this.width) {
                    entity.x = this.width - entity.radius;
                    entity.vx *= -0.8;
                }
            }
        });

        // 单独的碰撞通道，处理不同实体之间的交互
        entities.forEach(entity => {
            if (entity.constructor.name === 'Ball') {
                entities.forEach(other => {
                    if (other.constructor.name === 'Paddle') {
                        this.checkPaddleCollision(entity, other);
                    } else if (other.constructor.name === 'Wall') {
                        this.checkWallCollision(entity, other);
                    } else if (other.constructor.name === 'Bumper') {
                        const event = this.checkBumperCollision(entity, other);
                        if (event) events.push(event);
                    }
                });
            }
        });

        return events;
    }

    checkWallCollision(ball, wall) {
        // 墙壁的 AABB 碰撞
        // 找到矩形上距离圆心最近的点
        let closestX = Math.max(wall.x, Math.min(ball.x, wall.x + wall.width));
        let closestY = Math.max(wall.y, Math.min(ball.y, wall.y + wall.height));

        let distanceX = ball.x - closestX;
        let distanceY = ball.y - closestY;
        let distanceSquared = (distanceX * distanceX) + (distanceY * distanceY);

        if (distanceSquared < (ball.radius * ball.radius)) {
            // 检测到碰撞
            let distance = Math.sqrt(distanceSquared);

            // 归一化法线
            let normalX = 0;
            let normalY = 0;

            if (distance === 0) {
                // 球心在墙内，根据之前的速度或直接向上推出
                if (Math.abs(ball.vx) > Math.abs(ball.vy)) {
                    normalX = ball.vx > 0 ? -1 : 1;
                } else {
                    normalY = ball.vy > 0 ? -1 : 1;
                }
                distance = 1;
            } else {
                normalX = distanceX / distance;
                normalY = distanceY / distance;
            }

            // 反射速度
            let dot = ball.vx * normalX + ball.vy * normalY;
            ball.vx -= 2 * dot * normalX;
            ball.vy -= 2 * dot * normalY;

            // 推出
            let overlap = ball.radius - distance;
            ball.x += normalX * overlap;
            ball.y += normalY * overlap;

            // 能量损失
            ball.vx *= 0.9;
            ball.vy *= 0.9;
        }
    }

    checkBumperCollision(ball, bumper) {
        let dx = ball.x - bumper.x;
        let dy = ball.y - bumper.y;
        let distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < ball.radius + bumper.radius) {
            // 碰撞
            let normalX = dx / distance;
            let normalY = dy / distance;

            // 反射速度
            let dot = ball.vx * normalX + ball.vy * normalY;
            ball.vx -= 2 * dot * normalX;
            ball.vy -= 2 * dot * normalY;

            // 撞击效果（增加能量）
            ball.vx *= 1.5;
            ball.vy *= 1.5;

            // 推出
            let overlap = (ball.radius + bumper.radius) - distance;
            ball.x += normalX * overlap;
            ball.y += normalY * overlap;

            return { type: 'score', points: 100, type: 'collision', x: bumper.x, y: bumper.y, color: '#ffee00' };
        }
        return null;
    }

    checkPaddleCollision(ball, paddle) {
        // 简单的旋转矩形碰撞检查很复杂。
        // 对于弹珠挡板，我们可以将其近似为线段或旋转的盒子。

        // 将球的位置转换为挡板的局部坐标系
        let dx = ball.x - paddle.x;
        let dy = ball.y - paddle.y;

        let angle = paddle.side === 'left' ? -paddle.angle : paddle.angle;

        let localX = dx * Math.cos(angle) - dy * Math.sin(angle);
        let localY = dx * Math.sin(angle) + dy * Math.cos(angle);

        // 检查球是否在局部坐标的挡板范围内
        // 挡板绘制范围是从 (0, -height/2) 到 (width, height/2)

        let closestX = Math.max(0, Math.min(paddle.width, localX));
        let closestY = Math.max(-paddle.height / 2, Math.min(paddle.height / 2, localY));

        let distanceX = localX - closestX;
        let distanceY = localY - closestY;

        let distanceSquared = (distanceX * distanceX) + (distanceY * distanceY);

        if (distanceSquared < (ball.radius * ball.radius)) {
            // 检测到碰撞

            // 计算局部空间的法线
            let normalX = distanceX;
            let normalY = distanceY;
            let len = Math.sqrt(distanceSquared);

            if (len === 0) {
                // 球正好在最近点内部（罕见），沿 Y 轴推出
                normalX = 0;
                normalY = -1; // 向上推（相对于挡板）
                len = 1;
            } else {
                normalX /= len;
                normalY /= len;
            }

            // 将法线转换回世界空间
            let worldNormalX = normalX * Math.cos(-angle) - normalY * Math.sin(-angle);
            let worldNormalY = normalX * Math.sin(-angle) + normalY * Math.cos(-angle);

            // 反射速度
            let dot = ball.vx * worldNormalX + ball.vy * worldNormalY;

            ball.vx -= 2 * dot * worldNormalX;
            ball.vy -= 2 * dot * worldNormalY;

            // 增加一些挡板运动带来的“弹力”
            // 这是一个简化的近似值。真实的弹珠物理会使用角速度。
            ball.vx *= 1.2; // 弹性
            ball.vy *= 1.2;

            // 将球推出碰撞区域
            let overlap = ball.radius - len;
            ball.x += worldNormalX * overlap;
            ball.y += worldNormalY * overlap;
        }
    }
}
