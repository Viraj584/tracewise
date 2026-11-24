import type { Language } from '../schema'

export const language: Language = {
  id: 'objective-c',
  name: 'Objective-C',
  family: 'mobile',
  year: 1984,
  creators: 'Brad Cox and Tom Love (evolved by NeXT and Apple for Cocoa/iOS/macOS)',
  paradigms: ['object-oriented', 'message-passing', 'imperative', 'reflective'],
  typing: 'static C types + dynamic Smalltalk-style object dispatch',
  usedFor: [
    'Apple core frameworks (Foundation, UIKit, AppKit, Core Audio)',
    'maintaining and modernizing large iOS and macOS Objective-C/Swift codebases',
    'bridging C and C++ engines (.mm Objective-C++) into Swift apps',
    'dynamic runtime tooling, profiling, and Apple SDK interoperability',
  ],
  tagline: 'Combine C\'s direct metal access with Smalltalk message passing, ARC, GCD, and deep Apple framework interoperability.',
  hello: {
    lang: 'objective-c',
    code: '#import <Foundation/Foundation.h>\n\nint main(void) {\n    @autoreleasepool {\n        NSLog(@"Hello from Objective-C");\n    }\n    return 0;\n}',
  },
  visual: 'mobile-lifecycle',
  related: ['swift', 'c', 'cpp', 'smalltalk'],
  stages: [
    {
      level: 'foundation',
      title: 'C superset, message syntax, Foundation literals, and nil safety',
      goal: 'Build and run Foundation programs using Objective-C message syntax, boxed literals, collections, and explicit nil semantics.',
      lessons: [
        {
          id: 'c-superset-import-and-messaging',
          title: 'C superset, #import/@import, and Smalltalk message syntax',
          summary:
            'Objective-C is a strict superset of C: every valid C struct, pointer, and library works untouched, while objects communicate by sending messages inside square brackets (`[receiver selector:arg1 with:arg2]`). Use `#import` (which guarantees single inclusion without manual include guards) or Clang modules (`@import Foundation;`), and wrap top-level entry points in `@autoreleasepool { ... }`. Notice how each colon belongs to the method\'s selector name (`stringByReplacingOccurrencesOfString:withString:`), making call sites self-documenting.',
          topics: ['strict C superset and Clang compilation (-fobjc-arc)', '#import vs @import Clang modules', '[receiver selector:arg] message syntax', 'selectors with colons and argument order', 'sending messages to nil returns 0/nil safely'],
          snippet: {
            lang: 'objective-c',
            code: '@import Foundation;\n\nNSString *raw = @"  north station  ";\nNSString *clean = [[raw stringByTrimmingCharactersInSet:\n    [NSCharacterSet whitespaceCharacterSet]] uppercaseString];\nNSLog(@"%@", clean);',
            caption: 'Nested bracket expressions read inside-out, with descriptive multi-part selectors naming every parameter.',
          },
          practice:
            'Compile a Foundation CLI with clang -fobjc-arc -framework Foundation (or GNUstep on Linux), chain three NSString messages, and verify what sending uppercaseString and length to a nil NSString returns.',
        },
        {
          id: 'scalars-nsinteger-bool-and-nsnumber',
          title: 'NSInteger, BOOL, NSNumber boxing, and NSString formatting',
          summary:
            'Apple frameworks define architecture-neutral integer aliases (`NSInteger`, `NSUInteger`, `CGFloat`) and `BOOL` (`YES`/`NO`), while Foundation collections (`NSArray`, `NSDictionary`) can only store Objective-C object pointers—never raw C scalars. Wrap scalars cleanly with Objective-C literal boxing (`@42`, `@YES`, `@(a + b)`) to create `NSNumber` objects and unbox with `.integerValue` or `.doubleValue`. Watch out for `NSString.length`: it counts UTF-16 code units, not Unicode grapheme clusters (emoji like `"👨‍👩‍👧"` report length > 1).',
          topics: ['NSInteger, NSUInteger, CGFloat, BOOL (YES/NO)', 'NSNumber boxing literals (@42, @3.14, @(expr))', 'NSLog format specifiers (%@, %ld, %zu)', 'NSString UTF-16 length vs composed character sequences', 'NSString isEqualToString: vs pointer == trap'],
          snippet: {
            lang: 'objective-c',
            code: 'NSInteger hits = 7;\nNSNumber *boxed = @(hits * 2);\nNSString *a = [NSString stringWithFormat:@"id-%ld", (long)hits];\nBOOL same = [a isEqualToString:@"id-7"]; // NEVER use == for NSString!',
            caption: 'Always compare NSStrings with isEqualToString:, because == compares memory addresses, not text.',
          },
          practice:
            'Demonstrate pointer inequality (==) vs value equality (isEqualToString:) on dynamically constructed NSStrings, and box/unbox integers and doubles inside an NSArray.',
        },
        {
          id: 'foundation-collections-and-mutability',
          title: 'NSArray, NSDictionary, NSSet, and immutable vs mutable pairs',
          summary:
            'Foundation pairs every collection into an immutable base class (`NSArray`, `NSDictionary`, `NSSet`) and a mutable subclass (`NSMutableArray`, `NSMutableDictionary`, `NSMutableSet`)—expose immutable types in public APIs so callers cannot silently mutate internal state. Modern literal syntax (`@[@"a", @"b"]`, `@{@"k": @1}`) and subscripting (`dict[@"k"]`) replace verbose factory calls. Beware: inserting `nil` into an `NSArray` or `NSDictionary` throws an immediate `NSInvalidArgumentException`—use `[NSNull null]` as a sentinel when representing JSON nulls.',
          topics: ['immutable NSArray/NSDictionary/NSSet vs NSMutable* subclasses', 'collection literals (@[], @{}) and subscripting', 'nil insertion crash vs [NSNull null]', 'NSCountedSet and NSIndexSet', 'shallow copy vs deep copy on collections'],
          snippet: {
            lang: 'objective-c',
            code: 'NSMutableDictionary<NSString *, NSNumber *> *scores = [@{\n    @"Ada": @98,\n    @"Grace": @100,\n} mutableCopy];\nscores[@"Alan"] = @95;\nNSLog(@"Grace = %@", scores[@"Grace"]);',
            caption: 'Lightweight generic annotations (<NSString *, NSNumber *>) give compile-time warnings and clean Swift bridging.',
          },
          practice:
            'Build a word-tally tool using NSMutableDictionary<NSString *, NSNumber *> and NSSet stop-words, testing safe lookup of missing keys (which return nil) vs accidental nil insertion.',
        },
        {
          id: 'fast-enumeration-and-predicates',
          title: 'Fast enumeration (for-in), block enumeration, and NSPredicate',
          summary:
            'Iterate Foundation collections using `for (NSString *item in list)` fast enumeration, which batches pointer fetches far faster than indexed `objectAtIndex:` loops, or `enumerateObjectsUsingBlock:` when you need the index and an early `*stop = YES;` exit. Never mutate a collection while iterating over it—doing so raises `NSGenericException` ("was mutated while being enumerated"); collect removals into a separate array or enumerate a `[list copy]`.',
          topics: ['for-in fast enumeration (NSFastEnumeration)', 'enumerateObjectsUsingBlock: with BOOL *stop', 'mutation-during-enumeration exception', 'NSPredicate filtering and NSSortDescriptor', 'safe array bounds checking before subscripting'],
          snippet: {
            lang: 'objective-c',
            code: 'NSArray<NSString *> *stops = @[@"West", @"Central", @"East"];\n[stops enumerateObjectsUsingBlock:^(NSString *s, NSUInteger idx, BOOL *stop) {\n    NSLog(@"%lu: %@", (unsigned long)idx, s);\n    if ([s isEqualToString:@"Central"]) *stop = YES;\n}];',
            caption: 'Block enumeration supplies both the element and index cleanly with early exit via *stop = YES.',
          },
          practice:
            'Sort an array of station dictionaries with NSSortDescriptor, filter it with NSPredicate, and safely remove matching elements from an NSMutableArray without triggering a mutation-during-enumeration crash.',
        },
        {
          id: 'nsenum-nsoptions-and-value-types',
          title: 'NS_ENUM, NS_OPTIONS bitmasks, and C structs (NSRange/CGRect)',
          summary:
            'Because Objective-C bridges directly to C and Swift, never declare bare C `enum` types in public headers—use `NS_ENUM(NSInteger, T)` for mutually exclusive states and `NS_OPTIONS(NSUInteger, T)` for combinable bitmask flags so Clang checks exhaustive `switch` statements and Swift imports them as native `enum` and `OptionSet` types. Lightweight value geometries like `NSRange`, `CGPoint`, and `CGRect` remain stack-allocated C structs with zero heap allocation overhead.',
          topics: ['NS_ENUM typed enumerations and exhaustive switch', 'NS_OPTIONS bitmask flags', 'C structs (NSRange, CGPoint, CGRect) on the stack', 'NSNotFound sentinel value for NSRange.location', 'NSValue wrapping C structs for collections'],
          snippet: {
            lang: 'objective-c',
            code: 'typedef NS_ENUM(NSInteger, RouteStatus) {\n    RouteStatusIdle = 0,\n    RouteStatusActive,\n    RouteStatusDelayed,\n};\n\nNSRange r = [@"Tracewise" rangeOfString:@"wise"];\nif (r.location != NSNotFound) NSLog(@"found at %lu", (unsigned long)r.location);',
            caption: 'Checking r.location != NSNotFound is essential because 0 is a valid string index.',
          },
          practice:
            'Define a RouteStatus NS_ENUM and RouteFlags NS_OPTIONS bitmask, write an exhaustive switch formatter (compiled with -Wswitch), and locate substrings using NSRange and NSNotFound.',
        },
        {
          id: 'json-plists-and-nsdata',
          title: 'NSData, NSJSONSerialization, and Property Lists',
          summary:
            'Foundation handles raw bytes via `NSData` / `NSMutableData` and parses JSON or Property Lists (`NSPropertyListSerialization`) straight into Foundation dictionaries and arrays without third-party dependencies. Always pass `&error` to `JSONObjectWithData:options:error:` and validate the root object\'s class with `isKindOfClass:[NSDictionary class]` before subscripting—untrusted JSON can legally be a top-level array or number that would crash dictionary subscripting.',
          topics: ['NSData and UTF-8 encoding/decoding', 'NSJSONSerialization reading and writing', 'NSPropertyListSerialization (XML and binary plists)', 'isKindOfClass: defensive runtime type validation', 'NSURL file paths vs raw NSString paths'],
          snippet: {
            lang: 'objective-c',
            code: 'NSData *raw = [@"{\\"zone\\":2}" dataUsingEncoding:NSUTF8StringEncoding];\nNSError *err = nil;\nid obj = [NSJSONSerialization JSONObjectWithData:raw options:0 error:&err];\nif ([obj isKindOfClass:[NSDictionary class]]) {\n    NSLog(@"zone = %@", obj[@"zone"]);\n}',
            caption: 'Checking isKindOfClass: protects against malformed or unexpected JSON root types.',
          },
          practice:
            'Write a CLI tool that reads a JSON file via NSData, validates its schema with isKindOfClass:, modifies a field, and serializes it out as both pretty JSON and a binary property list.',
        },
      ],
      checkpoint:
        'Build a Clang -fobjc-arc Foundation CLI that parses a JSON station schedule into boxed collections, filters and sorts entries with NSPredicate/NSSortDescriptor, and outputs formatted UTF-8 reports with zero nil/type crashes.',
    },
    {
      level: 'core',
      title: 'Classes, properties, designated initializers, protocols, and NSError',
      goal: 'Design clean Cocoa classes with proper ownership attributes, designated initializers, categories, delegate protocols, and idiomatic NSError handling.',
      lessons: [
        {
          id: 'interface-implementation-and-properties',
          title: '@interface, @implementation, and @property ownership semantics',
          summary:
            'Objective-C separates public declarations in `.h` (`@interface`) from private implementations in `.m` (`@implementation`) and class extensions (`@interface Route ()` for private ivars and readwrite redeclarations). Choose `@property` attributes deliberately: use `nonatomic` (atomic locks single getter/setter calls but does NOT make multi-field invariants thread-safe!), `strong` for owned objects, `weak` for non-owning back-references/delegates, and ALWAYS `copy` for `NSString`, `NSArray`, `NSDictionary`, and blocks—so a caller mutating an `NSMutableString` passed into your setter cannot secretly corrupt your object!',
          topics: ['@interface (.h) vs @implementation (.m) and class extensions', 'nonatomic vs atomic misconception', 'why NSString/NSArray/blocks MUST use copy', 'readonly public + readwrite private redeclaration', 'auto-synthesized _ivar backing storage'],
          snippet: {
            lang: 'objective-c',
            code: '@interface Station : NSObject\n@property (nonatomic, copy, readonly) NSString *name;\n@property (nonatomic, assign, readonly) NSInteger zone;\n- (instancetype)initWithName:(NSString *)name zone:(NSInteger)zone NS_DESIGNATED_INITIALIZER;\n- (instancetype)init NS_UNAVAILABLE;\n@end',
            caption: 'copy protects against NSMutableString aliasing, and NS_UNAVAILABLE prevents invalid uninitialized instances.',
          },
          practice:
            'Build a Station class with a copy NSString property and compare what happens when passing an NSMutableString and mutating it afterward if the property were strong vs copy.',
        },
        {
          id: 'designated-initializers-and-instancetype',
          title: 'Designated initializers, instancetype, and direct ivar access',
          summary:
            'Always return `instancetype` (never `id`) from `init*` and factory methods so the compiler preserves the concrete subclass type. Follow Apple\'s strict initializer rule: call `[super init...]` from your single `NS_DESIGNATED_INITIALIZER`, check `if (self)` before initializing state, and route every secondary convenience initializer through `self`! Inside `init` and `dealloc`, assign directly to backing ivars (`_name = [name copy]`) rather than `self.name = ...` to avoid firing KVO observers or overridden subclass setters on a half-initialized object.',
          topics: ['instancetype vs id type safety', 'NS_DESIGNATED_INITIALIZER and NS_UNAVAILABLE', 'assigning self = [super init] and checking if (self)', 'direct _ivar access in init and dealloc', 'value equality (isEqual: and hash contract)'],
          snippet: {
            lang: 'objective-c',
            code: '- (instancetype)initWithName:(NSString *)name zone:(NSInteger)zone {\n    self = [super init];\n    if (self) {\n        _name = [name copy];\n        _zone = zone;\n    }\n    return self;\n}',
            caption: 'Direct ivar initialization (_name = [name copy]) prevents subclass overrides from running on half-built objects.',
          },
          practice:
            'Implement Station with a designated initializer, a convenience initializer delegating to it, and matching isEqual: and hash implementations tested inside an NSSet.',
        },
        {
          id: 'protocols-and-delegation-pattern',
          title: '@protocol, weak delegates, and optional protocol methods',
          summary:
            'Cocoa favors composition and `@protocol` delegation over deep inheritance trees: a data loader or UI picker holds `@property (nonatomic, weak) id<LoaderDelegate> delegate;` (ALWAYS `weak` to prevent retain cycles!) and notifies its delegate on events. Declare `@required` vs `@optional` methods in the protocol, and guard every optional method call with `if ([d respondsToSelector:@selector(loaderDidFinish:)])`—calling an unimplemented optional selector crashes with `unrecognized selector sent to instance`.',
          topics: ['@protocol with @required and @optional sections', 'weak id<MyDelegate> preventing retain cycles', 'respondsToSelector: guards for optional methods', 'caching delegate respondsToSelector flags in a bitfield', 'NSObject protocol conformance'],
          snippet: {
            lang: 'objective-c',
            code: '@protocol ImportDelegate <NSObject>\n- (void)importer:(id)importer didLoadCount:(NSInteger)count;\n@optional\n- (void)importerDidCancel:(id)importer;\n@end\n\n// Safe invocation of optional method:\nif ([self.delegate respondsToSelector:@selector(importerDidCancel:)]) {\n    [self.delegate importerDidCancel:self];\n}',
            caption: 'Capturing self.delegate into a strong local before checking respondsToSelector: also guards against nil races.',
          },
          practice:
            'Design a CSVReader class with a weak delegate protocol having one @required row callback and one @optional completion callback, testing both a full delegate and a nil delegate.',
        },
        {
          id: 'categories-class-extensions-and-prefixing',
          title: 'Categories, class extensions, and avoiding global name collisions',
          summary:
            'Categories (`@interface NSString (TWFormatting)`) let you add helper methods to any existing class—even Apple\'s Foundation classes without subclassing—and split giant implementations across logical files. Because Objective-C has a single flat method namespace per class at runtime, ALWAYS prefix category methods on framework classes (e.g., `tw_trimmedString`) so an Apple OS update adding a same-named method never triggers undefined runtime override collisions! Remember categories cannot add stored ivars directly (use class extensions in `.m` for private ivars).',
          topics: ['categories (@interface Class (CategoryName))', 'why category methods on Apple classes must be prefixed', 'class extensions (@interface Class ()) for private state', 'organizing large classes into focused category files', 'avoiding overriding existing methods inside categories'],
          snippet: {
            lang: 'objective-c',
            code: '@interface NSString (TWTrimming)\n- (NSString *)tw_trimmed;\n@end\n\n@implementation NSString (TWTrimming)\n- (NSString *)tw_trimmed {\n    return [self stringByTrimmingCharactersInSet:\n        [NSCharacterSet whitespaceAndNewlineCharacterSet]];\n}\n@end',
            caption: 'Prefixing category methods (tw_) protects against silent runtime collisions with future OS frameworks.',
          },
          practice:
            'Create an NSArray (TWFunctional) category adding tw_map: and tw_filter: block helpers, and verify they work cleanly on both NSArray and NSMutableArray.',
        },
        {
          id: 'nserror-convention-vs-nsexception',
          title: 'NSError ** out-parameters vs NSException programmer errors',
          summary:
            'Unlike Java or C++, Objective-C reserves `@throw`/`NSException` strictly for unrecoverable programmer bugs (out-of-bounds indices, invalid assertions)—in fact, ARC does not even clean up local objects across thrown exceptions by default (`-fobjc-arc-exceptions` is off)! Every recoverable I/O, parse, or network error returns `BOOL` (`NO`) or `nil` and populates an `NSError * _Nullable * _Nullable` out-parameter. Always test the return value (`if (!ok)`) rather than `if (error != nil)`, because Cocoa methods are allowed to write garbage into `*error` even when succeeding.',
          topics: ['NSError domain, code, and userInfo dictionary', 'BOOL/nil return + NSError ** out-parameter pattern', 'checking return value BEFORE inspecting *error', 'why @try/@catch is NOT for routine error flow under ARC', 'custom NSErrorDomain constants and NSLocalizedDescriptionKey'],
          snippet: {
            lang: 'objective-c',
            code: '- (nullable NSData *)loadConfigAtURL:(NSURL *)url error:(NSError **)outError {\n    NSData *data = [NSData dataWithContentsOfURL:url options:0 error:outError];\n    if (!data) return nil;\n    if (data.length == 0) {\n        if (outError) {\n            *outError = [NSError errorWithDomain:@"TWConfig" code:1\n                userInfo:@{NSLocalizedDescriptionKey: @"Empty config"}];\n        }\n        return nil;\n    }\n    return data;\n}',
            caption: 'Guard if (outError) before dereferencing *outError, since callers are allowed to pass NULL.',
          },
          practice:
            'Write a two-stage file loader and JSON parser returning nullable objects with NSError **, testing NULL outError, missing files, and custom domain error codes.',
        },
        {
          id: 'nsfilemanager-nsurl-and-xctest',
          title: 'NSURL file operations, NSSecureCoding, and XCTest suites',
          summary:
            'Prefer `NSURL` (`fileURLWithPath:`) over raw `NSString` paths for modern Foundation APIs (`NSFileManager`, `NSData`, `NSFileHandle`), and use `NSSecureCoding` (never plain `NSCoding`) when archiving objects so untrusted archives cannot instantiate arbitrary classes. Write automated `XCTestCase` unit tests verifying public contracts, error paths, and edge cases with `XCTAssertEqualObjects`, `XCTAssertNil`, and async `XCTestExpectation`.',
          topics: ['NSURL file APIs and NSFileManager', 'NSSecureCoding safe object archiving', 'XCTestCase lifecycle (setUp/tearDown)', 'XCTAssertEqualObjects vs XCTAssertEqual', 'XCTestExpectation for async completion testing'],
          practice:
            'Implement NSSecureCoding on a Station model class, archive and unarchive it via NSKeyedArchiver/NSKeyedUnarchiver, and verify round-trip equality and error handling in an XCTestCase.',
        },
      ],
      checkpoint:
        'Build a cohesive Foundation model library (Station, Route, Catalog) featuring copy properties, designated initializers, a weak delegate protocol, prefixed category helpers, NSError ** validation, and XCTest coverage.',
    },
    {
      level: 'advanced',
      title: 'ARC ownership graphs, blocks, GCD concurrency, KVO, and ObjC++',
      goal: 'Eliminate retain cycles in ARC and blocks, build race-free GCD concurrency pipelines, use KVC/KVO safely, and bridge C/C++ libraries cleanly.',
      lessons: [
        {
          id: 'arc-ownership-and-retain-cycles',
          title: 'ARC qualifiers, zeroing weak references, and breaking retain cycles',
          summary:
            'Automatic Reference Counting (ARC) is NOT a tracing garbage collector—the Clang compiler inserts `objc_retain` and `objc_release` calls deterministically at compile time so memory frees the instant an object\'s retain count hits zero. Because reference counting cannot collect cycles (A strongly owns B and B strongly owns A), you must draw the ownership graph explicitly and break back-edges with `weak` (which automatically zeroes to `nil` on deallocation) rather than unsafe `assign`/`__unsafe_unretained`. Verify objects actually deallocate by logging or testing `dealloc`.',
          topics: ['compile-time ARC retain/release insertion', 'strong vs zeroing weak vs __unsafe_unretained', 'spotting and breaking object/delegate/timer retain cycles', 'NSTimer strong-target cycle pitfall', 'verifying dealloc execution in tests'],
          snippet: {
            lang: 'objective-c',
            code: '@interface Session : NSObject\n@property (nonatomic, weak) id<ImportDelegate> delegate;\n@end\n\n@implementation Session\n- (void)dealloc {\n    NSLog(@"Session deallocated cleanly");\n}\n@end',
            caption: 'Under ARC you never call [super dealloc], but overriding dealloc is ideal for removing observers and verifying lifetimes.',
          },
          practice:
            'Intentionally create a strong retain cycle between a Parent and Child object, verify dealloc never runs, then flip the back-pointer to weak and confirm immediate deallocation.',
        },
        {
          id: 'blocks-heap-copying-and-weak-strong-dance',
          title: 'Blocks, closure capture, __block, and the weak-strong dance',
          summary:
            'Objective-C blocks (`^Return(Args) { ... }`) are C-compatible closures that capture surrounding variables by const value by default (add `__block` to mutate a captured local) and retain captured Objective-C objects strongly. If `self` stores a block property (or passes a block to a retained helper) and that block references `self` or any `_ivar` directly, you create an instant retain cycle! Break it with the canonical weak-strong dance: capture `__weak typeof(self) weakSelf = self;` outside, then promote `typeof(self) strongSelf = weakSelf; if (!strongSelf) return;` inside so `self` stays alive consistently for the duration of the block.',
          topics: ['block syntax, typedefs, and copy properties', 'stack blocks vs malloc heap blocks under ARC', '__block mutable capture semantics', 'weak-strong dance preventing self <-> block cycles', 'hidden self capture when accessing _ivar inside a block'],
          snippet: {
            lang: 'objective-c',
            code: '__weak typeof(self) weakSelf = self;\nself.onComplete = ^(NSInteger count) {\n    typeof(self) strongSelf = weakSelf;\n    if (!strongSelf) return;\n    [strongSelf recordLoadedCount:count];\n};',
            caption: 'Promoting weakSelf to strongSelf at block entry guarantees self cannot deallocate mid-method.',
          },
          practice:
            'Write a completion-handler class that stores a block property, construct a self-capturing cycle first, fix it with the weak-strong dance, and verify dealloc fires cleanly in an automated test.',
        },
        {
          id: 'gcd-queues-groups-and-barriers',
          title: 'Grand Central Dispatch (GCD): queues, barriers, groups, and main thread',
          summary:
            'Grand Central Dispatch (`libdispatch`) replaces raw `pthread` management with lightweight FIFO dispatch queues (`dispatch_queue_create`) multiplexed across CPU cores. Dispatch heavy parsing or I/O onto a private serial or concurrent queue, hop back to `dispatch_get_main_queue()` for UI updates, coordinate parallel batches with `dispatch_group_t`, and build fast thread-safe caches using a concurrent queue with `dispatch_sync` reads and `dispatch_barrier_async` writes. Never call `dispatch_sync` onto the queue you are ALREADY executing on—it causes an instant deadlock!',
          topics: ['serial vs concurrent queues and QoS classes', 'dispatch_async(dispatch_get_main_queue(), ...) UI hops', 'reader-writer synchronization via dispatch_barrier_async', 'dispatch_group_enter/leave/notify fan-out', 'dispatch_once singletons and dispatch_sync deadlock trap'],
          snippet: {
            lang: 'objective-c',
            code: 'dispatch_queue_t q = dispatch_queue_create("com.tw.cache", DISPATCH_QUEUE_CONCURRENT);\n// Concurrent read:\n__block id val = nil;\ndispatch_sync(q, ^{ val = store[key]; });\n// Exclusive barrier write:\ndispatch_barrier_async(q, ^{ store[key] = newVal; });',
            caption: 'A private concurrent queue with dispatch_barrier_async gives lock-free parallel reads with serialized writes.',
          },
          practice:
            'Implement a thread-safe in-memory key-value cache using a private concurrent GCD queue and dispatch_barrier_async, stress-testing it with 20 concurrent reader and writer blocks coordinated via dispatch_group.',
        },
        {
          id: 'kvc-kvo-and-nsnotificationcenter',
          title: 'Key-Value Coding (KVC), KVO observation, and NSNotificationCenter',
          summary:
            'Cocoa\'s dynamic runtime powers Key-Value Coding (`valueForKeyPath:@"items.@sum.price"`), Key-Value Observing (automatically observing property mutations via runtime `isa`-swizzling), and broadcast `NSNotificationCenter`. Always pass a unique `static void *MyContext = &MyContext;` pointer to `addObserver:forKeyPath:options:context:` so superclass/subclass observers never clash, and remove KVO observers in `dealloc` (and remember `NSNotificationCenter` block observers return an opaque token you MUST remove to avoid leaks!).',
          topics: ['KVC valueForKey: and collection operators (@sum, @avg)', 'KVO addObserver with static void * context pointer', 'removing KVO observers and notification tokens in dealloc', 'manual willChangeValueForKey / didChangeValueForKey', 'how KVO works under the hood (isa-swizzling)'],
          practice:
            'Observe a model property via KVO using a static context pointer, log old/new values cleanly, and remove the observer in dealloc without crashing on subsequent mutations.',
        },
        {
          id: 'core-foundation-toll-free-bridging',
          title: 'Core Foundation toll-free bridging and ARC bridge casts',
          summary:
            'Lower-level Apple C frameworks (Core Foundation, Core Graphics, Security/Keychain) use manual `CFRetain`/`CFRelease` types (`CFStringRef`, `CFDataRef`) that are toll-free bridged to Foundation objects (`NSString *`, `NSData *`). Under ARC, casting between C pointers and Objective-C objects requires an explicit ownership transfer keyword: `__bridge` (no ownership change), `__bridge_transfer` / `CFBridgingRelease` (hands a `+1` CF object to ARC to release), and `__bridge_retained` / `CFBridgingRetain` (hands an ARC object to C, requiring a matching `CFRelease`).',
          topics: ['toll-free bridged pairs (CFStringRef <-> NSString *)', '__bridge (no ownership transfer)', '__bridge_transfer / CFBridgingRelease (CF -> ARC)', '__bridge_retained / CFBridgingRetain (ARC -> CF)', 'catching CF leaks with Clang Static Analyzer'],
          snippet: {
            lang: 'objective-c',
            code: 'CFStringRef cf = CFStringCreateWithCString(NULL, "trace", kCFStringEncodingUTF8);\n// Transfer +1 ownership to ARC so CFRelease happens automatically:\nNSString *ns = CFBridgingRelease(cf);',
            caption: 'CFBridgingRelease hands Core Foundation Create/Copy results cleanly to ARC with zero manual CFRelease bugs.',
          },
          practice:
            'Write a helper converting between C strings, CFStringRef, and NSString using CFBridgingRelease and __bridge, and run clang --analyze to verify zero Core Foundation reference leaks.',
        },
        {
          id: 'objective-c-plus-plus-interop',
          title: 'Objective-C++ (.mm): wrapping C++ engines for Apple apps',
          summary:
            'Renaming an implementation file from `.m` to `.mm` activates Objective-C++, letting a single file mix C++20 templates, `std::vector`, and audio/rendering engines directly with Objective-C classes. Keep every `.h` header strictly pure Objective-C (using an opaque pointer or class-extension `.mm` ivar via PIMPL) so Swift and pure Objective-C callers can import the header without pulling in C++ syntax or slowing down builds!',
          topics: ['.mm Objective-C++ compilation units', 'hiding C++ types inside .mm class extensions (PIMPL)', 'converting std::string <-> NSString and std::vector <-> NSData', 'catching C++ exceptions before crossing into Objective-C/Swift', 'bridging C++ DSP/game engines into Swift apps'],
          practice:
            'Wrap a small C++ class (e.g., an incremental statistics or ring-buffer class) inside a pure Objective-C .h interface backed by a .mm implementation file, testing clean construction and destruction.',
        },
      ],
      checkpoint:
        'Build an ARC-clean concurrent batch processor combining GCD barrier queues, dispatch_group, weak-strong blocks, KVO progress reporting, and a dealloc lifecycle test confirming zero retain cycles.',
    },
    {
      level: 'expert',
      title: 'Objective-C runtime, autorelease pools, Instruments, and Swift interop',
      goal: 'Trace objc_msgSend and tagged pointers, tame autorelease memory spikes in Instruments, author idiomatic Swift-bridged Objective-C frameworks, and maintain hybrid Apple estates.',
      lessons: [
        {
          id: 'objc-runtime-msgsend-and-forwarding',
          title: 'The Objective-C runtime: objc_msgSend, isa, SEL/IMP, and forwarding',
          summary:
            'Every `[obj doWork:x]` compiles directly into `objc_msgSend(obj, @selector(doWork:), x)`, which follows the receiver\'s `isa` pointer (a 64-bit packed non-pointer `isa` storing inline refcount and flags on ARM64!), probes the per-class lock-free method cache, walks the superclass method lists, and jumps straight to the C function pointer `IMP`. If no method matches, the runtime enters the three-stage message forwarding pipeline (`resolveInstanceMethod:` -> `forwardingTargetForSelector:` -> `forwardInvocation:`), enabling proxies and mock frameworks. Understand method swizzling (`method_exchangeImplementations`) to debug frameworks, but avoid shipping swizzling in production unless unavoidable.',
          topics: ['objc_msgSend assembly fast path and method caches', '64-bit non-pointer isa layout and inline refcounts', 'SEL, IMP, Method, and <objc/runtime.h> introspection', 'message forwarding (resolveInstanceMethod / forwardingTargetForSelector)', 'method swizzling mechanics and fragility'],
          snippet: {
            lang: 'objective-c',
            code: '#import <objc/runtime.h>\n\nunsigned int count = 0;\nMethod *methods = class_copyMethodList([Station class], &count);\nfor (unsigned int i = 0; i < count; i++) {\n    NSLog(@"SEL: %s", sel_getName(method_getName(methods[i])));\n}\nfree(methods);',
            caption: 'Runtime introspection exposes every selector, type encoding, and IMP dynamically.',
          },
          practice:
            'Write a runtime inspector listing all properties and selectors of a class via <objc/runtime.h> and build a lightweight proxy using forwardingTargetForSelector: that delegates unknown messages cleanly.',
        },
        {
          id: 'autorelease-pools-and-tagged-pointers',
          title: 'Autorelease pools, tight-loop memory spikes, and tagged pointers',
          summary:
            'Many Foundation factory methods return autoreleased objects stored in the thread\'s current autorelease pool page until the run loop drains—so processing 200,000 JSON records or images in a tight loop without a nested `@autoreleasepool { ... }` causes gigabytes of temporary memory spikes and OOM kills on iOS! Also understand 64-bit Tagged Pointers: small `NSNumber`, `NSDate`, and short ASCII `NSString` values pack their entire payload directly into the 64-bit pointer bits with zero heap allocation and zero retain/release atomic overhead.',
          topics: ['how @autoreleasepool pages accumulate temporary objects', 'bounding peak RAM with inner-loop @autoreleasepool blocks', 'ARC return-value autorelease elision optimization', '64-bit Tagged Pointers (NSNumber, short NSString)', 'profiling peaks in Instruments Allocations and Leaks'],
          snippet: {
            lang: 'objective-c',
            code: 'for (NSInteger i = 0; i < 100000; i++) {\n    @autoreleasepool {\n        NSString *line = [NSString stringWithFormat:@"record-%ld", (long)i];\n        NSData *bytes = [line dataUsingEncoding:NSUTF8StringEncoding];\n        [sink writeData:bytes];\n    }\n}',
            caption: 'A scoped @autoreleasepool drains temporary objects every iteration, keeping peak memory flat.',
          },
          practice:
            'Run a 200,000-iteration temporary NSData/NSString generation loop with and without an inner @autoreleasepool block, measuring peak RSS memory (via getrusage or Instruments Allocations).',
        },
        {
          id: 'swift-interop-nullability-and-bridging',
          title: 'First-class Swift interoperability: nullability, generics, and annotations',
          summary:
            'Objective-C\'s biggest modern role is powering massive mixed-language Swift/Objective-C iOS and macOS apps and SDKs. Unannotated Objective-C headers import into Swift as dangerous implicitly unwrapped optionals (`String!`) and `[Any]`—always wrap every public `.h` header in `NS_ASSUME_NONNULL_BEGIN` / `NS_ASSUME_NONNULL_END`, mark optional parameters `nullable`, add lightweight generics (`NSArray<Station *> *`), apply `NS_SWIFT_NAME(...)` and `NS_ERROR_DOMAIN` so `NSError **` methods import as native Swift `throws` functions, and inspect the generated Swift interface in Xcode.',
          topics: ['NS_ASSUME_NONNULL_BEGIN / END and nullable / nonnull', 'lightweight generics (NSArray<T *>, NSDictionary<K *, V *>)', 'NS_SWIFT_NAME and NS_REFINED_FOR_SWIFT', 'automatic NSError ** -> Swift throws bridging', 'bridging headers vs generated -Swift.h headers'],
          snippet: {
            lang: 'objective-c',
            code: 'NS_ASSUME_NONNULL_BEGIN\n@interface RouteStore : NSObject\n- (nullable NSArray<Station *> *)loadStationsFromURL:(NSURL *)url\n                                               error:(NSError **)error\n    NS_SWIFT_NAME(loadStations(from:));\n@end\nNS_ASSUME_NONNULL_END',
            caption: 'Properly annotated Objective-C imports into Swift as `func loadStations(from url: URL) throws -> [Station]`.',
          },
          practice:
            'Audit an unannotated Objective-C header and upgrade it with NS_ASSUME_NONNULL_BEGIN, lightweight generics, NS_ENUM, NS_DESIGNATED_INITIALIZER, and NS_SWIFT_NAME, then verify how Swift imports every declaration.',
        },
        {
          id: 'profiling-instruments-tsan-and-asan',
          title: 'Diagnostics: Instruments, Debug Memory Graph, ASan, and TSan',
          summary:
            'Never guess at leaks, main-thread hitches, or data races in Cocoa apps. Use Xcode\'s Debug Memory Graph and Instruments Leaks/Allocations (with "Record Reference Counts") to pinpoint exact retain cycles, Time Profiler to spot main-thread blocking, Clang Static Analyzer (`clang --analyze`) to catch `CFRelease` and nullability bugs at compile time, and AddressSanitizer (`-fsanitize=address`) + ThreadSanitizer (`-fsanitize=thread`) to expose C buffer overruns and unsynchronized property races.',
          topics: ['Instruments Time Profiler, Allocations, and Leaks', 'Debug Memory Graph and Malloc Stack Logging', 'Clang Static Analyzer (scan-build / Product > Analyze)', 'AddressSanitizer (-fsanitize=address) and Zombie Objects', 'ThreadSanitizer (-fsanitize=thread) catching property races'],
          practice:
            'Compile a multi-threaded Objective-C test binary with -fsanitize=thread and -fsanitize=address, deliberately trigger a racy nonatomic property mutation across two GCD queues, and fix it with a serial queue.',
        },
        {
          id: 'frameworks-modules-and-xcframeworks',
          title: 'Framework contracts, Clang module maps, and binary stability',
          summary:
            'Shipping a reusable Objective-C library to both Objective-C and Swift teams means designing clean umbrella headers, Clang `module.modulemap` files, semantic header visibility (public vs project/private headers), and modern binary packaging via `XCFramework` (supporting iOS device, simulator arm64/x86_64, and macOS in one bundle) or Swift Package Manager (`Package.swift` with `objc` C-family targets). Never expose internal implementation headers or macros in a public umbrella header.',
          topics: ['umbrella headers and Clang module.modulemap', 'public vs private header hygiene', 'Swift Package Manager Objective-C targets', 'XCFrameworks across Apple Silicon and simulators', 'non-fragile ivars in the modern 64-bit Objective-C ABI'],
          practice:
            'Package an Objective-C library with a clean public/include directory, umbrella header, and module.modulemap (or SwiftPM Package.swift target) with an automated XCTest suite.',
        },
        {
          id: 'modernizing-hybrid-apple-codebases',
          title: 'Maintaining and incrementally migrating Objective-C estates to Swift',
          summary:
            'Real-world Apple engineering rarely involves rewriting million-line Objective-C apps overnight—successful teams modernize incrementally: enable `-Wall -Werror` and nullability audits across headers first, migrate leaf views and new domain features to Swift while keeping battle-tested Objective-C/Objective-C++ cores intact, bridge Objective-C completion handlers to Swift `async/await` automatically (or via `NS_SWIFT_ASYNC_NAME`), and profile bridging overhead when crossing between `NSArray`/`NSString` and Swift value types in tight loops.',
          topics: ['header nullability and warning-free modernization', 'bridging completion blocks to Swift async/await', 'NSString <-> Swift String and NSArray bridging costs', 'deciding what to keep in ObjC/ObjC++ vs rewrite in Swift', 'automated regression safety nets in XCTest'],
          practice:
            'Take an existing Objective-C delegate/completion-block module, add full nullability, generics, and NS_SWIFT_NAME annotations, document its bridging costs, and write a complete contract test suite.',
        },
      ],
      checkpoint:
        'Deliver a Swift-ready, nullability-annotated Objective-C framework (with optional .mm C++ core) verified under Clang Static Analyzer, -fsanitize=thread, tight-loop @autoreleasepool memory bounds, and XCTest.',
    },
  ],
  projects: [
    {
      id: 'unicode-station-initials',
      title: 'Unicode-safe station name normalizer and initials extractor',
      level: 'foundation',
      pitch:
        'Process international station names with NSString while properly handling UTF-16 surrogate pairs and composed grapheme clusters using enumerateSubstringsInRange:options:NSStringEnumerationByComposedCharacterSequences. Avoid raw length/characterAtIndex bugs on accented text and emoji.',
      skills: ['NSString and UTF-16 grapheme iteration', 'NSCharacterSet trimming', 'isEqualToString: value equality'],
      milestones: [
        'Trim whitespace and split multi-word names cleanly without crashing on empty strings',
        'Extract first composed grapheme cluster per word safely for Latin, CJK, and emoji fixtures',
        'Verify equality and case-insensitive sorting via localizedCaseInsensitiveCompare:',
      ],
    },
    {
      id: 'boxed-leaderboard-cli',
      title: 'Foundation literal scoreboard and predicate query CLI',
      level: 'foundation',
      pitch:
        'Load score fixtures from JSON into immutable NSArray/NSDictionary structures using NSJSONSerialization and NSNumber literal boxing, then filter and rank entries with NSPredicate and NSSortDescriptor. Guard against malformed JSON root types and missing keys.',
      skills: ['NSJSONSerialization and isKindOfClass:', 'NSNumber boxing and literals', 'NSPredicate and NSSortDescriptor'],
      milestones: [
        'Validate parsed JSON schema defensively before subscripting dictionary keys',
        'Rank entries with multi-key NSSortDescriptor (descending score, ascending name)',
        'Handle [NSNull null] fields cleanly without throwing NSInvalidArgumentException',
      ],
    },
    {
      id: 'secure-plist-catalog',
      title: 'NSSecureCoding media catalog with copy-safe model classes',
      level: 'core',
      pitch:
        'Build an immutable MediaItem and MediaCatalog library featuring copy NSString properties, NS_DESIGNATED_INITIALIZER enforcement, value-based isEqual:/hash, and NSSecureCoding persistence to disk via NSURL. Verify all error paths through NSError ** out-parameters.',
      skills: ['copy properties and instancetype', 'NSSecureCoding persistence', 'NSError ** error handling'],
      milestones: [
        'Verify NSMutableString mutations never alter stored MediaItem titles',
        'Implement NSSecureCoding round-trip archiving and corrupt-archive NSError reporting',
        'Add an XCTest suite verifying isEqual:/hash consistency inside NSSet and NSDictionary',
      ],
    },
    {
      id: 'delegate-and-category-csv',
      title: 'Streaming CSV parser with weak delegate protocol and prefixed categories',
      level: 'core',
      pitch:
        'Author a reusable CSV reader exposing a weak delegate protocol with @required row callbacks and @optional completion/error hooks guarded by respondsToSelector:, alongside prefixed NSString/NSArray helper categories. Confirm zero crashes when optional callbacks are omitted.',
      skills: ['@protocol @required/@optional', 'weak delegate pattern', 'prefixed categories'],
      milestones: [
        'Parse quoted CSV fields and report line-numbered syntax errors via NSError **',
        'Guard every optional delegate message with respondsToSelector: and test a nil delegate',
        'Provide tw_-prefixed string/array helper categories tested under XCTest',
      ],
    },
    {
      id: 'kvo-budget-observer',
      title: 'KVC/KVO-observable portfolio model with lifecycle tests',
      level: 'core',
      pitch:
        'Model a multi-holding financial portfolio supporting KVC aggregate operators (@sum, @avg) and context-safe KVO observation so downstream subscribers react live to price updates. Prove clean observer deregistration in dealloc.',
      skills: ['KVC key paths and operators', 'KVO with static context pointers', 'dealloc cleanup discipline'],
      milestones: [
        'Expose KVO-compliant properties and dependent keys (+keyPathsForValuesAffectingValueForKey:)',
        'Compute totals with KVC collection operators and compare against manual sums',
        'Verify zero dangling-observer crashes when observers deallocate before models',
      ],
    },
    {
      id: 'gcd-barrier-image-batcher',
      title: 'Concurrent GCD metadata batcher with barrier cache and cancellation',
      level: 'advanced',
      pitch:
        'Process hundreds of local image or document files concurrently across GCD queues coordinated by dispatch_group, caching extracted metadata in a thread-safe reader-writer dictionary backed by dispatch_barrier_async, and delivering completion callbacks safely on the main queue.',
      skills: ['GCD concurrent queues and barriers', 'dispatch_group coordination', 'weak-strong block capture'],
      milestones: [
        'Implement a thread-safe cache using dispatch_sync reads and dispatch_barrier_async writes',
        'Use weak-strong dance in completion blocks and verify owner dealloc on cancellation',
        'Pass stress tests under ThreadSanitizer (-fsanitize=thread) with zero data races',
      ],
    },
    {
      id: 'arc-pool-and-cycle-lab',
      title: 'ARC lifetime & @autoreleasepool memory-bound inspector',
      level: 'advanced',
      pitch:
        'Build a diagnostic test harness demonstrating and resolving three classic Apple memory bugs: delegate cycles, block-self cycles, and tight-loop autorelease pool memory explosions. Measure peak RSS memory before and after adding scoped @autoreleasepool blocks.',
      skills: ['ARC retain-cycle resolution', 'nested @autoreleasepool blocks', 'Core Foundation bridging'],
      milestones: [
        'Prove weak references zero automatically and dealloc triggers on cycle fixes',
        'Reduce peak temporary memory in a 200k-record loop by >90% using inner @autoreleasepool',
        'Verify Core Foundation CFBridgingRelease paths pass Clang Static Analyzer cleanly',
      ],
    },
    {
      id: 'objcpp-dsp-bridge',
      title: 'Objective-C++ (.mm) wrapper around a C++ signal/compression engine',
      level: 'advanced',
      pitch:
        'Wrap a pure C++17/20 ring-buffer or FFT/compression class inside a clean Objective-C framework whose public .h headers contain zero C++ syntax (PIMPL via .mm class extension). Translate C++ exceptions into NSError ** cleanly at the boundary.',
      skills: ['Objective-C++ (.mm) PIMPL', 'C++ exception -> NSError translation', 'NSData <-> std::vector bridging'],
      milestones: [
        'Keep all public headers pure Objective-C so pure .m and Swift files import them directly',
        'Catch std::exception at the .mm boundary and populate typed NSError objects',
        'Verify clean C++ destructor invocation inside Objective-C dealloc under ASan',
      ],
    },
    {
      id: 'swift-ready-document-framework',
      title: 'Nullability-annotated Swift-interop document indexing framework',
      level: 'expert',
      pitch:
        'Design and package a production-grade Objective-C framework with NS_ASSUME_NONNULL_BEGIN, lightweight generics, NS_ENUM/NS_OPTIONS, NS_SWIFT_NAME, module.modulemap, and NSError ** -> Swift throws ergonomics. Exercise every API from both Objective-C and Swift XCTest suites.',
      skills: ['Swift interop annotations', 'Clang module.modulemap', 'XCTest and Static Analyzer'],
      milestones: [
        'Annotate 100% of public headers with nullability, generics, and NS_SWIFT_NAME',
        'Eliminate all implicitly unwrapped optionals (!) from the generated Swift interface',
        'Pass Clang Static Analyzer, ASan/TSan, and cross-language XCTest suites cleanly',
      ],
      stretch: 'Package the library as a multi-platform XCFramework or Swift Package Manager target.',
    },
    {
      id: 'runtime-proxy-and-profiler-kit',
      title: 'Dynamic objc_msgSend tracing proxy and high-volume session browser',
      level: 'expert',
      pitch:
        'Combine <objc/runtime.h> introspection and forwardingTargetForSelector: to build a non-invasive call-tracing proxy alongside a background-indexed session browser that streams 100,000+ records inside tight @autoreleasepool batches. Profile allocations, tagged pointers, and queue contention under Instruments or Linux/Clang sanitizers.',
      skills: ['<objc/runtime.h> message forwarding', 'tagged pointers and autorelease profiling', 'GCD backpressure and TSan'],
      milestones: [
        'Implement a dynamic forwarding proxy recording selector call counts and timings without swizzling',
        'Index 100k session fixtures on a background GCD queue with bounded peak memory',
        'Publish allocation, tagged-pointer, and TSan verification findings in a benchmark report',
      ],
    },
  ],
  books: [
    {
      title: 'Effective Objective-C 2.0: 52 Specific Ways to Improve Your iOS and OS X Programs',
      author: 'Matt Galloway',
      kind: 'book',
      note: 'Essential intermediate-to-expert playbook covering ARC, properties, blocks, GCD, categories, and the Objective-C runtime.',
    },
    {
      title: 'Programming in Objective-C (6th Edition)',
      author: 'Stephen G. Kochan',
      kind: 'book',
      note: 'Clear, structured foundation teaching Objective-C syntax, Foundation classes, memory management, and OOP idioms.',
    },
    {
      title: 'Pro Multithreading and Memory Management for iOS and OS X',
      author: 'Kazuki Sakamoto and Tomohiko Furumoto',
      kind: 'book',
      note: 'Deep technical breakdown of how ARC, Blocks, and Grand Central Dispatch actually work under the hood.',
    },
  ],
  resources: [
    {
      title: 'Apple Programming with Objective-C Guide',
      kind: 'docs',
      url: 'https://developer.apple.com/library/archive/documentation/Cocoa/Conceptual/ProgrammingWithObjectiveC/',
      free: true,
      note: 'Official Apple guide covering objects, protocols, blocks, NSError, and Cocoa conventions.',
    },
    {
      title: 'Apple Objective-C Runtime Reference',
      kind: 'docs',
      url: 'https://developer.apple.com/documentation/objectivec/objective-c_runtime',
      free: true,
      note: 'API documentation for objc_msgSend, selectors, classes, associated objects, and introspection.',
    },
    {
      title: 'Importing Objective-C into Swift (Apple Docs)',
      kind: 'docs',
      url: 'https://developer.apple.com/documentation/swift/importing-objective-c-into-swift',
      free: true,
      note: 'Authoritative reference for nullability, lightweight generics, NS_SWIFT_NAME, and bridging headers.',
    },
    {
      title: 'Exercism Objective-C Track',
      kind: 'practice',
      url: 'https://exercism.org/tracks/objective-c',
      free: true,
      note: 'Hands-on exercises reinforcing Foundation APIs and idiomatic Objective-C design.',
    },
  ],
}
