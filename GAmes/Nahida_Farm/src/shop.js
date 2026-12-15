const SHOP_INTERACTION_RANGE = 150;
const SEED_PRICE = 2;
const CROP_SELL_PRICE = 5;

class ShopInteraction {
    constructor(scene, player, shop, textBox) {
        this.scene = scene;
        this.player = player;
        this.shop = shop;
        this.textBox = textBox;
        this.state = null;
        this.quantityInput = "";
        this.interactKey = scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E);

        scene.input.keyboard.on("keydown", this.handleKeyDown, this);
        scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
            scene.input.keyboard.off("keydown", this.handleKeyDown, this);
        });
    }

    get isOpen() {
        return this.state !== null;
    }

    tryOpen() {
        const distanceToShop = Phaser.Math.Distance.Between(
            this.player.x,
            this.player.y,
            this.shop.x,
            this.shop.y
        );
        if (
            distanceToShop > SHOP_INTERACTION_RANGE ||
            !Phaser.Input.Keyboard.JustDown(this.interactKey)
        ) {
            return false;
        }

        this.state = "menu";
        this.showMessage([
            "Hello, how may I serve you?",
            "1. Sell all crops (D)",
            `2. Buy seeds (A) (${this.shop.data.seeds} available)`,
            "Esc. Exit"
        ].join("\n"));
        return true;
    }

    handleKeyDown(event) {
        if (!this.isOpen) return;

        const key = event.key.toLowerCase();
        if (key === "escape") {
            this.state = null;
            this.quantityInput = "";
            this.textBox.setVisible(false).setText("");
            return;
        }

        if (this.state === "menu") {
            if (key === "d") {
                this.sellCrops();
            } else if (key === "a") {
                this.state = "buy";
                this.showMessage([
                    `Seeds available: ${this.shop.data.seeds}`,
                    `Price: $${SEED_PRICE} each`,
                    "1. Buy all available seeds",
                    "2. Enter a quantity",
                    "Esc. Exit"
                ].join("\n"));
            }
        } else if (this.state === "buy") {
            if (key === "1") {
                this.buySeeds();
            } else if (key === "2") {
                this.state = "quantity";
                this.quantityInput = "";
                this.showMessage("Enter the number of seeds, then press Enter.\nBackspace deletes. Esc exits.");
            }
        } else if (this.state === "quantity") {
            if (/^[0-9]$/.test(key) && this.quantityInput.length < 9) {
                this.quantityInput += key;
                this.showMessage(`Buy how many seeds? ${this.quantityInput}\nPress Enter to confirm.`);
            } else if (key === "backspace") {
                this.quantityInput = this.quantityInput.slice(0, -1);
                this.showMessage(`Buy how many seeds? ${this.quantityInput}\nPress Enter to confirm.`);
            } else if (key === "enter") {
                const quantity = Number(this.quantityInput);
                if (!Number.isSafeInteger(quantity) || quantity <= 0) {
                    this.showMessage("Enter a quantity greater than zero.");
                    return;
                }
                this.buySeeds(quantity);
                this.quantityInput = "";
            }
        }

        event.preventDefault();
    }

    showMessage(message) {
        this.textBox
            .setVisible(true)
            .setFontSize(24)
            .setText(message);
    }

    sellCrops() {
        const crops = this.player.data.crops;
        if (crops <= 0) {
            this.showMessage("You have no crops to sell.\nD. Sell all crops | A. Buy seeds | Esc. Exit");
            return;
        }

        const earnings = crops * CROP_SELL_PRICE;
        this.player.data.crops = 0;
        this.player.data.money += earnings;
        this.showMessage(
            `Sold ${crops} crops for $${earnings}. You now have $${this.player.data.money}.\nD. Sell all crops | A. Buy seeds | Esc. Exit`
        );
    }

    buySeeds(quantity = this.shop.data.seeds) {
        const available = this.shop.data.seeds;
        if (available <= 0) {
            this.showMessage("There are no seeds available.");
            return;
        }

        if (!Number.isSafeInteger(quantity) || quantity <= 0) {
            this.showMessage("Enter a quantity greater than zero.");
            return;
        }

        const amount = Math.min(quantity, available);
        const cost = amount * SEED_PRICE;
        if (this.player.data.money < cost) {
            this.showMessage(`You need $${cost}, but only have $${this.player.data.money}.`);
            return;
        }

        this.player.data.money -= cost;
        this.player.data.seeds += amount;
        this.shop.data.seeds -= amount;
        this.showMessage(
            `Bought ${amount} seeds for $${cost}. You now have $${this.player.data.money}.\nD. Sell all crops | A. Buy seeds | Esc. Exit`
        );
    }
}

window.ShopInteraction = ShopInteraction;
