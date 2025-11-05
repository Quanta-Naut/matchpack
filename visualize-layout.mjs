#!/usr/bin/env node

/**
 * Simple visualization script to see the decoupling capacitor layout
 * Run with: node visualize-layout.mjs
 */

import { LayoutPipelineSolver } from "./lib/solvers/LayoutPipelineSolver/LayoutPipelineSolver.js"
import { getInputProblemFromCircuitJsonSchematic } from "./lib/testing/getInputProblemFromCircuitJsonSchematic.js"

// Import the RP2040 circuit example
const circuitJson = await import("./tests/assets/RP2040Circuit.tsx").then(
  (m) => m.getExampleCircuitJson()
)

console.log("🔧 Converting circuit to input problem...")
const problem = getInputProblemFromCircuitJsonSchematic(circuitJson, {
  useReadableIds: true,
})

console.log("\n📊 Circuit Statistics:")
console.log(`  - Total chips: ${Object.keys(problem.chipMap).length}`)
const capacitors = Object.keys(problem.chipMap).filter((id) =>
  id.startsWith("C")
)
console.log(`  - Capacitors: ${capacitors.length}`)
console.log(`  - Capacitor IDs: ${capacitors.join(", ")}`)

console.log("\n🚀 Running layout solver...")
const solver = new LayoutPipelineSolver(problem)
solver.solve()

if (solver.failed) {
  console.error("❌ Solver failed:", solver.error)
  process.exit(1)
}

console.log("✅ Layout solved successfully!\n")

// Get the output layout
const outputLayout = solver.getOutputLayout()

console.log("📍 Component Placements:")
console.log("=" .repeat(80))

// Group by component type
const chips = {}
const caps = {}

for (const [chipId, placement] of Object.entries(outputLayout.chipPlacements)) {
  const chip = problem.chipMap[chipId]
  const info = {
    position: `(${placement.x.toFixed(2)}, ${placement.y.toFixed(2)})`,
    rotation: `${placement.ccwRotationDegrees}°`,
    size: `${chip.size.x.toFixed(2)}×${chip.size.y.toFixed(2)}`,
  }

  if (chipId.startsWith("C")) {
    caps[chipId] = info
  } else {
    chips[chipId] = info
  }
}

// Display main chips
console.log("\n🔲 Main Components:")
for (const [id, info] of Object.entries(chips)) {
  console.log(
    `  ${id.padEnd(8)} @ ${info.position.padEnd(20)} rotated ${info.rotation.padEnd(5)} size ${info.size}`
  )
}

// Display capacitors
console.log("\n⚡ Decoupling Capacitors:")
for (const [id, info] of Object.entries(caps)) {
  console.log(
    `  ${id.padEnd(8)} @ ${info.position.padEnd(20)} rotated ${info.rotation.padEnd(5)} size ${info.size}`
  )
}

// Check for overlaps
const overlaps = solver.checkForOverlaps(outputLayout)
if (overlaps.length > 0) {
  console.log("\n⚠️  Overlaps detected:")
  for (const overlap of overlaps) {
    console.log(
      `  - ${overlap.chip1} ↔ ${overlap.chip2} (area: ${overlap.overlapArea.toFixed(4)})`
    )
  }
} else {
  console.log("\n✅ No overlaps detected!")
}

// Analyze decoupling cap groups
if (solver.identifyDecouplingCapsSolver) {
  const decapGroups =
    solver.identifyDecouplingCapsSolver.outputDecouplingCapGroups
  console.log(`\n🔌 Decoupling Capacitor Groups: ${decapGroups.length}`)
  for (const group of decapGroups) {
    console.log(`\n  Group: ${group.decouplingCapGroupId}`)
    console.log(`    Main Chip: ${group.mainChipId}`)
    console.log(`    Net Pair: ${group.netPair.join(" ↔ ")}`)
    console.log(`    Capacitors: ${group.decouplingCapChipIds.join(", ")}`)
  }
}

console.log("\n" + "=".repeat(80))
console.log("✨ Visualization complete!")
console.log(
  "\n💡 To see a graphical view, run: bun run start (opens React Cosmos)"
)
