import { world, system } from "@minecraft/server";
import { ActionFormData, ModalFormData } from "@minecraft/server-ui";

const VERSION = "0.6.2";
const COMMAND = "!elarumi";
const COMMAND_ALIASES = new Set(["!elarumi", "!qol", "!menu"]);
const SETTINGS_KEY = "elarumi_qol_settings_v1";
const DEATH_KEY = "elarumi_qol_last_death_v1";
const PREFIX = "§8[§aElarumi QoL§8]§r ";
const DEFAULTS = Object.freeze({ coordinatesHud: true, joinMessage: true, showDimensionInHud: true, showInventorySummary: true, showCompassInHud: true });

function getSettings() {
  try {
    const raw = world.getDynamicProperty(SETTINGS_KEY);
    if (typeof raw !== "string") return { ...DEFAULTS };
    const p = JSON.parse(raw);
    return {
      coordinatesHud: p.coordinatesHud !== false,
      joinMessage: p.joinMessage !== false,
      showDimensionInHud: p.showDimensionInHud !== false,
      showInventorySummary: p.showInventorySummary !== false,
      showCompassInHud: p.showCompassInHud !== false
    };
  } catch { return { ...DEFAULTS }; }
}
function saveSettings(s) {
  const clean = {};
  for (const key of Object.keys(DEFAULTS)) clean[key] = Boolean(s[key]);
  world.setDynamicProperty(SETTINGS_KEY, JSON.stringify(clean));
}
function tell(player, message) {
  try { player.sendMessage(PREFIX + message); } catch { /* disconnected */ }
}
function dimensionName(player) { return String(player.dimension.id).replace("minecraft:", ""); }
function positionText(player) {
  const p = player.location;
  return Math.floor(p.x) + ", " + Math.floor(p.y) + ", " + Math.floor(p.z);
}
function compassDirection(player) {
  const yaw = ((player.getRotation().y % 360) + 360) % 360;
  const directions = ["S", "SW", "W", "NW", "N", "NE", "E", "SE"];
  return directions[Math.round(yaw / 45) % 8];
}
function distanceBetween(a, b) {
  const x = a.x - b.x, y = a.y - b.y, z = a.z - b.z;
  return Math.sqrt(x * x + y * y + z * z);
}
function getInventorySummary(player) {
  try {
    const container = player.getComponent("minecraft:inventory")?.container;
    if (!container) return { slotsUsed: 0, totalSlots: 0, itemTypes: 0, counts: [] };
    let slotsUsed = 0;
    const totals = new Map();
    for (let i = 0; i < container.size; i++) {
      const item = container.getItem(i);
      if (!item) continue;
      slotsUsed++;
      totals.set(item.typeId, (totals.get(item.typeId) || 0) + item.amount);
    }
    return { slotsUsed, totalSlots: container.size, itemTypes: totals.size,
      counts: [...totals.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8) };
  } catch { return { unavailable: true, slotsUsed: 0, totalSlots: 0, itemTypes: 0, counts: [] }; }
}
function inventorySummaryText(player) {
  const s = getInventorySummary(player);
  if (s.unavailable) return "Your inventory could not be inspected right now.";
  const lines = ["Occupied slots: " + s.slotsUsed + "/" + s.totalSlots,
    "Different item types: " + s.itemTypes, "", "Largest item totals:"];
  if (!s.counts.length) lines.push("Your inventory is empty.");
  for (const [id, amount] of s.counts) lines.push(id.replace("minecraft:", "").replaceAll("_", " ") + ": " + amount);
  lines.push("", "Read-only overview: no items have been moved or changed.");
  return lines.join("\n");
}
async function showPage(player, title, body, back) {
  try {
    const r = await new ActionFormData().title(title).body(body).button("Back").show(player);
    if (!r.canceled) await back(player);
  } catch { tell(player, "Could not open that page. Close other forms and try again."); }
}
async function showPlayerInfo(player) {
  await showPage(player, "Player Dashboard", [
    "Player: " + player.name, "Dimension: " + dimensionName(player),
    "Coordinates: " + positionText(player), "Facing: " + compassDirection(player), "Online players: " + world.getPlayers().length,
    "Rotation: " + Math.round(player.getRotation().x) + "° pitch, " + Math.round(player.getRotation().y) + "° yaw"
  ].join("\n"), showPlayerMenu);
}
async function showInventory(player, back) {
  await showPage(player, "Inventory Overview", inventorySummaryText(player), back);
}
async function showNearbyPlayers(player, back) {
  const here = player.location, dim = player.dimension.id;
  const nearby = world.getPlayers().filter(p => p.id !== player.id && p.dimension.id === dim)
    .map(p => ({ name: p.name, distance: distanceBetween(here, p.location), position: positionText(p) }))
    .filter(p => p.distance <= 64).sort((a, b) => a.distance - b.distance);
  const body = nearby.length
    ? nearby.map(p => p.name + " — " + Math.round(p.distance) + " blocks away\nXYZ: " + p.position).join("\n\n")
    : "No other players were found within 64 blocks in your current dimension.";
  await showPage(player, "Nearby Players", "Within 64 blocks · " + dimensionName(player) +
    "\nDistances are approximate straight-line distances.\n\n" + body, back);
}
async function showDeathCoordinates(player, back) {
  let death;
  try {
    const raw = player.getDynamicProperty(DEATH_KEY);
    if (typeof raw === "string") death = JSON.parse(raw);
  } catch { death = undefined; }
  const body = death
    ? "Last recorded death location\n\nDimension: " + death.dimension + "\nCoordinates: " +
      death.x + ", " + death.y + ", " + death.z + "\n\nMost recent death recorded by Elarumi QoL."
    : "No death location has been recorded yet.\n\nWhen you next die, Elarumi QoL will save the location on your player so you can view it after respawning.";
  await showPage(player, "Last Death Coordinates", body, back);
}
async function showWorldInfo(player) {
  await showPage(player, "World Information", [
    "Current dimension: " + dimensionName(player), "Players online: " + world.getPlayers().length,
    "World time: " + world.getTimeOfDay() + " ticks", "World day: " + world.getDay(), "",
    "Informational only. Elarumi QoL does not change time, weather, difficulty, game mode or world rules."
  ].join("\n"), showMainMenu);
}
async function showSettings(player) {
  const c = getSettings();
  try {
    const r = await new ModalFormData().title("Elarumi QoL Settings")
      .toggle("Coordinates HUD", { defaultValue: c.coordinatesHud })
      .toggle("Welcome message", { defaultValue: c.joinMessage })
      .toggle("Show dimension in HUD", { defaultValue: c.showDimensionInHud })
      .toggle("Show inventory summary option", { defaultValue: c.showInventorySummary })
      .toggle("Show compass direction in HUD", { defaultValue: c.showCompassInHud }).show(player);
    if (r.canceled || !r.formValues) return;
    const [coordinatesHud, joinMessage, showDimensionInHud, showInventorySummary, showCompassInHud] = r.formValues;
    saveSettings({ coordinatesHud, joinMessage, showDimensionInHud, showInventorySummary, showCompassInHud });
    tell(player, "Settings saved for this world.");
    await showMainMenu(player);
  } catch { tell(player, "Could not open settings. Close other forms and try again."); }
}

