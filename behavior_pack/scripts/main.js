import { world, system } from "@minecraft/server";
import { ActionFormData, ModalFormData } from "@minecraft/server-ui";

/*
 * Elarumi QoL — ES-001
 * Version 0.3.0
 * Vanilla-inspired, read-only utility tools for Minecraft Bedrock.
 *
 * This add-on does not modify player inventories, teleport players,
 * alter time/weather, or change world settings.
 */

const VERSION = "0.3.0";
const COMMAND = "!elarumi";
const SETTINGS_KEY = "elarumi_qol_settings_v1";
const PREFIX = "§8[§aElarumi QoL§8]§r ";

const DEFAULTS = Object.freeze({
  coordinatesHud: true,
  joinMessage: true,
  showDimensionInHud: true,
  showInventorySummary: true
});

function getSettings() {
  try {
    const raw = world.getDynamicProperty(SETTINGS_KEY);
    if (typeof raw !== "string") return { ...DEFAULTS };
    const parsed = JSON.parse(raw);
    return {
      coordinatesHud: parsed.coordinatesHud !== false,
      joinMessage: parsed.joinMessage !== false,
      showDimensionInHud: parsed.showDimensionInHud !== false,
      showInventorySummary: parsed.showInventorySummary !== false
    };
  } catch {
    return { ...DEFAULTS };
  }
}

function saveSettings(settings) {
  const clean = {};
  for (const key of Object.keys(DEFAULTS)) clean[key] = Boolean(settings[key]);
  world.setDynamicProperty(SETTINGS_KEY, JSON.stringify(clean));
}

function tell(player, message) {
  try {
    player.sendMessage(`${PREFIX}${message}`);
  } catch {
    // Player may have disconnected.
  }
}

function dimensionName(player) {
  return String(player.dimension.id).replace("minecraft:", "");
}

function positionText(player) {
  const p = player.location;
  return `${Math.floor(p.x)}, ${Math.floor(p.y)}, ${Math.floor(p.z)}`;
}

function getInventorySummary(player) {
  try {
    const inventory = player.getComponent("minecraft:inventory");
    const container = inventory?.container;
    if (!container) return { slotsUsed: 0, totalSlots: 0, stacks: 0, itemTypes: 0, counts: [] };

    let slotsUsed = 0;
    let stacks = 0;
    const totals = new Map();

    for (let slot = 0; slot < container.size; slot++) {
      const item = container.getItem(slot);
      if (!item) continue;
      slotsUsed++;
      stacks++;
      const key = item.typeId;
      totals.set(key, (totals.get(key) || 0) + item.amount);
    }

    const counts = [...totals.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8);

    return {
      slotsUsed,
      totalSlots: container.size,
      stacks,
      itemTypes: totals.size,
      counts
    };
  } catch {
    return { slotsUsed: 0, totalSlots: 0, stacks: 0, itemTypes: 0, counts: [], unavailable: true };
  }
}

function inventorySummaryText(player) {
  const summary = getInventorySummary(player);
  if (summary.unavailable) return "Your inventory could not be inspected right now.";
  const lines = [
    `Occupied slots: ${summary.slotsUsed}/${summary.totalSlots}`,
    `Different item types: ${summary.itemTypes}`,
    "",
    "Largest item totals:"
  ];
  if (summary.counts.length === 0) lines.push("Your inventory is empty.");
  for (const [typeId, amount] of summary.counts) {
    lines.push(`${typeId.replace("minecraft:", "").replaceAll("_", " ")}: ${amount}`);
  }
  lines.push("", "Read-only overview: no items have been moved or changed.");
  return lines.join("\n");
}

async function showPlayerInfo(player) {
  const body = [
    `Player: ${player.name}`,
    `Dimension: ${dimensionName(player)}`,
    `Coordinates: ${positionText(player)}`,
    `Online players: ${world.getPlayers().length}`,
    `Rotation: ${Math.round(player.getRotation().x)}° pitch, ${Math.round(player.getRotation().y)}° yaw`
  ].join("\n");

  const form = new ActionFormData()
    .title("Player Information")
    .body(body)
    .button("Back to main menu");

  try {
    const result = await form.show(player);
    if (!result.canceled) await showMainMenu(player);
  } catch {
    tell(player, "Could not open player information. Close other forms and try again.");
  }
}

async function showInventory(player) {
  const form = new ActionFormData()
    .title("Inventory Overview")
    .body(inventorySummaryText(player))
    .button("Back to main menu");

  try {
    const result = await form.show(player);
    if (!result.canceled) await showMainMenu(player);
  } catch {
    tell(player, "Could not inspect inventory right now.");
  }
}

async function showUtilities(player) {
  const form = new ActionFormData()
    .title("Player Utilities")
    .body("Lightweight information tools. These options do not modify your player.")
    .button("Show coordinates in chat")
    .button("Show inventory overview")
    .button("Find nearby players (64 blocks)")
    .button("Back to main menu");

  try {
    const result = await form.show(player);
    if (result.canceled) return;
    if (result.selection === 0) {
      tell(player, `XYZ: ${positionText(player)} | Dimension: ${dimensionName(player)}`);
    } else if (result.selection === 1) {
      await showInventory(player);
    } else if (result.selection === 2) {
      await showNearbyPlayers(player);
    } else {
      await showMainMenu(player);
    }
  } catch {
    tell(player, "Could not open player utilities.");
  }
}

function distanceBetween(a, b) {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  const dz = a.z - b.z;
  return Math.sqrt(dx * dx + dy * dy + dz * dz);
}

