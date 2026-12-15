const WIDTH = 800;
const HEIGHT = 600;
const SHOP_INTERACTION_RANGE = 150;
const SEED_PRICE = 2;
const CROP_SELL_PRICE = 5;

class Farm extends Phaser.Scene {
    constructor() {
        super('Game');
        this.player = null;
        this.ground = null;
        this.groundCollider = null;
        this.shop = null;
        this.currCrate = null;
        this.plot = null;
        /**
         * @mainTextBox
         * where all text will be shown at, for example, when successfully buy seeds, and sell, plant and harvest crops
         */
        this.mainTextBox = null;
        /**
         * @textInput
         * where main user string input will be handled
         */
        this.textInput = null;
        this.shopInteraction = null;
        this.quantityInput = "";
    }

    preload() {
        this.load.image("player-left", "assets/player-left.png");
        this.load.image("player-right", "assets/player-right.png");
        this.load.image("ground", "assets/ground.png");
        this.load.image("flower", "assets/flower.png");
        this.load.image("grass1", "assets/grass1.png");
        this.load.image("grass2", "assets/grass2.png");
        this.load.image("shop", "assets/shop.png");
        this.load.image("farmer", "assets/farmer.png");
        this.load.image("plot", "assets/plot.png");
        this.load.image("Stage-1", "assets/Stage-1.png");
        this.load.image("Stage-2", "assets/Stage-2.png");
        this.load.image("Full-grown", "assets/Full-grown.png");
        this.load.image("crate", "assets/crate.png");
        this.load.image("dotor-crate", "assets/dotor-crate.png");
        this.load.font("SCP", "../../fonts/SourceCodePro-Bold.otf.woff2")
    }

