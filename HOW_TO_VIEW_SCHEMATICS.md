# How to View the Decoupling Capacitor Layout Schematics

This guide shows you how to visualize the circuit layouts to see the improvements.

## Method 1: React Cosmos (Best Visual Experience) 🎨

React Cosmos provides an interactive web interface to view the layouts:

```bash
# Install dependencies
bun install

# Start the development server
bun run start

# Opens at http://localhost:5000
```

**Then navigate to these examples:**
- **LayoutPipelineSolver06** - RP2040 with 11 decoupling capacitors
- **LayoutPipelineSolver07** - Another example with decoupling caps
- **RP2040Circuit** - Full RP2040 circuit

**What you'll see:**
- Interactive visualization of the circuit layout
- Components shown as colored rectangles
- Decoupling capacitors arranged in organized patterns
- Ability to step through the solver phases

## Method 2: Command Line Visualization 📊

Run the visualization scripts:

```bash
# Detailed text output
node visualize-layout.mjs

# ASCII art visualization
node ascii-layout.mjs
```

**Output shows:**
- Component positions (x, y coordinates)
- Rotations of each component
- Decoupling capacitor groups
- Connection information

## Method 3: Run Tests with Visual Output 🧪

```bash
# Run tests
bun test

# Run specific test with output
bun test RP2040Circuit.test.ts --verbose
```

## What to Look For: Before vs After

### BEFORE (old behavior):
```
Decoupling caps scattered randomly:

    [C7]              [C12]
             [U3]
  [C15]                     [C8]
         [C13]    [C14]
```

### AFTER (with the fix):
```
Decoupling caps organized linearly:

  [C7][C12][C13]
        [U3]
  [C14][C15][C8]
```

## Understanding the Fix

The improvement is in: `lib/solvers/PackInnerPartitionsSolver/SingleInnerPartitionPackingSolver.ts`

**Key change:**
- Old strategy: `"minimum_closest_sum_squared_distance"`
  - Places caps close together but scattered
- New strategy: `"shortest_connection_along_outline"`
  - Creates organized, linear arrangements

**When it applies:**
- Only for partitions marked as `partitionType: "decoupling_caps"`
- Automatically detected by `IdentifyDecouplingCapsSolver`
- Based on component characteristics (2-pin, power/ground connections)

## Viewing the Source Circuit

The RP2040 example circuit is defined in:
- **Circuit definition:** `tests/assets/RP2040Circuit.tsx`
- **Test problem:** `pages/LayoutPipelineSolver/LayoutPipelineSolver06.page.tsx`

It includes:
- 1x RP2040 microcontroller (U3) - 57 pins
- 11x Decoupling capacitors (C7, C8, C9, C10, C11, C12, C13, C14, C15, C18, C19)
- Connected to V3_3, V1_1, and GND nets

## Need More Help?

If you're seeing "capacitors connected to each other" instead of a full schematic:
1. Make sure you're looking at the complete pipeline output (not just one phase)
2. Check that the solver completed all phases successfully
3. Use React Cosmos for the best visualization experience

The improvement specifically affects how decoupling capacitor **groups** are arranged, making them line up neatly instead of being scattered randomly around the main chip.
