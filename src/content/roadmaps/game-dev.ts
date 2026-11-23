import type { Roadmap } from '../schema'

export const roadmap: Roadmap = {
  id: "game-dev",
  title: "Game development",
  summary: "Build interactive simulations with predictable timing and rendering.",
  visual: "game-loop",
  outcome: "Portfolio evidence: Deliver one finished level with recorded frame and memory budgets.",
  nodes: [
    {
      id: "input-state",
      title: "Input state",
      level: "foundation",
      summary: "Distinguish held input from transitions.",
      topics: ["Input state"],
      dependsOn: [],
      languages: ["cpp", "c-sharp"]
    },
    {
      id: "coordinate-spaces",
      title: "Coordinate spaces",
      level: "foundation",
      summary: "Transform local positions into world space.",
      topics: ["Coordinate spaces"],
      dependsOn: [],
      languages: ["cpp", "c-sharp"]
    },
    {
      id: "game-loop",
      title: "Game loop",
      level: "foundation",
      summary: "Separate input, update and draw phases.",
      topics: ["Game loop", "Input state", "Coordinate spaces"],
      dependsOn: ["input-state", "coordinate-spaces"],
      languages: ["cpp", "c-sharp"]
    },
    {
      id: "fixed-timesteps",
      title: "Fixed timesteps",
      level: "core",
      summary: "Accumulate elapsed time for simulation.",
      topics: ["Fixed timesteps"],
      dependsOn: ["game-loop"],
      languages: ["cpp", "c-sharp"]
    },
    {
      id: "collision-tests",
      title: "Collision tests",
      level: "core",
      summary: "Compute overlap and contact normals.",
      topics: ["Collision tests"],
      dependsOn: ["input-state"],
      languages: ["cpp", "c-sharp"]
    },
    {
      id: "resolution",
      title: "Resolution",
      level: "core",
      summary: "Resolve simple contacts without persistent penetration.",
      topics: ["Resolution", "Fixed timesteps", "Collision tests"],
      dependsOn: ["fixed-timesteps", "collision-tests"],
      languages: ["cpp", "c-sharp"]
    },
    {
      id: "entity-data",
      title: "Entity data",
      level: "core",
      summary: "Separate identity from component storage.",
      topics: ["Entity data"],
      dependsOn: ["resolution"],
      languages: ["cpp", "c-sharp"]
    },
    {
      id: "state-machines",
      title: "State machines",
      level: "core",
      summary: "Define allowed character transitions.",
      topics: ["State machines"],
      dependsOn: ["fixed-timesteps"],
      languages: ["cpp", "c-sharp"]
    },
    {
      id: "gameplay-rules",
      title: "Gameplay rules",
      level: "core",
      summary: "Test scoring and restart conditions independently.",
      topics: ["Gameplay rules", "Entity data", "State machines"],
      dependsOn: ["entity-data", "state-machines"],
      languages: ["cpp", "c-sharp"]
    },
    {
      id: "sprites-and-meshes",
      title: "Sprites and meshes",
      level: "advanced",
      summary: "Choose a representation for visible geometry.",
      topics: ["Sprites and meshes"],
      dependsOn: ["gameplay-rules"],
      languages: ["cpp", "c-sharp"]
    },
    {
      id: "camera-transforms",
      title: "Camera transforms",
      level: "advanced",
      summary: "Project world positions onto a viewport.",
      topics: ["Camera transforms"],
      dependsOn: ["entity-data"],
      languages: ["cpp", "c-sharp"]
    },
    {
      id: "render-ordering",
      title: "Render ordering",
      level: "advanced",
      summary: "Handle depth and transparent layers.",
      topics: ["Render ordering", "Sprites and meshes", "Camera transforms"],
      dependsOn: ["sprites-and-meshes", "camera-transforms"],
      languages: ["cpp", "c-sharp"]
    },
    {
      id: "pathfinding",
      title: "Pathfinding",
      level: "advanced",
      summary: "Choose costs for traversable terrain.",
      topics: ["Pathfinding"],
      dependsOn: ["render-ordering"],
      languages: ["cpp", "c-sharp"]
    },
    {
      id: "agent-steering",
      title: "Agent steering",
      level: "advanced",
      summary: "Turn a route into local motion.",
      topics: ["Agent steering"],
      dependsOn: ["sprites-and-meshes"],
      languages: ["cpp", "c-sharp"]
    },
    {
      id: "behavior-selection",
      title: "Behavior selection",
      level: "advanced",
      summary: "Switch goals from observed game state.",
      topics: ["Behavior selection", "Pathfinding", "Agent steering"],
      dependsOn: ["pathfinding", "agent-steering"],
      languages: ["cpp", "c-sharp"]
    },
    {
      id: "frame-profiling",
      title: "Frame profiling",
      level: "expert",
      summary: "Measure update and draw costs separately.",
      topics: ["Frame profiling"],
      dependsOn: ["behavior-selection"],
      languages: ["cpp", "c-sharp"]
    },
    {
      id: "asset-budgets",
      title: "Asset budgets",
      level: "expert",
      summary: "Track texture and audio memory.",
      topics: ["Asset budgets"],
      dependsOn: ["pathfinding"],
      languages: ["cpp", "c-sharp"]
    },
    {
      id: "release-builds",
      title: "Release builds",
      level: "expert",
      summary: "Package assets reproducibly for a target device.",
      topics: ["Release builds", "Frame profiling", "Asset budgets"],
      dependsOn: ["frame-profiling", "asset-budgets"],
      languages: ["cpp", "c-sharp"]
    }
  ],
  projects: [
    {
      id: "game-dev-paddle-court",
      title: "Paddle court",
      level: "foundation",
      pitch: "Keep paddle motion consistent across frame rates.",
      skills: ["Input state", "Coordinate spaces", "Game loop"]
    },
    {
      id: "game-dev-marble-maze",
      title: "Marble maze",
      level: "core",
      pitch: "Replay a recorded input stream at two render rates.",
      skills: ["Fixed timesteps", "Collision tests", "Resolution"]
    },
    {
      id: "game-dev-arena-prototype",
      title: "Arena prototype",
      level: "core",
      pitch: "Implement a replayable round with explicit victory conditions.",
      skills: ["Entity data", "State machines", "Gameplay rules"]
    },
    {
      id: "game-dev-scene-inspector",
      title: "Scene inspector",
      level: "advanced",
      pitch: "Display world bounds and camera-relative positions.",
      skills: ["Sprites and meshes", "Camera transforms", "Render ordering"]
    },
    {
      id: "game-dev-courier-swarm",
      title: "Courier swarm",
      level: "advanced",
      pitch: "Route agents around blocked tiles to shifting goals.",
      skills: ["Pathfinding", "Agent steering", "Behavior selection"]
    },
    {
      id: "game-dev-playable-vertical-slice",
      title: "Playable vertical slice",
      level: "expert",
      pitch: "Deliver one finished level with recorded frame and memory budgets.",
      skills: ["Frame profiling", "Asset budgets", "Release builds"]
    }
  ],
  certifications: ["github-actions"],
  books: ["game-patterns", "real-time-rendering"]
}

