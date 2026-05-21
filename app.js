/**
 * AuraFit AI - Master JavaScript Application Logic
 * Integrates onboarding profile persistence, bio-algorithmic equations, 
 * canvas trend graphing, an interactive exercise segment timer, a dynamic meal/workout planner,
 * and a localized conversational AI Sports Science Coach with Web Audio API sound synthesis.
 */

// Sound state management
let soundMuted = false;

// Global Fitness Profile Data object
let fitnessData = {
    name: "",
    age: "",
    gender: "",
    units: "metric", // "metric" or "imperial"
    weight: "", // stored in kg
    height: "", // stored in cm
    activity: "", // multiplier index
    goal: "",
    diet: "balanced",
    loggedCalories: 0,
    loggedWater: 0,
    loggedMacros: { p: 0, c: 0, f: 0 },
    weightHistory: [], // array of { date: string, val: number }
    lastUpdateDate: ""
};

// Exercise Database mapped by Goal
const exerciseDatabase = {
    fat_loss: {
        A: [
            { name: "Jumping Jacks (Warmup)", duration: 40, rest: 15, sets: 3, repText: "40 sec duration", muscles: "Full Body Cardio", tip: "Keep a steady pacing, stay light on your toes." },
            { name: "Bodyweight Goblet Squats", duration: 45, rest: 15, sets: 3, repText: "15 reps / Set", muscles: "Quads, Glutes", tip: "Drive your knees outward and keep your chest vertical." },
            { name: "Incline Push-Ups", duration: 45, rest: 20, sets: 3, repText: "12-15 reps / Set", muscles: "Chest, Triceps, Core", tip: "Maintain a straight plank posture from heel to shoulder." },
            { name: "Mountain Climbers", duration: 30, rest: 15, sets: 3, repText: "30 sec sprints", muscles: "Abs, Shoulders", tip: "Pump your knees quickly without shifting your hips up." },
            { name: "Plank Hold", duration: 50, rest: 25, sets: 3, repText: "50 sec hold", muscles: "Transverse Abdominis", tip: "Squeeze your glutes and press through your forearms." }
        ],
        B: [
            { name: "High Knees (Warmup)", duration: 40, rest: 15, sets: 3, repText: "40 sec duration", muscles: "Full Body Cardio", tip: "Drive knees up to hip height; pump arms dynamically." },
            { name: "Dumbbell Romanian Deadlifts", duration: 45, rest: 15, sets: 3, repText: "12 reps (medium weight)", muscles: "Hamstrings, Glutes", tip: "Hinge at the hips, keeping the back straight." },
            { name: "Dumbbell Overhead Shoulder Press", duration: 45, rest: 20, sets: 3, repText: "12 reps / Set", muscles: "Shoulders, Triceps", tip: "Press straight up, tucking ribs down to avoid arching back." },
            { name: "Bicycle Crunches", duration: 40, rest: 15, sets: 3, repText: "20 slow reps", muscles: "Obliques, Rectus Abdominis", tip: "Bring shoulder to knee rather than elbow." },
            { name: "Burpees (Metabolic Finisher)", duration: 30, rest: 30, sets: 3, repText: "30 sec burst", muscles: "Full Body, Cardio", tip: "Perform with full range of motion. Drop chest to floor." }
        ],
        C: [
            { name: "Jump Rope Skips (Warmup)", duration: 45, rest: 15, sets: 3, repText: "45 sec duration", muscles: "Calves, Cardio", tip: "Stay on the balls of your feet, small wrist circles." },
            { name: "Reverse Lunges", duration: 45, rest: 15, sets: 3, repText: "10 per leg / Set", muscles: "Quads, Hamstrings", tip: "Step back far enough to create 90 degree leg angles." },
            { name: "Dumbbell Bent-Over Rows", duration: 45, rest: 20, sets: 3, repText: "12 reps / Set", muscles: "Lats, Rhomboids, Rear Delts", tip: "Pull elbows up toward your hips, squeeze shoulder blades." },
            { name: "Russian Twists", duration: 30, rest: 15, sets: 3, repText: "30 sec duration", muscles: "Core, Obliques", tip: "Sit slightly back, feet elevated if possible, touch hands to floor." },
            { name: "Bodyweight Plank-to-Pushup", duration: 40, rest: 20, sets: 3, repText: "10 reps total", muscles: "Triceps, Shoulders, Core", tip: "Minimize hip sway when moving between plank and pushup positions." }
        ]
    },
    muscle_gain: {
        A: [
            { name: "Dumbbell Goblet Squats", duration: 50, rest: 60, sets: 4, repText: "10 heavy reps", muscles: "Quads, Glutes", tip: "Lower slowly (3s), explode upward." },
            { name: "Dumbbell Flat Bench Press", duration: 50, rest: 60, sets: 4, repText: "10-12 reps", muscles: "Chest, Front Delts, Triceps", tip: "Retract scapulae and press flat against the bench." },
            { name: "Dumbbell Romanian Deadlifts", duration: 50, rest: 60, sets: 4, repText: "10 reps / Set", muscles: "Hamstrings, Lower Back, Glutes", tip: "Focus on pushing hips back, feel stretch in hamstrings." },
            { name: "Lat Pulldown or Pullups", duration: 50, rest: 60, sets: 3, repText: "8-10 control reps", muscles: "Upper Back, Lats, Biceps", tip: "Drive elbows down to the floor, puff chest out." },
            { name: "Hanging Knee Raises", duration: 40, rest: 45, sets: 3, repText: "12-15 reps", muscles: "Lower Abs, Grip Strength", tip: "Control the eccentric lowering, do not swing legs." }
        ],
        B: [
            { name: "Barbell Back Squats (or Heavy Goblet)", duration: 50, rest: 75, sets: 4, repText: "8-10 reps", muscles: "Lower Body Quad Focus", tip: "Go below parallel, push through midfoot." },
            { name: "Standing Dumbbell Shoulder Overhead Press", duration: 50, rest: 60, sets: 4, repText: "8-10 reps", muscles: "Shoulders, Upper Chest", tip: "Squeeze glutes and abs to protect lumbar spine." },
            { name: "Seated Cable Row (or Dumbbell Row)", duration: 50, rest: 60, sets: 4, repText: "10 reps", muscles: "Mid-back, Biceps", tip: "Keep torso upright, row to belly button." },
            { name: "Dumbbell Bicep Hammer Curls", duration: 40, rest: 45, sets: 3, repText: "12 reps per arm", muscles: "Biceps, Brachioradialis", tip: "Keep elbows pinned to sides, avoid swing." },
            { name: "Dumbbell Overhead Tricep Extensions", duration: 40, rest: 45, sets: 3, repText: "12 reps", muscles: "Triceps Long Head", tip: "Keep elbows pointing forward, full stretch at bottom." }
        ],
        C: [
            { name: "Barbell Romanian Deadlifts", duration: 55, rest: 90, sets: 4, repText: "8 heavy reps", muscles: "Posterior Chain, Glutes", tip: "Keep bar tight to thighs, back flat, brace core." },
            { name: "Incline Dumbbell Chest Press", duration: 50, rest: 60, sets: 4, repText: "10 reps / Set", muscles: "Upper Clavicular Chest", tip: "Press up in a slight arc, 30 degree bench angle." },
            { name: "Assisted Pullups (or Chin-Ups)", duration: 45, rest: 60, sets: 3, repText: "8-10 control reps", muscles: "Lats, Biceps", tip: "Aim to pull chin completely clear above bar." },
            { name: "Dumbbell Lateral Shoulder Raises", duration: 40, rest: 45, sets: 3, repText: "15 moderate reps", muscles: "Lateral Deltoids", tip: "Lead with elbows, pour the 'water pitchers' at the top." },
            { name: "Abdominal Wheel Rollouts (or Plank Tap)", duration: 45, rest: 45, sets: 3, repText: "10 control reps", muscles: "Core stability, Lats", tip: "Maintain posterior pelvic tilt (flat back) throughout." }
        ]
    },
    endurance: {
        A: [
            { name: "Shadow Boxing (Warmup)", duration: 60, rest: 15, sets: 3, repText: "1 min steady flow", muscles: "Shoulders, Core, Cardio", tip: "Maintain light footwork, crisp punches." },
            { name: "Air Squats with Calf Raise", duration: 50, rest: 15, sets: 3, repText: "25 reps / Set", muscles: "Quads, Calves", tip: "Explode up onto toes, deep breathing rhythm." },
            { name: "Pushup Shoulder Taps", duration: 45, rest: 20, sets: 3, repText: "15 reps / Set", muscles: "Chest, Shoulders, Core", tip: "Minimize hip rolling when tapping opposite shoulder." },
            { name: "Skater Hops", duration: 40, rest: 15, sets: 3, repText: "40 sec steady leaps", muscles: "Glute Medius, Lateral Power", tip: "Absorb impact softly, land on a bent knee." },
            { name: "Bird-Dog Isometric Holds", duration: 45, rest: 15, sets: 3, repText: "10 alternate holds", muscles: "Spinal Erectors, Glutes, Abs", tip: "Lengthen body from fingertip to heel, squeeze." }
        ],
        B: [
            { name: "High-Knee Sprints", duration: 30, rest: 15, sets: 4, repText: "30 sec sprint", muscles: "Cardio, Aerobic Ceiling", tip: "Maximum leg frequency, land on balls of feet." },
            { name: "Alternating Reverse Lunges", duration: 50, rest: 15, sets: 3, repText: "20 total reps", muscles: "Lower Body Endurace", tip: "Keep hips square and chest proud, step cleanly." },
            { name: "Dumbbell Renegade Rows", duration: 45, rest: 30, sets: 3, repText: "12 rows / Set", muscles: "Upper Back, Core Stabilizers", tip: "Feet wide for balance, pull dumbell up into waist." },
            { name: "Deadbugs (Slow)", duration: 45, rest: 15, sets: 3, repText: "16 reps / Set", muscles: "Deep Transverse Core", tip: "Press lower back flat into the ground, do not arch." },
            { name: "Jumping Rope (High Speed)", duration: 60, rest: 20, sets: 3, repText: "1 min sustained", muscles: "Calves, Cardio, Agility", tip: "Keep jump heights low, breathe through your nose." }
        ],
        C: [
            { name: "Light Jog-in-Place (Warmup)", duration: 60, rest: 10, sets: 3, repText: "1 min sustained", muscles: "Calves, Cardio", tip: "Loose arms, relaxed shoulder posture." },
            { name: "Kettlebell (or Dumbbell) Swings", duration: 45, rest: 20, sets: 4, repText: "20 reps / Set", muscles: "Glutes, Hamstrings, Core", tip: "Snap hips forward dynamically, do not pull with shoulders." },
            { name: "Walking Plank (Left/Right)", duration: 40, rest: 20, sets: 3, repText: "40 sec total", muscles: "Shoulders, Triceps, Abs", tip: "Walk horizontally in pushup position back and forth." },
            { name: "Tuck Crunches", duration: 40, rest: 15, sets: 3, repText: "15 reps / Set", muscles: "Rectus Abdominis", tip: "Bring chest and knees together at same point, control down." },
            { name: "Burpees over Cushion (Finisher)", duration: 30, rest: 30, sets: 3, repText: "30 sec burst", muscles: "Aerobic Capacity, Cardio", tip: "Jump laterally over an obstacle to add side mobility." }
        ]
    },
    maintenance: {
        A: [
            { name: "Cat-Cow Stretch (Warmup)", duration: 45, rest: 10, sets: 2, repText: "45 sec control flow", muscles: "Spine Flexion / Extension", tip: "Breathe in on cow, breathe out completely on cat." },
            { name: "Bodyweight Squats", duration: 45, rest: 30, sets: 3, repText: "12-15 clean reps", muscles: "Quads, Glutes", tip: "Focus on joint comfort and knee alignment." },
            { name: "Standard Push-Ups (or Knees)", duration: 45, rest: 30, sets: 3, repText: "10-12 control reps", muscles: "Chest, Shoulders, Triceps", tip: "Stop if shoulders fatigue. Quality over quantity." },
            { name: "Supermans (Prone)", duration: 40, rest: 20, sets: 3, repText: "12 slow lifts", muscles: "Lower Back, Spinal Erectors", tip: "Lift chest and thighs off floor, hold for 1 sec." },
            { name: "Plank Hold", duration: 45, rest: 30, sets: 3, repText: "45 sec control", muscles: "Core stabilization", tip: "Ensure neutral neck, gaze down at hands." }
        ],
        B: [
            { name: "Spiderman Lunge Stretch (Warmup)", duration: 50, rest: 10, sets: 2, repText: "6 Alternate steps", muscles: "Hip Flexors, Thoracic Rotation", tip: "Step outside hand, reach matching arm up to ceiling." },
            { name: "Dumbbell Deadlifts (Light)", duration: 45, rest: 30, sets: 3, repText: "12 safe hinge reps", muscles: "Glutes, Lower Back", tip: "Maintain natural spinal curvature throughout movement." },
            { name: "Single Arm Dumbbell Row", duration: 45, rest: 30, sets: 3, repText: "10 per arm / Set", muscles: "Rhomboids, Lats", tip: "Support knee and hand on chair/bench." },
            { name: "Bird-Dog Holds", duration: 45, rest: 20, sets: 3, repText: "12 control reps", muscles: "Multifidus Core stabilizers", tip: "Reach long, do not raise leg too high (keep level)." },
            { name: "Glute Bridges (Glute Squeezes)", duration: 40, rest: 20, sets: 3, repText: "15 reps / Set", muscles: "Gluteus Maximus", tip: "Drive heels into ground, squeeze glutes at the top." }
        ],
        C: [
            { name: "World's Greatest Stretch", duration: 60, rest: 10, sets: 2, repText: "1 min slow stretch", muscles: "Mobility, Ankles, Spine", tip: "Do not rush. Take long, deep breaths in deep stretches." },
            { name: "Static Side Plank", duration: 30, rest: 20, sets: 3, repText: "30 sec per side", muscles: "Obliques, Quadratus Lumborum", tip: "Keep shoulder directly above elbow, lift hips high." },
            { name: "Dumbbell Hammer Curls to Shoulder Press", duration: 45, rest: 40, sets: 3, repText: "10 clean reps", muscles: "Biceps, Shoulders", tip: "Combine hammer curl into safe overhead press." },
            { name: "Kneeling Plank Reach", duration: 40, rest: 20, sets: 3, repText: "12 slow reaches", muscles: "Antitransference Core", tip: "Extend one arm straight out while in knee plank, hold 2s." },
            { name: "Wall Squat Sit (Hold)", duration: 40, rest: 30, sets: 3, repText: "40 sec wall hold", muscles: "Quads isometric strength", tip: "Maintain 90 degree bends in hips and knees." }
        ]
    }
};