async function showNearbyPlayers(player) {
  const here = player.location;
  const currentDimension = player.dimension.id;
  const nearby = world.getPlayers()
    .filter((other) => other.id !== player.id && other.dimension.id === currentDimension)
    .map((other) => ({
      name: other.name,
      distance: distanceBetween(here, other.location),
      position: positionText(other)
    }))
    .filter((other) => other.distance <= 64)
    .sort((a, b) => a.distance - b.distance);

  const body = nearby.length
    ? nearby.map((other) =>
        `${other.name} — ${Math.round(other.distance)} blocks away\nXYZ: ${other.position}`
      ).join("\n\n")
    : "No other players were found within 64 blocks in your current dimension.";

  const form = new ActionFormData()
    .title("Nearby Players")
    .body(
      `Showing players within 64 blocks in ${dimensionName(player)}.\n` +
      "Distances are approximate straight-line distances.\n\n" + body
    )
    .button("Back to main menu");

  try {
    const result = await form.show(player);
    if (!result.canceled) await showMainMenu(player);
  } catch {
    tell(player, "Could not open the nearby player list.");
  }
}

async function showWorldInfo(player) {
  const body = [
    `Current dimension: ${dimensionName(player)}`,
    `Players online: ${world.getPlayers().length}`,
    `World time: ${world.getTimeOfDay()} ticks`,
    `World day: ${world.getDay()}`,
    "",
    "This page is informational. Elarumi QoL does not change world time, weather, difficulty, game mode or world rules."
  ].join("\n");

  const form = new ActionFormData()
    .title("World Information")
    .body(body)
    .button("Back to main menu");

  try {
    const result = await form.show(player);
    if (!result.canceled) await showMainMenu(player);
  } catch {
    tell(player, "Could not open world information.");
  }
}

async function showSettings(player) {
  const current = getSettings();
  const form = new ModalFormData()
    .title("Elarumi QoL Settings")
    .toggle("Coordinates HUD", { defaultValue: current.coordinatesHud })
    .toggle("Welcome message", { defaultValue: current.joinMessage })
    .toggle("Show dimension in HUD", { defaultValue: current.showDimensionInHud })
    .toggle("Show inventory summary option", { defaultValue: current.showInventorySummary });

  try {
    const result = await form.show(player);
    if (result.canceled || !result.formValues) return;
    const [coordinatesHud, joinMessage, showDimensionInHud, showInventorySummary] = result.formValues;
    saveSettings({
      coordinatesHud: Boolean(coordinatesHud),
      joinMessage: Boolean(joinMessage),
      showDimensionInHud: Boolean(showDimensionInHud),
      showInventorySummary: Boolean(showInventorySummary)
    });
    tell(player, "Settings saved for this world.");
  } catch {
    tell(player, "Could not open settings. Close other forms and try again.");
  }
}

async function showAbout(player) {
  const form = new ActionFormData()
    .title("About Elarumi QoL")
    .body(
      `Elarumi Studio · Project ES-001\nVersion ${VERSION}\n\n` +
      "A lightweight, vanilla-inspired Bedrock utility add-on.\n\n" +
      `Open chat and type ${COMMAND} to open the menu.\n\n` +
      "Independent community project. Not affiliated with or endorsed by Mojang or Microsoft."
    )
    .button("Back to main menu");

  try {
    const result = await form.show(player);
    if (!result.canceled) await showMainMenu(player);
  } catch {
    tell(player, "Could not open the about page.");
  }
}

async function showMainMenu(player) {
  const settings = getSettings();
  const form = new ActionFormData()
    .title("Elarumi QoL")
    .body("Vanilla-inspired tools for your world.\n\nChoose a section:")
    .button("Player Information")
    .button("Inventory Overview")
    .button("Player Utilities")
    .button("World Information")
    .button("Nearby Players")
    .button("Settings")
    .button("About Elarumi QoL");

  try {
    const result = await form.show(player);
    if (result.canceled) return;

    switch (result.selection) {
      case 0: await showPlayerInfo(player); break;
      case 1:
        if (settings.showInventorySummary) await showInventory(player);
        else tell(player, "Inventory overview is disabled in settings.");
        break;
      case 2: await showUtilities(player); break;
      case 3: await showWorldInfo(player); break;
      case 4: await showNearbyPlayers(player); break;
      case 5: await showSettings(player); break;
      case 6: await showAbout(player); break;
      default: break;
    }
  } catch {
    tell(player, "The menu could not open. Close other forms and try again.");
  }
}

// One low-frequency update per second. Only enabled players receive the HUD.
system.runInterval(() => {
  const settings = getSettings();
  if (!settings.coordinatesHud) return;

  for (const player of world.getPlayers()) {
    try {
      const parts = [`§aXYZ §f${positionText(player)}`];
      if (settings.showDimensionInHud) parts.push(`§8| §a${dimensionName(player)}`);
      player.onScreenDisplay.setActionBar(parts.join(" "));
    } catch {
      // Ignore players who are transitioning or disconnecting.
    }
  }
}, 20);

world.afterEvents.playerSpawn.subscribe((event) => {
  if (!event.initialSpawn) return;
  const settings = getSettings();
  if (!settings.joinMessage) return;

  system.runTimeout(() => {
    tell(event.player, `Welcome! Type §e${COMMAND}§r to open your utility menu.`);
  }, 40);
});

// Intercept only the exact utility command; all other chat remains untouched.
world.beforeEvents.chatSend.subscribe((event) => {
  if (event.message.trim().toLowerCase() !== COMMAND) return;
  event.cancel = true;
  const player = event.sender;
  system.run(() => showMainMenu(player));
});
