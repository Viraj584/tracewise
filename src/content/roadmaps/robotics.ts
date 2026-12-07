import type { Roadmap } from '../schema'

export const roadmap: Roadmap = {
  id: 'robotics',
  title: 'Robotics engineering',
  summary:
    'Integrate rigid-body kinematics, real-time sensing, probabilistic state estimation, feedback control, motion planning, and fault-tolerant ROS 2 software into physical autonomous machines.',
  visual: 'i2c-bus',
  outcome: 'Robotics software engineer, perception/SLAM engineer, or controls engineer',
  nodes: [
    {
      "id": "robotics-cpp-python-lang",
      "title": "C++ & Python foundations for robotics",
      "level": "foundation",
      "summary": "Robotics runs on a two-language split: C++ for real-time control loops, SLAM, and embedded firmware where microsecond latency matters, and Python for rapid ROS 2 prototyping, perception, and planning. Build fluency in both before diving into ROS 2 middleware.",
      "topics": [
        "Modern C++: RAII, smart pointers, references, STL containers, threads, and CMake",
        "Python fundamentals + NumPy for kinematics, transforms, and ROS 2 scripts",
        "C basics for microcontroller firmware, interrupts, and serial/CAN drivers",
        "Build & debug workflow on Linux (colcon, gdb, compiler warnings)"
      ],
      "dependsOn": [],
      "languages": [
        "cpp",
        "python",
        "c"
      ],
      "resources": [
        {
          "title": "Learn C++ (learncpp.com)",
          "kind": "docs",
          "url": "https://www.learncpp.com/",
          "free": true
        },
        {
          "title": "The Official Python Tutorial",
          "kind": "docs",
          "url": "https://docs.python.org/3/tutorial/",
          "free": true
        }
      ]
    },
    {
      id: 'rigid-body-transforms-frames',
      title: 'Coordinate frames, SE(3) & TF trees',
      level: 'foundation',
      summary:
        'A robot continuously transforms measurements between camera optics, LiDAR mounts, IMU axes, wheel bases, and global maps—every bug in frame convention sends the machine driving into the nearest wall. Mastering right-handed REP-103 conventions, homogeneous transformation matrices in SE(3), unit quaternions, and kinematic transform trees (TF2) guarantees spatial consistency across subsystems. Confusing active point transforms with passive frame changes—or applying rotation and translation in reversed order—creates subtle mirrored offsets that only appear during turns.',
      topics: [
        'Right-handed coordinate conventions (ROS REP-103: X-forward, Y-left, Z-up) and optical camera frames',
        '3D rotations: SO(3) rotation matrices, unit quaternions, axis-angle, and gimbal-lock pitfalls of Euler angles',
        'Homogeneous transformation matrices in SE(3), transform composition, and exact rigid-body inversion',
        'Time-indexed transform trees (`map -> odom -> base_link -> sensor_link`) and lookup interpolation',
      ],
      dependsOn: [],
      languages: ['cpp', 'python'],
      resources: [
        {
          title: 'ROS 2 Documentation: TF2 Tutorials & Coordinate Frame Conventions (REP-105)',
          kind: 'docs',
          url: 'https://docs.ros.org/en/jazzy/Tutorials/Intermediate/Tf2/Tf2-Main.html',
          free: true,
          note: 'Standard industry reference for multi-frame trees and `map`/`odom`/`base_link` semantics.',
        },
      ],
    },
    {
      id: 'robotics-embedded-actuators',
      title: 'Motors, encoders, power & field buses',
      level: 'foundation',
      summary:
        'Robotics software meets physical inertia, gear backlash, voltage sags, and electromagnetic noise at the actuator and microcontroller boundary. Understanding brushed DC, BLDC (FOC), and stepper motors, quadrature/absolute encoders, H-bridge/ESC drivers, LiPo battery safety, and deterministic industrial buses (CAN/CAN-FD, RS-485, SPI, I2C) prevents toasted boards and erratic motion. Powering motors and compute from the same unregulated rail without brownout isolation reboots the onboard computer every time the robot accelerates hard.',
      topics: [
        'Actuator physics: DC, brushless (BLDC with Field-Oriented Control), servo, and stepper torque-speed curves',
        'Feedback sensors: incremental quadrature encoders, index pulses, magnetic/optical absolute encoders, and gearing',
        'Power architecture: LiPo/LiFePO4 cells, BMS protection, buck regulators, fuses, and hardware E-stop relays',
        'Deterministic robot buses: CAN / CAN-FD, RS-485 (Dynamixel/Modbus), UART, SPI, and I2C',
      ],
      dependsOn: ['robotics-cpp-python-lang'],
      languages: ['c', 'cpp'],
      resources: [
        {
          title: 'FIRST / WPILib: Actuators, Sensors & Control Systems Basics',
          kind: 'docs',
          url: 'https://docs.wpilib.org/en/stable/',
          free: true,
          note: 'Clear practical engineering documentation on motor controllers, encoders, CAN buses, and kinematics.',
        },
      ],
    },
    {
      id: 'ros2-middleware-architecture',
      title: 'ROS 2 nodes, DDS, QoS & URDF',
      level: 'foundation',
      summary:
        'ROS 2 is the standard middleware for modular robotics, decoupling drivers, perception, planning, and control across typed topics, services, and cancellable actions over DDS. Configuring Quality of Service (QoS) profiles—Reliable vs Best-Effort, Volatile vs Transient-Local—alongside composable intra-process nodes, URDF/Xacro kinematic descriptions, and launch files builds clean, inspectable robot architectures. Subscribing with mismatched QoS reliability silently drops every message without throwing an exception.',
      topics: [
        'ROS 2 computation graph: nodes, lifecycle (managed) nodes, topics, services, and long-running actions',
        'DDS Quality of Service (QoS): reliability, durability, history depth, deadline, and liveliness policies',
        'Robot modeling with URDF/Xacro: links, joints, inertial tensors, visual vs collision geometry, and RViz2',
        'Intra-process zero-copy composition, parameter servers, launch files, and CLI introspection (`ros2 topic/doctor`)',
      ],
      dependsOn: ['robotics-cpp-python-lang', 'rigid-body-transforms-frames'],
      languages: ['cpp', 'python'],
      resources: [
        {
          title: 'ROS 2 Official Documentation (Jazzy / Humble)',
          kind: 'docs',
          url: 'https://docs.ros.org/en/jazzy/',
          free: true,
          note: 'Authoritative tutorials and design docs covering DDS QoS, lifecycle nodes, and TF2.',
        },
      ],
    },
    {
      id: 'mobile-kinematics-odometry',
      title: 'Wheeled kinematics & encoder odometry',
      level: 'foundation',
      summary:
        'Mobile bases translate motor wheel velocities into body linear and angular twists (`v_x, v_y, omega`) governed by non-holonomic constraints like differential drive, Ackermann steering, or holonomic swerve/mecanum wheels. Integrating wheel encoder ticks via exact arc or midpoint Runge-Kutta integration produces high-rate continuous local odometry while exposing how wheel slip and tire-radius error accumulate unbounded drift. Treating uncalibrated wheel odometry as global truth leads to meters of heading error within a single hallway.',
      topics: [
        'Kinematic models: differential drive, Ackermann (bicycle model), omnidirectional mecanum, and swerve drive',
        'Forward kinematics (wheel speeds → body twist) and inverse kinematics (commanded twist → wheel speeds)',
        'Encoder tick-to-meter scaling, velocity estimation filtering, and exact arc / RK2 odometry integration',
        'Quantifying systematic errors (wheel diameter, wheelbase width) vs non-systematic wheel slip drift',
      ],
      dependsOn: ['rigid-body-transforms-frames', 'robotics-embedded-actuators'],
      languages: ['cpp', 'python'],
      resources: [
        {
          title: 'Modern Robotics: Online Videos & Companion Code (Lynch & Park)',
          kind: 'course',
          url: 'https://hades.mech.northwestern.edu/index.php/Modern_Robotics',
          free: true,
          note: 'Free textbook PDF, lecture videos, and Python/C++ libraries from Northwestern University.',
        },
      ],
    },
    {
      id: 'manipulator-kinematics-jacobians',
      title: 'Forward/inverse kinematics & Jacobians',
      level: 'foundation',
      summary:
        'Articulated robotic arms and legged limbs map joint angles to end-effector 6-DoF poses through kinematic chains parameterized by Product of Exponentials (PoE) or Denavit-Hartenberg (DH) conventions. Computing analytical or damped-least-squares numerical Inverse Kinematics (IK) and velocity Jacobians lets you command smooth Cartesian trajectories and detect kinematic singularities before joint velocities explode. Inverting a near-singular Jacobian directly without damping sends joints slamming into mechanical stops at maximum speed.',
      topics: [
        'Forward kinematics via Product of Exponentials (screw theory) and Denavit-Hartenberg parameters',
        'Inverse kinematics: closed-form geometric solutions vs iterative Newton-Raphson and Levenberg-Marquardt',
        'Geometric and analytical Jacobians: mapping joint velocities to spatial twists and torques to wrench (`tau = J^T * F`)',
        'Kinematic singularities, manipulability ellipsoids, and null-space redundancy resolution',
      ],
      dependsOn: ['rigid-body-transforms-frames'],
      languages: ['cpp', 'python'],
      resources: [
        {
          title: 'Modern Robotics: Kinematics, Velocity & Statics Companion',
          kind: 'course',
          url: 'https://hades.mech.northwestern.edu/index.php/Modern_Robotics',
          free: true,
        },
      ],
    },
    {
      id: 'sensor-physics-calibration',
      title: 'IMU, LiDAR, cameras & calibration',
      level: 'core',
      summary:
        'Real sensors are noisy, biased, rolling-shutter distorted, and mounted millimeters off CAD drawings—never clean textbook numbers. Characterizing IMU Allan variance (gyro bias random walk), calibrating camera intrinsics (focal length, lens distortion) and hand-eye/LiDAR-camera extrinsics, and hardware-synchronizing timestamps (PTP/PPS) turn raw measurements into trustworthy geometric constraints. Feeding unsynchronized camera and IMU frames with 40ms timestamp skew causes state estimators to diverge every time the robot rotates rapidly.',
      topics: [
        'IMU error models: accelerometer/gyro white noise, temperature-dependent bias drift, and Allan variance',
        'Camera pinhole model, radial/tangential lens distortion, Zhang chessboard calibration, and stereo rectification',
        'Extrinsic calibration (camera-IMU via Kalibr, LiDAR-camera target alignment) and mounting rigidity',
        'Time synchronization: monotonic clocks, PTP/NTP, hardware trigger pulses, and motion-skew deskewing',
      ],
      dependsOn: ['ros2-middleware-architecture', 'robotics-embedded-actuators'],
      languages: ['cpp', 'python'],
      resources: [
        {
          title: 'OpenCV Documentation: Camera Calibration and 3D Reconstruction',
          kind: 'docs',
          url: 'https://docs.opencv.org/4.x/d9/d0c/group__calib3d.html',
          free: true,
        },
      ],
    },
    {
      id: 'feedback-control-pid',
      title: 'PID loops, feedforward & actuator limits',
      level: 'core',
      summary:
        'Feedback control continuously compares desired reference trajectories against measured states to drive physical actuators accurately despite friction, slopes, and changing payloads. Combining model-based feedforward (velocity, acceleration, gravity compensation) with well-tuned PID loops, derivative low-pass filtering, and integrator anti-windup produces fast, critically damped responses within voltage and torque limits. Leaving out anti-windup lets the integral term saturate wildly while an actuator is blocked, triggering violent overshoot once freed.',
      topics: [
        'Proportional, Integral, and Derivative (PID) terms, steady-state error, overshoot, and settling time',
        'Practical discrete PID: fixed-dt execution, derivative-on-measurement, low-pass filtering, and clamping anti-windup',
        'Feedforward + feedback control: kS static friction, kV velocity, kA acceleration, and gravity compensation',
        'Cascaded control loops (outer position → middle velocity → inner current/torque) and frequency stability margins',
      ],
      dependsOn: ['mobile-kinematics-odometry'],
      languages: ['cpp', 'python', 'c'],
      resources: [
        {
          title: 'Controls Engineering in FRC (Online Book)',
          kind: 'book',
          author: 'Tyler Veness',
          url: 'https://file.tavsys.net/control/controls-engineering-in-frc.pdf',
          free: true,
          note: 'Remarkably clear practical guide covering PID, state-space LQR, Kalman filters, and motion profiling.',
        },
      ],
    },
    {
      id: 'probability-bayes-kalman',
      title: 'Bayesian filtering, EKF & sensor fusion',
      level: 'core',
      summary:
        'Because every individual sensor fails under specific conditions—wheel encoders slip on wet floors, IMUs drift quadratically in position, GPS drops indoors—robots fuse multiple complementary sensors probabilistically. Implementing Bayes filters, linear Kalman Filters, Extended Kalman Filters (EKF), and Unscented Kalman Filters (UKF) with realistic process (`Q`) and measurement (`R`) covariances plus Mahalanobis outlier gating produces smooth, calibrated pose estimates. Tuning `Q` and `R` blindly without checking normalized innovation squared (NIS) produces overconfident filters that ignore real sensor corrections.',
      topics: [
        'Recursive Bayes filtering: prediction (motion model) and measurement update steps',
        'Kalman Filter, Extended Kalman Filter (EKF) linearization Jacobians, and Unscented Kalman Filter (UKF)',
        'Error-State Kalman Filters (ESKF) for 3D orientation on manifolds without quaternion norm drift',
        'Sensor fusion practice (`robot_localization`), covariance tuning, outlier gating (Mahalanobis distance), and NIS checks',
      ],
      dependsOn: ['mobile-kinematics-odometry', 'sensor-physics-calibration'],
      languages: ['cpp', 'python'],
      resources: [
        {
          title: 'Kalman and Bayesian Filters in Python (Open Interactive Book)',
          kind: 'book',
          author: 'Roger Labbe',
          url: 'https://github.com/rlabbe/Kalman-and-Bayesian-Filters-in-Python',
          free: true,
          note: 'Intuitive Jupyter-based guide from Bayes intuition through EKF, UKF, and particle filters.',
        },
      ],
    },
    {
      id: 'robot-perception-vision-lidar',
      title: 'Vision, fiducials & 3D point clouds',
      level: 'core',
      summary:
        'Perception turns raw camera pixels and 3D LiDAR scans into geometric features, free-space estimates, and semantic obstacles within strict onboard latency budgets. Combining classical geometry (AprilTag fiducials, PnP pose estimation, voxel-grid downsampling, RANSAC plane/ground segmentation, ICP scan matching) with edge-accelerated neural detectors (YOLO/TensorRT) gives reliable situational awareness. Running heavy Python point-cloud loops on raw 100,000-point scans instead of downsampled C++/PCL pipelines drops perception below 2Hz.',
      topics: [
        '2D/3D fiducial pose estimation (AprilTags / ArUco + Perspective-n-Point) and stereo depth geometry',
        '3D point cloud processing: voxel downsampling, statistical outlier removal, RANSAC ground/plane fitting',
        'Scan registration with Iterative Closest Point (ICP), Point-to-Plane ICP, and Normal Distributions Transform (NDT)',
        'Deploying real-time object detection/segmentation on edge GPUs (ONNX Runtime, TensorRT) with 3D projection',
      ],
      dependsOn: ['sensor-physics-calibration'],
      languages: ['cpp', 'python'],
      resources: [
        {
          title: 'Open3D Official Documentation: Geometry & Registration',
          kind: 'docs',
          url: 'https://www.open3d.org/docs/release/',
          free: true,
        },
      ],
    },
    {
      id: 'mapping-occupancy-costmaps',
      title: 'Occupancy grids, voxel maps & costmaps',
      level: 'core',
      summary:
        'Autonomous robots need an internal spatial representation of free space, static walls, dynamic pedestrians, and unknown frontiers before planning a single safe move. Building log-odds 2D occupancy grids, 3D OctoMap/Voxel/TSDF/ESDF maps, and layered navigation costmaps with inscribed/circumscribed footprint inflation converts sensor hits into actionable clearance fields. Forgetting ray-tracing clearing or omitting robot footprint inflation lets planners hug walls until overhanging bumpers collide.',
      topics: [
        'Log-odds Bayesian occupancy grid updates via Bresenham/DDA ray casting and clamping saturation',
        '3D spatial maps: OctoMap, Voxel grids, Truncated Signed Distance Fields (TSDF), and Euclidean SDFs',
        'Layered 2D/3D costmaps: static map, dynamic obstacle/voxel marking & clearing, and exponential inflation',
        'Handling negative obstacles (drop-offs/stairs), dynamic obstacle decay, and map serialization',
      ],
      dependsOn: ['probability-bayes-kalman', 'robot-perception-vision-lidar'],
      languages: ['cpp', 'python'],
      resources: [
        {
          title: 'Nav2 Documentation: Costmap 2D & Voxel Layers',
          kind: 'docs',
          url: 'https://docs.nav2.org/configuration/packages/configuring-costmaps.html',
          free: true,
        },
      ],
    },
    {
      id: 'simulation-digital-twins',
      title: 'Physics simulation (Gazebo, MuJoCo, Isaac)',
      level: 'core',
      summary:
        'Testing every control tweak directly on a 40kg robot is slow, expensive, and hazardous; high-fidelity physics simulation lets you run thousands of edge cases before touching hardware. Building accurate URDF/MJCF models with realistic mass/inertia tensors, joint friction, contact stiffness, and synthetic sensor noise in Gazebo, MuJoCo, or Isaac Sim speeds development tenfold. Leaving placeholder unit inertia tensors (`I = diag(1,1,1)`) or zero sensor noise in simulation creates brittle controllers that oscillate wildly on the real machine.',
      topics: [
        'Choosing simulators: Gazebo (ROS 2 native sensors), MuJoCo (fast contact/RL), and NVIDIA Isaac Sim (photorealistic)',
        'Accurate physical modeling: CAD mass/inertia tensors, wheel friction cones, joint damping, and actuator latency',
        'Synthetic noisy sensors (LiDAR, RGB-D, IMU) and deterministic simulated clock (`/clock`) stepping',
        'Headless CI regression worlds running automated mission tests on every pull request',
      ],
      dependsOn: ['ros2-middleware-architecture', 'manipulator-kinematics-jacobians'],
      languages: ['cpp', 'python'],
      resources: [
        {
          title: 'Gazebo Official Documentation (Harmonic / Ionic)',
          kind: 'docs',
          url: 'https://gazebosim.org/docs',
          free: true,
        },
        {
          title: 'MuJoCo Official Documentation',
          kind: 'docs',
          url: 'https://mujoco.readthedocs.io/en/stable/overview.html',
          free: true,
        },
      ],
    },
    {
      id: 'slam-localization-amcl',
      title: 'Localization (AMCL) & Graph SLAM',
      level: 'advanced',
      summary:
        'Navigating an environment accurately requires either localizing within a known map—using Adaptive Monte Carlo Localization (particle filters) that can recover from kidnapped-robot jumps—or building the map simultaneously while localizing (SLAM). Modern Graph SLAM separates a real-time scan-matching frontend from a pose-graph backend that detects loop closures and distributes accumulated drift globally via nonlinear least squares. Accepting a single false-positive loop closure in a repetitive corridor instantly folds an entire building map on top of itself.',
      topics: [
        'Monte Carlo Localization (Particle Filter / AMCL): motion sampling, beam/likelihood-field weighting, KLD resampling',
        'SLAM architecture: odometry + scan-matching frontend vs pose-graph optimization backend',
        'Loop closure detection, robust loss kernels (Huber/Cauchy/PCM) to reject false-positive corridors',
        'Production packages: `slam_toolbox`, Cartographer, FAST-LIO2, and evaluating ATE/RPE trajectory error',
      ],
      dependsOn: ['mapping-occupancy-costmaps'],
      languages: ['cpp', 'python'],
      resources: [
        {
          title: 'Cyrill Stachniss: SLAM Course Lectures (University of Bonn)',
          kind: 'video',
          author: 'Cyrill Stachniss',
          url: 'https://www.ipb.uni-bonn.de/msr2-2020/',
          free: true,
          note: 'Gold-standard university lectures on Bayes filters, EKF, particle filters, and Graph SLAM.',
        },
      ],
    },
    {
      id: 'global-local-motion-planning',
      title: 'A*/Hybrid A*, RRT* & kinodynamic planning',
      level: 'advanced',
      summary:
        'A shortest geometric polyline through a grid is useless if a car-like robot cannot turn sharply enough to follow it or if a 7-DoF arm clips a table in configuration space (C-space). Selecting between grid/lattice search (A*, Hybrid A* with Dubins/Reeds-Shepp curves for non-holonomic steering) and sampling-based planners (RRT*, PRM*, BIT* in OMPL) followed by path smoothing generates collision-free, dynamically feasible routes. Planning for a zero-radius point without checking the oriented footprint polygon crashes rectangular robots around every corner.',
      topics: [
        'Configuration space (C-space), oriented footprint collision checking, and stopping-distance margins',
        'Graph and lattice planners: Dijkstra, A*, Theta*, and Hybrid A* with Dubins / Reeds-Shepp steering curves',
        'High-dimensional sampling planners: RRT, RRT*, PRM, Informed RRT*, and OMPL integration',
        'Path post-processing: shortcutting, cubic/quintic spline smoothing, and time-optimal velocity profiling',
      ],
      dependsOn: ['mapping-occupancy-costmaps'],
      languages: ['cpp', 'python'],
      resources: [
        {
          title: 'Open Motion Planning Library (OMPL) Documentation',
          kind: 'docs',
          url: 'https://ompl.kavrakilab.org/',
          free: true,
          note: 'Standard C++/Python library for sampling-based motion planning.',
        },
      ],
    },
    {
      id: 'trajectory-optimization-mpc',
      title: 'State-space control, LQR & MPC',
      level: 'advanced',
      summary:
        'Single-input PID controllers struggle with coupled multi-axis dynamics like quadrotors, inverted pendulums, legged robots, and high-speed autonomous vehicles operating right at tire-friction or torque limits. Formulating state-space models (`x_dot = Ax + Bu`), Linear Quadratic Regulators (LQR), and receding-horizon Model Predictive Control (MPC) solves constrained optimization problems in real time at 20–100Hz using QP solvers (OSQP, qpOASES, acados). Running an un-warm-started nonlinear solver without a strict iteration deadline risks timing overruns mid-maneuver.',
      topics: [
        'State-space modeling, linearization around operating points, controllability, and observability',
        'Linear Quadratic Regulator (LQR / iLQR) and trajectory tracking (Pure Pursuit, Stanley, LTV-LQR)',
        'Model Predictive Control (MPC): receding horizon, state/input inequality constraints, and soft obstacle costs',
        'Real-time optimization solvers (OSQP, CasADi, acados) with warm-starting and deterministic runtime bounds',
      ],
      dependsOn: ['feedback-control-pid', 'manipulator-kinematics-jacobians'],
      languages: ['cpp', 'python'],
      resources: [
        {
          title: 'MIT 6.8210: Underactuated Robotics (Russ Tedrake — Free Online Textbook)',
          kind: 'book',
          author: 'Russ Tedrake',
          url: 'https://underactuated.mit.edu/',
          free: true,
          note: 'World-class open textbook covering dynamics, LQR, Lyapunov stability, and trajectory optimization.',
        },
      ],
    },
    {
      id: 'navigation-stack-behavior-trees',
      title: 'Nav2, local controllers & behavior trees',
      level: 'advanced',
      summary:
        'Real autonomous missions require orchestrating global replanning, reactive local obstacle avoidance (MPPI, DWB, Regulated Pure Pursuit), recovery behaviors, docking, and battery returns cleanly. Structuring mission logic with Behavior Trees (`BehaviorTree.CPP`) inside stacks like ROS 2 Nav2 keeps complex preemption, fallback, and recovery flows transparent and inspectable. Hardcoding mission orchestration in giant switch statements makes pausing, canceling, or recovering from blocked hallways unmaintainable.',
      topics: [
        'ROS 2 Nav2 architecture: planner server, controller server, smoother, recovery server, and lifecycle manager',
        'Reactive local trajectory controllers: Regulated Pure Pursuit, DWB, and Model Predictive Path Integral (MPPI)',
        'Mission orchestration with Behavior Trees: fallbacks, sequences, decorators, blackboards, and preemption',
        'Recovery behaviors: costmap clearing, safe backup, spin/wait, and operator escalation',
      ],
      dependsOn: ['slam-localization-amcl', 'global-local-motion-planning', 'feedback-control-pid'],
      languages: ['cpp', 'python'],
      resources: [
        {
          title: 'Nav2 Official Documentation',
          kind: 'docs',
          url: 'https://docs.nav2.org/',
          free: true,
          note: 'Production ROS 2 mobile navigation framework docs, tuning guides, and BT reference.',
        },
      ],
    },
    {
      id: 'manipulation-grasping-moveit',
      title: 'MoveIt 2, arm planning & grasping',
      level: 'advanced',
      optional: true,
      summary:
        'Mobile manipulators and industrial arms must reach cluttered shelves without self-collision, regulate contact forces during insertion, and compute stable 6-DoF grasps from noisy depth images. Combining MoveIt 2 planning scenes, signed-distance collision checking, impedance/admittance force control, and learned grasp synthesizers bridges geometric kinematics with physical interaction. Running pure high-gain position control during rigid part insertion jams grippers and trips joint torque faults on sub-millimeter misalignments.',
      topics: [
        'MoveIt 2 planning scene, OctoMap collision environments, ACM self-collision matrices, and Pilz/OMPL planners',
        'Cartesian servoing (`moveit_servo`), time-optimal trajectory parameterization (TOTG), and joint limits',
        'Contact-rich manipulation: force/torque sensing, compliance, impedance, and admittance control',
        '6-DoF grasp synthesis (antipodal scoring, GraspNet/Contact-GraspNet) and eye-in-hand visual servoing',
      ],
      dependsOn: ['manipulator-kinematics-jacobians', 'robot-perception-vision-lidar'],
      languages: ['cpp', 'python'],
      resources: [
        {
          title: 'MoveIt 2 Official Documentation & Tutorials',
          kind: 'docs',
          url: 'https://moveit.picknik.ai/main/index.html',
          free: true,
        },
      ],
    },
    {
      id: 'robot-learning-sim2real',
      title: 'Imitation learning, RL & sim-to-real',
      level: 'advanced',
      optional: true,
      summary:
        'For complex contact dynamics—bipedal walking, dexterous manipulation, deformable fabrics—learned policies trained via GPU-parallel reinforcement learning (PPO) or teleoperated imitation learning (ACT, Diffusion Policy) outperform hand-crafted heuristics. Bridging the sim-to-real gap demands domain randomization (friction, mass, motor latency, lighting), careful action-space design (PD position targets rather than raw torques), and safe real-world rollout shields. Deploying an RL policy without modeling actuator delay or filtering high-frequency action chatter destroys gearboxes in minutes.',
      topics: [
        'Massively parallel RL training in MuJoCo/MJX or Isaac Lab (PPO, reward shaping, curriculum learning)',
        'Behavior cloning and visuomotor imitation learning (ACT, Diffusion Policy, VLA foundations)',
        'Sim-to-real transfer: domain randomization (dynamics, latency, visuals), system ID, and action smoothing',
        'Runtime safety filters (Control Barrier Functions / torque & velocity clamps) wrapping learned policies',
      ],
      dependsOn: ['simulation-digital-twins', 'trajectory-optimization-mpc'],
      languages: ['python', 'cpp'],
      resources: [
        {
          title: 'MIT 6.4210: Robotic Manipulation (Russ Tedrake — Free Online Textbook)',
          kind: 'book',
          author: 'Russ Tedrake',
          url: 'https://manipulation.mit.edu/',
          free: true,
          note: 'Covers perception, grasping, contact geometry, and modern visuomotor policy learning.',
        },
      ],
    },
    {
      id: 'realtime-control-rtos-linux',
      title: 'Hard real-time control (`PREEMPT_RT`) & EtherCAT',
      level: 'expert',
      summary:
        'A 1kHz torque or balancing loop cannot tolerate a 15ms Linux garbage-collection pause, page fault, or mutex priority inversion without losing stability. Engineering deterministic control loops using `ros2_control`, Linux `PREEMPT_RT` (`mlockall`, `SCHED_FIFO`, CPU isolation `isolcpus`), lock-free SPSC ring buffers, and EtherCAT/CANopen fieldbuses guarantees bounded microsecond jitter. Calling `malloc`, `std::cout`, or blocking file I/O inside a real-time control callback silently breaks determinism under load.',
      topics: [
        'Linux `PREEMPT_RT` configuration: `SCHED_FIFO`, `mlockall`, `isolcpus`, IRQ affinity, and `cyclictest` jitter measurement',
        'Real-time safe C++: zero heap allocation on hot loops, lock-free SPSC queues, and priority-inheritance mutexes',
        'Hardware abstraction with `ros2_control` (ResourceManager, HardwareInterface, controller_manager)',
        'Deterministic industrial fieldbuses: EtherCAT distributed clocks and CANopen CiA-402 motor drives',
      ],
      dependsOn: ['trajectory-optimization-mpc', 'ros2-middleware-architecture'],
      languages: ['cpp', 'c'],
      resources: [
        {
          title: 'ros2_control Official Documentation',
          kind: 'docs',
          url: 'https://control.ros.org/master/index.html',
          free: true,
          note: 'Standard real-time hardware interface and controller framework for ROS 2 robots.',
        },
      ],
    },
    {
      id: 'multi-sensor-vio-factor-graphs',
      title: 'Factor graphs, GTSAM & Visual-Inertial Odometry',
      level: 'expert',
      summary:
        'High-precision drones, autonomous cars, and field robots achieve centimeter-level pose estimation by replacing single-step filters with sparse nonlinear factor graphs (GTSAM, Ceres, g2o) that jointly optimize camera features, IMU preintegration, LiDAR planes, wheel odometry, and RTK-GNSS. Understanding Lie-group (`SO(3)`/`SE(3)`) manifold optimization, IMU preintegration between keyframes, and incremental smoothing (iSAM2) unlocks state-of-the-art localization. Ignoring observability constraints (like unexcited scale in monocular vision or yaw drift without magnetometer/GPS) causes silent estimator collapse.',
      topics: [
        'Factor graphs and sparse nonlinear least squares (Gauss-Newton, Levenberg-Marquardt, Schur complement)',
        'Optimization on Lie groups (`SO(3)`, `SE(3)`) and incremental smoothing via iSAM2 (GTSAM)',
        'IMU preintegration on manifolds for tightly-coupled Visual-Inertial (VIO) and LiDAR-Inertial Odometry (LIO)',
        'Marginalization, sliding-window estimators, degenerate-scene detection (featureless tunnels), and RTK-GNSS fusion',
      ],
      dependsOn: ['slam-localization-amcl'],
      languages: ['cpp'],
      resources: [
        {
          title: 'GTSAM Official Documentation & Factor Graphs for Robot Perception',
          kind: 'docs',
          url: 'https://gtsam.org/',
          free: true,
          note: 'Open-source C++/Python factor-graph optimization library and seminal primer by Frank Dellaert.',
        },
      ],
    },
    {
      id: 'functional-safety-fault-handling',
      title: 'Safety architecture, watchdogs & E-stops',
      level: 'expert',
      summary:
        'Autonomous robots carry kinetic energy around humans, so safety cannot depend on an application-layer Python script staying alive. Designing layered safety architectures—hardware STO (Safe Torque Off) E-stop circuits, microcontroller heartbeat watchdogs, stale-timestamp sensor rejection, velocity/power limiting, and fail-safe degraded stop modes aligned with ISO 10218 / ISO 3691-4 / ISO 13849—keeps people and hardware safe when software crashes. Relying on a software ROS topic to stop motors fails the instant a Wi-Fi link drops or the main compute node hangs.',
      topics: [
        'Hardware safety layers: dual-channel E-stop relays, Safe Torque Off (STO), safety-rated LiDAR zones',
        'Firmware watchdogs: command timeout dead-man switches (`cmd_vel` staleness) and heartbeat monitors',
        'Diagnostics aggregators, sensor-health gating (stale timestamps, frozen frames, NaN guards), and safe-stop states',
        'Hazard Analysis and Risk Assessment (HARA), FMEA, and robotics safety standards (ISO 13849, ISO 3691-4, ISO 10218)',
      ],
      dependsOn: ['realtime-control-rtos-linux', 'navigation-stack-behavior-trees'],
      languages: ['cpp', 'c'],
      resources: [
        {
          title: 'ROS 2 Design: Managed Lifecycle Nodes & Diagnostics',
          kind: 'docs',
          url: 'https://design.ros2.org/articles/node_lifecycle.html',
          free: true,
        },
      ],
    },
    {
      id: 'telemetry-bag-replay-testing',
      title: 'Rosbag2/MCAP replay, HIL & observability',
      level: 'expert',
      summary:
        'Debugging an intermittent field failure is impossible if you cannot replay the exact sensor timeline that triggered it. Recording structured MCAP/rosbag2 telemetry with synchronized timestamps, visualizing live/recorded timelines in Foxglove Studio, running deterministic bag-replay regression suites, and testing embedded boards on Hardware-in-the-Loop (HIL) benches turn field incidents into permanent automated tests. Recording uncompressed raw 4K video at 60Hz fills the onboard SSD in minutes and stalls real-time nodes with disk I/O contention.',
      topics: [
        'High-rate logging with MCAP / rosbag2, topic throttling, H.264 video compression, and ring-buffer incident capture',
        'Timeline inspection, 3D TF/point-cloud/plot scrubbing, and custom panels in Foxglove Studio / PlotJuggler',
        'Deterministic replay testing against recorded failure scenarios (`--clock` playback) and metric regression gates',
        'Hardware-in-the-Loop (HIL) benches exercising real motor controllers and safety watchdogs automatically',
      ],
      dependsOn: ['simulation-digital-twins', 'navigation-stack-behavior-trees'],
      languages: ['cpp', 'python', 'bash'],
      resources: [
        {
          title: 'MCAP Specification & ROS 2 Bag Storage Docs',
          kind: 'docs',
          url: 'https://mcap.dev/',
          free: true,
          note: 'Standard high-performance log container format for robotics telemetry and replay.',
        },
      ],
    },
    {
      id: 'field-deployment-fleet-ops',
      title: 'Field bring-up, OTA updates & fleet ops',
      level: 'expert',
      summary:
        'Moving from one lab prototype to a fleet operating reliably on customer floors shifts the hardest problems to calibration drift, network dropouts, thermal envelopes, and zero-brick over-the-air (OTA) deployments. Using immutable A/B rootfs OS images (Mender/RAUC), containerized ROS 2 workspaces, automated post-shipping calibration checks, and fleet-level health dashboards makes remote robots maintainable at scale. Pushing untested live `apt upgrade` commands over SSH into remote field robots guarantees bricked machines requiring an airplane ticket to recover.',
      topics: [
        'Atomic A/B rootfs OTA updates (RAUC/Mender), rollback health checks, and reproducible Docker/OCI robot images',
        'Pre-mission self-tests: sensor connectivity, calibration sanity, battery SoC, and brake/E-stop verification',
        'Intermittent-connectivity telemetry sync, remote log triage, and low-bandwidth teleoperation assist',
        'Fleet coordination, multi-robot traffic management (Open-RMF), and Mean Time Between Interventions (MTBI)',
      ],
      dependsOn: ['functional-safety-fault-handling', 'telemetry-bag-replay-testing', 'multi-sensor-vio-factor-graphs'],
      languages: ['bash', 'python', 'cpp'],
      resources: [
        {
          title: 'Open-RMF (Robotics Middleware Framework) Documentation',
          kind: 'docs',
          url: 'https://osrf.github.io/ros2multirobotbook/',
          free: true,
          note: 'Open-source framework for heterogeneous robot fleet traffic, doors, lifts, and task dispatch.',
        },
      ],
    },
  ],
  projects: [
    {
      id: 'robotics-tf-kinematics-inspector',
      title: '3D TF2 frame tree & kinematic arm visualizer',
      level: 'foundation',
      pitch:
        'Build a ROS 2 URDF/Xacro model of a mobile base with a mounted camera, LiDAR, and 3-DoF arm, publishing dynamic TF2 transforms and projecting synthetic sensor detections into world coordinates in RViz2. Write automated unit tests verifying transform composition, inverse transforms, and REP-103 handedness.',
      skills: ['SE(3) transforms', 'TF2 trees', 'URDF / Xacro', 'ROS 2'],
      milestones: [
        'Author a parameterized URDF/Xacro robot model with accurate link origins and optical camera frame rotation.',
        'Publish live joint states and inspect the complete `map -> odom -> base_link -> sensor` TF tree in RViz2.',
        'Transform simulated camera/LiDAR landmarks into `base_link` and `map`, verifying exact round-trip inverses.',
        'Compute analytical Forward Kinematics and damped-least-squares IK for the 3-DoF arm across workspace limits.',
      ],
      stretch: 'Visualize the manipulability ellipsoid and demonstrate smooth singularity avoidance near full arm extension.',
    },
    {
      id: 'robotics-diffdrive-odometry-bench',
      title: 'Differential-drive odometry & calibration bench',
      level: 'foundation',
      pitch:
        'Implement a differential-drive kinematic model and exact-arc encoder odometry node in C++ or Python, then run a square-path calibration experiment (UMBmark) in Gazebo or on hardware to measure and correct systematic wheel-radius and track-width errors.',
      skills: ['Wheeled kinematics', 'Encoder odometry', 'Error calibration', 'Simulation'],
      milestones: [
        'Convert twist commands (`v, omega`) to left/right wheel angular velocities respecting max wheel speed clamping.',
        'Integrate noisy encoder ticks using midpoint/exact-arc odometry and publish `nav_msgs/Odometry` + TF.',
        'Drive clockwise and counter-clockwise 4-meter squares and measure closing position/heading drift.',
        'Calibrate effective wheel diameter and wheelbase from the UMBmark error and verify ≥ 70% drift reduction.',
      ],
      stretch: 'Compare Euler integration vs exact-arc integration drift during tight high-speed figure-eight turns.',
    },
    {
      id: 'robotics-ekf-sensor-fusion',
      title: '2D/3D Extended Kalman Filter pose estimator',
      level: 'core',
      pitch:
        'Write an Extended Kalman Filter from scratch fusing noisy wheel odometry, biased IMU yaw rate, and intermittent landmark/AprilTag pose fixes. Plot position error, 3-sigma covariance envelopes, and Normalized Innovation Squared (NIS) consistency while rejecting corrupted outlier spikes.',
      skills: ['Extended Kalman Filter', 'Sensor noise modeling', 'Covariance tuning', 'Outlier gating'],
      milestones: [
        'Simulate realistic wheel slip, IMU gyro bias drift, and delayed asynchronous landmark observations.',
        'Implement EKF prediction and update steps with analytical Jacobians and wrapped angle residuals.',
        'Add Mahalanobis-distance outlier gating to reject injected 5-meter GPS/landmark glitches cleanly.',
        'Verify filter consistency by plotting estimation error inside 3-sigma bounds and tuning `Q`/`R` via NIS.',
      ],
      stretch: 'Upgrade orientation tracking to an Error-State Kalman Filter (ESKF) on SO(3) with online gyro-bias estimation.',
    },
    {
      id: 'robotics-feedforward-pid-tracker',
      title: 'Feedforward + PID velocity & trajectory controller',
      level: 'core',
      pitch:
        'Design a cascaded velocity and Pure Pursuit / LTV-LQR path-tracking controller with static/velocity/acceleration feedforward, derivative filtering, and integrator anti-windup. Benchmark step response, overshoot, and cross-track error across light and heavy simulated payloads.',
      skills: ['PID & feedforward', 'Anti-windup', 'Actuator limits', 'Trajectory tracking'],
      milestones: [
        'Identify motor/base friction (`kS`), velocity (`kV`), and inertia (`kA`) constants via ramp/step tests.',
        'Implement discrete PID with derivative-on-measurement, voltage saturation clamping, and anti-windup.',
        'Track curved S-bend trajectories under 2x payload mass variation and measure RMS cross-track error.',
        'Plot command effort, saturation intervals, overshoot, and settling time in PlotJuggler.',
      ],
      stretch: 'Replace Pure Pursuit with a constrained linear MPC controller (OSQP) respecting wheel-torque and curvature bounds.',
    },
    {
      id: 'robotics-lidar-occupancy-mapper',
      title: 'Log-odds occupancy mapper & RANSAC obstacle detector',
      level: 'core',
      pitch:
        'Process real or simulated 2D/3D LiDAR scans to remove ground planes via RANSAC, update a log-odds occupancy grid using ray-casting clearing, and compute an inflated navigation costmap reflecting your robot’s true rectangular footprint.',
      skills: ['Point cloud processing', 'RANSAC', 'Occupancy grids', 'Costmap inflation'],
      milestones: [
        'Filter raw 3D point clouds with voxel-grid downsampling and RANSAC ground-plane segmentation in C++.',
        'Implement a log-odds occupancy grid with Bresenham ray tracing for both obstacle marking and free-space clearing.',
        'Compute inscribed and circumscribed footprint inflation layers over the occupancy map.',
        'Verify dynamic obstacles clear cleanly once they move out of the LiDAR field of view.',
      ],
      stretch: 'Add Point-to-Plane ICP scan matching between consecutive frames to refine noisy odometry.',
    },
    {
      id: 'robotics-kinodynamic-indoor-planner',
      title: 'Hybrid A* & RRT* footprint-aware motion planner',
      level: 'advanced',
      pitch:
        'Implement a Hybrid A* planner using Reeds-Shepp steering primitives and full oriented rectangular footprint collision checking for a tight warehouse/corridor map. Reject narrow shortcuts that fit a point robot but clip corners, then smooth the route into a velocity-profiled trajectory.',
      skills: ['Hybrid A*', 'Footprint collision', 'Path smoothing', 'Motion planning'],
      milestones: [
        'Build an oriented bounding-box / multi-circle footprint collision checker against your inflated costmap.',
        'Implement Hybrid A* over `(x, y, theta)` with an obstacle-aware non-holonomic heuristic.',
        'Prove the planner executes multi-point parallel parking and rejects corridors narrower than robot width.',
        'Smooth the output path and attach a trapezoidal/S-curve velocity profile honoring max acceleration and lateral jerk.',
      ],
      stretch: 'Integrate your planner as a custom plugin inside ROS 2 Nav2 and compare runtime against Smac Planner.',
    },
    {
      id: 'robotics-graph-slam-loop-closure',
      title: '2D/3D pose-graph SLAM with robust loop closure',
      level: 'advanced',
      pitch:
        'Build a pose-graph SLAM pipeline using GTSAM or Ceres that stitches scan-matched odometry factors with loop-closure constraints detected via scan descriptors. Prove robustness by injecting false-positive loop closures and verifying Huber/PCM kernels prevent map corruption.',
      skills: ['Graph SLAM', 'GTSAM / nonlinear least squares', 'Loop closure', 'ATE / RPE evaluation'],
      milestones: [
        'Extract relative pose constraints from consecutive LiDAR scans using ICP/NDT matching.',
        'Construct a pose graph in GTSAM and optimize trajectories globally upon detecting loop closures.',
        'Add robust loss kernels (Huber/Cauchy) and test resilience against injected ambiguous-corridor false matches.',
        'Compute Absolute Trajectory Error (ATE) and Relative Pose Error (RPE) against ground truth.',
      ],
      stretch: 'Fuse IMU preintegration factors between LiDAR keyframes to handle aggressive high-rate rotations.',
    },
    {
      id: 'robotics-realtime-ros2-control-loop',
      title: 'Deterministic 1kHz `ros2_control` & safety watchdog',
      level: 'expert',
      pitch:
        'Implement a zero-allocation C++ `ros2_control` hardware interface and real-time controller running under Linux `PREEMPT_RT` (or lock-free thread instrumentation) paired with a hardware-style watchdog that drops motors to Safe Torque Off within 50ms of stale telemetry or fault injection.',
      skills: ['Real-time C++', 'ros2_control', 'PREEMPT_RT', 'Safety watchdogs'],
      milestones: [
        'Write a lock-free, zero-allocation real-time control loop verified with allocation hooks and `cyclictest`.',
        'Integrate ROS 2 managed lifecycle states (`unconfigured -> inactive -> active -> error`) cleanly.',
        'Enforce command-age watchdogs, velocity/torque clamps, NaN input rejection, and E-stop latch recovery.',
        'Measure loop-period jitter histogram (p50/p99/max) under synthetic CPU/disk stress.',
      ],
      stretch: 'Connect the controller to a real microcontroller over CAN-FD with hardware dead-man timer cutoffs.',
    },
    {
      id: 'robotics-autonomous-delivery-rover-stack',
      title: 'Fault-tolerant autonomous delivery rover & MCAP replay',
      level: 'expert',
      pitch:
        'Assemble a full end-to-end autonomous delivery rover in Gazebo + ROS 2 Nav2 orchestrated by Behavior Trees, complete with MCAP telemetry capture, automated Foxglove replay regression tests, and verified safe-stop recovery under injected LiDAR dropout, blocked hallways, and wheel-slip faults.',
      skills: ['ROS 2 Nav2', 'Behavior Trees', 'Fault handling', 'MCAP replay testing'],
      milestones: [
        'Integrate URDF, EKF fusion, SLAM/AMCL localization, Nav2 MPPI/Hybrid-A*, and Behavior Tree mission logic.',
        'Execute multi-waypoint deliveries autonomously while re-routing dynamically around moving obstacles.',
        'Inject LiDAR freeze, TF timeout, and blocked-corridor faults to prove deterministic safe-stop and recovery.',
        'Record MCAP telemetry bags and build a headless CI replay test asserting mission metrics and zero safety violations.',
      ],
      stretch: 'Package the entire stack in reproducible OCI containers with a pre-mission self-check CLI.',
    },
  ],
  certifications: ['ipc-cis'],
  books: [
    'modern-robotics',
    'probabilistic-robotics',
    'control',
    'making-embedded',
    'reinforcement-learning',
  ],
}