// Diet Recipe Database
const dietDatabase = {
    balanced: [
        { label: "breakfast", name: "High-Fiber Berry Oatmeal", desc: "1 cup rolled oats, cooked with almond milk. Stir in 1 scoop vanilla whey, top with 50g fresh blueberries & 10g crushed almonds.", kcal: 410 },
        { label: "lunch", name: "Lemon-Herb Chicken Wrap", desc: "150g grilled chicken breast, 1 high-fiber whole wheat tortilla, sliced cucumber, shredded spinach, and 1 tbsp light Greek yogurt tzatziki.", kcal: 520 },
        { label: "dinner", name: "Glazed Ginger Salmon", desc: "140g salmon fillet baked with light soy and ginger glaze. Serve with 120g jasmine rice and a large cup of steam-sauteed broccoli.", kcal: 630 },
        { label: "snack", name: "Cottage Cheese & Honey Apple", desc: "150g organic low-fat cottage cheese topped with 1 sliced honeycrisp apple and 1 tsp honey.", kcal: 260 }
    ],
    high_protein: [
        { label: "breakfast", name: "Egg White Veggie Omelette", desc: "4 large egg whites + 1 whole egg scrambled with cherry tomatoes, baby spinach, and 30g feta cheese. 1 slice whole wheat toast.", kcal: 380 },
        { label: "lunch", name: "Beef & Quinoa Harvest Bowl", desc: "150g extra-lean ground beef cooked in taco spices, 130g fluffy quinoa, 50g black beans, 1/4 avocado, and fresh garden salsa.", kcal: 620 },
        { label: "dinner", name: "Garlic Butter Chicken Thighs", desc: "160g skinless chicken thighs baked in micro-butter garlic sauce, 150g roasted rosemary sweet potato wedges, and roasted asparagus.", kcal: 670 },
        { label: "snack", name: "Protein Whey & Peanut Shake", desc: "1.5 scoops whey isolate powder, 250ml soy milk, 15g natural peanut butter, and half a frozen banana blended.", kcal: 420 }
    ],
    vegetarian: [
        { label: "breakfast", name: "Almond Butter Banana Toast", desc: "2 slices toasted sprouted grain bread, 1.5 tbsp almond butter, 1 sliced medium banana, sprinkled with chia seeds.", kcal: 430 },
        { label: "lunch", name: "Lentil & Sweet Potato Curry", desc: "1 bowl thick red lentil coconut curry cooked with spinach, ginger, and sweet potato cubes. Serve with half a slice of warm garlic naan.", kcal: 550 },
        { label: "dinner", name: "Crispy Sesame Tofu Skillet", desc: "160g firm tofu cubes pan-seared with low-sodium tamari, sesame oil, snap peas, and bell peppers over 120g brown rice.", kcal: 580 },
        { label: "snack", name: "Greek Yogurt, Fruit & Granola", desc: "170g plain nonfat Greek yogurt, 1 tsp organic maple syrup, topped with sliced strawberries and 15g hemp granola.", kcal: 240 }
    ],
    vegan: [
        { label: "breakfast", name: "Tofu Scramble & Avocado Toast", desc: "150g firm tofu scrambled with turmeric, nutritional yeast, and onions. 1 slice sourdough toast topped with 1/2 mashed avocado.", kcal: 410 },
        { label: "lunch", name: "Zesty Chickpea Quinoa Salad", desc: "1 cup drained chickpeas, 1 cup cooked quinoa, diced red bell pepper, green parsley, dressed with fresh lemon juice and olive oil.", kcal: 540 },
        { label: "dinner", name: "High-Protein Lentil Bolognese", desc: "1.5 cups red lentil tomato bolognese sauce poured over 100g high-protein chickpea penne pasta, garnished with nutritional yeast.", kcal: 640 },
        { label: "snack", name: "Hummus Dip & Seed Crackers", desc: "4 tbsp garlic hummus served with raw cucumber slices, baby carrots, and 8 whole grain flaxseed crackers.", kcal: 230 }
    ],
    keto: [
        { label: "breakfast", name: "Keto Bacon & Egg Scramble", desc: "3 large eggs scrambled in grass-fed butter, with 2 slices sugar-free crispy bacon, topped with 30g cheddar cheese.", kcal: 510 },
        { label: "lunch", name: "Elite Chicken Caesar Salad", desc: "160g sliced warm chicken thigh meat, large bed of romaine lettuce, 30g parmesan shavings, dressed with 2 tbsp heavy Caesar dressing.", kcal: 590 },
        { label: "dinner", name: "Ribeye Butter Steak & Asparagus", desc: "180g grass-fed ribeye steak pan-seared in garlic herb butter. Serve with asparagus spears sautéed in bacon drippings.", kcal: 780 },
        { label: "snack", name: "Macadamia Nuts & Celery Cream", desc: "30g premium raw macadamia nuts and 2 celery stalks filled with 2 tbsp high-fat organic cream cheese.", kcal: 290 }
    ]
};

