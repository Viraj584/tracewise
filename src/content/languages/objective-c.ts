import type { Language } from '../schema';

export const language: Language = {
  id: "objective-c",
  name: "Objective-C",
  family: "mobile",
  year: 1984,
  creators: "Brad Cox and Tom Love",
  paradigms: ["object-oriented", "imperative"],
  typing: "static declarations with dynamic dispatch",
  usedFor: ["Apple frameworks", "native interoperability"],
  tagline: "Follow a Cocoa message from its selector to the object that handles it.",
  hello: {
    lang: "objective-c",
    code: "#import <Foundation/Foundation.h>\nint main(void) {\n    @autoreleasepool { NSLog(@\"Hello!\"); }\n    return 0;\n}"
  },
  visual: "mobile-lifecycle",
  stages: [
    {
      level: "foundation",
      title: "Messages and literals",
      goal: "Run a Foundation command-line program and inspect object values.",
      lessons: [
        {
          id: "send-a-message",
          title: "Send a message",
          summary: "Brackets surround a receiver and a selector. The receiver determines which implementation runs.",
          topics: ["message syntax", "NSString"],
          snippet: {
            lang: "objective-c",
            code: "NSLog(@\"%@\", [@\"west\" uppercaseString]);"
          }
        },
        {
          id: "box-a-number",
          title: "Box a number",
          summary: "Foundation collections store objects. Boxing turns a scalar into an NSNumber that can enter a collection.",
          topics: ["NSNumber", "boxing"],
          snippet: {
            lang: "objective-c",
            code: "NSNumber *count = @(2 + 3);"
          }
        },
        {
          id: "index-a-collection",
          title: "Index a collection",
          summary: "An NSArray literal preserves element order. Subscripting retrieves an object by index and requires an in-range index.",
          topics: ["NSArray", "subscripts"],
          snippet: {
            lang: "objective-c",
            code: "NSArray *stops = @[@\"West\", @\"East\"];\nNSLog(@\"%@\", stops[0]);"
          }
        },
        {
          id: "qualify-a-selector",
          title: "Qualify a selector",
          summary: "Each colon marks one argument of a selector. Read the full selector to understand the operation and its argument order.",
          topics: ["selectors", "keyword arguments"],
          snippet: {
            lang: "objective-c",
            code: "NSString *s = [@\"north\" stringByReplacingOccurrencesOfString:@\"n\" withString:@\"N\"];"
          }
        }
      ],
      checkpoint: "Print an indexed list of station names inside an autorelease pool."
    },
    {
      level: "core",
      title: "Declare Cocoa objects",
      goal: "Specify a small object's interface and ownership expectations.",
      lessons: [
        {
          id: "declare-a-property",
          title: "Declare a property",
          summary: "A property describes accessor methods and ownership attributes. Copy a string property to isolate it from a mutable argument.",
          topics: ["@interface", "copy", "nonatomic"],
          snippet: {
            lang: "objective-c",
            code: "@interface Route : NSObject\n@property (nonatomic, copy) NSString *name;\n@end"
          }
        },
        {
          id: "initialize-through-super",
          title: "Initialize through super",
          summary: "An initializer can return a replacement object or nil. Assign the superclass result to self before initializing instance state.",
          topics: ["instancetype", "init"],
          snippet: {
            lang: "objective-c",
            code: "- (instancetype)init {\n    self = [super init];\n    if (self) { _name = @\"West\"; }\n    return self;\n}"
          }
        },
        {
          id: "enumerate-foundation-objects",
          title: "Enumerate Foundation objects",
          summary: "Fast enumeration visits each collection member. Avoid mutating the collection while that enumeration is active.",
          topics: ["for-in", "NSArray"],
          snippet: {
            lang: "objective-c",
            code: "for (NSString *name in @[@\"West\", @\"East\"]) {\n    NSLog(@\"%@\", name);\n}"
          }
        },
        {
          id: "define-a-protocol",
          title: "Define a protocol",
          summary: "A protocol specifies messages that conforming objects implement. Type a delegate against the protocol to decouple the caller from its concrete class.",
          topics: ["@protocol", "id<Protocol>", "delegation"]
        }
      ],
      checkpoint: "Implement an immutable route label and test it with a mutable source string."
    },
    {
      level: "advanced",
      title: "Ownership and callbacks",
      goal: "Trace ownership and asynchronous control across a Cocoa boundary.",
      lessons: [
        {
          id: "read-arc-qualifiers",
          title: "Read ARC qualifiers",
          summary: "Strong references keep an object alive and weak references clear when it deallocates. Draw the owner graph before choosing delegate attributes.",
          topics: ["ARC", "weak", "retain cycles"]
        },
        {
          id: "capture-a-block",
          title: "Capture a block",
          summary: "A block captures surrounding values for later execution. A copied block can outlive the stack frame that created it.",
          topics: ["blocks", "capture", "copy"],
          snippet: {
            lang: "objective-c",
            code: "NSInteger (^square)(NSInteger) = ^NSInteger(NSInteger n) {\n    return n * n;\n};"
          }
        },
        {
          id: "dispatch-ui-work",
          title: "Dispatch UI work",
          summary: "A serial queue orders submitted work. Return UI mutations to the main queue after background processing finishes.",
          topics: ["Grand Central Dispatch", "main queue"],
          snippet: {
            lang: "objective-c",
            code: "dispatch_async(dispatch_get_main_queue(), ^{\n    NSLog(@\"Ready\");\n});"
          }
        },
        {
          id: "report-nserror",
          title: "Report NSError",
          summary: "A Cocoa operation may return a sentinel and fill an NSError pointer. Check the documented success result before inspecting the error object.",
          topics: ["NSError", "out parameters"]
        }
      ],
      checkpoint: "Exercise a delegate and completion block then verify that their owner deallocates."
    },
    {
      level: "expert",
      title: "Maintain native frameworks",
      goal: "Design and profile a framework consumed by Cocoa and Swift clients.",
      lessons: [
        {
          id: "trace-message-lookup",
          title: "Trace message lookup",
          summary: "A selector identifies a method name and the runtime finds its implementation from the receiver class. Inspect method metadata to explain an override.",
          topics: ["SEL", "IMP", "runtime APIs"]
        },
        {
          id: "bound-temporary-objects",
          title: "Bound temporary objects",
          summary: "Autoreleased objects can accumulate during a long loop. Compare peak memory with a nested autorelease pool around one batch.",
          topics: ["autorelease pools", "Instruments", "Allocations"]
        },
        {
          id: "annotate-the-bridge",
          title: "Annotate the bridge",
          summary: "Nullability and lightweight generics improve how Swift imports declarations. Inspect the generated Swift interface after annotating a public header.",
          topics: ["Swift importer", "nullability", "generics"]
        },
        {
          id: "build-a-framework-contract",
          title: "Build a framework contract",
          summary: "Expose stable headers and keep implementation details behind them. Exercise delegate callbacks and failure paths with XCTest clients.",
          topics: ["modules", "XCTest", "frameworks"]
        }
      ],
      checkpoint: "Build a mixed-language sample and document memory behavior during repeated imports."
    }
  ],
  projects: [
    {
      id: "station-initials",
      title: "Station initials",
      level: "foundation",
      pitch: "Extract display initials from Foundation strings.",
      skills: ["NSString", "Foundation"],
      milestones: ["Split two labels", "Inspect composed characters"]
    },
    {
      id: "boxed-scoreboard",
      title: "Boxed scoreboard",
      level: "foundation",
      pitch: "Rank immutable score records.",
      skills: ["NSNumber", "NSArray"],
      milestones: ["Box scalar scores", "Print ordered names"]
    },
    {
      id: "property-list-catalog",
      title: "Property list catalog",
      level: "core",
      pitch: "Persist a small media catalog as a property list.",
      skills: ["NSDictionary", "serialization"],
      milestones: ["Write a fixture", "Reload and compare values"]
    },
    {
      id: "delegate-driven-picker",
      title: "Delegate-driven picker",
      level: "core",
      pitch: "Notify a client when a selection changes.",
      skills: ["delegation", "weak references"],
      milestones: ["Define a protocol", "Test a missing delegate"]
    },
    {
      id: "cocoa-image-batcher",
      title: "Cocoa image batcher",
      level: "advanced",
      pitch: "Process image metadata on a background queue.",
      skills: ["GCD", "blocks"],
      milestones: ["Copy completion blocks", "Deliver results on the main queue"]
    },
    {
      id: "lifetime-inspector",
      title: "Lifetime inspector",
      level: "advanced",
      pitch: "Observe object release in nested pools.",
      skills: ["ARC", "profiling"],
      milestones: ["Construct an ownership cycle", "Verify the corrected graph in Instruments"]
    },
    {
      id: "mixed-language-document-framework",
      title: "Mixed-language document framework",
      level: "expert",
      pitch: "Expose a document index to Objective-C and Swift clients.",
      skills: ["nullability", "frameworks", "Swift interop"],
      milestones: ["Design annotated headers", "Exercise errors in both languages", "Ship a demo and XCTest suite"]
    },
    {
      id: "cocoa-recording-browser",
      title: "Cocoa recording browser",
      level: "expert",
      pitch: "Browse archived session metadata while imports run in the background.",
      skills: ["Foundation", "GCD", "Instruments"],
      milestones: ["Separate index and view controllers", "Implement cancellation", "Profile scrolling and peak allocation under load"]
    }
  ],
  books: [
    {
      title: "Programming in Objective-C",
      author: "Stephen G. Kochan",
      kind: "book"
    },
    {
      title: "Effective Objective-C 2.0",
      author: "Matt Galloway",
      kind: "book"
    }
  ],
  resources: [
    {
      title: "Apple Programming with Objective-C",
      kind: "docs",
      url: "https://developer.apple.com/library/archive/documentation/Cocoa/Conceptual/ProgrammingWithObjectiveC/",
      free: true
    },
    {
      title: "Exercism Objective-C track",
      kind: "practice",
      url: "https://exercism.org/tracks/objective-c",
      free: true
    }
  ]
};
