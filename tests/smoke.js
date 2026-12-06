"use strict";

window.addEventListener("DOMContentLoaded", () => {
  const output = document.getElementById("results");
  const frame = document.getElementById("game");
  const expectedLevels = [
    "The Collapsed Drift",
    "The Sunken Switchyard",
    "The Resonant Catacombs",
    "The Flooded Aqueduct",
    "The Abyssal Core"
  ];

  function report(lines, failed) {
    output.textContent = lines.join("\n");
    output.className = failed ? "fail" : "pass";
  }

  frame.addEventListener("load", () => {
    const lines = [];
    try {
      const game = frame.contentWindow.darkTunnel;
      if (!game) throw new Error("Game instance did not initialize.");
      if (game.state !== "MENU") throw new Error(`Expected MENU, got ${game.state}.`);
      lines.push("PASS: title screen initializes");

      for (let index = 0; index < expectedLevels.length; index++) {
        game.startLevel(index);
        if (game.state !== "PLAYING") throw new Error(`Level ${index + 1} did not start.`);
        if (game.level.name !== expectedLevels[index]) throw new Error(`Unexpected level ${index + 1} name.`);
        if (!game.canStand(game.player.x, game.player.y)) throw new Error(`Level ${index + 1} start is outside its tunnel.`);
        game.emitPulse();
        if (game.pulses.used !== 1) throw new Error(`Level ${index + 1} pulse did not fire.`);
        lines.push(`PASS: level ${index + 1} loads, bounds the player, and emits sonar`);
      }

      game.showMenu();
      if (game.state !== "MENU") throw new Error("Returning to the title screen failed.");
      lines.push("PASS: returns to title screen");
      report(lines, false);
    } catch (error) {
      lines.push(`FAIL: ${error.message}`);
      report(lines, true);
    }
  }, { once: true });
});