// Web Audio API Sound Synthesizer Engine
function playSynthSound(type) {
    if (soundMuted) return;
    try {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        const ctx = new AudioContext();
        
        if (type === 'bubble') {
            // Water gulp bubble sound
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(150, ctx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(600, ctx.currentTime + 0.3);
            gain.gain.setValueAtTime(0.08, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start();
            osc.stop(ctx.currentTime + 0.35);
        } else if (type === 'beep') {
            // Timer countdown tick
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(800, ctx.currentTime);
            gain.gain.setValueAtTime(0.03, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start();
            osc.stop(ctx.currentTime + 0.1);
        } else if (type === 'bell') {
            // High pitch transition success bell
            const osc1 = ctx.createOscillator();
            const osc2 = ctx.createOscillator();
            const gain = ctx.createGain();
            osc1.type = 'sine';
            osc1.frequency.setValueAtTime(523.25, ctx.currentTime); // C5
            osc2.type = 'sine';
            osc2.frequency.setValueAtTime(783.99, ctx.currentTime); // G5
            gain.gain.setValueAtTime(0.12, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.0);
            osc1.connect(gain);
            osc2.connect(gain);
            gain.connect(ctx.destination);
            osc1.start();
            osc2.start();
            osc1.stop(ctx.currentTime + 1.1);
            osc2.stop(ctx.currentTime + 1.1);
        } else if (type === 'click') {
            // Micro crisp click feedback
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(1000, ctx.currentTime);
            gain.gain.setValueAtTime(0.02, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.04);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start();
            osc.stop(ctx.currentTime + 0.05);
        }
    } catch (e) {
        console.warn("Web Audio API is not supported or needs user gesture authorization.", e);
    }
}

// Initialize Application On Load
document.addEventListener("DOMContentLoaded", () => {
    loadProfileFromStorage();
    setupEventListeners();
});

// Load persistent data from localStorage
function loadProfileFromStorage() {
    const stored = localStorage.getItem("aurafit_data");
    if (stored) {
        try {
            fitnessData = JSON.parse(stored);
            
            // Check if date has changed to reset daily trackers
            const today = new Date().toLocaleDateString();
            if (fitnessData.lastUpdateDate !== today) {
                fitnessData.loggedCalories = 0;
                fitnessData.loggedWater = 0;
                fitnessData.loggedMacros = { p: 0, c: 0, f: 0 };
                fitnessData.lastUpdateDate = today;
                saveProfileToStorage();
            }
            
            // Prefill onboarding form
            prefillForm();
            
            // Update Dashboard and display
            updateDashboard();
            toggleViews(true);
        } catch (e) {
            console.error("Error reading localStorage, creating fresh dataset", e);
            prefillForm();
            showOnboarding();
        }
    } else {
        prefillForm();
        showOnboarding();
    }
}

// Prefill form inputs if data exists
function prefillForm() {
    document.getElementById("user-name").value = fitnessData.name || "";
    document.getElementById("user-age").value = fitnessData.age || "";
    document.getElementById("user-gender").value = fitnessData.gender || "";
    
    if (fitnessData.units === "imperial") {
        document.getElementById("unit-imperial").checked = true;
        document.getElementById("weight-label").textContent = "Weight (lbs)";
        document.getElementById("height-label").textContent = "Height (in)";
        
        // Convert stored metric to imperial values for display
        const displayWeight = fitnessData.weight ? Math.round(fitnessData.weight * 2.20462) : "";
        const displayHeight = fitnessData.height ? Math.round(fitnessData.height / 2.54) : "";
        document.getElementById("user-weight").value = displayWeight;
        document.getElementById("user-height").value = displayHeight;
    } else {
        document.getElementById("unit-metric").checked = true;
        document.getElementById("weight-label").textContent = "Weight (kg)";
        document.getElementById("height-label").textContent = "Height (cm)";
        document.getElementById("user-weight").value = fitnessData.weight || "";
        document.getElementById("user-height").value = fitnessData.height || "";
    }
    
    document.getElementById("user-activity").value = fitnessData.activity || "";
    document.getElementById("user-goal").value = fitnessData.goal || "";
    document.getElementById("user-diet").value = fitnessData.diet || "balanced";
}

// Save profile to localStorage
function saveProfileToStorage() {
    localStorage.setItem("aurafit_data", JSON.stringify(fitnessData));
}

// Toggle between Onboarding form and Dashboard screen
function toggleViews(showDashboard) {
    const onboarding = document.getElementById("onboarding-view");
    const dashboard = document.getElementById("dashboard-view");
    const editBtn = document.getElementById("reset-profile-btn");
    const clearBtn = document.getElementById("clear-all-data-btn");
    
    if (showDashboard) {
        onboarding.classList.add("hide");
        onboarding.classList.remove("active");
        dashboard.classList.remove("hide");
        dashboard.classList.add("active");
        editBtn.classList.remove("hide");
        clearBtn.classList.remove("hide");
        
        // Render Canvas trend chart
        setTimeout(() => {
            drawProgressChart();
        }, 100);
    } else {
        dashboard.classList.add("hide");
        dashboard.classList.remove("active");
        onboarding.classList.remove("hide");
        onboarding.classList.add("active");
        editBtn.classList.add("hide");
        
        // Show clear button on onboarding if we have saved data in localStorage
        if (localStorage.getItem("aurafit_data")) {
            clearBtn.classList.remove("hide");
        } else {
            clearBtn.classList.add("hide");
        }
    }
}

function showOnboarding() {
    toggleViews(false);
}

// Setup Event Handlers
function setupEventListeners() {
    // Logo Click triggers navigation or simple audio-click
    document.getElementById("logo-button").addEventListener("click", () => {
        playSynthSound('click');
    });

    // Sound toggle
    const soundBtn = document.getElementById("sound-toggle");
    const soundOn = document.getElementById("sound-on-icon");
    const soundOff = document.getElementById("sound-off-icon");
    soundBtn.addEventListener("click", () => {
        soundMuted = !soundMuted;
        if (soundMuted) {
            soundOn.classList.add("hide");
            soundOff.classList.remove("hide");
        } else {
            soundOn.classList.remove("hide");
            soundOff.classList.add("hide");
            playSynthSound('click');
        }
    });

    // Metric / Imperial unit selectors
    document.getElementById("unit-metric").addEventListener("change", () => {
        document.getElementById("weight-label").textContent = "Weight (kg)";
        document.getElementById("height-label").textContent = "Height (cm)";
        playSynthSound('click');
    });
    
    document.getElementById("unit-imperial").addEventListener("change", () => {
        document.getElementById("weight-label").textContent = "Weight (lbs)";
        document.getElementById("height-label").textContent = "Height (in)";
        playSynthSound('click');
    });

    // Onboarding Form Submit
    document.getElementById("onboarding-form").addEventListener("submit", (e) => {
        e.preventDefault();
        playSynthSound('bell');
        
        const nameVal = document.getElementById("user-name").value;
        const ageVal = parseInt(document.getElementById("user-age").value);
        const genderVal = document.getElementById("user-gender").value;
        const unitVal = document.querySelector('input[name="units"]:checked').value;
        const weightInput = parseFloat(document.getElementById("user-weight").value);
        const heightInput = parseFloat(document.getElementById("user-height").value);
        const activityVal = parseFloat(document.getElementById("user-activity").value);
        const goalVal = document.getElementById("user-goal").value;
        const dietVal = document.getElementById("user-diet").value;
        
        // Convert to absolute metric values internally (kg and cm)
        let weightKg = weightInput;
        let heightCm = heightInput;
        if (unitVal === "imperial") {
            weightKg = weightInput * 0.453592; // lbs to kg
            heightCm = heightInput * 2.54; // inches to cm
        }
        
        fitnessData.name = nameVal;
        fitnessData.age = ageVal;
        fitnessData.gender = genderVal;
        fitnessData.units = unitVal;
        fitnessData.weight = Math.round(weightKg * 10) / 10;
        fitnessData.height = Math.round(heightCm * 10) / 10;
        fitnessData.activity = activityVal;
        fitnessData.goal = goalVal;
        fitnessData.diet = dietVal;
        
        // Initialize weight logs if brand new
        const today = new Date().toLocaleDateString();
        fitnessData.lastUpdateDate = today;
        if (fitnessData.weightHistory.length === 0) {
            const displayW = unitVal === "imperial" ? weightInput : weightKg;
            fitnessData.weightHistory.push({ date: today.substring(0, 5), val: parseFloat(displayW.toFixed(1)) });
        }
        
        saveProfileToStorage();
        updateDashboard();
        
        // Synthesize Initial Coach Message referencing the brand new setup parameters
        const greeting = `I have received your profile, ${fitnessData.name}! BMI computed at **${calculateBMI().toFixed(1)}**, and your base metabolism calls for **${calculateTargetCalories()} kcal** to achieve your **${getFriendlyGoalName()}** goals. Let's do this!`;
        addCoachMessage(greeting);
        
        toggleViews(true);
    });

    // Reset / Edit profile button
    document.getElementById("reset-profile-btn").addEventListener("click", () => {
        playSynthSound('click');
        prefillForm();
        toggleViews(false);
    });

    // Clear all data button
    document.getElementById("clear-all-data-btn").addEventListener("click", () => {
        if (confirm("Are you sure you want to clear all your profile and fitness metrics? This will wipe your progress permanently.")) {
            playSynthSound('bell');
            localStorage.removeItem("aurafit_data");
            
            // Reset global fitnessData structure
            fitnessData = {
                name: "",
                age: "",
                gender: "",
                units: "metric",
                weight: "",
                height: "",
                activity: "",
                goal: "",
                diet: "balanced",
                loggedCalories: 0,
                loggedWater: 0,
                loggedMacros: { p: 0, c: 0, f: 0 },
                weightHistory: [],
                lastUpdateDate: ""
            };
            
            // Empty all form fields
            prefillForm();
            
            // Switch to onboarding screen
            toggleViews(false);
            
            // Also reset AI Coach Chat to original welcome message
            const chatBox = document.getElementById("chat-history-box");
            if (chatBox) {
                chatBox.innerHTML = `
                    <div class="chat-message coach-message animate-slide-up">
                        <div class="msg-content">
                            Hello, athlete! I am <strong>Aura</strong>. I have formulated your personal biometric report. What parts of our workout or meal program would you like to review or fine-tune today?
                        </div>
                        <span class="msg-timestamp">Just Now</span>
                    </div>
                `;
            }
        }
    });

    // Quick Add Calories buttons
    document.querySelectorAll(".small-add-btn").forEach(btn => {
        btn.addEventListener("click", (e) => {
            playSynthSound('click');
            const kcal = parseInt(e.target.getAttribute("data-kcal"));
            addCalories(kcal);
        });
    });

    // Reset Calories
    document.getElementById("reset-calories-btn").addEventListener("click", () => {
        playSynthSound('click');
        fitnessData.loggedCalories = 0;
        fitnessData.loggedMacros = { p: 0, c: 0, f: 0 };
        saveProfileToStorage();
        updateDashboardMetrics();
    });

    // Custom inline Calorie Form
    document.getElementById("calorie-custom-form").addEventListener("submit", (e) => {
        e.preventDefault();
        const input = document.getElementById("custom-cal-input");
        const kcal = parseInt(input.value);
        if (kcal > 0) {
            playSynthSound('click');
            addCalories(kcal);
            input.value = "";
        }
    });

    // Drink Water +250ml
    document.getElementById("drink-small-btn").addEventListener("click", () => {
        playSynthSound('bubble');
        addWater(0.25);
    });

    // Drink Water +500ml
    document.getElementById("drink-large-btn").addEventListener("click", () => {
        playSynthSound('bubble');
        addWater(0.5);
    });

    // Reset Water
    document.getElementById("water-reset-btn").addEventListener("click", () => {
        playSynthSound('click');
        fitnessData.loggedWater = 0;
        saveProfileToStorage();
        updateDashboardMetrics();
    });

    // Weight Logging form
    document.getElementById("weight-log-form").addEventListener("submit", (e) => {
        e.preventDefault();
        const input = document.getElementById("weight-log-val");
        const wLog = parseFloat(input.value);
        if (wLog > 0) {
            playSynthSound('bell');
            
            // Adjust depending on current metric/imperial unit choice
            let metricWeight = wLog;
            if (fitnessData.units === "imperial") {
                metricWeight = wLog * 0.453592;
            }
            
            fitnessData.weight = Math.round(metricWeight * 10) / 10;
            
            const todayStr = new Date().toLocaleDateString().substring(0, 5);
            
            // Remove duplication for same day
            fitnessData.weightHistory = fitnessData.weightHistory.filter(x => x.date !== todayStr);
            fitnessData.weightHistory.push({ date: todayStr, val: wLog });
            
            // Keep limit to last 7 logs
            if (fitnessData.weightHistory.length > 7) {
                fitnessData.weightHistory.shift();
            }
            
            saveProfileToStorage();
            
            // Update profile stats text
            document.getElementById("display-weight").textContent = wLog.toFixed(1) + " " + (fitnessData.units === 'imperial' ? 'lbs' : 'kg');
            
            // Recalculate BMI, dashboard stats, canvas graphs
            updateDashboardMetrics();
            drawProgressChart();
            
            // Update prompt message in AI Coach chat
            addCoachMessage(`Logged new weight: **${wLog} ${fitnessData.units === 'imperial' ? 'lbs' : 'kg'}**! BMI adjusted to **${calculateBMI().toFixed(1)}**. Keep logging consistently to map your trajectory.`);
            
            input.value = "";
        }
    });

    // AI Coach prompt chips
    document.querySelectorAll(".prompt-chip").forEach(chip => {
        chip.addEventListener("click", (e) => {
            playSynthSound('click');
            const q = e.target.getAttribute("data-question");
            submitUserQuestion(q);
        });
    });

    // AI Coach chat input form
    document.getElementById("coach-chat-input-form").addEventListener("submit", (e) => {
        e.preventDefault();
        const input = document.getElementById("chat-user-message");
        const msg = input.value.trim();
        if (msg) {
            playSynthSound('click');
            submitUserQuestion(msg);
            input.value = "";
        }
    });

    // Swap Meals / Regenerate Diet button
    document.getElementById("regenerate-diet-btn").addEventListener("click", () => {
        playSynthSound('bell');
        generateDietMenu(true);
        addCoachMessage("Swapped your current recipes for a fresh variant that perfectly aligns with your **" + fitnessData.diet.replace('_', ' ') + "** profile calorie limits.");
    });

    // Regenerate Workouts button
    document.getElementById("regenerate-workouts-btn").addEventListener("click", () => {
        playSynthSound('bell');
        generateWorkouts(true);
        addCoachMessage("I've synchronized your training modules and refreshed the rep targets based on your goal of **" + getFriendlyGoalName() + "**.");
    });

    // Day Tabs inside workout card
    document.querySelectorAll(".day-tab-btn").forEach(tab => {
        tab.addEventListener("click", (e) => {
            playSynthSound('click');
            document.querySelectorAll(".day-tab-btn").forEach(t => t.classList.remove("active"));
            e.target.classList.add("active");
            renderWorkoutDayList(e.target.getAttribute("data-day"));
        });
    });

    // Interactive toggle for Grocery Checklist Drawer
    document.getElementById("grocery-header-toggle").addEventListener("click", () => {
        playSynthSound('click');
        const box = document.getElementById("grocery-content-box");
        const icon = document.getElementById("grocery-chevron-icon");
        box.classList.toggle("hide");
        icon.classList.toggle("collapsed");
    });

    // Timer segment controls
    document.getElementById("timer-play-pause-btn").addEventListener("click", () => {
        playSynthSound('click');
        toggleTimerRunning();
    });
    
    document.getElementById("timer-skip-btn").addEventListener("click", () => {
        playSynthSound('click');
        skipTimerSegment();
    });
    
    document.getElementById("timer-stop-btn").addEventListener("click", () => {
        playSynthSound('click');
        stopActiveTimer();
    });
}

// Master Dashboard calculations and updates
function updateDashboard() {
    // 1. Profile header details
    document.getElementById("display-name").textContent = fitnessData.name;
    document.getElementById("display-avatar-initial").textContent = (fitnessData.name || "A").charAt(0).toUpperCase();
    document.getElementById("display-goal-tag").textContent = getFriendlyGoalName();
    document.getElementById("display-diet-tag").textContent = getFriendlyDietName();
    
    // Convert biometrics for units display
    let dispW = fitnessData.weight.toFixed(1) + " kg";
    let dispH = fitnessData.height.toFixed(0) + " cm";
    if (fitnessData.units === "imperial") {
        dispW = Math.round(fitnessData.weight * 2.20462) + " lbs";
        dispH = Math.round(fitnessData.height / 2.54) + " in";
    }
    document.getElementById("display-weight").textContent = dispW;
    document.getElementById("display-height").textContent = dispH;
    document.getElementById("display-age").textContent = fitnessData.age + " yrs";
    document.getElementById("weight-log-unit").textContent = fitnessData.units === "imperial" ? "lbs" : "kg";

    // Set Targets for Calories, Macros, and Water
    const tCals = calculateTargetCalories();
    document.getElementById("target-calories").textContent = tCals.toLocaleString();
    
    const macros = calculateMacrosAllocation(tCals);
    document.getElementById("macro-p-target").textContent = macros.p;
    document.getElementById("macro-c-target").textContent = macros.c;
    document.getElementById("macro-f-target").textContent = macros.f;

    const tWater = calculateWaterTarget();
    document.getElementById("water-target-text").textContent = tWater.toFixed(1);

    // Refresh dynamic lists
    generateDietMenu(false);
    generateWorkouts(false);

    // Refresh calculations and UI progress states
    updateDashboardMetrics();
}

// Refresh live calculations, bars, progress gauges
function updateDashboardMetrics() {
    const tCals = calculateTargetCalories();
    const macros = calculateMacrosAllocation(tCals);
    const logged = fitnessData.loggedCalories;
    
    // Calorie circular ring progress
    document.getElementById("current-logged-calories").textContent = logged;
    
    const capPercent = Math.min(100, (logged / tCals) * 100);
    const ringBar = document.getElementById("calorie-progress-bar");
    // Dasharray is 326.7; calculate remaining stroke length
    const offsetVal = 326.7 - (326.7 * capPercent) / 100;
    ringBar.style.strokeDashoffset = offsetVal;

    // Macro bars
    const currentMacros = fitnessData.loggedMacros;
    document.getElementById("macro-p-logged").textContent = Math.round(currentMacros.p);
    document.getElementById("macro-c-logged").textContent = Math.round(currentMacros.c);
    document.getElementById("macro-f-logged").textContent = Math.round(currentMacros.f);

    const percentP = Math.min(100, (currentMacros.p / macros.p) * 100);
    const percentC = Math.min(100, (currentMacros.c / macros.c) * 100);
    const percentF = Math.min(100, (currentMacros.f / macros.f) * 100);
    
    document.getElementById("bar-p").style.width = percentP + "%";
    document.getElementById("bar-c").style.width = percentC + "%";
    document.getElementById("bar-f").style.width = percentF + "%";

    // Water level height and text
    const tWater = calculateWaterTarget();
    const loggedWater = fitnessData.loggedWater;
    document.getElementById("water-logged-text").textContent = loggedWater.toFixed(2) + " L";
    
    const waterPercent = Math.min(100, (loggedWater / tWater) * 100);
    document.getElementById("water-wave-fill").style.height = waterPercent + "%";
    document.getElementById("water-cup-percent").textContent = Math.round(waterPercent) + "%";

    // BMI Indicator & text updates
    const bmiVal = calculateBMI();
    document.getElementById("display-bmi-score").textContent = bmiVal.toFixed(1);
    
    const marker = document.getElementById("bmi-slider-marker");
    const badge = document.getElementById("display-bmi-badge");
    const insightText = document.getElementById("display-bmi-insight");
    
    // Slider marker visual position calculation: BMI ranges from 15 to 35
    const sliderPercent = Math.min(100, Math.max(0, ((bmiVal - 15) / 20) * 100));
    marker.style.left = sliderPercent + "%";

    // Badge styling and text mappings
    badge.className = "bmi-text-badge";
    if (bmiVal < 18.5) {
        badge.classList.add("warning-badge");
        badge.textContent = "Underweight";
        insightText.textContent = "Your caloric surplus targets are prioritized to promote muscle repair and construct lean, functional skeletal mass.";
    } else if (bmiVal >= 18.5 && bmiVal < 25) {
        badge.classList.add("healthy-badge");
        badge.textContent = "Healthy Range";
        insightText.textContent = "Your biometrics fit standard healthy bounds. We will target aerobic efficiency, physical alignment, and structural power.";
    } else if (bmiVal >= 25 && bmiVal < 30) {
        badge.classList.add("warning-badge");
        badge.textContent = "Overweight";
        insightText.textContent = "A gentle caloric deficit is active to mobilize stored fatty lipids while keeping protein levels elevated to protect active muscle tissue.";
    } else {
        badge.classList.add("danger-badge");
        badge.textContent = "Obese Range";
        insightText.textContent = "Metabolic reset protocols are advised. High water intake, safe lower impact cardio intervals, and clean single-ingredient foods will be key.";
    }
}

// Log quick calories and macros proportionally
function addCalories(kcal) {
    fitnessData.loggedCalories += kcal;
    
    // Increment macros in proportion to the target diet parameters to keep data synchronized
    const tCals = calculateTargetCalories();
    const macros = calculateMacrosAllocation(tCals);
    
    const proportion = kcal / tCals;
    fitnessData.loggedMacros.p += macros.p * proportion;
    fitnessData.loggedMacros.c += macros.c * proportion;
    fitnessData.loggedMacros.f += macros.f * proportion;

    saveProfileToStorage();
    updateDashboardMetrics();
}

// Add water intake
function addWater(liters) {
    fitnessData.loggedWater += liters;
    saveProfileToStorage();
    updateDashboardMetrics();
}

// Mathematical Health Equation Implementations
function calculateBMI() {
    // Internal weight is in kg, height is in cm
    const hMeters = fitnessData.height / 100;
    return fitnessData.weight / (hMeters * hMeters);
}

// Total Daily Energy Expenditure (Harris-Benedict Modified Equation)
function calculateTargetCalories() {
    let bmr = 0;
    const w = fitnessData.weight; // kg
    const h = fitnessData.height; // cm
    const a = fitnessData.age; // yrs

    if (fitnessData.gender === "Male") {
        bmr = 88.362 + (13.397 * w) + (4.799 * h) - (5.677 * a);
    } else if (fitnessData.gender === "Female") {
        bmr = 447.593 + (9.247 * w) + (3.098 * h) - (4.330 * a);
    } else {
        // Average of Male & Female BMR
        const bmrMale = 88.362 + (13.397 * w) + (4.799 * h) - (5.677 * a);
        const bmrFemale = 447.593 + (9.247 * w) + (3.098 * h) - (4.330 * a);
        bmr = (bmrMale + bmrFemale) / 2;
    }

    const tdee = Math.round(bmr * fitnessData.activity);
    
    // Goal Caloric Adjustments
    let target = tdee;
    if (fitnessData.goal === "fat_loss") {
        target = tdee - 500;
        if (target < 1200) target = 1200; // Floor limit for healthy cellular metabolism
    } else if (fitnessData.goal === "muscle_gain") {
        target = tdee + 300;
    } else if (fitnessData.goal === "endurance") {
        target = tdee + 100;
    }
    
    return target;
}

// Macros ratios split based on dietary style preference
function calculateMacrosAllocation(totalCals) {
    let split = { p: 0.25, c: 0.50, f: 0.25 }; // Standard balanced default
    
    switch (fitnessData.diet) {
        case "high_protein":
            split = { p: 0.35, c: 0.40, f: 0.25 };
            break;
        case "vegetarian":
            split = { p: 0.20, c: 0.55, f: 0.25 };
            break;
        case "vegan":
            split = { p: 0.18, c: 0.58, f: 0.24 };
            break;
        case "keto":
            split = { p: 0.25, c: 0.05, f: 0.70 };
            break;
        case "balanced":
        default:
            split = { p: 0.22, c: 0.48, f: 0.30 };
            break;
    }

    // Convert calories to grams: Protein = 4kcal/g, Carbs = 4kcal/g, Fats = 9kcal/g
    const gramsP = Math.round((totalCals * split.p) / 4);
    const gramsC = Math.round((totalCals * split.c) / 4);
    const gramsF = Math.round((totalCals * split.f) / 9);

    return { p: gramsP, c: gramsC, f: gramsF };
}

// Calculate custom healthy daily water intake (liters)
function calculateWaterTarget() {
    // 35ml water per kg of bodyweight
    let baseWater = fitnessData.weight * 0.035;
    
    // Add extra based on high activity indices
    if (fitnessData.activity >= 1.725) {
        baseWater += 1.0;
    } else if (fitnessData.activity >= 1.55) {
        baseWater += 0.5;
    }
    
    if (fitnessData.goal === "endurance") {
        baseWater += 0.5;
    }

    return Math.max(2.0, Math.round(baseWater * 10) / 10); // Minimum floor of 2L
}

// UI helper to output clean goal strings
function getFriendlyGoalName() {
    switch (fitnessData.goal) {
        case "fat_loss": return "Fat Loss & Definition";
        case "muscle_gain": return "Build Muscle & Strength";
        case "endurance": return "Cardiovascular Endurance";
        case "maintenance": return "Health & Functional Maintenance";
        default: return "Overall Fitness";
    }
}

// UI helper to output clean diet preference strings
function getFriendlyDietName() {
    return fitnessData.diet.replace('_', ' ').toUpperCase();
}

// Dynamic Workout Plan Generator
let currentActiveDay = "A";
let activeWorkouts = [];

function generateWorkouts(forceRegen = false) {
    const list = exerciseDatabase[fitnessData.goal] || exerciseDatabase.maintenance;
    activeWorkouts = JSON.parse(JSON.stringify(list)); // deep clone
    
    // If user regenerated, add a small variance in duration/sets
    if (forceRegen) {
        Object.keys(activeWorkouts).forEach(day => {
            activeWorkouts[day].forEach(ex => {
                // Vary reps slightly
                if (ex.duration > 30) {
                    ex.duration += (Math.random() > 0.5 ? 5 : -5);
                }
            });
        });
    }

    renderWorkoutDayList(currentActiveDay);
}

function renderWorkoutDayList(day) {
    currentActiveDay = day;
    const container = document.getElementById("exercises-list-wrapper");
    container.innerHTML = "";
    
    const exercises = activeWorkouts[day] || [];
    
    exercises.forEach((ex, idx) => {
        const row = document.createElement("div");
        row.className = "exercise-row animate-slide-up";
        row.style.animationDelay = (idx * 0.05) + "s";
        
        row.innerHTML = `
            <div class="ex-details">
                <span class="ex-name">${ex.name}</span>
                <span class="ex-subtitle">💡 ${ex.tip}</span>
            </div>
            <div class="ex-meta">
                <span class="ex-volume">${ex.sets} Sets × ${ex.repText}</span>
                <span class="ex-muscles">${ex.muscles}</span>
            </div>
        `;
        
        // Tap row to set segment timer parameters
        row.addEventListener("click", () => {
            playSynthSound('click');
            document.querySelectorAll(".exercise-row").forEach(r => r.classList.remove("active"));
            row.classList.add("active");
            startWorkoutSegmentTimer(ex);
        });

        container.appendChild(row);
    });
}

// Dynamic Meal and Grocery Generator
let activeMeals = [];

function generateDietMenu(forceRegen = false) {
    const defaultMenu = dietDatabase[fitnessData.diet] || dietDatabase.balanced;
    activeMeals = JSON.parse(JSON.stringify(defaultMenu)); // Deep clone
    
    // Scaled calorie target
    const targetKcal = calculateTargetCalories();
    
    // Scale recipes calorie weights relative to user target, maintaining healthy food proportions
    let sumCals = 0;
    activeMeals.forEach(meal => sumCals += meal.kcal);
    
    const scaleRatio = targetKcal / sumCals;
    
    activeMeals.forEach(meal => {
        meal.kcal = Math.round(meal.kcal * scaleRatio);
        
        // If swapped, add aesthetic descriptors to make it feel freshly customized
        if (forceRegen) {
            const prefixes = ["Premium ", "Signature ", "Artisanal ", "Slow-Roasted ", "Macro-Shield "];
            const randPrefix = prefixes[Math.floor(Math.random() * prefixes.length)];
            if (!meal.name.startsWith("Premium") && !meal.name.startsWith("Signature")) {
                meal.name = randPrefix + meal.name;
            }
        }
    });

    // Render Meals
    const container = document.getElementById("diet-menu-wrapper");
    container.innerHTML = "";
    
    activeMeals.forEach((meal, idx) => {
        const row = document.createElement("div");
        row.className = "meal-row animate-slide-up";
        row.style.animationDelay = (idx * 0.05) + "s";
        
        row.innerHTML = `
            <div>
                <span class="meal-label-pill">${meal.label}</span>
                <h4 class="meal-title">${meal.name}</h4>
                <p class="meal-desc">${meal.desc}</p>
            </div>
            <div>
                <span class="meal-cals">${meal.kcal} kcal</span>
            </div>
        `;
        container.appendChild(row);
    });

    // Generate Grocery checklist dynamically from meal plan ingredients
    compileGroceryList();
}

function compileGroceryList() {
    const listContainer = document.getElementById("grocery-list-items");
    listContainer.innerHTML = "";
    
    // Parse key raw ingredients out of meal descriptions
    const uniqueIngredients = new Set();
    
    activeMeals.forEach(meal => {
        const desc = meal.desc.toLowerCase();
        
        // Dynamic search for ingredients inside the descriptions
        if (desc.includes("oats")) uniqueIngredients.add("Rolled Oats (high fiber)");
        if (desc.includes("almond milk")) uniqueIngredients.add("Organic Almond Milk");
        if (desc.includes("whey") || desc.includes("protein")) uniqueIngredients.add("Premium Whey Isolate Powder");
        if (desc.includes("blueberries") || desc.includes("berries")) uniqueIngredients.add("Fresh Blueberries / Strawberries");
        if (desc.includes("almonds") || desc.includes("nuts")) uniqueIngredients.add("Raw Almonds or Macadamia Nuts");
        if (desc.includes("chicken")) uniqueIngredients.add("Boneless Chicken Breast or Thighs");
        if (desc.includes("tortilla") || desc.includes("bread") || desc.includes("toast")) uniqueIngredients.add("Sprouted Whole Wheat Tortillas / Toast");
        if (desc.includes("cucumber") || desc.includes("spinach") || desc.includes("tomatoes")) uniqueIngredients.add("Fresh Greens (Spinach, Cucumber, Tomato)");
        if (desc.includes("yogurt") || desc.includes("tzatziki")) uniqueIngredients.add("Plain Low-Fat Greek Yogurt");
        if (desc.includes("salmon") || desc.includes("steak") || desc.includes("beef")) uniqueIngredients.add("Premium Fresh Salmon / Ribeye / Extra-Lean Beef");
        if (desc.includes("rice") || desc.includes("quinoa")) uniqueIngredients.add("Jasmine Rice or Organic Quinoa");
        if (desc.includes("broccoli") || desc.includes("asparagus") || desc.includes("peppers")) uniqueIngredients.add("Fresh Veggies (Broccoli, Asparagus, Bell Peppers)");
        if (desc.includes("cottage cheese")) uniqueIngredients.add("Low-Fat Cottage Cheese");
        if (desc.includes("apple") || desc.includes("banana")) uniqueIngredients.add("Organic Fruit (Apples, Bananas)");
        if (desc.includes("honey") || desc.includes("syrup")) uniqueIngredients.add("Raw Honey or Pure Maple Syrup");
        if (desc.includes("egg")) uniqueIngredients.add("Fresh Cage-Free Eggs");
        if (desc.includes("feta") || desc.includes("cheese")) uniqueIngredients.add("Organic Feta or Cheddar Cheese");
        if (desc.includes("avocado")) uniqueIngredients.add("Fresh Avocados");
        if (desc.includes("tofu") || desc.includes("tempeh")) uniqueIngredients.add("Organic Firm Tofu / Tempeh");
        if (desc.includes("lentil") || desc.includes("beans")) uniqueIngredients.add("Red Lentils & Organic Black Beans");
    });
    
    // Add defaults if recipe description matching is short
    if (uniqueIngredients.size < 4) {
        uniqueIngredients.add("Organic Spinach Greens");
        uniqueIngredients.add("Himalayan Pink Salt");
        uniqueIngredients.add("Healthy Cooking Spray");
    }

    uniqueIngredients.forEach(ing => {
        const li = document.createElement("li");
        li.className = "grocery-item";
        
        li.innerHTML = `
            <label class="grocery-item-label">
                <input type="checkbox">
                <span>${ing}</span>
            </label>
        `;
        
        const checkbox = li.querySelector("input");
        checkbox.addEventListener("change", () => {
            playSynthSound('click');
            if (checkbox.checked) {
                li.classList.add("checked");
            } else {
                li.classList.remove("checked");
            }
        });
        
        listContainer.appendChild(li);
    });
}

// Live Interactive Workout segment Timer Logic
let timerInterval = null;
let timerRunning = false;
let timeRemaining = 0;
let totalSegmentDuration = 45;
let timerSegmentType = "work"; // "prep" -> "work" -> "rest" -> "complete"
let currentExerciseObj = null;
let currentSetIndex = 1;

function startWorkoutSegmentTimer(exercise) {
    currentExerciseObj = exercise;
    currentSetIndex = 1;
    
    // Open panel
    const timerBox = document.getElementById("workout-timer-box");
    timerBox.classList.remove("hide");
    
    // Initialize first segment phase: Prepare (5 seconds warmup setup)
    initTimerPhase("prep", 5);
}

function initTimerPhase(phase, duration) {
    timerSegmentType = phase;
    timeRemaining = duration;
    totalSegmentDuration = duration;
    
    const header = document.getElementById("timer-status-header");
    const sub = document.getElementById("timer-status-subtitle");
    
    if (phase === "prep") {
        header.textContent = `Get Ready: ${currentExerciseObj.name}`;
        sub.textContent = "Establish your stance, focus your breathing.";
    } else if (phase === "work") {
        header.textContent = `WORK: Perform Exercise`;
        sub.textContent = `Set ${currentSetIndex} of ${currentExerciseObj.sets} (${currentExerciseObj.repText})`;
        playSynthSound('bell');
    } else if (phase === "rest") {
        header.textContent = "REST: Steady recovery";
        sub.textContent = "Deep nasal breathing, loosen your muscles.";
        playSynthSound('bell');
    }
    
    updateTimerVisuals();
    
    // Auto play on transition to keep workout flowing
    if (!timerRunning) {
        resumeTimerLoop();
    }
}

function updateTimerVisuals() {
    // Clock digits format
    const mins = Math.floor(timeRemaining / 60);
    const secs = timeRemaining % 60;
    document.getElementById("timer-display-clock").textContent = 
        `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
        
    // Circle progress ring
    const percentLeft = (timeRemaining / totalSegmentDuration);
    const ring = document.getElementById("active-timer-progress-ring");
    
    // Dasharray is 245; calculate stroke length
    const offset = 245 - (245 * percentLeft);
    ring.style.strokeDashoffset = offset;
    
    // Color mapping depending on segment intensity
    if (timerSegmentType === "prep") {
        ring.style.stroke = "#7f00ff"; // Purple
    } else if (timerSegmentType === "work") {
        ring.style.stroke = "#00f2fe"; // Cyan
    } else {
        ring.style.stroke = "#38ef7d"; // Green rest
    }
}

function resumeTimerLoop() {
    timerRunning = true;
    
    const playSvg = document.getElementById("timer-play-svg");
    const pauseSvg = document.getElementById("timer-pause-svg");
    playSvg.classList.add("hide");
    pauseSvg.classList.remove("hide");
    
    clearInterval(timerInterval);
    timerInterval = setInterval(() => {
        if (timeRemaining > 0) {
            timeRemaining--;
            
            // Beep sound on final 3 seconds
            if (timeRemaining <= 3 && timeRemaining > 0) {
                playSynthSound('beep');
            }
            
            updateTimerVisuals();
        } else {
            // Segment transition
            clearInterval(timerInterval);
            transitionTimerSegment();
        }
    }, 1000);
}

function pauseTimerLoop() {
    timerRunning = false;
    const playSvg = document.getElementById("timer-play-svg");
    const pauseSvg = document.getElementById("timer-pause-svg");
    playSvg.classList.remove("hide");
    pauseSvg.classList.add("hide");
    clearInterval(timerInterval);
}

function toggleTimerRunning() {
    if (timerRunning) {
        pauseTimerLoop();
    } else {
        resumeTimerLoop();
    }
}

function transitionTimerSegment() {
    if (timerSegmentType === "prep") {
        initTimerPhase("work", currentExerciseObj.duration);
    } else if (timerSegmentType === "work") {
        if (currentSetIndex < currentExerciseObj.sets) {
            initTimerPhase("rest", currentExerciseObj.rest);
        } else {
            // Completed all sets
            playSynthSound('bell');
            document.getElementById("timer-status-header").textContent = "🏆 Segment Finished!";
            document.getElementById("timer-status-subtitle").textContent = "Phenomenal execution. Select your next workout target.";
            document.getElementById("timer-display-clock").textContent = "DONE";
            document.getElementById("active-timer-progress-ring").style.strokeDashoffset = 0;
            pauseTimerLoop();
            
            // Auto congratulate via AI Coach
            addCoachMessage(`Superb work finishing all **${currentExerciseObj.sets} sets** of **${currentExerciseObj.name}**! I've marked this training volume down in your physical log.`);
        }
    } else if (timerSegmentType === "rest") {
        currentSetIndex++;
        initTimerPhase("work", currentExerciseObj.duration);
    }
}

function skipTimerSegment() {
    clearInterval(timerInterval);
    transitionTimerSegment();
}

function stopActiveTimer() {
    pauseTimerLoop();
    document.getElementById("workout-timer-box").classList.add("hide");
}

// Dynamic high-DPI Canvas progress graph
function drawProgressChart() {
    const canvas = document.getElementById('weight-trend-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    
    // Handle High-DPI screens correctly to avoid text/line pixelation
    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);
    
    const w = rect.width;
    const h = rect.height;
    
    ctx.clearRect(0, 0, w, h);
    
    const logs = fitnessData.weightHistory || [];
    
    if (logs.length === 0) {
        ctx.fillStyle = '#64748b';
        ctx.font = '12px Inter';
        ctx.textAlign = 'center';
        ctx.fillText('No history logged yet. Log your weight above!', w / 2, h / 2);
        return;
    }
    
    // Draw background guide grids
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
    ctx.lineWidth = 1;
    for (let i = 1; i <= 3; i++) {
        const gridY = (h * i) / 4;
        ctx.beginPath();
        ctx.moveTo(30, gridY);
        ctx.lineTo(w - 20, gridY);
        ctx.stroke();
    }
    
    // Calculate bounding limits
    const weights = logs.map(x => x.val);
    const minW = Math.min(...weights) - 2;
    const maxW = Math.max(...weights) + 2;
    const range = maxW - minW || 1;
    
    const paddingLeft = 35;
    const paddingRight = 20;
    const paddingTop = 15;
    const paddingBottom = 25;
    
    const chartW = w - paddingLeft - paddingRight;
    const chartH = h - paddingTop - paddingBottom;
    
    // Map data elements to canvas coordinate pairs
    const coordinates = logs.map((log, idx) => {
        const xPos = paddingLeft + (idx / Math.max(1, logs.length - 1)) * chartW;
        const yPos = h - paddingBottom - ((log.val - minW) / range) * chartH;
        return { x: xPos, y: yPos, weight: log.val, date: log.date };
    });
    
    // 1. Draw glowing gradient region beneath curve path
    if (coordinates.length > 1) {
        ctx.beginPath();
        ctx.moveTo(coordinates[0].x, h - paddingBottom);
        ctx.lineTo(coordinates[0].x, coordinates[0].y);
        
        // Cubic bezier curves
        for (let i = 0; i < coordinates.length - 1; i++) {
            const p0 = coordinates[i];
            const p1 = coordinates[i + 1];
            const cpX1 = p0.x + (p1.x - p0.x) / 2;
            const cpY1 = p0.y;
            const cpX2 = p0.x + (p1.x - p0.x) / 2;
            const cpY2 = p1.y;
            ctx.bezierCurveTo(cpX1, cpY1, cpX2, cpY2, p1.x, p1.y);
        }
        
        ctx.lineTo(coordinates[coordinates.length - 1].x, h - paddingBottom);
        ctx.closePath();
        
        const areaGrad = ctx.createLinearGradient(0, 0, 0, h);
        areaGrad.addColorStop(0, 'rgba(0, 242, 254, 0.22)');
        areaGrad.addColorStop(1, 'rgba(0, 242, 254, 0.0)');
        ctx.fillStyle = areaGrad;
        ctx.fill();
    }
    
    // 2. Draw master trend curve line
    if (coordinates.length > 1) {
        ctx.beginPath();
        ctx.moveTo(coordinates[0].x, coordinates[0].y);
        
        for (let i = 0; i < coordinates.length - 1; i++) {
            const p0 = coordinates[i];
            const p1 = coordinates[i + 1];
            const cpX1 = p0.x + (p1.x - p0.x) / 2;
            const cpY1 = p0.y;
            const cpX2 = p0.x + (p1.x - p0.x) / 2;
            const cpY2 = p1.y;
            ctx.bezierCurveTo(cpX1, cpY1, cpX2, cpY2, p1.x, p1.y);
        }
        
        ctx.strokeStyle = '#00f2fe';
        ctx.lineWidth = 3;
        ctx.shadowColor = 'rgba(0, 242, 254, 0.4)';
        ctx.shadowBlur = 8;
        ctx.stroke();
        ctx.shadowBlur = 0; // Reset
    } else if (coordinates.length === 1) {
        // Single point
        ctx.beginPath();
        ctx.arc(coordinates[0].x, coordinates[0].y, 5, 0, Math.PI * 2);
        ctx.fillStyle = '#00f2fe';
        ctx.fill();
    }
    
    // 3. Draw coordinate markers and labels
    coordinates.forEach((pt, idx) => {
        // Active dot marker
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 4, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#7f00ff';
        ctx.lineWidth = 2;
        ctx.fill();
        ctx.stroke();
        
        // Date labels (bottom axis)
        ctx.fillStyle = '#64748b';
        ctx.font = '8px Inter';
        ctx.textAlign = 'center';
        ctx.fillText(pt.date, pt.x, h - 8);
        
        // Weight value labels (floating over nodes)
        ctx.fillStyle = '#cbd5e1';
        ctx.font = 'bold 9px Outfit';
        ctx.fillText(pt.weight + (fitnessData.units === 'imperial' ? ' lb' : ' kg'), pt.x, pt.y - 10);
    });
}

// Adaptive local Heuristics AI Coach Chat Engine
function submitUserQuestion(q) {
    if (!q) return;
    
    // Display user bubble in chat list
    addUserMessage(q);
    
    // Animated Thinking pulse toggle
    const avatar = document.querySelector(".coach-avatar-wrapper");
    avatar.classList.add("thinking");
    
    // Delayed response simulation to feel authentic
    setTimeout(() => {
        avatar.classList.remove("thinking");
        const reply = formulateCoachReply(q);
        addCoachMessage(reply);
        playSynthSound('bubble');
    }, 1000 + Math.random() * 800);
}

function addUserMessage(msg) {
    const box = document.getElementById("chat-history-box");
    
    const wrapper = document.createElement("div");
    wrapper.className = "chat-message user-message animate-slide-up";
    
    wrapper.innerHTML = `
        <div class="msg-content">${msg}</div>
        <span class="msg-timestamp">Just Now</span>
    `;
    
    box.appendChild(wrapper);
    box.scrollTop = box.scrollHeight; // Scroll to bottom
}

function addCoachMessage(msg) {
    const box = document.getElementById("chat-history-box");
    
    const wrapper = document.createElement("div");
    wrapper.className = "chat-message coach-message animate-slide-up";
    
    // Format bold keywords, bullet points, linebreaks elegantly
    let formattedMsg = msg
        .replace(/\n/g, "<br>")
        .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
        .replace(/-\s(.*?)<br>/g, "• $1<br>");
        
    wrapper.innerHTML = `
        <div class="msg-content">${formattedMsg}</div>
        <span class="msg-timestamp">Just Now</span>
    `;
    
    box.appendChild(wrapper);
    box.scrollTop = box.scrollHeight;
}

// Sports science keyword response matrices
function formulateCoachReply(input) {
    const q = input.toLowerCase();
    
    const name = fitnessData.name;
    const goal = fitnessData.goal;
    const diet = fitnessData.diet;
    const w = fitnessData.weight;
    const h = fitnessData.height;
    
    // Predefined AI responds depending on keywords
    if (q.includes("snack") || q.includes("recipe") || q.includes("eat") || q.includes("cook")) {
        if (diet === "keto") {
            return `For a pristine Keto-friendly metabolic lift, try **Guacamole Bacon Boats**:\n- Slice 1 medium avocado.\n- Mash 1/2 of it with red onion, lime, and cilantro.\n- Scoop it back into the skin and crumble 1 strip of crispy bacon on top.\n*Stats: ~220 kcal | 18g Fat | 5g Protein | 2g Net Carbs.*`;
        } else if (diet === "vegan" || diet === "vegetarian") {
            return `Here is a plant-focused nutritional booster: **Edamame Avocado Smash**:\n- Mash 100g steamed edamame beans with 1/3 avocado, lemon, and pink sea salt.\n- Spread it over high-fiber seeded crackers.\n*Stats: ~250 kcal | 12g Protein | 14g Complex Carbs | 10g Healthy Fats.*`;
        } else {
            return `Here is an elite energy replenisher: **Pro-Berries Yogurt Crunch**:\n- 150g plain Greek yogurt mixed with 15g honey whey isolate.\n- Top with 40g raw blueberries and a sprinkle of pumpkin seed kernels.\n*Stats: ~240 kcal | 26g Protein | 18g Carbs | 4g Fats.*`;
        }
    }
    
    if (q.includes("home") || q.includes("no equipment") || q.includes("equipment")) {
        return `Understood! I've computed home training adaptations for your **${getFriendlyGoalName()}** strategy:\n- Substitute dumbbell presses with **Tempered Push-ups** (4s slow eccentric lowering).\n- Swap weighted rows with **Spiderman Hand Planks** and **Prone Supermans** to load your posterior chain safely.\n- Push high intensity conditioning with **Pryo Burpees** and deep **Air Squats**.\nNo mechanical gym tools are required to create extreme muscular overload! Let me know if you want me to adjust the timer values!`;
    }
    
    if (q.includes("rest") || q.includes("off day")) {
        return `Excellent query, ${name}. On dedicated recovery days, your body scales down mechanical activity but elevates biological repairs. I advise keeping **Protein high** to support muscle synthesis, but slightly scaling down **Complex Carbs by 20%** since glycogen outputs are low. Hydrate heavily to flush cellular debris.`;
    }
    
    if (q.includes("tired") || q.includes("fatigue") || q.includes("sore")) {
        return `Listen to your central nervous system, athlete! If your bio-feedback is signaling fatigue, do not push into systemic depletion. I advise toggling a **De-load recovery session** today:\n- 15 minutes of dynamic joint rotation (world's greatest stretch).\n- 10 minutes of nasal deep-breathing planks.\n- Hydrate with an extra 500ml of mineralized water.\nMuscle growth occurs during deep rest, not just stress!`;
    }

    if (q.includes("hello") || q.includes("hi ") || q.includes("hey")) {
        return `Hello, ${name}! I am locked and loaded. We are currently calibrating your physical outputs. How can I help you adjust your workout timer, swap recipes, or calculate metrics today?`;
    }

    if (q.includes("water") || q.includes("hydrate")) {
        return `Hydration is the core foundation of athletic performance. Since your weight is **${fitnessData.units === 'imperial' ? Math.round(w * 2.2) + ' lbs' : w + ' kg'}**, your target is **${calculateWaterTarget().toFixed(1)} Liters** daily. Drinking cold water also slightly increases thermo-regulation calorie burn!`;
    }

    if (q.includes("calorie") || q.includes("macro") || q.includes("protein")) {
        const macros = calculateMacrosAllocation(calculateTargetCalories());
        return `Your current optimal daily nutrient limits are set to **${calculateTargetCalories()} kcal**.\nBreakdown:\n- **Protein**: ${macros.p}g (crucial for muscle cell shielding)\n- **Carbs**: ${macros.c}g (muscle glycogen fuel)\n- **Fats**: ${macros.f}g (hormonal regulation and energy).`;
    }

    if (q.includes("squat") || q.includes("pain") || q.includes("hurt")) {
        return `Safety is paramount. If you feel direct joint pain (knees, lower back), cease weighted loaded movements immediately! Keep your weight over your mid-foot, sit *back* rather than straight down, and verify your core is braced hard. Switch to bodyweight templates or ask me to swap the movement.`;
    }

    // Default Fallback intelligent reply
    const motivationals = [
        `As your AI coach, I'm observing your physical logs. Consistently completing your exercises and hitting that **${calculateTargetCalories()} kcal** boundary is how we build long-term athletic adaptation. What segment shall we target next?`,
        `Did you know? Consistent logging of biometric weight helps our canvas graph chart a highly accurate statistical trend. Every data point helps refine your blueprint!`,
        `Progress is a game of consistent micro-steps, ${name}. Keep hitting your macros and drinking that water. Aura Fit stands ready to adjust!`,
        `Your specific goal is **${getFriendlyGoalName()}**. Every workout block we complete today directly shifts your biological engine closer to that milestone.`
    ];
    return motivationals[Math.floor(Math.random() * motivationals.length)];
}
