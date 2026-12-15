const gameConfig = {
    type: Phaser.AUTO,
    width: 800,
    height: 600,
    backgroundColor: "#65b9e6",
    parent: "gContainer",
    dom: {
        createContainer: 1
    },
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    scene: [window.Farm],
    physics: {
        default: 'arcade',
        arcade: {
            gravity: { y: 500 },
            debug: 0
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