async function showPatchNotes(player, back = showMainMenu) {
  const notes = [
    "§aElarumi QoL · Patch Notes",
    "§7Current release: §f" + VERSION,
    "",
    "§e0.6.1 · Patch Notes Menu",
    "§f• Added this in-game Patch Notes page.",
    "• Open it from the main menu or use !elarumi updates.",
    "",
    "§e0.6.0 · Compass Utilities",
    "§f• Cardinal direction on the Player Dashboard.",
    "• Optional compass indicator in the HUD.",
    "• Compass and heading chat commands.",
    "",
    "§e0.5.0 · Menu Redesign",
    "§f• Player, Utilities, World, Settings and About sections.",
    "• Last Death Coordinates.",
    "",
    "§eEarlier releases",
    "§f0.4.x: command shortcuts, parser fixes and settings improvements.",
    "0.3.0: nearby player finder.",
    "0.2.0: inventory, player and world utilities.",
    "0.1.0: initial coordinates HUD and utility menu.",
    "",
    "§7Official downloads only: github.com/ItsElarumi/elarumi-qol/releases",
    "§7Verify SHA-256 and the build attestation before installing.",
    "",
    "§7Thanks for using Elarumi QoL."
  ].join("\n");
  await showPage(player, "Patch Notes", notes, back);
}

