import type { Roadmap } from '../schema'

export const roadmap: Roadmap = {
  id: 'game-dev',
  title: 'Game development',
  summary:
    'Architect real-time interactive simulations, physics, rendering pipelines, AI systems, and data-oriented engines that hold locked frame budgets across target hardware.',
  visual: 'game-loop',
  outcome: 'Gameplay programmer, graphics programmer, or game engine engineer',
  nodes: [
    {
      "id": "gamedev-core-language",
      "title": "Game programming language (C++, C#, or Rust)",
      "level": "foundation",
      "summary": "Real-time games need predictable 16.6 ms frame times. C++ powers Unreal and custom engines, C# drives Unity and Godot, and Rust powers modern ECS engines like Bevy. Learn your chosen language’s value types, memory layout, and debugging tools before building game loops.",
      "topics": [
        "Value vs reference types, structs, arrays, and avoiding per-frame heap allocations",
        "Object composition, interfaces/traits, and event/callback patterns",
        "C++ pointers/RAII, C# structs & GC awareness, or Rust ownership & crates",
        "Using breakpoints, profilers, and math helper libraries cleanly"
      ],
      "dependsOn": [],
      "languages": [
        "cpp",
        "c-sharp",
        "rust"
      ],
      "resources": [
        {
          "title": "Learn C++ (learncpp.com)",
          "kind": "docs",
          "url": "https://www.learncpp.com/",
          "free": true
        },
        {
          "title": "C# Official Documentation",
          "kind": "docs",
          "url": "https://learn.microsoft.com/en-us/dotnet/csharp/",
          "free": true
        },
        {
          "title": "The Rust Programming Language",
          "kind": "book",
          "url": "https://doc.rust-lang.org/book/",
          "free": true
        }
      ]
    },
    {
      id: 'game-math-linear-algebra',
      title: 'Vectors, matrices & quaternions',
      level: 'foundation',
      summary:
        'Every camera pan, projectile arc, lighting calculation, and character rotation is built on linear algebra in 2D and 3D space. Fluency with dot products, cross products, 4x4 affine transform matrices, and unit quaternions lets you derive gameplay and camera math cleanly instead of guessing signs. Beginners frequently accumulate Euler angles directly on a character or camera, triggering gimbal lock and erratic spinning at steep pitch angles.',
      topics: [
        'Vector arithmetic, normalization, dot product (projections/FOV), and cross product (normals/handedness)',
        'Affine 4x4 TRS matrices, matrix multiplication order, and row-major vs column-major conventions',
        'Unit quaternions for 3D orientation, spherical linear interpolation (slerp), and avoiding gimbal lock',
        'Interpolation and shaping functions: lerp, smoothstep, cubic Bezier splines, and critically damped springs',
      ],
      dependsOn: [],
      languages: ['cpp', 'c-sharp', 'rust'],
      resources: [
        {
          title: 'Immersive Linear Algebra',
          kind: 'book',
          author: 'J. Ström, K. Åström, and T. Akenine-Möller',
          url: 'https://immersivemath.com/ila/index.html',
          free: true,
          note: 'Interactive visual linear algebra text co-authored by a Real-Time Rendering author.',
        },
        {
          title: '3Blue1Brown: Essence of Linear Algebra',
          kind: 'video',
          url: 'https://www.3blue1brown.com/topics/linear-algebra',
          free: true,
        },
      ],
    },
    {
      id: 'input-action-mapping',
      title: 'Input polling & action mapping',
      level: 'foundation',
      summary:
        'Responsive games treat raw hardware inputs—keyboard scancodes, mouse deltas, gamepad sticks, and touch gestures—as an abstract action layer rather than hardcoded keys. Separating edge transitions (pressed, held, released), radial dead zones, input buffering, and coyote time makes controls feel crisp across keyboards and controllers. Reading raw OS key-repeat events directly or using square axial dead zones causes sluggish movement and awkward diagonal aiming.',
      topics: [
        'Input snapshots: distinguishing pressed, held, and released edges per tick',
        'Action mapping, rebinding profiles, chorded inputs, and controller glyph swapping',
        'Analog stick radial/scaled dead zones, response curves, and raw mouse delta handling',
        'Game feel timing buffers: jump buffering, coyote time, and input queues',
      ],
      dependsOn: ['gamedev-core-language'],
      languages: ['cpp', 'c-sharp', 'rust'],
      resources: [
        {
          title: 'SDL3 Documentation: Input & Gamepad API',
          kind: 'docs',
          url: 'https://wiki.libsdl.org/SDL3/CategoryInput',
          free: true,
          note: 'Reference for cross-platform low-latency keyboard, mouse, and gamepad handling.',
        },
      ],
    },
    {
      id: 'game-loop-fixed-timestep',
      title: 'Game loops & fixed timesteps',
      level: 'foundation',
      summary:
        'A game is a real-time loop that polls input, advances simulation state, and renders frames while monitor refresh rates vary from 30Hz to 240Hz. Decoupling rendering from a fixed-timestep accumulator (for example, 60Hz or 120Hz physics ticks) with clamped frame deltas and render interpolation keeps movement and physics deterministic across machines. Tying movement directly to raw variable deltaTime without clamping lets a single OS stutter tunnel players straight through walls.',
      topics: [
        'Real-time loop anatomy: poll input, fixed simulation update, render interpolation, and VSync',
        'Fixed-timestep accumulator pattern and spiral-of-death frame-delta clamping',
        'Interpolating between previous and current simulation states for smooth high-refresh rendering',
        'Deterministic PRNG seeding (PCG/Xoshiro) for reproducible replays and bug reports',
      ],
      dependsOn: ['gamedev-core-language', 'input-action-mapping'],
      languages: ['cpp', 'c-sharp', 'rust'],
      resources: [
        {
          title: 'Gaffer On Games: Fix Your Timestep!',
          kind: 'article',
          author: 'Glenn Fiedler',
          url: 'https://gafferongames.com/post/fix_your_timestep/',
          free: true,
          note: 'The canonical explanation of fixed-timestep accumulators and render interpolation.',
        },
      ],
    },
    {
      id: 'coordinate-spaces-transforms',
      title: 'Scene graphs & coordinate spaces',
      level: 'foundation',
      summary:
        'Objects in a game live simultaneously in local model space, hierarchical parent space, world space, camera view space, and screen space. Understanding transform hierarchies, dirty-flag world matrix propagation, and left- vs right-handed coordinate conventions prevents upside-down meshes and misaligned hitboxes. Recomputing an entire scene tree recursively every frame or mixing Y-up and Z-up conventions silently breaks weapons, sockets, and camera targets.',
      topics: [
        'Model, world, view, clip, NDC, and screen coordinate spaces',
        'Parent-child transform hierarchies, inverse transforms, and dirty-flag caching',
        'Handedness conventions, basis vectors, and converting between engine/DCC asset axes',
        'Unprojecting screen cursor coordinates into world-space picking rays',
      ],
      dependsOn: ['game-math-linear-algebra'],
      languages: ['cpp', 'c-sharp', 'rust'],
      resources: [
        {
          title: 'LearnOpenGL: Coordinate Systems',
          kind: 'docs',
          url: 'https://learnopengl.com/Getting-started/Coordinate-Systems',
          free: true,
          note: 'Step-by-step derivation of model, view, and projection coordinate transforms.',
        },
      ],
    },
    {
      id: '2d-rendering-sprites-cameras',
      title: '2D rendering, cameras & tilemaps',
      level: 'foundation',
      summary:
        'Even in 2D games, modern rendering runs on the GPU using textured quad batches, sprite atlases, and orthographic viewports. Mastering texture atlasing, pixel-snapped camera follow with look-ahead damping, parallax layers, and Y-sorted transparency lets you ship clean 2D worlds at thousands of sprites per frame. Drawing one texture bind per tile instead of batching by atlas quickly turns a simple 2D scene into a CPU draw-call bottleneck.',
      topics: [
        'Sprite batching, texture atlases, UV coordinates, and avoiding texture bleeding/seams',
        'Orthographic cameras, aspect-ratio scaling, dead-zone framing, and screen-shake decay',
        'Tilemap chunking, auto-tiling bitmasks, and isometric vs top-down depth sorting',
        'Pixel-art crispness: nearest-neighbor filtering, integer zoom, and sub-pixel camera jitter',
      ],
      dependsOn: ['game-loop-fixed-timestep', 'coordinate-spaces-transforms'],
      languages: ['cpp', 'c-sharp', 'rust'],
      resources: [
        {
          title: 'Godot Engine Documentation: 2D rendering & cameras',
          kind: 'docs',
          url: 'https://docs.godotengine.org/en/stable/tutorials/2d/index.html',
          free: true,
        },
      ],
    },
    {
      id: 'collision-detection-spatial',
      title: 'Collision detection & spatial indexing',
      level: 'core',
      summary:
        'Testing every object against every other object scales as O(n^2) and collapses as soon as a scene holds a few hundred bullets and props. Splitting collision into a fast broad phase (uniform grids, spatial hashes, quadtrees, or dynamic BVHs) followed by exact narrow-phase tests (AABB, circle/sphere, capsule, SAT, GJK/EPA) keeps physics fast and exact. Using naive point-in-box checks for fast projectiles without swept raycasts lets bullets skip right past thin walls.',
      topics: [
        'Broad-phase acceleration: uniform grids, spatial hashing, quadtrees/octrees, and dynamic BVH trees',
        'Narrow-phase primitives: AABB, OBB, sphere, capsule, and ray/sphere-cast intersection tests',
        'Convex polygon/polyhedron collision via Separating Axis Theorem (SAT) and GJK/EPA',
        'Continuous Collision Detection (CCD) and swept shapes to prevent high-speed tunneling',
        'Collision layers, masks, and trigger volumes vs solid colliders',
      ],
      dependsOn: ['coordinate-spaces-transforms'],
      languages: ['cpp', 'c-sharp', 'rust'],
      resources: [
        {
          title: 'Box2D Documentation: Collision & Spatial Trees',
          kind: 'docs',
          url: 'https://box2d.org/documentation/',
          free: true,
          note: 'Clear reference for practical broad-phase BVHs, shapes, and contact manifolds.',
        },
      ],
    },
    {
      id: 'physics-response-kinematics',
      title: 'Rigid-body physics & character controllers',
      level: 'core',
      summary:
        'Real-time game physics splits into simulated rigid bodies (crates, ragdolls, vehicles) and kinematic character controllers that must feel snappy rather than physically slippery. Understanding semi-implicit Euler integration, impulse-based contact resolution, friction, and custom collide-and-slide character movement lets you prevent snagging on floor seams and bouncy slopes. Putting a player directly on a pure dynamic rigid body without custom grounding and slope rules almost always produces floaty, frustrating controls.',
      topics: [
        'Numerical integration: explicit vs semi-implicit (symplectic) Euler and Verlet stability',
        'Impulse-based collision resolution, restitution, friction, and sequential impulse solvers',
        'Kinematic character controllers: capsule sweep collide-and-slide, step-up, and slope clamping',
        'Joints, constraints, sleeping bodies for stability, and physics sub-stepping',
      ],
      dependsOn: ['game-loop-fixed-timestep', 'collision-detection-spatial'],
      languages: ['cpp', 'c-sharp', 'rust'],
      resources: [
        {
          title: 'Jolt Physics Documentation & Architecture',
          kind: 'docs',
          url: 'https://jrouwe.github.io/JoltPhysics/',
          free: true,
          note: 'Modern open-source multi-threaded 3D physics engine architecture and API docs.',
        },
      ],
    },
    {
      id: 'gameplay-architecture-ecs',
      title: 'Component & ECS architecture',
      level: 'core',
      summary:
        'Deep object-oriented inheritance trees (Entity → LivingEntity → FlyingShootingBoss) break down rapidly as game designers remix behaviors mid-production. Composing entities from small data components—whether in Unity/Godot component trees or cache-friendly Entity Component Systems (ECS) using sparse sets or archetypes—keeps gameplay rules modular and easy to iterate on. Overusing global event buses or deep inheritance chains creates tangled frame-order bugs where systems depend silently on update order.',
      topics: [
        'Composition over inheritance: Unity/Unreal component models vs pure Entity Component Systems (ECS)',
        'Generational entity handles to eliminate dangling pointers after entity destruction',
        'ECS storage layouts: archetype tables (Flecs/Bevy) vs sparse sets (EnTT)',
        'Explicit system execution phases, command buffers for deferred spawn/despawn, and event queues',
      ],
      dependsOn: ['game-loop-fixed-timestep'],
      languages: ['cpp', 'c-sharp', 'rust'],
      resources: [
        {
          title: 'Game Programming Patterns (Free Web Edition)',
          kind: 'book',
          author: 'Robert Nystrom',
          url: 'https://gameprogrammingpatterns.com/',
          free: true,
          note: 'Essential chapters on Component, Object Pool, Data Locality, and Update Method.',
        },
      ],
    },
    {
      id: 'character-fsm-animation',
      title: 'State machines, animation & feel',
      level: 'core',
      summary:
        'Characters switch constantly between idle, run, jump, crouch, attack, hitstun, and climb states, each governing animations, hitboxes, and legal cancels. Modeling character control with hierarchical state machines, skeletal blend trees, root motion, and animation event frames keeps combat and movement crisp and readable. Encoding transitions as nested boolean flags (isJumping && !isAttacking && canDash) rapidly explodes into unfixable soft-locks.',
      topics: [
        'Finite and hierarchical state machines (FSM/HFSM) with explicit enter/tick/exit hooks',
        '2D sprite frame timing and 3D skeletal skinning, bone hierarchies, and cross-fade blend trees',
        'Inverse Kinematics (IK) for foot placement, aim offsets, and additive animation layers',
        'Combat & game-feel polish: hitstop, anticipation/follow-through frames, and animation-driven hitbox windows',
      ],
      dependsOn: ['gameplay-architecture-ecs'],
      languages: ['cpp', 'c-sharp', 'rust'],
      resources: [
        {
          title: 'Game Programming Patterns: State',
          kind: 'article',
          author: 'Robert Nystrom',
          url: 'https://gameprogrammingpatterns.com/state.html',
          free: true,
        },
      ],
    },
    {
      id: 'game-audio-systems',
      title: 'Interactive audio & mixing',
      level: 'core',
      summary:
        'Sound carries half of a game’s impact and spatial awareness, from footsteps warning of an approaching enemy to adaptive music swelling in combat. Structuring audio around mixer buses, voice-count limits, pitch/volume randomization, 3D distance attenuation, and dedicated middleware like FMOD or Wwise makes audio sound alive without clipping. Triggering raw audio files per collision frame without cooldowns or voice stealing creates deafening phasing blasts and audio thread dropouts.',
      topics: [
        'Audio thread real-time constraints: lock-free command queues and zero allocation on callbacks',
        'Voice management, priority stealing, cooldowns, and randomized pitch/variation containers',
        '3D spatialization, Doppler, occlusion/obstruction raycasts, and reverb zones',
        'Mixer buses, sidechain ducking, snapshots, and adaptive vertical/horizontal music layers',
      ],
      dependsOn: ['gameplay-architecture-ecs'],
      languages: ['cpp', 'c-sharp'],
      resources: [
        {
          title: 'FMOD Documentation: Core & Studio API',
          kind: 'docs',
          url: 'https://www.fmod.com/docs',
          free: true,
          note: 'Industry-standard interactive audio engine documentation covering buses, events, and 3D audio.',
        },
      ],
    },
    {
      id: 'game-ui-serialization',
      title: 'HUD, UI scaling & save systems',
      level: 'core',
      summary:
        'Menus, HUDs, inventories, and save files are often the most player-facing systems in a game, yet teams frequently bolt them on at the end. Building resolution-independent anchored UI with full gamepad focus navigation alongside versioned, atomic save files protects players from corrupted progress and unreadable text on 4K or handheld screens. Overwriting a save file in place instead of writing to a temp file and atomically renaming destroys player saves whenever the game crashes or power drops.',
      topics: [
        'Resolution-independent UI layout, safe-zone margins (TV overscan/notches), and DPI scaling',
        'Full keyboard and gamepad focus graphs, accessibility remapping, subtitles, and colorblind palettes',
        'Versioned save-file schemas (binary/JSON/SQLite), checksums, and atomic temp-write + rename',
        'Separating persistent progression state from transient level state and cloud-save conflict prompts',
      ],
      dependsOn: ['2d-rendering-sprites-cameras', 'gameplay-architecture-ecs'],
      languages: ['cpp', 'c-sharp', 'rust'],
      resources: [
        {
          title: 'Game Accessibility Guidelines',
          kind: 'docs',
          url: 'https://gameaccessibilityguidelines.com/',
          free: true,
          note: 'Practical motor, cognitive, vision, and hearing checklist used across studios.',
        },
      ],
    },
    {
      id: '3d-rendering-pipeline-shaders',
      title: '3D graphics pipeline & shaders',
      level: 'advanced',
      summary:
        'Modern 3D engines talk to GPUs through explicit graphics APIs (Vulkan, Direct3D 12, Metal, WebGPU) or engine render pipelines executing programmable vertex and fragment shaders. Understanding vertex buffers, index buffers, rasterization, depth buffering, perspective-correct interpolation, and GPU synchronization barriers gives you mastery over visual fidelity and draw-call performance. Submitting thousands of tiny meshes with redundant pipeline state switches starves the GPU while the CPU saturates a single thread.',
      topics: [
        'Programmable graphics pipeline: input assembly, vertex shader, rasterizer, depth/stencil test, fragment shader',
        'Vertex/index buffers, uniform/storage buffers, descriptor sets, and mipmapped texture sampling',
        'Writing shaders in HLSL/GLSL/WGSL: UV transforms, normal mapping, alpha test vs alpha blending',
        'Depth precision, reversed-Z depth buffers to eliminate Z-fighting, and transparency sorting',
        'Modern API concepts: command buffers, pipeline state objects (PSOs), and GPU/CPU frame-in-flight sync',
      ],
      dependsOn: ['2d-rendering-sprites-cameras'],
      languages: ['cpp', 'rust', 'c-sharp'],
      resources: [
        {
          title: 'LearnOpenGL',
          kind: 'docs',
          url: 'https://learnopengl.com/',
          free: true,
          note: 'Clear hands-on progression through buffers, shaders, lighting, and framebuffers.',
        },
        {
          title: 'Vulkan Tutorial',
          kind: 'docs',
          url: 'https://vulkan-tutorial.com/',
          free: true,
          note: 'Explicit modern graphics API walkthrough covering swapchains, PSOs, and synchronization.',
        },
      ],
    },
    {
      id: 'pbr-lighting-shadows',
      title: 'PBR materials, lighting & shadows',
      level: 'advanced',
      summary:
        'Physically Based Rendering (PBR) replaced ad-hoc Phong lighting by conserving energy across albedo, metallic, roughness, and normal maps so assets look consistent under any light rig. Implementing Cook-Torrance microfacet BRDFs, Image-Based Lighting (IBL), Cascaded Shadow Maps (CSM), and forward+ or deferred shading produces believable scenes within tight millisecond budgets. Sampling sRGB albedo textures without linearizing them—or skipping slope-scaled shadow bias—causes washed-out lighting and severe shadow acne.',
      topics: [
        'Linear vs sRGB color pipelines, gamma encoding, and HDR tone mapping (ACES/AgX)',
        'Microfacet PBR (Cook-Torrance GGX): Fresnel, normal distribution, geometry masking, and metallic/roughness',
        'Image-Based Lighting (IBL): irradiance maps, prefiltered environment cubemaps, and BRDF LUTs',
        'Shadow mapping: PCF filtering, receiver bias, Peter Panning, and Cascaded Shadow Maps (CSM)',
        'Forward vs Deferred vs Forward+ (clustered/tiled) shading trade-offs for many lights and MSAA',
      ],
      dependsOn: ['3d-rendering-pipeline-shaders'],
      languages: ['cpp', 'rust'],
      resources: [
        {
          title: 'LearnOpenGL: PBR Theory & IBL',
          kind: 'docs',
          url: 'https://learnopengl.com/PBR/Theory',
          free: true,
        },
        {
          title: 'Filament: Physically Based Rendering Guide',
          kind: 'docs',
          url: 'https://google.github.io/filament/Filament.html',
          free: true,
          note: 'Production-grade mathematical and shader reference from Google’s Filament renderer.',
        },
      ],
    },
    {
      id: 'post-processing-visibility',
      title: 'Culling, LODs & post-processing',
      level: 'advanced',
      summary:
        'The fastest triangle to shade is the one you never send to the rasterizer. Combining frustum and Hi-Z occlusion culling, mesh Levels of Detail (LODs), GPU instancing, and render-graph post-processing passes (bloom, SSAO, TAA) scales complex worlds without blowing your 16.6ms budget. Rendering full-resolution post-processing passes on mobile or skipping instancing for foliage quickly makes fragment bandwidth the dominant bottleneck.',
      topics: [
        'Frustum culling, portal/PVS visibility, and GPU-driven Hi-Z occlusion culling',
        'Mesh LODs, HLODs, impostors, GPU instancing, and Indirect Draw (MultiDrawIndirect)',
        'Render graphs / frame graphs for transient render-target aliasing and automatic barriers',
        'Post-processing stack: SSAO/GTAO, separable bloom, depth of field, motion blur, and TAA/upscaling',
      ],
      dependsOn: ['pbr-lighting-shadows'],
      languages: ['cpp', 'rust'],
      resources: [
        {
          title: 'Real-Time Rendering Resources Portal',
          kind: 'docs',
          url: 'https://www.realtimerendering.com/',
          free: true,
          note: 'Curated references on culling, LODs, render graphs, and real-time shading.',
        },
      ],
    },
    {
      id: 'navigation-pathfinding-ai',
      title: 'NavMeshes, A* & steering behaviors',
      level: 'advanced',
      summary:
        'Believable non-player characters need to navigate stairs, doorways, moving crowds, and dynamic barricades without getting stuck on corners. Building polygon Navigation Meshes (Recast/Detour), running A* with string-pulling (funnel algorithm), and layering local collision avoidance (RVO/ORCA) produces natural group movement. Relying on uniform 2D grids in 3D multi-floor levels wastes megabytes of memory and produces robotic zigzag walking paths.',
      topics: [
        'Graph search for games: A*, weighted heuristics, hierarchical pathfinding (HPA*), and flow fields',
        'Navigation Meshes (NavMesh) generation, off-mesh links (jumps/ladders), and funnel string-pulling',
        'Steering behaviors: seek, arrive, pursue, obstacle avoidance, and crowd RVO/ORCA velocity obstacles',
        'Time-slicing pathfinding queries across frames so 100 agents never spike a single tick',
      ],
      dependsOn: ['collision-detection-spatial', 'gameplay-architecture-ecs'],
      languages: ['cpp', 'c-sharp', 'rust'],
      resources: [
        {
          title: 'Red Blob Games: Introduction to A* & Pathfinding',
          kind: 'article',
          author: 'Amit Patel',
          url: 'https://www.redblobgames.com/pathfinding/a-star/introduction.html',
          free: true,
          note: 'Interactive visual guide to A*, heuristics, flow fields, and grid/graph search.',
        },
      ],
    },
    {
      id: 'agent-decision-ai',
      title: 'Behavior trees, utility AI & sensing',
      level: 'advanced',
      summary:
        'Good game AI is designed to be readable, dramatic, and fun to play against rather than superhumanly optimal. Pairing sensory memory (vision cones, hearing events, blackboard facts) with Behavior Trees, Utility AI scoring, or Goal-Oriented Action Planning (GOAP) lets designers author tactical squads that flank, telegraph attacks, and react believably. Letting enemies omnisciently know the player’s exact position through walls feels unfair and breaks stealth gameplay immediately.',
      topics: [
        'AI perception: vision cones, line-of-sight raycasts, sound propagation, and decaying memory blackboards',
        'Behavior Trees: sequences, selectors, decorators, parallel nodes, and running states',
        'Utility AI response curves, hysteresis to prevent rapid goal oscillation, and GOAP planning',
        'Squad coordination: attack tokens, cover-point scoring (EQS), and telegraphing barks',
      ],
      dependsOn: ['navigation-pathfinding-ai', 'character-fsm-animation'],
      languages: ['cpp', 'c-sharp', 'lua'],
      resources: [
        {
          title: 'Unreal Engine Documentation: Behavior Trees & EQS',
          kind: 'docs',
          url: 'https://dev.epicgames.com/documentation/en-us/unreal-engine/behavior-trees-in-unreal-engine',
          free: true,
        },
      ],
    },
    {
      id: 'multiplayer-netcode',
      title: 'Netcode, prediction & lag compensation',
      level: 'advanced',
      optional: true,
      summary:
        'Over the public internet, packets arrive 40–150ms late, out of order, or vanish completely—yet players expect instant local movement and fair hit detection. Building UDP-based authoritative servers with snapshot interpolation, client-side prediction + server reconciliation (or rollback netcode for fighters), and server-side hit rewind hides latency without trusting the client. Sending raw game logic over TCP causes head-of-line blocking freezes whenever a single packet drops.',
      topics: [
        'UDP transport patterns: reliability/ordering channels, bit-packing, and delta-compressed snapshots',
        'Authoritative server architecture, client-side prediction, and input replay reconciliation',
        'Entity interpolation buffers and server-side lag compensation (hitbox rewind) for shooters',
        'Deterministic lockstep and GGPO-style rollback netcode for fighting and RTS games',
        'Bandwidth budgeting, relevancy filtering, and defending against speed/teleport/wallhack cheats',
      ],
      dependsOn: ['physics-response-kinematics', 'gameplay-architecture-ecs'],
      languages: ['cpp', 'c-sharp', 'rust'],
      resources: [
        {
          title: 'Gaffer On Games: Networked Physics & Game Networking',
          kind: 'article',
          author: 'Glenn Fiedler',
          url: 'https://gafferongames.com/categories/game-networking/',
          free: true,
          note: 'Practical series on UDP reliability, state synchronization, and snapshot compression.',
        },
        {
          title: 'Gabriel Gambetta: Fast-Paced Multiplayer',
          kind: 'article',
          author: 'Gabriel Gambetta',
          url: 'https://www.gabrielgambetta.com/client-server-game-architecture.html',
          free: true,
        },
      ],
    },
    {
      id: 'procedural-content-tools',
      title: 'Level tools, scripting & PCG',
      level: 'advanced',
      optional: true,
      summary:
        'Engines succeed or fail on iteration speed: if tweaking a jump arc or enemy wave requires a three-minute C++ recompile, gameplay quality suffers. Embedding lightweight scripting languages (Lua/C#), live hot-reloading, Dear ImGui debug inspectors, and deterministic procedural generation (Simplex noise, Wave Function Collapse) multiplies creative output. Building procedural generators without seed reproducibility or playability constraints produces unwinnable levels that are impossible to debug.',
      topics: [
        'In-engine debug overlays, Gizmos, console commands, and Dear ImGui inspector tools',
        'Data-driven design: ScriptableObjects, hot-reloadable JSON/TOML tables, and embedded Lua scripting',
        'Procedural generation: Perlin/Simplex/Worley noise, Poisson disk sampling, and Wave Function Collapse',
        'Validating procedural layouts with connectivity/solvability checks and fixed-seed regression tests',
      ],
      dependsOn: ['game-ui-serialization', 'navigation-pathfinding-ai'],
      languages: ['cpp', 'c-sharp', 'lua'],
      resources: [
        {
          title: 'Red Blob Games: Procedural Map Generation & Noise',
          kind: 'article',
          author: 'Amit Patel',
          url: 'https://www.redblobgames.com/',
          free: true,
        },
      ],
    },
    {
      id: 'data-oriented-memory-design',
      title: 'Data-oriented design & allocators',
      level: 'expert',
      summary:
        'Modern CPUs spend hundreds of cycles stalled waiting for DRAM whenever a game chases pointers across fragmented heap allocations. Organizing hot simulation loops as Structure-of-Arrays (SoA), pre-allocating frame arenas and object pools, and eliminating per-frame GC allocations turn erratic hitches into rock-steady frame times. Calling new/malloc or allocating C# closures inside Update() triggers heap fragmentation and multi-millisecond stop-the-world GC spikes right in the middle of combat.',
      topics: [
        'CPU cache lines, spatial locality, Structure-of-Arrays (SoA) vs Array-of-Structures (AoS), and hot/cold splitting',
        'Custom allocators: linear/bump frame arenas, fixed-size pools, free lists, and stack allocators',
        'Zero-allocation hot paths in C# (structs, Span<T>, ArrayPool, avoiding boxing/LINQ in Update)',
        'Fiber/job-system multithreading for parallel physics, animation skinning, and culling',
      ],
      dependsOn: ['physics-response-kinematics', 'gameplay-architecture-ecs'],
      languages: ['cpp', 'rust', 'c-sharp'],
      resources: [
        {
          title: 'Data-Oriented Design (Online Book)',
          kind: 'book',
          author: 'Richard Fabian',
          url: 'https://www.dataorienteddesign.com/dodbook/',
          free: true,
          note: 'In-depth guide to structuring game data and transformations around CPU caches.',
        },
      ],
    },
    {
      id: 'cpu-gpu-frame-profiling',
      title: 'CPU/GPU profiling & RenderDoc',
      level: 'expert',
      summary:
        'Hitting a locked 60 FPS (16.6ms) or 120 FPS (8.3ms) requires knowing whether a frame is CPU-bound, GPU vertex/fragment-bound, or stalled on pipeline barriers. Capturing instrumented CPU timelines (Tracy, Superluminal, Unreal Insights) alongside GPU frame captures in RenderDoc, PIX, or Nsight Graphics pinpoints exact shaders, overdraw hotspots, and sync bubbles. Optimizing shader math when the frame is actually CPU draw-call bound yields zero frame-rate gain.',
      topics: [
        'Determining CPU-bound vs GPU-bound frames and reading CPU/GPU sync bubbles',
        'Instrumented CPU timelines with Tracy Profiler, Optick, Unity Profiler, or Unreal Insights',
        'GPU frame dissection in RenderDoc, PIX, and NVIDIA Nsight Graphics: draw calls, overdraw, register pressure',
        'Shader occupancy, texture bandwidth, wave/warp divergence, and PSO pre-warming to stop shader-compile stutter',
      ],
      dependsOn: ['post-processing-visibility', 'data-oriented-memory-design'],
      languages: ['cpp', 'c-sharp', 'rust'],
      resources: [
        {
          title: 'RenderDoc Official Documentation',
          kind: 'docs',
          url: 'https://renderdoc.org/docs/',
          free: true,
          note: 'Standard standalone graphics debugger for Vulkan, D3D11/12, and OpenGL frame inspection.',
        },
      ],
    },
    {
      id: 'asset-pipelines-streaming',
      title: 'Asset cooking, compression & streaming',
      level: 'expert',
      summary:
        'Source PNGs, WAVs, and FBX/glTF files are far too large and slow to load straight into a shipping game. An offline asset-cooking pipeline converts source art into GPU-native block-compressed textures (BC7/ASTC), quantized vertex buffers, compressed audio banks, and packed archives that stream asynchronously without frame hitches. Shipping uncompressed RGBA textures or decoding PNGs on the main thread during level transitions blows VRAM budgets and freezes audio.',
      topics: [
        'GPU block-compressed texture formats (BC1–BC7 for desktop, ASTC for mobile) and mipmap generation',
        'Mesh optimization: vertex cache optimization (meshoptimizer), quantization, and meshlets',
        'Packed virtual filesystems, async I/O streaming, reference-counted asset handles, and VRAM budgets',
        'Content-hash incremental asset cooking so artists see changes in seconds rather than hours',
      ],
      dependsOn: ['post-processing-visibility', 'game-audio-systems'],
      languages: ['cpp', 'c-sharp', 'rust'],
      resources: [
        {
          title: 'Khronos KTX2 & Basis Universal Specification',
          kind: 'docs',
          url: 'https://www.khronos.org/ktx/',
          free: true,
          note: 'Open standard container for GPU-ready supercompressed textures and mipmaps.',
        },
      ],
    },
    {
      id: 'platform-certification-shipping',
      title: 'Target budgets, certification & shipping',
      level: 'expert',
      summary:
        'Finishing a game means shipping a deterministic, crash-free vertical slice or full build that passes platform compliance across diverse PC GPUs, handhelds, or consoles. Establishing hard CPU, GPU, RAM, and VRAM budgets early, automating soak tests and shader-cache precompilation, and meeting store certification checks (Steam Deck, console TCR/TRC) separate hobby prototypes from shipped titles. Leaving packaging, controller disconnect handling, and min-spec testing until launch week causes emergency delays.',
      topics: [
        'Hard per-platform budgets: frame time, peak RAM/VRAM, load times, and install footprint',
        'Automated smoke/soak tests (bot playthroughs), deterministic replay regression, and crash minidumps',
        'Platform compliance (console TRC/TCR, Steam Deck Verified): controller disconnect, suspend/resume, save quotas',
        'Reproducible release builds, symbol archiving, delta patching, and post-launch telemetry',
      ],
      dependsOn: ['cpu-gpu-frame-profiling', 'asset-pipelines-streaming', 'agent-decision-ai'],
      languages: ['cpp', 'c-sharp', 'rust'],
      resources: [
        {
          title: 'Steamworks Documentation: Building & Uploading Applications',
          kind: 'docs',
          url: 'https://partner.steamgames.com/doc/sdk/uploading',
          free: true,
          note: 'Practical documentation on depots, build pipelines, Steam Input, and release packaging.',
        },
      ],
    },
  ],
  projects: [
    {
      id: 'game-dev-fixed-timestep-arena',
      title: 'Fixed-timestep arcade arena with replay',
      level: 'foundation',
      pitch:
        'Build a crisp 2D arcade arena game using a decoupled fixed-timestep accumulator, render interpolation, and an abstract action-mapped input layer supporting both keyboard and gamepad. Record player inputs with a deterministic PRNG seed so any match replays identically at 30Hz, 60Hz, and 144Hz.',
      skills: ['Game loop', 'Fixed timesteps', 'Input mapping', 'Linear algebra'],
      milestones: [
        'Implement a fixed 60Hz simulation loop with delta clamping and interpolated sprite rendering.',
        'Build an action input layer with radial stick dead zones, jump/dash input buffering, and rebinding.',
        'Record frame-stamped input streams and replay a 60-second match identically across different monitor caps.',
        'Add damped camera follow, subtle screen-shake decay, and particle bursts from an object pool.',
      ],
      stretch: 'Add an on-screen frame-time graph showing simulation tick duration vs render time.',
    },
    {
      id: 'game-dev-tilemap-platformer',
      title: 'Tactile 2D platformer with custom physics',
      level: 'foundation',
      pitch:
        'Build a precision 2D platformer featuring a custom kinematic character controller with collide-and-slide movement, one-way platforms, slopes, coyote time, and corner correction. Avoid black-box rigid-body physics so every jump arc and landing feels exact.',
      skills: ['Collision detection', 'Coordinate spaces', '2D rendering', 'Game feel'],
      milestones: [
        'Load multi-layer tilemaps and batch-render sprites from a single texture atlas without edge seams.',
        'Implement AABB swept collision with separate X/Y resolution, slopes, and moving platforms.',
        'Tune variable-height jumps, coyote time, jump buffering, and apex gravity reduction.',
        'Build an in-game debug overlay showing hitboxes, velocity vectors, and ground-check rays.',
      ],
      stretch: 'Serialize level progress and best split times using atomic versioned save files.',
    },
    {
      id: 'game-dev-spatial-physics-sandbox',
      title: '2D rigid-body & spatial-hash sandbox',
      level: 'core',
      pitch:
        'Implement a 2D physics engine from scratch supporting circles and convex polygons (SAT), a spatial-hash broad phase, and an iterative impulse solver with friction and stacking stability. Benchmark 1,000 colliding bodies comparing naive O(n^2) checks against your spatial hash.',
      skills: ['SAT collision', 'Spatial hashing', 'Impulse physics', 'Performance benchmarking'],
      milestones: [
        'Implement circle and convex polygon narrow-phase collision returning contact points, normals, and depth.',
        'Add a spatial-hash broad phase and measure broad-phase candidate pair reduction at 1,000 bodies.',
        'Implement semi-implicit Euler integration and a sequential impulse solver with Baumgarte stabilization.',
        'Add body sleeping so tall stacks of 30 crates settle cleanly without jittering.',
      ],
      stretch: 'Add Continuous Collision Detection (swept ray/circle) so fast bullets never tunnel thin walls.',
    },
    {
      id: 'game-dev-ecs-action-prototype',
      title: 'ECS combat prototype with FSM & adaptive audio',
      level: 'core',
      pitch:
        'Architect a top-down action prototype using an Entity Component System (or strict component architecture) with generational entity handles, hierarchical character state machines, animation-driven hitbox windows, and spatialized audio buses. Prove that combat rules run headless in automated unit tests.',
      skills: ['ECS architecture', 'State machines', 'Interactive audio', 'UI & save systems'],
      milestones: [
        'Implement generational entity IDs and deferred command buffers for safe mid-frame spawns and deaths.',
        'Model player and enemy states (idle, windup, active, recovery, hitstun) with explicit transition tables.',
        'Integrate spatialized sound effects with pitch variation, voice limits, and combat music intensity layers.',
        'Write headless deterministic simulation tests verifying damage, knockback, and win/loss restarts.',
      ],
      stretch: 'Add full gamepad UI navigation, subtitle captions, and a colorblind-friendly HUD palette.',
    },
    {
      id: 'game-dev-pbr-renderer',
      title: 'PBR 3D renderer with shadows & RenderDoc audit',
      level: 'advanced',
      pitch:
        'Write a 3D renderer using Vulkan, WebGPU, Direct3D 12, or OpenGL 4.6 supporting glTF scene loading, Cook-Torrance PBR materials, Image-Based Lighting, Cascaded Shadow Maps, and HDR ACES tone mapping. Inspect and optimize a full frame capture in RenderDoc.',
      skills: ['3D graphics pipeline', 'PBR & IBL', 'Cascaded shadow maps', 'RenderDoc'],
      milestones: [
        'Load glTF 2.0 meshes, tangent-space normal maps, and linear/sRGB textures into GPU buffers.',
        'Implement metallic-roughness GGX PBR shading with prefiltered IBL cubemaps and BRDF LUT.',
        'Add Cascaded Shadow Maps with PCF soft filtering and reversed-Z depth precision.',
        'Capture the frame in RenderDoc, eliminate redundant state binds, and document pass GPU timings.',
      ],
      stretch: 'Add GPU frustum culling with MultiDrawIndirect and a separable HDR bloom pass.',
    },
    {
      id: 'game-dev-tactical-squad-ai',
      title: 'NavMesh & tactical squad AI playground',
      level: 'advanced',
      pitch:
        'Build a multi-room 3D level where a squad of agents navigates a Navigation Mesh with local crowd avoidance, sensory vision/hearing blackboards, and Behavior Trees or Utility AI. Watch agents take cover, flank last-known player positions, and coordinate via attack tokens.',
      skills: ['NavMesh & A*', 'Steering & RVO', 'Behavior trees', 'AI perception'],
      milestones: [
        'Generate or load a NavMesh and run time-sliced A* pathfinding with funnel string-pulling.',
        'Add RVO/steering crowd avoidance so 20 agents pass through narrow doorways without deadlocking.',
        'Implement vision cones, noise alerts, and decaying last-known-position blackboards.',
        'Build a live AI debugger rendering each agent’s active behavior node, sightlines, and cover scores.',
      ],
      stretch: 'Add an Environmental Query System (EQS) grid scoring cover points dynamically as the player moves.',
    },
    {
      id: 'game-dev-authoritative-netcode-brawler',
      title: 'Authoritative UDP multiplayer arena',
      level: 'advanced',
      pitch:
        'Engineer a networked multiplayer arena over UDP with a server-authoritative simulation, client-side prediction, server reconciliation, and interpolated remote entities. Inject 120ms latency and 5% packet loss to prove local controls stay responsive while preventing client speed hacks.',
      skills: ['UDP netcode', 'Client prediction', 'Snapshot interpolation', 'Lag compensation'],
      milestones: [
        'Design bit-packed input and delta-compressed world snapshot packets over UDP.',
        'Implement client-side movement prediction with ring-buffered input replay on server corrections.',
        'Smooth remote players with an interpolation buffer and add server-side hitbox rewind for shots.',
        'Test under simulated 120ms RTT, 30ms jitter, and 5% packet loss, logging correction error metrics.',
      ],
      stretch: 'Add a toggleable network telemetry HUD showing RTT, packet loss, and bandwidth in kbps.',
    },
    {
      id: 'game-dev-dod-job-engine',
      title: 'Data-oriented engine & asset cooker benchmark',
      level: 'expert',
      pitch:
        'Refactor a 50,000-entity simulation from object-oriented heap pointers to a Structure-of-Arrays ECS backed by linear frame arenas, a multithreaded job system, and a BC7/ASTC asset-cooking pipeline. Profile cache misses and frame times with Tracy or perf.',
      skills: ['Data-oriented design', 'Custom allocators', 'CPU/GPU profiling', 'Asset cooking'],
      milestones: [
        'Capture baseline OOP frame time, allocation count, and L1/LLC cache-miss rates at 50,000 entities.',
        'Convert hot transform, velocity, and culling data to contiguous SoA arrays with frame arena allocators.',
        'Parallelize update and frustum-culling batches across worker threads with zero lock contention.',
        'Build an offline cooker emitting KTX2 compressed textures and optimized binary mesh packs.',
      ],
      stretch: 'Stream world chunks asynchronously from disk with zero frame spikes over 16.6ms.',
    },
    {
      id: 'game-dev-shipped-vertical-slice',
      title: 'Certified playable vertical slice with budgets',
      level: 'expert',
      pitch:
        'Deliver one complete, polished, reproducible level packaged for release with documented CPU, GPU, RAM, and VRAM budgets, zero-hitch PSO pre-warming, automated bot soak testing, and full controller/accessibility compliance.',
      skills: ['Frame profiling', 'Asset budgets', 'Release engineering', 'System integration'],
      milestones: [
        'Define and enforce hard budgets (16.6ms frame time, VRAM cap, load time) verified in release builds.',
        'Run a 2-hour automated bot soak test verifying zero memory leaks, crashes, or stuck states.',
        'Verify controller hot-unplug, alt-tab/suspend recovery, atomic save migration, and accessibility options.',
        'Build a reproducible signed/packaged release artifact with archived debug symbols and telemetry report.',
      ],
      stretch: 'Ship the vertical slice on itch.io or Steam playtest and triage real crash dumps from external players.',
    },
  ],
  certifications: [],
  books: [
    'game-patterns',
    'real-time-rendering',
    'real-time-collision',
    'game-ai',
    'effective-modern-cpp',
  ],
}