    create() {
        /**
         * @ground
         * spawning in ground
        */
        this.ground = this.add.image(0, HEIGHT + 68, "ground")
            .setCrop(0, 150, 1167, 264)
            .setScale(WIDTH / 1167)
            .setOrigin(0, 1)
            .setDepth(5)

        /**
         * @groundCollider
         * Prevent the player from falling through the ground
         */
        this.groundCollider = this.add.zone(WIDTH / 2, 425, WIDTH, 4);
        this.physics.add.existing(this.groundCollider, true);

        /**
         * @player
         * spawning player and giving it basic configs.
         */
        this.player = this.physics.add.sprite(WIDTH / 2, 100, "player-right");
        this.player.setScale(0.41)
            .setCollideWorldBounds(true)
            .setBounce(0)
            .setDepth(10);
        this.physics.add.collider(this.player, this.groundCollider);
        this.player.data = {
            seeds: 0,
            money: 10,
            crops: 0,
            canMove: true
        }

        /**
         * @shop
         * spawn shop and give it basic config.
         */
        this.shop = this.add.image(130, 300, "shop")
            .setScale(0.32)
        this.shop.data = {
            seeds: 10
        }
        /**
         * @shopCollider
         * To prevent player from crossing pass the shop
         */
        this.shopCollider = this.add.zone(this.shop.x + 40, this.shop.y, 100, 200);
        this.physics.add.existing(this.shopCollider, true);
        this.physics.add.collider(this.player, this.shopCollider);

        /**
         * @currCrate
         * Totally nothing special
         */
        this.currCrate = this.add.image(30, 385, "dotor-crate").setScale(0.085);

        /**
         * @plot
         * where else are you going to grow your Nahidas?
         */
        this.plot = this.add.image(WIDTH - 160, 400, "plot").setScale(0.35).setDepth(12);

        /**
         * default config of mainTextBox
         */
        this.mainTextBox = this.add.text(WIDTH / 2, HEIGHT / 2 - 200, "Welcome, player", {
            fontFamily: '"SCP"',
            color: "#000000",
            fontSize: "50px",
            wordWrap: {
                width: 800,
                useAdvancedWrap: true
            }
        }).setVisible(1).setOrigin(0.5).setDepth(11);

        /**
         * @Additional
         * @grass
         * @flowers
         * @farmer
         * @Sun
         * @Moon
         */
        [[WIDTH * 0.2, 465], [WIDTH * 0.5, 480], [WIDTH * 0.8, 470]].forEach(([x, y]) => {
            const flower = this.add.image(x, y, "flower");
            /**
             * Exact formula to get a scale that is half of the player's scale
             */
            flower.setScale(Math.min(this.player.displayWidth / flower.width, this.player.displayHeight / flower.height) / 2)
                .setOrigin(0.5, 1)
                .setDepth(6);
        });

        const grass2Y = 420;
        const grass2X = [WIDTH * 0.34, WIDTH * 0.45, WIDTH * 0.5];
        grass2X.forEach(x => {
            const grass = this.add.image(x, grass2Y, "grass2");
            grass.setScale(Math.min(this.player.displayWidth / grass.width, this.player.displayHeight / grass.height) / 2).setOrigin(0.5, 1).setDepth(12);
        });

        this.add.image(130, 350, "farmer",).setScale(0.14222)

        /**
         * @inputKeys
         */
        this.cursors = this.input.keyboard.createCursorKeys();
        this.rightKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D);
        this.leftKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A);
        this.jumpKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
        this.interactWithShopKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E);
        this.plantCrops = this.interactWithShop;
        this.harvestCrops = this.interactWithShop;

        /**
         * @inputsKeys 
         * For Shop and player interaction
         */
        this.input.keyboard.on("keydown", this.handleShopKeyDown, this);
        this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
            this.input.keyboard.off("keydown", this.handleShopKeyDown, this);
        });
    }

    update() {
        if (this.shopInteraction) {
            this.player.setVelocityX(0);
            return;
        }

        /**
         * handle movement controls for player
         */
        const movingLeft = this.cursors.left.isDown || this.leftKey.isDown;
        const movingRight = this.cursors.right.isDown || this.rightKey.isDown;
        const direction = Number(movingRight) - Number(movingLeft);

        this.player.setVelocityX(direction * 220);

        if (direction < 0)
            this.player.setTexture("player-left");
        else if (direction > 0)
            this.player.setTexture("player-right");

        if (Phaser.Input.Keyboard.JustDown(this.jumpKey) && this.player.body.blocked.down)
            this.player.setVelocityY(-360);

        /** 
         * Player and shop interaction
         */
        const distanceToShop = Phaser.Math.Distance.Between(
            this.player.x,
            this.player.y,
            this.shop.x,
            this.shop.y
        );
        if (distanceToShop <= SHOP_INTERACTION_RANGE && Phaser.Input.Keyboard.JustDown(this.interactWithShopKey)) {
            this.handlePlayerNshopInteractions();
            this.player.setVelocityX(0);
        }
    }

    handlePlayerNshopInteractions() {
        this.shopInteraction = "menu";
        this.showShopMessage([
            "Hello, how may I serve you?",
            "D. Sell all crops",
            `A. Buy seeds (${this.shop.data.seeds} available)`,
            "Esc. Exit"
        ].join("\n"));
    }

    handleShopKeyDown(event) {
        if (!this.shopInteraction) return;

        const key = event.key.toLowerCase();
        if (key === "escape") {
            this.shopInteraction = null;
            this.quantityInput = "";
            this.mainTextBox.setVisible(false).setText("");
            return;
        }

        if (this.shopInteraction === "menu") {
            if (key === "d") {
                this.sellCrops();
            } else if (key === "a") {
                this.shopInteraction = "buy";
                this.showShopMessage([
                    `Seeds available: ${this.shop.data.seeds}`,
                    `Price: $${SEED_PRICE} each`,
                    "1. Buy all available seeds",
                    "2. Enter a quantity",
                    "Esc. Exit"
                ].join("\n"));
            }
        } else if (this.shopInteraction === "buy") {
            if (key === "1") {
                this.buySeeds();
            } else if (key === "2") {
                this.shopInteraction = "quantity";
                this.quantityInput = "";
                this.showShopMessage("Enter the number of seeds, then press Enter.\nBackspace deletes. Esc exits.");
            }
        } else if (this.shopInteraction === "quantity") {
            if (/^[0-9]$/.test(key) && this.quantityInput.length < 9) {
                this.quantityInput += key;
                this.showShopMessage(`Buy how many seeds? ${this.quantityInput}\nPress Enter to confirm.`);
            } else if (key === "backspace") {
                this.quantityInput = this.quantityInput.slice(0, -1);
                this.showShopMessage(`Buy how many seeds? ${this.quantityInput}\nPress Enter to confirm.`);
            } else if (key === "enter") {
                const quantity = Number(this.quantityInput);
                if (!Number.isSafeInteger(quantity) || quantity <= 0) {
                    this.showShopMessage("Enter a quantity greater than zero.");
                    return;
                }
                this.buySeeds(quantity);
                this.quantityInput = "";
            }
        }

        event.preventDefault();
    }

    showShopMessage(message) {
        this.mainTextBox
            .setVisible(true)
            .setFontSize(24)
            .setText(message);
    }

    sellCrops() {
        const crops = this.player.data.crops;
        if (crops <= 0) {
            this.showShopMessage("You have no crops to sell.\nD. Sell all crops | A. Buy seeds | Esc. Exit");
            return;
        }

        const earnings = crops * CROP_SELL_PRICE;
        this.player.data.crops = 0;
        this.player.data.money += earnings;
        this.showShopMessage(
            `Sold ${crops} crops for $${earnings}. You now have $${this.player.data.money}.\nD. Sell all crops | A. Buy seeds | Esc. Exit`
        );
    }

    buySeeds(quantity = this.shop.data.seeds) {
        const available = this.shop.data.seeds;
        if (available <= 0) {
            this.showShopMessage("There are no seeds available.");
            return;
        }

        if (!Number.isSafeInteger(quantity) || quantity <= 0) {
            this.showShopMessage("Enter a quantity greater than zero.");
            return;
        }

        const amount = Math.min(quantity, available);
        const cost = amount * SEED_PRICE;
        if (this.player.data.money < cost) {
            this.showShopMessage(`You need $${cost}, but only have $${this.player.data.money}.`);
            return;
        }

        this.player.data.money -= cost;
        this.player.data.seeds += amount;
        this.shop.data.seeds -= amount;
        this.showShopMessage(
            `Bought ${amount} seeds for $${cost}. You now have $${this.player.data.money}.\nD. Sell all crops | A. Buy seeds | Esc. Exit`
        );
    }
}

window.Farm = Farm;