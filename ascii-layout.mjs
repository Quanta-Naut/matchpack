#!/usr/bin/env node

/**
 * ASCII art visualization of the layout
 * Run with: node ascii-layout.mjs
 */

import { LayoutPipelineSolver } from "./lib/solvers/LayoutPipelineSolver/LayoutPipelineSolver.js"

// Simplified problem with just RP2040 and its decoupling caps
const problem = {
  chipMap: {
    U3: {
      chipId: "U3",
      pins: Array.from({ length: 57 }, (_, i) => `U3.${i + 1}`),
      size: { x: 3, y: 8.4 },
      availableRotations: [0, 90, 180, 270],
    },
    C7: {
      chipId: "C7",
      pins: ["C7.1", "C7.2"],
      size: { x: 0.53, y: 1.06 },
      availableRotations: [0],
    },
    C8: {
      chipId: "C8",
      pins: ["C8.1", "C8.2"],
      size: { x: 0.53, y: 1.06 },
      availableRotations: [0],
    },
    C12: {
      chipId: "C12",
      pins: ["C12.1", "C12.2"],
      size: { x: 0.53, y: 1.06 },
      availableRotations: [0],
    },
    C13: {
      chipId: "C13",
      pins: ["C13.1", "C13.2"],
      size: { x: 0.53, y: 1.06 },
      availableRotations: [0],
    },
    C14: {
      chipId: "C14",
      pins: ["C14.1", "C14.2"],
      size: { x: 0.53, y: 1.06 },
      availableRotations: [0],
    },
    C15: {
      chipId: "C15",
      pins: ["C15.1", "C15.2"],
      size: { x: 0.53, y: 1.06 },
      availableRotations: [0],
    },
  },
  chipPinMap: {},
  netMap: {
    V3_3: { netId: "V3_3", isPositiveVoltageSource: true },
    GND: { netId: "GND", isGround: true },
  },
  pinStrongConnMap: {
    "U3.1-C12.1": true,
    "C12.1-U3.1": true,
    "U3.10-C14.1": true,
    "C14.1-U3.10": true,
    "U3.22-C8.1": true,
    "C8.1-U3.22": true,
    "U3.33-C13.1": true,
    "C13.1-U3.33": true,
    "U3.42-C15.1": true,
    "C15.1-U3.42": true,
  },
  netConnMap: {
    "U3.1-V3_3": true,
    "U3.10-V3_3": true,
    "U3.22-V3_3": true,
    "U3.33-V3_3": true,
    "U3.42-V3_3": true,
    "C12.1-V3_3": true,
    "C14.1-V3_3": true,
    "C8.1-V3_3": true,
    "C13.1-V3_3": true,
    "C15.1-V3_3": true,
    "C12.2-GND": true,
    "C14.2-GND": true,
    "C8.2-GND": true,
    "C13.2-GND": true,
    "C15.2-GND": true,
  },
  chipGap: 0.6,
  decouplingCapsGap: 0.2,
  partitionGap: 1.2,
}

// Add pin mappings (simplified)
for (const chipId of Object.keys(problem.chipMap)) {
  const chip = problem.chipMap[chipId]
  for (let i = 0; i < chip.pins.length; i++) {
    const pinId = chip.pins[i]
    problem.chipPinMap[pinId] = {
      pinId,
      offset: { x: 0, y: i * 0.2 - (chip.pins.length * 0.2) / 2 },
      side: "x-",
    }
  }
}

console.log("🎨 Generating ASCII Layout Visualization...\n")

const solver = new LayoutPipelineSolver(problem)
solver.solve()

if (solver.failed) {
  console.error("❌ Solver failed:", solver.error)
  process.exit(1)
}

const outputLayout = solver.getOutputLayout()

// Create ASCII grid
const scale = 2 // pixels per unit
const padding = 5

// Find bounds
let minX = Infinity,
  maxX = -Infinity,
  minY = Infinity,
  maxY = -Infinity

for (const [chipId, placement] of Object.entries(outputLayout.chipPlacements)) {
  const chip = problem.chipMap[chipId]
  const hw = chip.size.x / 2
  const hh = chip.size.y / 2
  minX = Math.min(minX, placement.x - hw)
  maxX = Math.max(maxX, placement.x + hw)
  minY = Math.min(minY, placement.y - hh)
  maxY = Math.max(maxY, placement.y + hh)
}

const width = Math.ceil((maxX - minX + padding * 2) * scale)
const height = Math.ceil((maxY - minY + padding * 2) * scale)

// Create grid
const grid = Array.from({ length: height }, () =>
  Array.from({ length: width }, () => " ")
)

// Draw components
const components = []
for (const [chipId, placement] of Object.entries(outputLayout.chipPlacements)) {
  const chip = problem.chipMap[chipId]
  const hw = chip.size.x / 2
  const hh = chip.size.y / 2

  const x1 = Math.floor((placement.x - hw - minX + padding) * scale)
  const x2 = Math.floor((placement.x + hw - minX + padding) * scale)
  const y1 = Math.floor((placement.y - hh - minY + padding) * scale)
  const y2 = Math.floor((placement.y + hh - minY + padding) * scale)

  const char = chipId.startsWith("C") ? "▪" : "█"
  const label = chipId.startsWith("C") ? "C" : "U"

  for (let y = Math.max(0, y1); y < Math.min(height, y2); y++) {
    for (let x = Math.max(0, x1); x < Math.min(width, x2); x++) {
      grid[y][x] = char
    }
  }

  // Add label
  const centerY = Math.floor((y1 + y2) / 2)
  const centerX = Math.floor((x1 + x2) / 2)
  if (centerY >= 0 && centerY < height && centerX >= 0 && centerX < width) {
    grid[centerY][centerX] = label
  }

  components.push({
    id: chipId,
    type: chipId.startsWith("C") ? "Capacitor" : "Chip",
    position: `(${placement.x.toFixed(1)}, ${placement.y.toFixed(1)})`,
  })
}

// Print grid
console.log("┌" + "─".repeat(width) + "┐")
for (const row of grid) {
  console.log("│" + row.join("") + "│")
}
console.log("└" + "─".repeat(width) + "┘")

console.log("\n📋 Legend:")
console.log("  █ / U = Main chip (RP2040)")
console.log("  ▪ / C = Decoupling capacitor")

console.log("\n📍 Component List:")
for (const comp of components) {
  console.log(`  ${comp.id.padEnd(5)} ${comp.type.padEnd(12)} @ ${comp.position}`)
}

console.log(
  "\n✨ The improved layout uses 'shortest_connection_along_outline' strategy"
)
console.log(
  "   for capacitors, creating a more organized linear arrangement!\n"
)
