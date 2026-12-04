const gameConfig = {
    type: Phaser.AUTO,
    width: 800,
    height: 600,
    backgroundColor: "#65b9e6",
    parent: "gContainer",
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    scene: [Farm],
    physics: {
        default: 'arcade',
        arcade: {
            gravity: { y: 300 },
            debug: false
        }
    }
}

const game = new Phaser.Game(gameConfig);

window.addEventListener(
  "pagehide",
  (event) => {
    if (!event.persisted) game.destroy(true);
  },
  { once: true }
);