async function showAbout(player) {
  await showPage(player, "About Elarumi QoL",
    "Elarumi Studio · Project ES-001\nVersion " + VERSION +
    "\n\nA lightweight, vanilla-inspired Bedrock utility add-on.\n\nCommands: !elarumi, !qol, !menu\nSections: player, inventory, utilities, world, nearby, death, settings, about\n\nOFFICIAL DOWNLOADS ONLY: https://github.com/ItsElarumi/elarumi-qol/releases\nVerify the SHA-256 checksum and GitHub build attestation before installing.\n\nIndependent community project. Not affiliated with or endorsed by Mojang or Microsoft.",
    showMainMenu);
}
async function showPlayerMenu(player) {
  try {
    const r = await new ActionFormData().title("Player")
      .body("Your player information and read-only status tools.")
      .button("Player Dashboard").button("Inventory Overview")
      .button("Nearby Players").button("Last Death Coordinates")
      .button("Back to main menu").show(player);
    if (r.canceled) return;
    switch (r.selection) {
      case 0: await showPlayerInfo(player); break;
      case 1:
        if (getSettings().showInventorySummary) await showInventory(player, showPlayerMenu);
        else tell(player, "Inventory overview is disabled in settings.");
        break;
      case 2: await showNearbyPlayers(player, showPlayerMenu); break;
      case 3: await showDeathCoordinates(player, showPlayerMenu); break;
      default: await showMainMenu(player);
    }
  } catch { tell(player, "Could not open the Player section."); }
}
async function showUtilities(player) {
  try {
    const r = await new ActionFormData().title("Utilities")
      .body("Quick access to lightweight player tools.")
      .button("Send current coordinates to chat").button("Show compass direction")
      .button("Last Death Coordinates").button("Nearby Players").button("Inventory Overview")
      .button("Back to main menu").show(player);
    if (r.canceled) return;
    switch (r.selection) {
      case 0: tell(player, "XYZ: " + positionText(player) + " | Dimension: " + dimensionName(player)); break;
      case 1: tell(player, "Facing: " + compassDirection(player) + " (" + Math.round(player.getRotation().y) + "°)"); break;
      case 2: await showDeathCoordinates(player, showUtilities); break;
      case 3: await showNearbyPlayers(player, showUtilities); break;
      case 4:
        if (getSettings().showInventorySummary) await showInventory(player, showUtilities);
        else tell(player, "Inventory overview is disabled in settings.");
        break;
      default: await showMainMenu(player);
    }
  } catch { tell(player, "Could not open Utilities."); }
}
async function showMainMenu(player) {
  try {
    const r = await new ActionFormData().title("§aElarumi QoL")
      .body("§7ELARUMI STUDIO · ES-001\n§fVanilla-inspired tools for your world.\n\nChoose a section:")
      .button("Player\n§7Info · inventory · nearby · death")
      .button("Utilities\n§7Quick player tools")
      .button("World Information\n§7Dimension · time · online players")
      .button("Settings\n§7Personalise your experience")
      .button("About\n§7Version and project details")
      .button("Patch Notes\n§7Release history and updates").show(player);
    if (r.canceled) return;
    switch (r.selection) {
      case 0: await showPlayerMenu(player); break;
      case 1: await showUtilities(player); break;
      case 2: await showWorldInfo(player); break;
      case 3: await showSettings(player); break;
      case 4: await showAbout(player); break;
      case 5: await showPatchNotes(player); break;
    }
  } catch { tell(player, "The menu could not open. Close other forms and try again."); }
}

system.runInterval(() => {
  const s = getSettings();
  if (!s.coordinatesHud) return;
  for (const player of world.getPlayers()) {
    try {
      const parts = ["§aXYZ §f" + positionText(player)];
      if (s.showDimensionInHud) parts.push("§8| §a" + dimensionName(player));
      if (s.showCompassInHud) parts.push("§8| §b" + compassDirection(player));
      player.onScreenDisplay.setActionBar(parts.join(" "));
    } catch { /* player transitioning */ }
  }
}, 20);

world.afterEvents.entityDie.subscribe(event => {
  const dead = event.deadEntity;
  if (dead.typeId !== "minecraft:player") return;
  try {
    const p = dead.location;
    dead.setDynamicProperty(DEATH_KEY, JSON.stringify({
      dimension: dead.dimension.id.replace("minecraft:", ""),
      x: Math.floor(p.x), y: Math.floor(p.y), z: Math.floor(p.z)
    }));
  } catch { /* do not interfere with gameplay */ }
});

world.afterEvents.playerSpawn.subscribe(event => {
  if (!event.initialSpawn || !getSettings().joinMessage) return;
  system.runTimeout(() => tell(event.player, "Welcome! Type §e" + COMMAND + "§r to open your utility menu."), 40);
});

function showCommandHelp(player) {
  tell(player, "Commands: !elarumi, !qol or !menu opens the menu. Sections: player, inventory, utilities, world, nearby, death, compass, updates, settings, about. Use !elarumi help for this message.");
}
function runMenuCommand(player, input) {
  const parts = input.trim().toLowerCase().split(/\s+/);
  const root = parts[0], sub = parts[1] || "menu";
  if (!COMMAND_ALIASES.has(root)) return false;
  switch (sub) {
    case "menu": case "open": showMainMenu(player); break;
    case "help": showCommandHelp(player); break;
    case "player": case "info": showPlayerMenu(player); break;
    case "inventory": case "inv":
      if (getSettings().showInventorySummary) showInventory(player, showPlayerMenu);
      else tell(player, "Inventory overview is disabled in settings.");
      break;
    case "utilities": case "tools": showUtilities(player); break;
    case "world": showWorldInfo(player); break;
    case "nearby": case "players": showNearbyPlayers(player, showPlayerMenu); break;
    case "death": case "lastdeath": showDeathCoordinates(player, showMainMenu); break;
    case "compass": case "heading": tell(player, "Facing: " + compassDirection(player) + " (" + Math.round(player.getRotation().y) + "°)"); break;
    case "updates": case "patchnotes": case "changelog": showPatchNotes(player); break;
    case "settings": case "config": showSettings(player); break;
    case "about": showAbout(player); break;
    default: tell(player, "Unknown option: " + sub + ". Type !elarumi help for available commands.");
  }
  return true;
}
world.beforeEvents.chatSend.subscribe(event => {
  const message = event.message.trim();
  const root = message.split(/\s+/, 1)[0].toLowerCase();
  if (!COMMAND_ALIASES.has(root)) return;
  event.cancel = true;
  const player = event.sender;
  system.run(() => runMenuCommand(player, message));
});
