import type { Roadmap } from '../schema'

export const roadmap: Roadmap = {
  id: 'mobile',
  title: 'Mobile engineering',
  summary:
    'Design, build, profile, and ship resilient iOS, Android, and cross-platform applications that stay responsive under memory pressure, interruptions, and unreliable networks.',
  visual: 'mobile-lifecycle',
  outcome: 'Mobile engineer (iOS, Android, or cross-platform)',
  nodes: [
    {
      "id": "mobile-core-language",
      "title": "Mobile language (Kotlin, Swift, Dart, or TypeScript)",
      "level": "foundation",
      "summary": "Choose your mobile stack’s core language first: Kotlin for Android, Swift for iOS, Dart for Flutter, or TypeScript for React Native. Mastery of null-safety, async concurrency (coroutines / async-await), and state immutability prevents crashes and UI jank.",
      "topics": [
        "Null safety, optionals, data classes/structs, and sealed types",
        "Structured concurrency: Kotlin Coroutines, Swift async/await, or Dart Futures/Streams",
        "Collections, lambdas, generics, and JSON decoding",
        "Package managers (Gradle, SwiftPM, pub, npm) and unit testing"
      ],
      "dependsOn": [],
      "languages": [
        "kotlin",
        "swift",
        "dart",
        "typescript"
      ],
      "resources": [
        {
          "title": "Kotlin Official Docs",
          "kind": "docs",
          "url": "https://kotlinlang.org/docs/home.html",
          "free": true
        },
        {
          "title": "The Swift Programming Language",
          "kind": "docs",
          "url": "https://docs.swift.org/swift-book/",
          "free": true
        },
        {
          "title": "Dart Language Tour",
          "kind": "docs",
          "url": "https://dart.dev/language",
          "free": true
        }
      ]
    },
    {
      id: 'mobile-platform-fundamentals',
      title: 'Platform architecture & SDKs',
      level: 'foundation',
      summary:
        'Mobile apps execute inside strict OS sandboxes with finite RAM, thermal budgets, and permission boundaries enforced by iOS and Android. Learning the native build toolchains, emulators, device logs, and bundle structures lets you inspect crashes and layout glitches directly on real hardware. Beginners often test exclusively on fast desktop simulators and miss cold-start delays, thermal throttling, and real touch ergonomics.',
      topics: [
        'iOS (Darwin/UIKit/SwiftUI) vs Android (ART/View/Jetpack Compose) app sandboxes',
        'Toolchains and inspection: Xcode, simctl, Android Studio, Gradle, and adb logcat',
        'App bundles, resource qualifiers (density buckets, asset catalogs), and manifests',
        'Physical device provisioning, USB/wireless debugging, and OS version compatibility',
      ],
      dependsOn: ['mobile-core-language'],
      languages: ['kotlin', 'swift', 'dart'],
      resources: [
        {
          title: 'Android Developers: Platform architecture & app fundamentals',
          kind: 'docs',
          url: 'https://developer.android.com/guide/components/fundamentals',
          free: true,
          note: 'Official guide to Android components, process isolation, and manifests.',
        },
        {
          title: 'Apple Developer: Develop in Swift Tutorials',
          kind: 'docs',
          url: 'https://developer.apple.com/tutorials/develop-in-swift',
          free: true,
        },
      ],
    },
    {
      id: 'declarative-ui-layouts',
      title: 'Declarative UI & adaptive layouts',
      level: 'foundation',
      summary:
        'Modern mobile UI frameworks—SwiftUI, Jetpack Compose, and Flutter—express interfaces as pure functions of state that run measure, layout, and draw passes every frame. Designing with safe-area insets, responsive breakpoints, and generous touch targets (44pt on iOS, 48dp on Android) ensures screens adapt cleanly from compact phones to tablets and foldables. Hardcoding pixel offsets or ignoring software keyboard insets causes clipped forms and unreachable buttons on smaller devices.',
      topics: [
        'Declarative layout passes: constraints, measurement, placement, and intrinsic sizes',
        'Adaptive layouts with WindowSizeClass, GeometryReader, safe areas, and keyboard avoidance',
        'Touch ergonomics: minimum hit targets (44pt/48dp), gesture disambiguation, and haptics',
        'Virtualized lists (LazyColumn, List, ListView.builder) with stable item keys',
        'Theming, dynamic color/dark mode tokens, and right-to-left (RTL) mirroring',
      ],
      dependsOn: ['mobile-core-language', 'mobile-platform-fundamentals'],
      languages: ['kotlin', 'swift', 'dart'],
      resources: [
        {
          title: 'Apple Human Interface Guidelines: Layout',
          kind: 'docs',
          url: 'https://developer.apple.com/design/human-interface-guidelines/layout',
          free: true,
        },
        {
          title: 'Android Developers: Jetpack Compose layout basics',
          kind: 'docs',
          url: 'https://developer.android.com/develop/ui/compose/layouts/basics',
          free: true,
        },
      ],
    },
    {
      id: 'mobile-networking-serialization',
      title: 'Mobile networking & payloads',
      level: 'foundation',
      summary:
        'Cellular networks switch rapidly between 5G, congested LTE, captive portals, and tunnels, while each radio wake-up carries a multi-second battery tail. Using typed HTTP clients (URLSession, OkHttp/Ktor) with strict timeouts, response caching, and defensive JSON decoding keeps apps snappy and resilient to backend drift. A common mistake is crashing when an API adds an unknown enum value or firing dozens of unbatched polling requests that drain battery.',
      topics: [
        'HTTP clients: URLSession, OkHttp/Retrofit, Ktor, and HTTP/2 connection multiplexing',
        'Type-safe serialization with Swift Codable and kotlinx.serialization plus unknown-field tolerance',
        'Cellular radio state machines, request batching, compression, and ETag/Cache-Control reuse',
        'Connectivity reachability pitfalls: distinguishing interface-up from actual internet access',
        'Inspecting mobile TLS traffic locally with Charles, Proxyman, or mitmproxy',
      ],
      dependsOn: ['mobile-platform-fundamentals'],
      languages: ['kotlin', 'swift', 'dart'],
      resources: [
        {
          title: 'Apple Developer: URL Loading System',
          kind: 'docs',
          url: 'https://developer.apple.com/documentation/foundation/url_loading_system',
          free: true,
        },
        {
          title: 'OkHttp Official Documentation',
          kind: 'docs',
          url: 'https://square.github.io/okhttp/',
          free: true,
          note: 'Covers connection pooling, interceptors, HTTP caching, and timeouts.',
        },
      ],
    },
    {
      id: 'navigation-deep-links',
      title: 'Navigation stacks & deep linking',
      level: 'foundation',
      summary:
        'Mobile users jump between tabs, modal sheets, push notifications, and external links, expecting predictable back navigation every time. Modeling routes as typed data in NavigationStack or Navigation Compose lets your app reconstruct arbitrary screens cleanly from a cold launch. Developers often treat deep links as an afterthought, leading to broken back stacks that exit the app or trap users inside unauthenticated screens.',
      topics: [
        'Stack, tab, and modal navigation patterns with typed route arguments',
        'Universal Links (iOS apple-app-site-association) and Android App Links (assetlinks.json)',
        'Cold-start vs warm-start deep link routing and deferred post-login redirects',
        'Predictive back gesture support on Android and interactive swipe-back on iOS',
      ],
      dependsOn: ['declarative-ui-layouts'],
      languages: ['kotlin', 'swift', 'dart'],
      resources: [
        {
          title: 'Android Developers: Principles of navigation',
          kind: 'docs',
          url: 'https://developer.android.com/guide/navigation/principles',
          free: true,
        },
        {
          title: 'Apple Developer: Supporting Universal Links',
          kind: 'docs',
          url: 'https://developer.apple.com/documentation/xcode/supporting-universal-links-in-your-app',
          free: true,
        },
      ],
    },
    {
      id: 'mobile-accessibility-i18n',
      title: 'Accessibility & internationalization',
      level: 'foundation',
      summary:
        'Accessibility is not a late QA checkbox on mobile—VoiceOver, TalkBack, Dynamic Type, and Switch Control are built into every phone and relied on daily by millions of users. Grouping related elements into semantic accessibility nodes, preserving logical focus order, and testing at 200% text scale prevent clipped labels and unnavigable screens. A frequent mistake is placing tap gestures on non-semantic containers without labels or hardcoding English string concatenation that breaks RTL and pluralization.',
      topics: [
        'Screen readers: VoiceOver traits/accessibilityElement and TalkBack Semantics/contentDescription',
        'Dynamic Type and Android font scaling (sp units) with reflowing non-truncating layouts',
        'Color contrast ratios, Reduce Motion preferences, and custom accessibility actions',
        'Localization: String Catalogs / strings.xml, ICU plural rules, and locale-aware dates/currencies',
      ],
      dependsOn: ['declarative-ui-layouts'],
      languages: ['kotlin', 'swift', 'dart'],
      resources: [
        {
          title: 'Apple Human Interface Guidelines: Accessibility',
          kind: 'docs',
          url: 'https://developer.apple.com/design/human-interface-guidelines/accessibility',
          free: true,
        },
        {
          title: 'Android Developers: Accessibility in Jetpack Compose',
          kind: 'docs',
          url: 'https://developer.android.com/develop/ui/compose/accessibility',
          free: true,
        },
      ],
    },
    {
      id: 'app-process-lifecycle',
      title: 'App & process lifecycle',
      level: 'core',
      summary:
        'Unlike desktop programs, mobile operating systems suspend apps seconds after backgrounding and silently terminate processes to reclaim memory for the camera or browser. Understanding Android Activity/Process recreation and iOS ScenePhase transitions allows you to persist transient form input and release resources before termination. Relying on in-memory singletons to survive backgrounding causes mysterious null-state crashes when a user returns to your app ten minutes later.',
      topics: [
        'Android Activity/Lifecycle states, configuration changes, and OS process death simulation',
        'iOS UIApplication / ScenePhase states (active, inactive, background) and snapshot privacy',
        'State restoration with SavedStateHandle, rememberSaveable, and SwiftUI SceneStorage',
        'Distinguishing user-dismissed screens from OS-reclaimed processes',
      ],
      dependsOn: ['navigation-deep-links'],
      languages: ['kotlin', 'swift', 'dart'],
      resources: [
        {
          title: 'Android Developers: Handling lifecycles with lifecycle-aware components',
          kind: 'docs',
          url: 'https://developer.android.com/topic/libraries/architecture/lifecycle',
          free: true,
        },
        {
          title: 'Apple Developer: Managing your app’s life cycle',
          kind: 'docs',
          url: 'https://developer.apple.com/documentation/uikit/app_and_environment/managing_your_app_s_life_cycle',
          free: true,
        },
      ],
    },
    {
      id: 'unidirectional-state-architecture',
      title: 'State management & architecture',
      level: 'core',
      summary:
        'As screens grow beyond a single list, scattered mutable flags produce impossible UI states like showing an error banner and a loading spinner over stale data simultaneously. Unidirectional data flow (UDF/MVI/MVVM) models screen state as immutable value types fed by explicit user intents and repository streams. A common anti-pattern is firing one-shot navigation or toast events through hot streams that replay or drop events across rotation.',
      topics: [
        'Unidirectional Data Flow (UDF), MVVM, and MVI with immutable UI state snapshots',
        'State holders: Jetpack ViewModel + StateFlow, Swift @Observable, and Flutter Bloc/Riverpod',
        'Modeling loading/content/error/empty states with sealed classes or Swift enums',
        'Handling one-off UI effects safely via state consumption instead of fire-and-forget channels',
        'Dependency injection boundaries (Hilt/Koin, Swift Environment/factories) for testability',
      ],
      dependsOn: ['app-process-lifecycle'],
      languages: ['kotlin', 'swift', 'dart'],
      resources: [
        {
          title: 'Android Developers: Guide to app architecture',
          kind: 'docs',
          url: 'https://developer.android.com/topic/architecture',
          free: true,
          note: 'Comprehensive reference for UDF, UI/domain/data layers, and state holders.',
        },
      ],
    },
    {
      id: 'mobile-concurrency-async',
      title: 'Concurrency & structured async',
      level: 'core',
      summary:
        'Every mobile UI toolkit restricts view mutations to a single main thread, while disk I/O, JSON decoding, and image resizing must run off-thread to avoid dropped frames and ANRs. Structured concurrency—Kotlin Coroutines and Swift async/await with actors—ties asynchronous work to lifecycle scopes so navigating away automatically cancels stale requests. A frequent bug is launching detached background tasks that update deallocated screens or race on shared mutable collections.',
      topics: [
        'Main-thread affinity (@MainActor, Dispatchers.Main) vs I/O and CPU thread pools',
        'Kotlin Coroutines: structured scopes (viewModelScope), Flow operators, and cooperative cancellation',
        'Swift Concurrency: async/await, TaskGroup, actors, and Sendable data-race checking',
        'Backpressure, debouncing search inputs, and cancelling superseded network calls',
      ],
      dependsOn: ['mobile-networking-serialization'],
      languages: ['kotlin', 'swift', 'dart'],
      resources: [
        {
          title: 'Kotlin Documentation: Coroutines guide',
          kind: 'docs',
          url: 'https://kotlinlang.org/docs/coroutines-guide.html',
          free: true,
        },
        {
          title: 'The Swift Programming Language: Concurrency',
          kind: 'docs',
          url: 'https://docs.swift.org/swift-book/documentation/the-swift-programming-language/concurrency/',
          free: true,
        },
      ],
    },
    {
      id: 'local-persistence-migrations',
      title: 'Local storage & schema migrations',
      level: 'core',
      summary:
        'Fast mobile apps render cached local data immediately on launch instead of greeting users with blank spinners on every cold start. SQLite—accessed through Room, SQLDelight, GRDB, or Core Data/SwiftData—gives you ACID transactions, reactive queries, and full-text search right on the device. The costliest mistake in mobile storage is shipping a schema change with destructive fallback migration, silently wiping every upgrading user’s local records.',
      topics: [
        'Choosing storage: SQLite (Room/GRDB/SQLDelight), Core Data/SwiftData, DataStore/UserDefaults, and file cache',
        'Explicit versioned schema migrations with automated migration tests on exported schemas',
        'SQLite WAL mode, indexing, FTS5 full-text search, and reactive table observation',
        'Separating user-owned durable files (Documents) from OS-purgeable caches',
      ],
      dependsOn: ['unidirectional-state-architecture'],
      languages: ['kotlin', 'swift', 'sql'],
      resources: [
        {
          title: 'Android Developers: Save data in a local database using Room',
          kind: 'docs',
          url: 'https://developer.android.com/training/data-storage/room',
          free: true,
        },
        {
          title: 'SQLite Documentation: Write-Ahead Logging',
          kind: 'docs',
          url: 'https://www.sqlite.org/wal.html',
          free: true,
        },
      ],
    },
    {
      id: 'offline-first-sync',
      title: 'Offline-first architecture & sync',
      level: 'core',
      summary:
        'Treating the local database as the single source of truth decouples user responsiveness from flaky elevators, subway tunnels, and roaming connections. Recording pending mutations in a durable local outbox with client-generated idempotency keys lets the app show instant optimistic updates and synchronize reliably once connectivity returns. Naive retry loops without idempotency keys or conflict rules duplicate user orders or silently overwrite concurrent edits from another device.',
      topics: [
        'Single source of truth pattern: UI observes local DB, sync engine reconciles with API',
        'Durable mutation outbox with monotonic sequencing, client UUIDs, and idempotency keys',
        'Optimistic UI updates, rollback on terminal 4xx rejection, and sync status indicators',
        'Delta synchronization (cursor/ETag/watermark tokens) and conflict resolution strategies',
        'Handling partial sync failures and auth-token expiration mid-queue',
      ],
      dependsOn: ['local-persistence-migrations', 'mobile-concurrency-async'],
      languages: ['kotlin', 'swift', 'sql'],
      resources: [
        {
          title: 'Android Developers: Build an offline-first app',
          kind: 'docs',
          url: 'https://developer.android.com/topic/architecture/data-layer/offline-first',
          free: true,
          note: 'Clear architectural blueprint for local-first reads, writes, and conflict handling.',
        },
      ],
    },
    {
      id: 'background-execution-push',
      title: 'Background work & push notifications',
      level: 'core',
      summary:
        'Modern mobile OSes aggressively throttle background execution to preserve battery life, killing long-running background threads unpredictably. Using platform schedulers—WorkManager on Android and BGTaskScheduler on iOS—paired with APNs and FCM push notifications lets you defer uploads and refresh content cooperatively with OS power budgets. Teams often abuse foreground services or silent pushes and then get hit by OEM battery killers or App Store rejections.',
      topics: [
        'Android WorkManager: constraints (network, charging), exponential backoff, and unique work chains',
        'iOS BGAppRefreshTask, BGProcessingTask, and background URLSession transfers',
        'OS power limits: Android Doze, App Standby Buckets, and iOS background execution budgets',
        'Push delivery with APNs and FCM: notification channels, Notification Service Extensions, and payload limits',
      ],
      dependsOn: ['app-process-lifecycle', 'mobile-concurrency-async'],
      languages: ['kotlin', 'swift'],
      resources: [
        {
          title: 'Android Developers: Schedule tasks with WorkManager',
          kind: 'docs',
          url: 'https://developer.android.com/develop/background-work/background-tasks/persistent/getting-started',
          free: true,
        },
        {
          title: 'Apple Developer: Background Tasks framework',
          kind: 'docs',
          url: 'https://developer.apple.com/documentation/backgroundtasks',
          free: true,
        },
      ],
    },
    {
      id: 'permissions-hardware-sensors',
      title: 'Permissions, camera & sensors',
      level: 'core',
      summary:
        'Accessing location, camera, microphone, or health sensors is governed by just-in-time runtime permissions that users can grant partially, approximate, or revoke at any moment in OS settings. Requesting capabilities strictly in context, bounding sensor sampling rates, and offering functional fallback flows preserve user trust and battery life. Prompting for five permissions on first launch or forgetting to unregister location callbacks in onStop/background destroys both conversion and battery metrics.',
      topics: [
        'Just-in-time permission prompts, "approximate location", one-time grants, and permanent denial recovery',
        'Location services: FusedLocationProviderClient, CoreLocation accuracy vs power trade-offs, geofencing',
        'Camera capture pipelines with CameraX and AVFoundation lifecycle binding',
        'Motion and environment sensors (accelerometer, gyroscope) with bounded sampling intervals',
      ],
      dependsOn: ['app-process-lifecycle'],
      languages: ['kotlin', 'swift'],
      resources: [
        {
          title: 'Android Developers: Permissions on Android',
          kind: 'docs',
          url: 'https://developer.android.com/guide/topics/permissions/overview',
          free: true,
        },
        {
          title: 'Apple Developer: Requesting access to protected resources',
          kind: 'docs',
          url: 'https://developer.apple.com/documentation/uikit/protecting_the_user_s_privacy',
          free: true,
        },
      ],
    },
    {
      id: 'cross-platform-frameworks',
      title: 'Cross-platform & KMP trade-offs',
      level: 'advanced',
      optional: true,
      summary:
        'Sharing code across iOS and Android can accelerate small teams, but every cross-platform layer introduces trade-offs in rendering fidelity, binary size, and native SDK access. Understanding how Flutter renders via Impeller, how React Native bridges via JSI/Fabric, and how Kotlin Multiplatform (KMP) shares domain logic while keeping native UI lets you pick the right tool rather than fighting the framework. A common failure is adopting a cross-platform stack without retaining native debugging skills for signing, crashes, and platform channels.',
      topics: [
        'Flutter architecture: widget/element/render trees, Dart isolates, and Impeller GPU rendering',
        'React Native New Architecture: Hermes engine, JSI synchronous bindings, TurboModules, and Fabric',
        'Kotlin Multiplatform (KMP): shared networking/SQLDelight domain modules with SwiftUI + Compose UI',
        'Writing typed native platform channels, FFI bridges, and debugging mixed-stack crashes',
      ],
      dependsOn: ['unidirectional-state-architecture', 'mobile-concurrency-async'],
      languages: ['dart', 'typescript', 'kotlin', 'swift'],
      resources: [
        {
          title: 'Flutter Documentation: Architectural overview',
          kind: 'docs',
          url: 'https://docs.flutter.dev/resources/architectural-overview',
          free: true,
        },
        {
          title: 'Kotlin Multiplatform Documentation',
          kind: 'docs',
          url: 'https://www.jetbrains.com/help/kotlin-multiplatform-dev/get-started.html',
          free: true,
        },
      ],
    },
    {
      id: 'mobile-security-storage',
      title: 'Mobile security & secret storage',
      level: 'advanced',
      summary:
        'Mobile binaries ship straight into untrusted user devices where attackers can decompile APKs, inspect filesystems, and intercept unpinned traffic. Storing tokens in hardware-backed iOS Keychain or Android Keystore, using system browser sheets (ASWebAuthenticationSession / Custom Tabs) for OAuth 2.0 PKCE, and never embedding private backend secrets in the binary protect user accounts. Beginners routinely drop JWTs into UserDefaults or SharedPreferences, leaving credentials readable in backups or rooted devices.',
      topics: [
        'Hardware-backed secret storage: iOS Keychain access groups and Android Keystore (TEE/StrongBox)',
        'OAuth 2.0 + PKCE using ASWebAuthenticationSession and Android Custom Tabs (never embedded WebViews)',
        'Biometric-bound cryptographic keys via LocalAuthentication and BiometricPrompt CryptoObject',
        'Transport hardening: App Transport Security (ATS), Network Security Config, and certificate pinning caveats',
        'OWASP MASVS controls, backup exclusion rules, clipboard/screenshot masking, and deep-link validation',
      ],
      dependsOn: ['local-persistence-migrations', 'mobile-networking-serialization'],
      languages: ['kotlin', 'swift'],
      resources: [
        {
          title: 'OWASP Mobile Application Security (MASVS & MASTG)',
          kind: 'docs',
          url: 'https://mas.owasp.org/',
          free: true,
          note: 'Industry-standard verification checklist and testing guide for iOS and Android security.',
        },
        {
          title: 'Apple Developer: Keychain Services',
          kind: 'docs',
          url: 'https://developer.apple.com/documentation/security/keychain_services',
          free: true,
        },
      ],
    },
    {
      id: 'rendering-frame-budgets',
      title: 'Frame pacing & UI performance',
      level: 'advanced',
      summary:
        'Smooth scrolling demands finishing layout, state diffing, and GPU command submission inside 16.6ms at 60Hz—or just 8.3ms on 120Hz ProMotion and LTPO displays. Minimizing unnecessary Jetpack Compose recompositions and SwiftUI body invalidations, downsampling bitmaps to viewport dimensions off the main thread, and eliminating overdraw prevent visible jank. Developers often test high-end flagships with empty caches and miss severe frame drops on mid-range Android devices scrolling rich media feeds.',
      topics: [
        'VSync pipeline, 60Hz (16.6ms) vs 120Hz (8.3ms) frame budgets, and hitch/jank classification',
        'Jetpack Compose stability, strong skipping, derivedStateOf, and layout inspector recomposition counts',
        'SwiftUI view identity, @Observable granular tracking, and avoiding expensive body allocations',
        'Asynchronous image decoding, downsampling to target pixel dimensions, and disk/memory image caches',
        'Reducing GPU overdraw, offscreen alpha blending, and synchronous disk reads on scroll',
      ],
      dependsOn: ['unidirectional-state-architecture', 'mobile-accessibility-i18n'],
      languages: ['kotlin', 'swift', 'dart'],
      resources: [
        {
          title: 'Android Developers: Jetpack Compose performance',
          kind: 'docs',
          url: 'https://developer.android.com/develop/ui/compose/performance',
          free: true,
        },
        {
          title: 'Apple Developer: Improving app responsiveness (Hangs & Hitches)',
          kind: 'docs',
          url: 'https://developer.apple.com/documentation/xcode/improving-app-responsiveness',
          free: true,
        },
      ],
    },
    {
      id: 'memory-battery-profiling',
      title: 'Memory, startup & battery profiling',
      level: 'advanced',
      summary:
        'A single leaked ViewController or Activity holding an image buffer or coroutine listener will steadily push an app past the OS jetsam/LMK threshold until it crashes silently in the field. Measuring real-device traces with Xcode Instruments, Perfetto, LeakCanary, and Macrobenchmark exposes retain cycles, cold-start bottlenecks, and runaway wake locks before release. Optimizing from intuition without capturing a release-mode profile usually leaves the true main-thread bottleneck untouched.',
      topics: [
        'Memory leak hunting: ARC retain cycles (weak/unowned) in Xcode Memory Graph & Android LeakCanary/hprof',
        'System tracing: Perfetto / Android Studio Profiler and Xcode Instruments (Time Profiler, Allocations, Core Animation)',
        'Cold, warm, and hot app startup optimization, lazy initialization, and Android Baseline Profiles',
        'Battery diagnostics: wake locks, Energy Log, radio coalescing, and thermal state notifications',
      ],
      dependsOn: ['rendering-frame-budgets', 'background-execution-push'],
      languages: ['kotlin', 'swift'],
      resources: [
        {
          title: 'Android Developers: Inspect app performance & Baseline Profiles',
          kind: 'docs',
          url: 'https://developer.android.com/topic/performance/overview',
          free: true,
        },
        {
          title: 'Perfetto System Profiling Documentation',
          kind: 'docs',
          url: 'https://perfetto.dev/docs/',
          free: true,
          note: 'Modern trace capture and analysis platform used across Android and Linux.',
        },
      ],
    },
    {
      id: 'automated-mobile-testing',
      title: 'Unit, UI & screenshot testing',
      level: 'advanced',
      summary:
        'Manual tap-through checklists cannot catch subtle migration bugs, accessibility regressions, or race conditions across dozens of OS versions and screen sizes. Pairing fast deterministic ViewModel and repository unit tests with screenshot tests and a tight suite of end-to-end UI tests gives rapid, trustworthy CI feedback. A common trap is writing brittle sleep-based UI tests coupled to live staging servers, creating flaky suites that engineers eventually disable.',
      topics: [
        'Fast JVM/host unit tests for state holders using fake clocks, TestDispatcher, and Turbine',
        'UI automation with Jetpack Compose Testing / Espresso and XCUITest with explicit synchronization',
        'Screenshot & snapshot regression testing (Paparazzi, Roborazzi, swift-snapshot-testing) across font scales',
        'Automated accessibility assertions (Accessibility Checks / performAccessibilityAudit) and DB migration tests',
        'Deterministic network mocking via MockWebServer / URLProtocol stubs in CI',
      ],
      dependsOn: ['offline-first-sync', 'mobile-accessibility-i18n'],
      languages: ['kotlin', 'swift', 'dart'],
      resources: [
        {
          title: 'Android Developers: Fundamentals of testing Android apps',
          kind: 'docs',
          url: 'https://developer.android.com/training/testing/fundamentals',
          free: true,
        },
        {
          title: 'Apple Developer: Testing your apps in Xcode',
          kind: 'docs',
          url: 'https://developer.apple.com/documentation/xcode/testing-your-apps-in-xcode',
          free: true,
        },
      ],
    },
    {
      id: 'device-edge-integration',
      title: 'Peripherals, media & on-device ML',
      level: 'advanced',
      optional: true,
      summary:
        'Many high-value mobile products bridge phones with physical hardware, rich media streams, or privacy-preserving local inference. Engineering reliable Bluetooth Low Energy (GATT) state machines, smooth ExoPlayer/AVPlayer playback, or quantized Core ML / LiteRT models requires defensive error handling for dropped links and device quirks. Assuming BLE packets arrive in order or shipping unquantized models that bloat app size by 150MB quickly degrades field reliability.',
      topics: [
        'Bluetooth Low Energy (CoreBluetooth / Android BLE): scanning, GATT queues, MTU negotiation, and reconnection',
        'Adaptive media playback with Android Media3/ExoPlayer and iOS AVFoundation (HLS/DASH, PiP, audio focus)',
        'On-device inference with Core ML and LiteRT (NNAPI/Metal delegates, INT8 quantization)',
        'Widgets, Live Activities, App Intents, and companion WearOS/watchOS surfaces',
      ],
      dependsOn: ['permissions-hardware-sensors', 'mobile-concurrency-async'],
      languages: ['kotlin', 'swift'],
      resources: [
        {
          title: 'Android Developers: Media3 ExoPlayer guide',
          kind: 'docs',
          url: 'https://developer.android.com/media/media3/exoplayer',
          free: true,
        },
        {
          title: 'Apple Developer: Core ML Documentation',
          kind: 'docs',
          url: 'https://developer.apple.com/documentation/coreml',
          free: true,
        },
      ],
    },
    {
      id: 'modularization-build-systems',
      title: 'Modularization & build systems',
      level: 'expert',
      summary:
        'Single-module mobile apps eventually hit ten-minute incremental builds, tangled circular imports, and fragile merge conflicts as teams grow past a handful of engineers. Splitting code into clean feature, domain, and core modules with explicit API boundaries unlocks parallel compilation, Gradle/Xcode caching, and strict dependency inversion. Teams often modularize by technical layer instead of feature boundary, keeping every screen coupled to the entire codebase.',
      topics: [
        'Feature-based modularization, api-vs-impl module splits, and acyclic dependency graphs',
        'Gradle optimization: configuration cache, build cache, convention plugins, and KSP vs kapt',
        'iOS build scaling: Swift Package Manager, Tuist/XcodeGen, Bazel, and dynamic vs static frameworks',
        'App size optimization: R8/ProGuard shrinking, resource shrinking, on-demand asset packs, and ABI splits',
      ],
      dependsOn: ['automated-mobile-testing', 'memory-battery-profiling'],
      languages: ['kotlin', 'swift', 'bash'],
      resources: [
        {
          title: 'Android Developers: Guide to Android app modularization',
          kind: 'docs',
          url: 'https://developer.android.com/topic/modularization',
          free: true,
        },
        {
          title: 'Android Developers: Shrink, obfuscate, and optimize with R8',
          kind: 'docs',
          url: 'https://developer.android.com/build/shrink-code',
          free: true,
        },
      ],
    },
    {
      id: 'release-engineering-signing',
      title: 'Signing, CI/CD & store releases',
      level: 'expert',
      summary:
        'Mobile binaries cannot be patched instantly like web servers: every release passes through cryptographic signing, store review, and multi-day user adoption. Automating reproducible signed builds, keystore/provisioning secret isolation, internal beta tracks (TestFlight, Play Internal Testing), and staged percentage rollouts eliminates human release errors. Losing an upload/signing key or pushing a 100% Friday release without a staged rollout halt plan can lock you out of updates or strand millions of users on a broken build.',
      topics: [
        'Code signing: Apple certificates/provisioning profiles/App Store Connect API & Play App Signing (AAB)',
        'CI/CD automation with GitHub Actions, Fastlane, or Xcode Cloud and reproducible build flavors',
        'Staged rollouts, TestFlight / Play Internal & Closed tracks, and pre-launch robo testing',
        'Store policy compliance: privacy nutrition labels, Data Safety disclosures, and SDK manifests',
      ],
      dependsOn: ['modularization-build-systems', 'mobile-security-storage'],
      languages: ['bash', 'kotlin', 'swift'],
      resources: [
        {
          title: 'Google Play Console: Release apps with confidence (AAB & staged rollouts)',
          kind: 'docs',
          url: 'https://developer.android.com/guide/app-bundle',
          free: true,
        },
        {
          title: 'Apple Developer: Distributing your app for beta testing and releases',
          kind: 'docs',
          url: 'https://developer.apple.com/documentation/xcode/distribution',
          free: true,
        },
      ],
    },
    {
      id: 'mobile-observability-crashes',
      title: 'Crash telemetry & production RUM',
      level: 'expert',
      summary:
        'Once a build ships to thousands of diverse handsets, crash-free session rates, ANRs, watchdog kills, and frozen-frame percentiles become your primary feedback loop. Uploading dSYM and R8 mapping files automatically during CI turns opaque hex stack traces into exact source lines, while structured breadcrumbs and OpenTelemetry/RUM spans reveal what happened before a failure. Shipping minified builds without archiving symbol maps makes production crash reports completely unreadable.',
      topics: [
        'Automated symbolication: archiving dSYM bundles and ProGuard/R8 mapping files per build ID',
        'Platform vitals: Android Vitals (ANR rate, slow/frozen frames, excessive wakeups) and Apple MetricKit',
        'Detecting silent failures: OOM/jetsam terminations, watchdog kills, and main-thread hang diagnostics',
        'Remote feature flags, kill switches, and privacy-safe telemetry sampling',
      ],
      dependsOn: ['memory-battery-profiling'],
      languages: ['kotlin', 'swift'],
      resources: [
        {
          title: 'Android Developers: Android Vitals overview',
          kind: 'docs',
          url: 'https://developer.android.com/topic/performance/vitals',
          free: true,
        },
        {
          title: 'Apple Developer: MetricKit',
          kind: 'docs',
          url: 'https://developer.apple.com/documentation/metrickit',
          free: true,
        },
      ],
    },
    {
      id: 'offline-upgrades-architecture',
      title: 'Backward compatibility & upgrades',
      level: 'expert',
      summary:
        'Unlike a single backend deployment, mobile apps run ten historical versions simultaneously in the wild for months or years after release. Senior mobile engineers design additive API contracts, multi-hop SQLite migration paths (v1 to v5 without losing queued offline edits), graceful minimum-version gates, and disaster-recovery safe modes. Assuming every user updates weekly causes broken deserialization, stuck sync queues, and forced-update lockouts.',
      topics: [
        'Multi-version API compatibility: additive schemas, unknown enum fallbacks, and version deprecation windows',
        'Testing N-to-N+3 database upgrades with live pending offline outbox records intact',
        'Soft-update nudges vs hard minimum-version gates and emergency remote kill switches',
        'Crash-loop detection on startup and safe-mode cache/state recovery without wiping user data',
      ],
      dependsOn: ['release-engineering-signing', 'mobile-observability-crashes'],
      languages: ['kotlin', 'swift', 'sql'],
      resources: [
        {
          title: 'Android Developers: Migrating Room databases',
          kind: 'docs',
          url: 'https://developer.android.com/training/data-storage/room/migrating-db-versions',
          free: true,
          note: 'Practical guide to testing sequential and multi-step schema upgrades.',
        },
      ],
    },
  ],
  projects: [
    {
      id: 'mobile-pocket-index',
      title: 'Adaptive reference reader with deep links',
      level: 'foundation',
      pitch:
        'Build a searchable multi-screen technical reference app in SwiftUI or Jetpack Compose that adapts seamlessly between compact phone and split-pane tablet layouts. Support deep links straight into specific articles and verify full VoiceOver/TalkBack navigation at 200% font scale.',
      skills: ['Declarative UI', 'Adaptive layouts', 'Deep linking', 'Accessibility'],
      milestones: [
        'Implement list and detail screens that adapt from single-column phone to two-pane tablet layouts.',
        'Wire typed navigation routes and verify cold-start deep links via adb or simctl.',
        'Audit touch targets (44pt/48dp), focus order, and 200% Dynamic Type/font scaling with zero clipped text.',
        'Add local instant search with debounced filtering and empty-state guidance.',
      ],
      stretch: 'Add right-to-left (RTL) locale support and verify layout mirroring across all screens.',
    },
    {
      id: 'mobile-resilient-feed-client',
      title: 'HTTP-cached news & status client',
      level: 'foundation',
      pitch:
        'Build a network-backed feed reader using URLSession or OkHttp with strict timeouts, ETag/Cache-Control validation, and defensive JSON decoding. Demonstrate clean retry, cancellation on screen exit, and graceful handling of unexpected API payload fields.',
      skills: ['Mobile networking', 'Type-safe serialization', 'Structured concurrency', 'Error UX'],
      milestones: [
        'Decode real paginated JSON APIs with unknown-field tolerance and sealed loading/error/content states.',
        'Configure HTTP disk caching, explicit connect/read timeouts, and automatic cancellation on navigation.',
        'Simulate slow 3G, 503 responses, and malformed fields using a local proxy to verify graceful recovery.',
        'Add pull-to-refresh and cursor pagination without duplicate items.',
      ],
      stretch: 'Measure cellular payload bytes saved by gzip compression and conditional 304 responses.',
    },
    {
      id: 'mobile-interrupted-notes',
      title: 'Process-death-proof draft editor',
      level: 'core',
      pitch:
        'Engineer a rich structured notes editor backed by UDF state management and SQLite that survives screen rotation, backgrounding, and forced OS process termination without losing a single character. Prove recovery automatically by killing the process mid-edit.',
      skills: ['App lifecycle', 'Unidirectional data flow', 'State restoration', 'SQLite'],
      milestones: [
        'Separate transient cursor/draft state (SavedStateHandle/SceneStorage) from persisted notes in SQLite.',
        'Model all editor transitions through an immutable state holder tested with unit tests.',
        'Trigger real process death ("Don’t keep activities" / kill background process) mid-form and verify full restoration.',
        'Implement an FTS5 full-text search index over saved notes with highlighted snippets.',
      ],
      stretch: 'Add undo/redo history snapshots that also persist cleanly across process recreation.',
    },
    {
      id: 'mobile-offline-field-log',
      title: 'Offline-first field inspection logger',
      level: 'core',
      pitch:
        'Build a field-inspection app that lets users capture structured reports and photos in airplane mode, displays instant optimistic entries, and reliably synchronizes via a durable outbox once connectivity returns. Handle server conflicts and retries via WorkManager or BGTaskScheduler without duplicating submissions.',
      skills: ['Offline-first sync', 'Local storage', 'Background work', 'Idempotency'],
      milestones: [
        'Store inspections and pending mutations in SQLite using client-generated UUIDs and idempotency keys.',
        'Show immediate optimistic UI updates with per-item sync badges (queued, syncing, synced, conflict).',
        'Schedule constrained background uploads using WorkManager or BGProcessingTask with exponential backoff.',
        'Write integration tests replaying duplicate server retries and offline/online flapping without duplicates.',
      ],
      stretch: 'Implement a side-by-side conflict resolution sheet when an inspection was modified on the server.',
    },
    {
      id: 'mobile-secure-vault-auth',
      title: 'Biometric OAuth2 client with Keychain/Keystore',
      level: 'advanced',
      pitch:
        'Build an authenticated mobile client implementing OAuth 2.0 + PKCE through the system browser sheet, storing refresh tokens encrypted with hardware-backed Keychain or Android Keystore keys gated by biometrics. Verify security hygiene against the OWASP MASVS checklist.',
      skills: ['Mobile security', 'Keychain / Keystore', 'OAuth 2.0 PKCE', 'Biometrics'],
      milestones: [
        'Authenticate through ASWebAuthenticationSession or Android Custom Tabs with PKCE and state verification.',
        'Store refresh credentials using hardware-backed keys protected by BiometricPrompt or LocalAuthentication.',
        'Implement automatic token refresh with singleflight locking so parallel requests do not race.',
        'Verify backup exclusion, screenshot redaction in app switcher, and zero tokens written to logs.',
      ],
      stretch: 'Add support for graceful biometric-enrollment invalidation recovery when the user adds a new fingerprint.',
    },
    {
      id: 'mobile-location-trail-diary',
      title: 'Battery-aware GPS & camera trail diary',
      level: 'advanced',
      pitch:
        'Create an outdoor trail recorder that requests location and camera permissions strictly at point of use, adapts GPS sampling intervals to movement speed, and degrades cleanly to manual waypoint entry when permissions are declined or downgraded to approximate location.',
      skills: ['Runtime permissions', 'Location & sensors', 'Camera pipeline', 'Battery budgeting'],
      milestones: [
        'Design contextual permission rationales handling exact, approximate, one-time, and permanently denied states.',
        'Record GPS tracks with bounded update intervals and clean listener teardown when paused.',
        'Capture and downsample waypoint photos off the main thread using CameraX or AVFoundation.',
        'Profile energy usage over a 20-minute simulated route and document wake-up reductions.',
      ],
      stretch: 'Export recorded routes as standard GPX files via the native share sheet.',
    },
    {
      id: 'mobile-feed-profiler-lab',
      title: '120Hz media feed & profiling workbench',
      level: 'advanced',
      pitch:
        'Take an intentionally janky, memory-leaking infinite media feed and systematically profile it on a real mid-range device using Instruments or Perfetto until it sustains smooth scrolling with zero leaked screens. Publish before-and-after flamegraphs, recomposition counts, and heap graphs.',
      skills: ['Frame budgets', 'Memory profiling', 'Compose / SwiftUI performance', 'Image caching'],
      milestones: [
        'Capture baseline Perfetto/Instruments traces identifying main-thread stalls, janky frames, and retain cycles.',
        'Fix unstable list keys, unnecessary recompositions/view invalidations, and main-thread bitmap decoding.',
        'Eliminate screen memory leaks verified via LeakCanary or Xcode Memory Graph across 20 push/pop cycles.',
        'Add an automated Macrobenchmark or XCTest performance metric gating scroll hitch rate in CI.',
      ],
      stretch: 'Generate and bundle an Android Baseline Profile and measure the cold-start latency improvement.',
    },
    {
      id: 'mobile-modular-ci-pipeline',
      title: 'Multi-module app with screenshot & accessibility CI',
      level: 'expert',
      pitch:
        'Refactor a multi-feature mobile application into strict feature, domain, and core modules with a fast GitHub Actions pipeline running unit tests, schema migration tests, golden screenshot diffs across font sizes, and R8/release build verification.',
      skills: ['App modularization', 'CI/CD', 'Screenshot testing', 'Release signing'],
      milestones: [
        'Split the codebase into acyclic app, feature, domain, and core modules enforcing visibility boundaries.',
        'Add automated screenshot tests covering light/dark mode and 200% font scaling.',
        'Configure signed release builds (AAB / IPA) with archived R8 mapping or dSYM symbols in CI.',
        'Measure and document incremental build time and release binary size reductions.',
      ],
      stretch: 'Share the domain models and sync engine across iOS and Android via Kotlin Multiplatform.',
    },
    {
      id: 'mobile-zero-loss-upgrade-release',
      title: 'Signed release with verified multi-hop offline upgrade',
      level: 'expert',
      pitch:
        'Ship a signed internal beta release (v1 → v2 → v3) of an offline-first app with crash symbolication, telemetry vitals, and an automated upgrade test proving that unsynced offline records created in v1 survive two sequential schema upgrades and synchronize cleanly on v3.',
      skills: ['Schema upgrades', 'Release signing', 'Crash symbolication', 'Observability'],
      milestones: [
        'Create v1, v2, and v3 schemas with additive and structural changes plus exported migration schemas.',
        'Write automated upgrade tests seeding v1 with pending offline outbox records and migrating straight to v3.',
        'Upload dSYM/R8 mapping files from CI and trigger a test crash to verify fully symbolicated stack traces.',
        'Implement a startup crash-loop detector and a remote minimum-version soft/hard update banner.',
      ],
      stretch: 'Run a simulated staged rollout playbook documenting rollback, kill-switch activation, and vitals thresholds.',
    },
  ],
  certifications: ['github-actions'],
  books: ['android-ranch', 'ios-ranch', 'flutter-action', 'kotlin-coroutines', 'swift-programming'],
}
