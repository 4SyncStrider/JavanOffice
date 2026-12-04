const WIDTH = 800;
const HEIGHT = 600;
const GROUND_HEIGHT = 180;
const GROUND_SURFACE_Y = HEIGHT - GROUND_HEIGHT + 23;

class Farm extends Phaser.Scene {
    constructor() {
        super('Game');
        this.player = null;
        this.ground = null;
    }

    preload() {
        this.load.image("player-left", "assets/player-left.png");
        this.load.image("player-right", "assets/player-right.png");
        this.load.image("ground", "assets/ground.png");
    }

    create() {
        this.ground = this.add.image(0, HEIGHT, "ground")
            .setCrop(0, 250, 1167, 264)
            .setScale(WIDTH / 1167)
            .setOrigin(0, 1)
            .setDepth(5);
        const groundCollider = this.add.zone(
            WIDTH / 2,
            GROUND_SURFACE_Y,
            WIDTH,
            4
        );
        this.physics.add.existing(groundCollider, true);

        this.player = this.physics.add.sprite(100, 300, "player-right");
        this.player.setScale(0.41)
            .setCollideWorldBounds(true)
            .setBounce(0)
            .setDepth(10);

        this.physics.add.collider(this.player, groundCollider);

        this.cursors = this.input.keyboard.createCursorKeys();
        this.leftKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D);
        this.rightKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A);
        this.jumpKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
    }

    update() {
        const movingLeft = this.cursors.left.isDown || this.leftKey.isDown;
        const movingRight = this.cursors.right.isDown || this.rightKey.isDown;
        const direction = Number(movingRight) - Number(movingLeft);

        this.player.setVelocityX(direction * 220);
        if (direction < 0) {
            this.player.setTexture("player-left");
        } else if (direction > 0) {
            this.player.setTexture("player-right");
        }

        if (
            Phaser.Input.Keyboard.JustDown(this.jumpKey) &&
            this.player.body.blocked.down
        ) {
            this.player.setVelocityY(-360);
        }
    }

}

window.Farm = Farm;