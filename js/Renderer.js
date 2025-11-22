export default class Renderer {
    constructor(ctx, width, height) {
        this.ctx = ctx;
        this.width = width;
        this.height = height;
    }

    resize(width, height) {
        this.width = width;
        this.height = height;
    }

    clear() {
        this.ctx.clearRect(0, 0, this.width, this.height);
    }

    drawEntities(entities) {
        entities.forEach(entity => {
            if (entity.constructor.name === 'Ball') {
                this.ctx.beginPath();
                this.ctx.arc(entity.x, entity.y, entity.radius, 0, Math.PI * 2);
                this.ctx.fillStyle = '#00f3ff'; // Neon Blue
                this.ctx.shadowBlur = 15;
                this.ctx.shadowColor = '#00f3ff';
                this.ctx.fill();
                this.ctx.closePath();
                this.ctx.shadowBlur = 0;
            } else if (entity.constructor.name === 'Paddle') {
                this.ctx.save();
                this.ctx.translate(entity.x, entity.y);
                this.ctx.rotate(entity.side === 'left' ? entity.angle : -entity.angle);

                this.ctx.fillStyle = '#ff00ff'; // Neon Pink
                this.ctx.shadowBlur = 15;
                this.ctx.shadowColor = '#ff00ff';

                // 绘制以枢轴为中心的挡板
                this.ctx.fillRect(0, -entity.height / 2, entity.width, entity.height);

                this.ctx.restore();
            } else if (entity.constructor.name === 'Wall') {
                this.ctx.fillStyle = '#00ff9d'; // 霓虹绿
                this.ctx.shadowBlur = 10;
                this.ctx.shadowColor = '#00ff9d';
                this.ctx.fillRect(entity.x, entity.y, entity.width, entity.height);
                this.ctx.shadowBlur = 0;
            } else if (entity.constructor.name === 'Bumper') {
                this.ctx.beginPath();
                this.ctx.arc(entity.x, entity.y, entity.radius, 0, Math.PI * 2);
                this.ctx.fillStyle = '#ffee00'; // 霓虹黄
                this.ctx.shadowBlur = 15;
                this.ctx.shadowColor = '#ffee00';
                this.ctx.fill();
                this.ctx.closePath();
                this.ctx.shadowBlur = 0;
            }
        });
    }
}
