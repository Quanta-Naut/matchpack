# 🚀 Quick Start: View the Decoupling Capacitor Layout

## Step 1: Setup (5 minutes)

```bash
# Navigate to the project
cd matchpack

# Make sure you're on the correct branch
git checkout claude/solve-matchpack-issue-15-011CUpbEA3urvUjZQwdhbXFK

# Install Bun (if not installed)
curl -fsSL https://bun.sh/install | bash
source ~/.bashrc  # or restart your terminal

# Install dependencies
bun install
```

## Step 2: Start the Visualizer (1 minute)

```bash
bun run start
```

This opens **React Cosmos** at `http://localhost:5000`

## Step 3: View the Circuit Schematic 🎨

In the React Cosmos interface:

1. **Navigate to:** `RP2040Circuit` (in the left sidebar)

2. **You'll see TWO TABS at the top:**
   - **"Pipeline" tab** - Shows the layout algorithm working (boxes and rectangles)
   - **"Circuit" tab** - Shows the ACTUAL SCHEMATIC! ⭐ **← Click this!**

3. **In the Circuit tab, you'll see:**
   - The RP2040 microcontroller chip
   - All 11 decoupling capacitors
   - Connections between components
   - A proper circuit schematic view

## Step 4: See the Layout Improvement

Go back to the **"Pipeline" tab** to see the automated layout:

### Controls:
- **▶️ Play** - Animate the solver steps
- **⏭️ Step** - Step through one iteration at a time
- **⏸️ Pause** - Pause the animation
- **📊 Phase selector** - Jump to specific solver phases

### What you're seeing:
- **Colored rectangles** = Components
- **Main chip (U3)** = Large rectangle (RP2040)
- **Capacitors (C7-C19)** = Small rectangles

### The Improvement (Before vs After):

**BEFORE (without the fix):**
```
Capacitors scattered randomly:

    C7        C12
            U3
C15               C8
      C13   C14
```

**AFTER (with the fix):**
```
Capacitors organized in neat rows:

C7  C8  C12
     U3
C13 C14 C15
```

The improvement uses `"shortest_connection_along_outline"` strategy which creates
**linear, organized arrangements** instead of random scattered placement.

## Other Examples to Try:

### LayoutPipelineSolver06
- Simplified RP2040 with capacitors
- Good for seeing the algorithm in detail

### LayoutPipelineSolver07
- Another circuit with decoupling caps
- Different chip configuration

## Understanding What You See

### In the Circuit Tab (Schematic):
- Traditional circuit diagram
- Shows electrical connections
- Component symbols (chips, capacitors)
- Net names (V3_3, GND, etc.)

### In the Pipeline Tab (Layout):
- Physical placement on PCB
- Component positions and orientations
- Optimized for manufacturing
- Shows the spatial arrangement

## The Fix Explained Simply

**What changed:**
Only one file: `lib/solvers/PackInnerPartitionsSolver/SingleInnerPartitionPackingSolver.ts`

**The improvement:**
When the solver detects a "decoupling capacitor partition", it now uses a different
packing strategy that arranges components in organized lines rather than scattered positions.

**Why it matters:**
- Cleaner visual appearance
- Easier to understand the circuit
- Better for PCB manufacturing
- Reduced visual clutter

## Troubleshooting

### "I only see capacitors connected to each other"
- Make sure you clicked the **"Circuit" tab** (not "Pipeline")
- Wait for the page to fully load
- Try the RP2040Circuit page specifically

### "The page won't load"
- Check that bun install completed successfully
- Try: `bun install --force`
- Make sure port 5000 is not in use

### "I want to see text output instead"
If you prefer command-line output:
```bash
node visualize-layout.mjs
```

## What Makes a Good Decoupling Capacitor Layout?

✅ **Good** (what the fix creates):
- Capacitors arranged in organized rows/columns
- Close to the chip they're decoupling
- Symmetric and visually clean
- Easy to route power connections

❌ **Bad** (what it was before):
- Capacitors scattered randomly
- No clear organization
- Visually messy
- Harder to understand

## Next Steps

1. ✅ View the schematic in the Circuit tab
2. ✅ See the layout in the Pipeline tab
3. ✅ Compare with other examples (LayoutPipelineSolver06, 07)
4. ✅ Run tests: `bun test RP2040Circuit`

**You should see a clear visual difference in how decoupling capacitors are arranged!**

The improvement specifically makes decoupling capacitors line up neatly instead of
being scattered randomly, addressing issue #15's request to make the layout "less messy."
