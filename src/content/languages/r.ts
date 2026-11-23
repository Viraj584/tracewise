import type { Language } from '../schema'

export const language: Language = {
  id: 'r',
  name: 'R',
  family: 'data',
  year: 1993,
  creators: 'Ross Ihaka and Robert Gentleman',
  paradigms: ['functional', 'statistical', 'vector-oriented'],
  typing: 'dynamic, vector-oriented, copy-on-modify',
  usedFor: ['statistical modeling and biostatistics', 'exploratory data analysis and publication graphics', 'reproducible scientific reports (Quarto)', 'high-speed tabular analytics (data.table, DuckDB/Arrow)'],
  tagline: 'Think in vectors, fit interpretable statistical models, and ship reproducible data pipelines and CRAN-grade packages.',
  hello: {
    lang: 'r',
    code: 'cat("Hello from R\\n")',
  },
  visual: 'data-pipeline',
  related: ['python', 'julia', 'matlab', 'sql'],
  stages: [
    {
      level: 'foundation',
      title: 'Atomic vectors, NA semantics, factors, and functional basics',
      goal: 'Inspect, subset, and summarize datasets cleanly using R\'s vectorized semantics, explicit missing-value rules, ordered factors, and native pipes.',
      lessons: [
        {
          id: 'atomic-vectors-and-coercion',
          title: 'Atomic vectors, types, and silent coercion hierarchy',
          summary:
            'In R there are no true scalars—a single number like 5 is simply a double vector of length 1 (append L for an integer, 5L). All elements inside an atomic vector share one homogeneous type, so combining mixed inputs with c() silently coerces everything upward along the hierarchy logical -> integer -> double -> character. Inspect objects using typeof() (internal C storage), class() (S3 behavior), and str() so an accidental string inside a numeric column never corrupts math silently.',
          topics: ['logical, integer (5L), double, character', 'c() silent coercion hierarchy', 'typeof() vs class() vs str()', 'named vectors and attributes', '<- assignment vs = named arguments'],
          snippet: {
            lang: 'r',
            code: 'nums  <- c(2L, 4L, 6L)      # integer vector\nmixed <- c(2L, 4.5, "bad")  # silently coerced to character!\ntypeof(nums); typeof(mixed)',
            caption: 'Mixing even one string into c() coerces every numeric element into character.',
          },
          practice:
            'Test c() across every pair of logical, integer, double, and character values in R, verify typeof() and str(), and inspect what happens when converting "42a" with as.numeric().',
        },
        {
          id: 'vectorized-arithmetic-and-recycling',
          title: 'Vectorized math and the silent recycling hazard',
          summary:
            'R\'s arithmetic, comparisons, and math functions operate elementwise across entire vectors in compiled C code, making vectorized expressions both clearer and orders of magnitude faster than R-level for loops. Beware R\'s recycling rule: adding a length-2 vector to a length-6 vector silently repeats the shorter vector three times with zero warning, and even incompatible lengths (2 vs 5) only emit a warning rather than stopping! Guard critical domain calculations explicitly with stopifnot(length(x) == length(y)).',
          topics: ['elementwise C-backed vectorization', 'silent recycling on multiple lengths', 'length-mismatch warning vs error', 'stopifnot() precondition guards', 'ifelse() vs dplyr::if_else() type safety'],
          snippet: {
            lang: 'r',
            code: 'volts <- c(3.2, 3.3, 3.1, 3.4)\namps  <- c(0.5, 0.4, 0.6, 0.5)\nstopifnot(length(volts) == length(amps))\nwatts <- volts * amps',
            caption: 'Checking equal lengths upfront prevents silent vector recycling bugs.',
          },
          practice:
            'Demonstrate R\'s silent recycling on lengths 6 and 2 versus 5 and 2, then write a guarded weighted-mean function that validates matching lengths and non-negative weights via stopifnot().',
        },
        {
          id: 'missing-values-na-and-nan',
          title: 'Typed NA propagation, is.na(), and denominator hygiene',
          summary:
            'Missingness is first-class in R, with typed constants (NA, NA_integer_, NA_real_, NA_character_) that propagate contagiously through comparisons and summaries so unknown data never masquerades as zero. The #1 beginner bug is writing x == NA, which always evaluates to NA rather than TRUE—always test missingness with is.na(x) and distinguish NaN (0/0) and Inf (1/0) via is.finite(). Whenever passing na.rm = TRUE to mean() or sum(), explicitly record how many observations were excluded so denominators stay honest.',
          topics: ['typed NA constants (NA_real_, NA_character_)', 'why x == NA yields NA (use is.na)', 'na.rm = TRUE and denominator tracking', 'NaN, Inf, and is.finite()', 'complete.cases() and na.omit()'],
          snippet: {
            lang: 'r',
            code: 'x <- c(2.0, NA, 4.0, 6.0)\nn_valid <- sum(!is.na(x))\navg     <- mean(x, na.rm = TRUE)\nc(n_total = length(x), n_valid = n_valid, mean = avg)',
            caption: 'Always pair na.rm = TRUE with an explicit count of valid non-missing observations.',
          },
          practice:
            'Write a missingness summary function returning total count, NA count, non-finite count, and safe mean (returning NA_real_ cleanly when all values are NA rather than NaN).',
        },
        {
          id: 'subsetting-lists-and-dropping',
          title: 'Subsetting vectors and lists: [, [[, $, and drop = FALSE',
          summary:
            'R uses 1-based indexing supporting positive positions, negative exclusions (x[-1]), character names, and logical masks—remembering that NA inside a logical mask produces NA in the output unless guarded with x[!is.na(x) & x > 2] or which(). Master the difference between [ (preserves outer structure: lst[1] returns a 1-element list) and [[ or $ (extracts the inner element itself). When subsetting matrices or base data frames to a single column, pass drop = FALSE so R does not unexpectedly collapse a 2D table into a 1D vector.',
          topics: ['1-based positive, negative, named, logical indexing', 'NA trap in logical masks vs which()', '[ (slice) vs [[ / $ (extract element)', 'heterogeneous list() containers', 'drop = FALSE preventing dimension collapse'],
          snippet: {
            lang: 'r',
            code: 'cfg <- list(host = "db.local", ports = c(5432L, 5433L))\ncfg["ports"]      # still a 1-element list\ncfg[["ports"]][1] # extracts integer 5432L\n\nx <- c(1, NA, 5, 2)\nx[!is.na(x) & x > 2] # c(5) without stray NA',
            caption: 'Use [[ to pull an element out of a list and guard NA explicitly inside logical masks.',
          },
          practice:
            'Demonstrate the difference between df[, 1] and df[, 1, drop = FALSE], and write a logical mask selector that handles all-NA and zero-length vectors cleanly.',
        },
        {
          id: 'factors-and-categorical-data',
          title: 'Factors, explicit level ordering, and the as.numeric() trap',
          summary:
            'A factor encodes categorical variables as integer codes backed by a fixed levels character vector—controlling plot axis order, table() zero-count categories, and regression reference baselines explicitly. Always supply levels = c(...) deliberately instead of accepting alphabetical defaults. Never call as.numeric(f) directly on a factor whose labels look like numbers ("10", "20", "50"): R returns the internal level indices 1, 2, 3 instead of the values! Always convert via as.numeric(as.character(f)).',
          topics: ['integer codes + levels attribute', 'ordered() vs unordered factor()', 'preserving zero-count levels in table()', 'as.numeric(as.character(f)) trap', 'relevel() for regression baselines'],
          snippet: {
            lang: 'r',
            code: 'sev <- factor(c("high", "low", "high"), levels = c("low", "medium", "high"))\ntable(sev) # preserves "medium" with count 0 in logical order!\n\ncodes <- factor(c("10", "50"))\nas.numeric(as.character(codes)) # c(10, 50) — NOT c(1, 2)!',
            caption: 'Explicit factor levels preserve unused categories in tables and set deliberate plot/model ordering.',
          },
          practice:
            'Create an ordered survey-response factor with 5 Likert levels where one level has zero responses, verify table() displays all 5 levels in order, and test the as.numeric(f) vs as.numeric(as.character(f)) trap.',
        },
        {
          id: 'functions-pipes-and-scoping',
          title: 'Functions, lexical scoping, native pipes (|>), and seq_along',
          summary:
            'R functions return their last evaluated expression, evaluate arguments lazily on first use, and resolve free variables via lexical scoping—which means accidentally misspelling a parameter name can silently read a stale variable from your global workspace! Use R 4.1+ native pipe |> (zero dependency, faster than magrittr %>%) with the _ placeholder and compact lambdas \\(x) x + 1. Whenever iterating indices in a loop, always write for (i in seq_along(x)) instead of 1:length(x), because when length(x) == 0, 1:0 loops backwards over 1 and 0!',
          topics: ['function defaults and explicit return()', 'lexical scoping vs global workspace leaks', 'R 4.1+ native pipe |> and _ placeholder', 'shorthand lambda \\(x) ...', 'seq_along(x) vs dangerous 1:length(x)'],
          snippet: {
            lang: 'r',
            code: 'clean_mean <- function(xs) {\n  if (length(xs) == 0L) return(NA_real_)\n  xs |> (\\(v) v[is.finite(v)])() |> mean()\n}\nfor (i in seq_along(numeric(0))) stop("never runs for empty vector")',
            caption: 'seq_along(x) handles empty vectors safely where 1:length(x) erroneously iterates c(1, 0).',
          },
          practice:
            'Refactor a nested 4-call expression into a clean native |> pipeline, and write a short script proving why 1:length(numeric(0)) fails while seq_along(numeric(0)) is safe.',
        },
      ],
      checkpoint:
        'Build a self-contained R script that loads a messy CSV with missing/non-finite entries and categorical bands, validates vector lengths via stopifnot(), builds ordered factor frequency tables preserving zero-count levels, and emits a clean per-series missingness card.',
    },
    {
      level: 'core',
      title: 'Tabular data, tidyverse pipelines, ggplot2, and data.table',
      goal: 'Transform, reshape, join, and visualize real-world datasets reliably using tibbles, dplyr/tidyr, ggplot2, and high-speed data.table.',
      lessons: [
        {
          id: 'data-frames-and-tibbles',
          title: 'Data frames, tibbles, and typed file ingestion',
          summary:
            'A data.frame is a named list of equal-length column vectors, making column-wise operations blazingly fast and row-wise loops slow. Modern R workflows prefer tibble (from tidyverse) over base data.frame because tibbles never silently partially-match column names (df$v matching df$volts), never drop 1-column subsets to vectors, and print column types cleanly. Ingest CSV/TSV files with readr::read_csv(..., col_types = cols(...)) or data.table::fread()—specifying explicit column types on ingestion prevents leading-zero ZIP codes or IDs from turning into integers.',
          topics: ['column-oriented data.frame layout', 'tibble strictness vs base data.frame', 'readr::read_csv explicit col_types', 'data.table::fread fast multi-threaded I/O', 'inspecting schemas with glimpse() and summary()'],
          snippet: {
            lang: 'r',
            code: 'df <- data.frame(\n  site  = c("A", "B", "A"),\n  volts = c(3.28, 3.31, 3.25),\n  stringsAsFactors = FALSE\n)\naggregate(volts ~ site, data = df, FUN = mean)',
            caption: 'Data frames store each variable as a contiguous typed vector ready for formula aggregations.',
          },
          practice:
            'Read a CSV containing leading-zero ID strings, ISO dates, and NA sentinel strings ("N/A", "-") with explicit col_types, verifying every column parses to the intended type without warnings.',
        },
        {
          id: 'dplyr-pipelines-and-grouped-summaries',
          title: 'dplyr verbs, across(), and per-operation .by grouping',
          summary:
            'dplyr expresses tabular transformations as readable native-pipe chains over five core verbs: filter(), select(), mutate(), summarise(), and arrange(), plus across() to apply summaries across multiple columns at once. A classic tidyverse footgun is leaving a data frame silently grouped after group_by() |> summarise() or mutate(), causing later joins or row operations to behave unexpectedly; R\'s modern .by = group_col argument applies temporary grouping strictly to that single verb and always returns an ungrouped tibble.',
          topics: ['filter, select, mutate, summarise, arrange', 'modern .by = c(...) temporary grouping', 'ungroup() / .groups = "drop" safety', 'across(where(is.numeric), ...)', 'n() and n_distinct() explicit denominators'],
          snippet: {
            lang: 'r',
            code: 'library(dplyr)\n\nsummary_tbl <- starwars |>\n  filter(!is.na(mass), !is.na(height)) |>\n  summarise(\n    n = n(),\n    mean_mass = mean(mass),\n    .by = species\n  ) |>\n  arrange(desc(n))',
            caption: 'Using .by scopes grouping cleanly to summarise() without leaving lingering group metadata.',
          },
          practice:
            'Build a cohort distribution report using filter, mutate, summarise(..., .by = ...), and across() to output counts, medians, IQR, and missingness percentages per group.',
        },
        {
          id: 'tidyr-pivoting-and-tidy-data',
          title: 'Tidy data principles and reshaping with tidyr',
          summary:
            'Statistical models and ggplot2 both assume tidy data: every variable has its own column, every observation has its own row, and every value occupies its own cell. Spreadsheets often arrive in wide reporting layout (Jan_2025, Feb_2025, Mar_2025 columns); reshape them effortlessly with tidyr::pivot_longer() for modeling/plotting and tidyr::pivot_wider() for final presentation tables. Use tidyr::complete() to make implicit missing date-group combinations explicit before computing time-series averages.',
          topics: ['tidy data normal form', 'pivot_longer() wide-to-long reshaping', 'pivot_wider() long-to-wide tables', 'complete() exposing implicit missing rows', 'separate_wider_delim() and unnest_longer()'],
          snippet: {
            lang: 'r',
            code: 'library(tidyr)\n\nwide <- tibble::tibble(sensor = c("S1", "S2"), t1 = c(3.2, 3.1), t2 = c(3.4, 3.0))\nlong <- pivot_longer(wide, cols = starts_with("t"), names_to = "step", values_to = "volts")',
            caption: 'pivot_longer turns wide spreadsheet columns into model- and ggplot2-ready long observations.',
          },
          practice:
            'Reshape a wide multi-month metrics table to tidy long format with pivot_longer, make missing sensor-month combinations explicit with complete(), and pivot a summary table back to wide.',
        },
        {
          id: 'joins-keys-and-cardinality-audits',
          title: 'Relational joins, cardinality assertions, and anti_join audits',
          summary:
            'Joining respondent and response tables silently multiplies rows—inflating every downstream sum and mean—whenever a key assumed to be unique actually has duplicates! In modern dplyr (1.1+), pass join_by(id) together with relationship = "many-to-one" or "one-to-one" so R throws an immediate error on unexpected key duplication, and always audit unmatched records before dropping them using anti_join(left, right, by = "id"). In base R, verify anyDuplicated(keys) == 0 before calling merge(..., all.x = TRUE).',
          topics: ['left_join, inner_join, full_join, semi_join', 'anti_join() auditing unmatched keys', 'relationship = "one-to-one" / "many-to-one" guards', 'join_by() inequality and rolling joins', 'base R merge() and anyDuplicated() checks'],
          snippet: {
            lang: 'r',
            code: 'library(dplyr)\n\n# Fail loudly if lookup table has accidental duplicate IDs!\njoined <- left_join(\n  responses, respondents,\n  by = join_by(respondent_id),\n  relationship = "many-to-one"\n)\nunmatched <- anti_join(responses, respondents, by = join_by(respondent_id))',
            caption: 'Specifying relationship = "many-to-one" catches silent row-multiplying duplicate keys immediately.',
          },
          practice:
            'Create a survey dataset with an intentional duplicate lookup key and orphan response IDs, verify relationship = "many-to-one" catches the bug, and produce an anti_join audit report.',
        },
        {
          id: 'grammar-of-graphics-with-ggplot2',
          title: 'Declarative visualization with the Grammar of Graphics (ggplot2)',
          summary:
            'ggplot2 builds publication-grade figures compositionally by layering data, aesthetic mappings (aes(x, y, color)), geometric marks (geom_point, geom_boxplot, geom_smooth), coordinate/scale transforms, and small-multiple facets (facet_wrap). A classic mistake is putting a constant color inside aes(color = "blue"), which creates a fake legend mapped to the literal string "blue" instead of painting points blue—constants go outside aes(). Always label axes with real physical units, use colorblind-safe viridis scales, and save vector/high-DPI figures reproducibly with ggsave().',
          topics: ['data + aes() + geom_*() layered grammar', 'mapped aesthetics inside aes() vs fixed outside', 'facet_wrap() / facet_grid() small multiples', 'scale_color_viridis_d/c accessibility', 'theme_minimal(), labs(units), and ggsave()'],
          snippet: {
            lang: 'r',
            code: 'library(ggplot2)\n\np <- ggplot(mtcars, aes(x = wt, y = mpg, color = factor(cyl))) +\n  geom_point(size = 2.5, alpha = 0.85) +\n  scale_color_viridis_d(name = "Cylinders") +\n  labs(x = "Weight (1000 lbs)", y = "Fuel efficiency (MPG)") +\n  theme_minimal()',
            caption: 'Mapping cylinder count inside aes() and styling constants outside produces clear, accessible graphics.',
          },
          practice:
            'Build a multi-panel faceted ggplot2 graphic comparing distributions across cohorts with explicit axis units, viridis colors, median overlays, and clean ggsave() export.',
        },
        {
          id: 'high-speed-tabular-with-datatable',
          title: 'High-speed, low-memory analytics with data.table',
          summary:
            'When tables grow to tens of millions of rows or gigabytes on a laptop, data.table delivers C-level speed and minimal RAM overhead via its compact DT[i, j, by] syntax, multi-threaded fread()/fwrite(), and in-place reference assignment (:=) that mutates columns without copying the entire data frame! Because := modifies a data.table by reference, remember to call copy(dt) explicitly if you need an untouched snapshot before mutating. Keyed binary-search joins and rolling joins make time-series matching effortless.',
          topics: ['DT[i, j, by] compact query syntax', ':= zero-copy in-place column updates', 'copy(dt) explicit cloning rule', 'setkey() fast binary-search & rolling joins', 'fread() / fwrite() multi-threaded CSV I/O'],
          snippet: {
            lang: 'r',
            code: 'library(data.table)\n\ndt <- as.data.table(mtcars)\ndt[, kpl := mpg * 0.425144]               # mutates in place (zero table copy!)\ndt[wt > 2.5, .(n = .N, mean_kpl = mean(kpl)), by = cyl]',
            caption: 'data.table\'s := operator adds or updates columns in place without copying the whole table.',
          },
          practice:
            'Generate a 2-million-row synthetic log table, benchmark grouped aggregations and joins across base R, dplyr, and data.table, and compare wall time and memory usage.',
        },
      ],
      checkpoint:
        'Build a clean tabular analysis script auditing a multi-table survey or telemetry dataset with explicit read_csv/fread types, cardinality-checked joins, anti_join unmatched reports, tidy pivoting, and a faceted ggplot2 report.',
    },
    {
      level: 'advanced',
      title: 'Statistical modeling, resampling, S3/S7 OOP, rlang, and Arrow/DuckDB',
      goal: 'Fit and diagnose statistical models, run seeded resampling experiments, design S3/S7 abstractions and tidy-eval helpers, and query out-of-memory Parquet datasets.',
      lessons: [
        {
          id: 'linear-and-generalized-linear-models',
          title: 'Formula models (lm, glm), residual diagnostics, and broom',
          summary:
            'R\'s modeling formula DSL (y ~ x1 + x2 + x1:x2) builds design matrices automatically—encoding factor dummy variables, interactions, and polynomial terms cleanly for OLS regression (lm()) and logistic/Poisson/gamma Generalized Linear Models (glm(..., family = binomial())). Never report p-values or R^2 blindly without inspecting residual-vs-fitted curvature, Q-Q normality, heteroscedasticity, and high-leverage outliers via cooks.distance() and hatvalues(). Extract model coefficients and predictions into tidy data frames with broom::tidy() and augment() for downstream tables and plots.',
          topics: ['formula syntax (+, *, :, I(), offset)', 'lm() OLS and glm() logistic/Poisson models', 'residuals, Q-Q plots, hatvalues, Cook\'s distance', 'predict(..., interval = "confidence" / "prediction")', 'broom::tidy(), glance(), augment()'],
          snippet: {
            lang: 'r',
            code: 'fit <- lm(dist ~ speed, data = cars)\ncoef(summary(fit))\ninfluential <- which(cooks.distance(fit) > 4 / nrow(cars))\npredict(fit, newdata = data.frame(speed = c(10, 20)), interval = "prediction")',
            caption: 'Always pair fitted coefficients with Cook\'s distance checks and explicit prediction intervals.',
          },
          practice:
            'Fit both an lm() and a logistic glm() on real datasets, generate all four diagnostic plots, identify the most influential points via Cook\'s distance, and compare models with and without them.',
        },
        {
          id: 'resampling-bootstrap-and-seeds',
          title: 'Seeded simulation, bootstrap intervals, and leak-free CV',
          summary:
            'When analytical standard errors fail (e.g., for medians, ratios, or skewed distributions), R makes nonparametric bootstrapping and permutation hypothesis tests effortless in ten lines of code. Always fix randomness with set.seed() at the top of an experiment and document the sampling unit (e.g., resampling clusters/subjects rather than individual repeated measurements to avoid falsely narrow intervals!). In predictive modeling, wrap scaling, imputation, and feature selection strictly inside cross-validation folds (using rsample/recipes) so test-fold information never leaks into training.',
          topics: ['set.seed() and RNGkind() reproducibility', 'nonparametric bootstrap percentile & BCa CIs', 'cluster/block resampling vs naive row sampling', 'exact and Monte Carlo permutation tests', 'preventing data leakage in k-fold CV'],
          snippet: {
            lang: 'r',
            code: 'set.seed(2026)\nx <- c(12, 15, 14, 19, 42, 16, 13, 18, 21)\nboot_medians <- replicate(2000L, median(sample(x, replace = TRUE)))\nquantile(boot_medians, probs = c(0.025, 0.5, 0.975))',
            caption: 'Seeded replicate() + sample(..., replace = TRUE) computes bootstrap confidence intervals transparently.',
          },
          practice:
            'Build a bootstrap confidence-interval comparison for sample mean versus median on a right-skewed dataset, verifying identical results across repeated seeded runs.',
        },
        {
          id: 'functional-programming-vapply-and-purrr',
          title: 'Type-safe iteration: preallocation, vapply, and purrr',
          summary:
            'Growing a vector inside an R for loop (out <- c(out, val)) copies the entire vector on every single iteration, turning O(n) code into an O(n^2) disaster—always preallocate (out <- vector("double", n)) or use functional mappers. In base R, ALWAYS prefer vapply(xs, fn, numeric(1)) over sapply(): sapply silently simplifies to a vector, matrix, or list depending on edge-case inputs (such as length 0), causing brittle downstream crashes in packages! In tidyverse code, purrr::map_dbl(), map_chr(), and possibly()/safely() enforce strict output types and structured error capture.',
          topics: ['why growing c(out, x) in loops is O(n^2)', 'preallocating vector("double", n)', 'vapply() type safety vs unpredictable sapply()', 'purrr::map / map_dbl / map2 / pmap', 'purrr::safely() and possibly() error capture'],
          snippet: {
            lang: 'r',
            code: 'groups <- list(a = c(1, 2, 3), b = c(10, 20), c = numeric(0))\n# vapply guarantees a named double vector even when a group is empty!\nvapply(groups, function(v) if (length(v)) mean(v) else NA_real_, numeric(1))',
            caption: 'vapply validates both length and type of every element, preventing silent sapply shape bugs.',
          },
          practice:
            'Demonstrate sapply returning a list on empty input while vapply enforces numeric(1), and benchmark a growing-vector loop versus preallocation and vapply across 50,000 items.',
        },
        {
          id: 's3-s4-and-s7-object-systems',
          title: 'S3 generic dispatch, validator triplets, and modern S7 OOP',
          summary:
            'R\'s dominant OOP system is S3—functional generic dispatch where calling print(x), summary(x), or predict(x) routes via UseMethod() to <generic>.<class>() based on the object\'s class attribute. Well-engineered S3 packages follow the constructor/validator/helper pattern: a low-level new_myclass() setting structure, validate_myclass() checking invariants, and a user-friendly myclass() coercing inputs. Know also S4 (formal typed slots used across Bioconductor) and the modern R Consortium S7 system, which provides clean validated properties and multiple dispatch while remaining S3-compatible.',
          topics: ['S3 UseMethod() and class attribute dispatch', 'new_ / validate_ / user constructor pattern', 'implementing print, summary, predict methods', 'S4 formal classes in Bioconductor', 'modern S7 classes with typed properties'],
          snippet: {
            lang: 'r',
            code: 'new_trimmed <- function(est, trim, n) {\n  structure(list(est = est, trim = trim, n = n), class = "trimmed_mean")\n}\nprint.trimmed_mean <- function(x, ...) {\n  cat(sprintf("Trimmed mean (%.0f%%, n=%d): %.4f\\n", x$trim * 100, x$n, x$est))\n  invisible(x)\n}',
            caption: 'Defining print.<class> lets custom statistical estimator objects integrate seamlessly with base R.',
          },
          practice:
            'Implement a custom S3 trimmed-mean estimator with new_, validate_, print, and summary methods plus a default fallback, confirming print returns invisible(x).',
        },
        {
          id: 'metaprogramming-environments-and-rlang',
          title: 'Environments, tidy evaluation (rlang), and embracing ({{ }})',
          summary:
            'Unlike most languages, R passes function arguments as unevaluated promises carrying both the expression and its calling environment—enabling Non-Standard Evaluation (NSE) in lm(y ~ x) and dplyr::filter(df, volts > 3). When writing your own reusable wrapper around dplyr or ggplot2, naive variable passing fails because dplyr looks for a column literally named col; solve this cleanly with rlang embracing ({{ col }}) for unquoted column names and the .data[[col_string]] pronoun for character strings—never concatenate strings into eval(parse(text = ...))!',
          topics: ['lazy promises and R environments', 'Non-Standard Evaluation (NSE)', 'rlang embracing {{ var }} for unquoted cols', '.data[[name]] and := dynamic column names', 'why eval(parse(text = ...)) is an anti-pattern'],
          snippet: {
            lang: 'r',
            code: 'library(dplyr)\n\nsummarise_col <- function(df, group_var, value_var) {\n  df |> summarise(\n    n = n(),\n    avg = mean({{ value_var }}, na.rm = TRUE),\n    .by = {{ group_var }}\n  )\n}',
            caption: 'rlang\'s {{ }} embracing forwards unquoted column expressions cleanly into dplyr and ggplot2.',
          },
          practice:
            'Write a reusable grouped-summary and ggplot2 plotting wrapper accepting both unquoted column names ({{ }}) and string column names (.data[[name]]), testing it inside nested functions.',
        },
        {
          id: 'parallelism-databases-and-arrow',
          title: 'Out-of-memory analytics with Arrow, DuckDB, and future',
          summary:
            'You no longer need to abandon R when a dataset exceeds laptop RAM: Apache Arrow (arrow::open_dataset) queries partitioned multi-gigabyte Parquet directories lazily, and DuckDB paired with dbplyr translates standard dplyr pipelines directly into vectorized, multi-threaded SQL executed streaming off disk! For embarrassingly parallel simulations or bootstraps across cores, use the future + furrr ecosystem with furrr_options(seed = TRUE) so parallel workers use cryptographically independent L\'Ecuyer-CMRG substreams rather than duplicating the same random numbers across workers.',
          topics: ['arrow::open_dataset() lazy Parquet queries', 'DuckDB + dbplyr zero-copy SQL translation', 'show_query() inspecting generated SQL', 'future::plan(multisession) & furrr', 'parallel RNG safety (L\'Ecuyer-CMRG seeds)'],
          snippet: {
            lang: 'r',
            code: 'library(dplyr)\n# Query Parquet directly via DuckDB/Arrow without loading all rows into RAM\n# ds <- arrow::open_dataset("logs_parquet/")\n# ds |> filter(status >= 500) |> count(route) |> collect()',
            caption: 'Arrow and DuckDB push dplyr filters and aggregations into compiled C++ before collect() pulls tiny results.',
          },
          practice:
            'Write a synthetic 5-million-row partitioned Parquet dataset with arrow, run grouped queries via DuckDB + dbplyr, inspect the generated SQL with show_query(), and compare RAM against read_csv().',
        },
      ],
      checkpoint:
        'Deliver an advanced R modeling and data module combining lm/glm diagnostic checks, seeded cluster/nonparametric bootstrapping, a custom S3 estimator with print/summary methods, an rlang {{ }} plotting helper, and an Arrow/DuckDB query benchmark.',
    },
    {
      level: 'expert',
      title: 'Memory internals, Rcpp, CRAN packaging, and reproducible pipelines',
      goal: 'Trace copy-on-modify and ALTREP internals, profile and accelerate hot code with Rcpp, ship R CMD check-clean packages, and automate reproducible Quarto/targets pipelines.',
      lessons: [
        {
          id: 'copy-on-modify-tracemem-and-altrep',
          title: 'Copy-on-modify internals, tracemem(), and ALTREP vectors',
          summary:
            'In R, names bind to objects rather than objects owning names: assigning y <- x shares the exact same memory address until one binding is mutated, at which point R copies the vector (copy-on-modify) whenever its reference count exceeds 1—whereas a single-referenced vector inside a function can mutate in place! Inspect exact addresses and copies using lobstr::obj_addr(), lobstr::ref(), and base tracemem(). Modern R also uses ALTREP (Alternative Representations) so sequences like 1:1e9 store just start/end metadata (~600 bytes) instead of allocating a 4 GB integer array until forced.',
          topics: ['name-to-object bindings and refcounts', 'copy-on-modify vs single-ref modify-in-place', 'tracemem() and lobstr::obj_addr() / obj_size()', 'ALTREP compact sequences (1:1e9)', 'data.frame column sharing on shallow copies'],
          snippet: {
            lang: 'r',
            code: 'x <- 1:1000\ntracemem(x)       # prints memory address whenever R copies x\ny <- x            # refcount becomes 2; NO copy yet\ny[1] <- 99L       # triggers copy-on-modify!\nuntracemem(x)',
            caption: 'tracemem() reveals the exact line where R duplicates a vector in memory.',
          },
          practice:
            'Use tracemem() and lobstr::obj_size() to verify ALTREP compact size for 1:1e7, compare list vs data.frame column modification copies, and verify data.table := avoids copying.',
        },
        {
          id: 'profiling-rprof-profvis-and-bench',
          title: 'Profiling with Rprof, profvis, and allocation-aware bench::mark',
          summary:
            'Guessing bottlenecks in R wastes hours—often 90% of runtime sits inside a single innocent-looking row-wise apply() or type coercion (as.data.frame() inside a loop). Profile realistic workloads with base Rprof(memory.profiling = TRUE) or interactive profvis flamegraphs (which pair line-by-line CPU time with MB allocated/freed), then validate optimizations with bench::mark() (measuring median time, iterations/sec, total mem_alloc, GC count, and asserting check = TRUE output equivalence).',
          topics: ['Rprof() sampling profiler and summaryRprof()', 'profvis interactive CPU + memory flamegraphs', 'bench::mark() timing, mem_alloc, and GC counts', 'eliminating as.data.frame() and apply() row traps', 'matrix math & BLAS/OpenBLAS linear algebra'],
          snippet: {
            lang: 'r',
            code: '# Compare scalar loop vs vectorized mean with exact allocation tracking\n# bench::mark(\n#   loop = { s <- 0; for (v in x) s <- s + v; s / length(x) },\n#   vec  = mean(x)\n# )',
            caption: 'bench::mark() checks result equality while reporting exact memory allocations and GC triggers.',
          },
          practice:
            'Profile a slow row-wise simulation script with Rprof/profvis, vectorize the top two hotspots, and document the speedup and mem_alloc reduction with bench::mark().',
        },
        {
          id: 'rcpp-and-c-native-extensions',
          title: 'Accelerating recursive & stateful kernels with Rcpp and cpp11',
          summary:
            'When an algorithm is inherently sequential and cannot be vectorized cleanly in R—such as Gibbs/MCMC samplers, dynamic programming, custom graph walks, or rolling state machines—Rcpp (or cpp11 for C++-exception-safe unwind protection) compiles clean C++ directly into R functions with orders-of-magnitude speedups. Keep three rules front of mind: R matrices are stored in column-major order (iterate down columns first for cache locality), guard against NA values explicitly in C++, and call Rcpp::checkUserInterrupt() every few thousand iterations so users can abort long native runs cleanly with Ctrl-C.',
          topics: ['Rcpp::sourceCpp() and package src/ integration', 'cpp11 unwind-safe modern C++ bindings', 'column-major R matrix memory layout', 'handling R NA_REAL / NumericVector::is_na', 'Rcpp::checkUserInterrupt() responsiveness'],
          snippet: {
            lang: 'cpp',
            code: '// Save as ema.cpp and load with Rcpp::sourceCpp("ema.cpp")\n#include <Rcpp.h>\n// [[Rcpp::export]]\nRcpp::NumericVector ema_cpp(Rcpp::NumericVector x, double alpha) {\n  int n = x.size(); Rcpp::NumericVector out(n);\n  if (n == 0) return out;\n  out[0] = x[0];\n  for (int i = 1; i < n; ++i) out[i] = alpha * x[i] + (1.0 - alpha) * out[i - 1];\n  return out;\n}',
            caption: 'Sequential recurrences like exponential moving averages run 50x–100x faster in a 10-line Rcpp kernel.',
          },
          practice:
            'Implement an exponential moving average or Viterbi/DP recurrence in pure R and Rcpp, verify identical outputs (including empty and NA edge cases), and compare with bench::mark().',
        },
        {
          id: 'cran-package-engineering',
          title: 'CRAN-grade R packages: DESCRIPTION, NAMESPACE, roxygen2, testthat',
          summary:
            'Packaging reusable functions turns ad-hoc scripts into tested, installable software. Organize code under R/, declare explicit Imports (never Depends unless truly needed!) in DESCRIPTION, generate NAMESPACE and man/*.Rd docs from roxygen2 comments (@export, @param, @return, @examples), and write fast unit tests under tests/testthat/ (edition 3). Passing R CMD check --as-cran (via devtools::check()) with 0 errors, 0 warnings, and 0 notes verifies documentation completeness, undeclared global variables, example execution, and clean tarball installation.',
          topics: ['DESCRIPTION Imports vs Suggests vs Depends', 'roxygen2 (@export, @importFrom) -> NAMESPACE', 'testthat edition 3 & snapshot testing', 'R CMD check --as-cran (0E/0W/0N)', 'usethis package workflow and vignettes'],
          practice:
            'Scaffold an R package with usethis::create_package(), add an S3 estimator with roxygen2 docs and testthat tests, and iterate until devtools::check() passes with 0 errors, 0 warnings, and 0 notes.',
        },
        {
          id: 'reproducible-workflows-renv-targets-quarto',
          title: 'End-to-end reproducibility: renv, targets, and Quarto',
          summary:
            'An analysis that only runs on the author\'s laptop with half-forgotten global variables in RStudio is not reproducible science. Lock exact CRAN/Bioconductor package versions per project in renv.lock (renv::init(), renv::snapshot(), renv::restore()), orchestrate multi-step data/modeling DAGs with the targets package so unchanged expensive steps stay cached while upstream edits invalidate only affected branches, and render final HTML/PDF/Typst documents with Quarto from a completely fresh R session (recording sessionInfo()).',
          topics: ['renv.lock isolated dependency snapshots', 'targets DAG pipeline caching', 'Quarto (.qmd) parameterized reports', 'clean-session rendering (no .RData restore!)', 'recording data provenance & sessionInfo()'],
          snippet: {
            lang: 'r',
            code: '# Never save/restore .RData workspace across sessions; verify provenance explicitly\nsessionInfo()\n# In a project: renv::snapshot() records exact package versions to renv.lock',
            caption: 'Combining fresh sessions, renv.lock, targets, and Quarto guarantees rebuildable analyses years later.',
          },
          practice:
            'Initialize renv and a minimal 4-target pipeline (read -> clean -> fit model -> render Quarto report), then rebuild from a clean R session and confirm deterministic outputs.',
        },
        {
          id: 'production-apis-shiny-and-deployment',
          title: 'Shipping R in production: plumber APIs, modular Shiny, and Docker',
          summary:
            'R models and analytics do not have to be rewritten in another language to ship to production: plumber exposes R functions as documented OpenAPI REST endpoints with minimal boilerplate, while Shiny powers interactive analytical web apps when properly structured into isolated modules (moduleServer) with reactive dependency discipline and async offloading (mirai/promises) so heavy fits never block other users. Containerize services on pinned Rocker images with renv::restore() and health-check endpoints so builds remain deterministic.',
          topics: ['plumber OpenAPI REST services (#* @get / @post)', 'Shiny moduleServer decomposition', 'async non-blocking Shiny (mirai / promises)', 'Rocker Docker images + renv::restore()', 'structured logging and input validation'],
          practice:
            'Wrap a trained lm/glm predictor in a 30-line plumber REST API with input validation and /health endpoint, and test JSON prediction payloads with curl or httr2.',
        },
      ],
      checkpoint:
        'Ship a CRAN-clean R package (0 errors, 0 warnings, 0 notes under R CMD check) containing a validated S3 estimator, an Rcpp-accelerated kernel with bench::mark() and profvis evidence, testthat suites, and a reproducible renv + Quarto vignette.',
    },
  ],
  projects: [
    {
      id: 'missingness-and-outlier-audit-cli',
      title: 'Vectorized missingness, non-finite, and outlier audit tool',
      level: 'foundation',
      pitch:
        'Write a pure base-R CLI script using Rscript that scans numeric CSV series for NA, NaN, Inf, and IQR outliers without losing denominator visibility. Practice logical masking, stopifnot() length guards, and safe empty-vector handling with seq_along().',
      skills: ['NA/NaN/Inf logical masks', 'stopifnot() and seq_along()', 'vectorized base R summaries'],
      milestones: [
        'Classify missing, non-finite, and valid counts per column accurately',
        'Compute robust medians, IQRs, and flagged outlier indices without silent recycling',
        'Verify all-NA, zero-row, and single-row datasets produce clean NA_real_ outputs',
      ],
    },
    {
      id: 'ordered-factor-frequency-report',
      title: 'Ordered-factor survey frequency and cross-tabulation builder',
      level: 'foundation',
      pitch:
        'Build a clean base-R reporting script that enforces explicit factor level hierarchies on Likert survey responses so unused categories remain visible in frequency tables and proportions sum accurately. Guard against the as.numeric(factor) conversion bug.',
      skills: ['explicit factor levels', 'table() and prop.table()', 'safe character-to-numeric parsing'],
      milestones: [
        'Declare explicit ordered factor levels and map messy response strings cleanly',
        'Emit 1D and 2D cross-tabulations preserving zero-count categories in order',
        'Write automated checks proving unused levels appear and numeric labels convert safely',
      ],
    },
    {
      id: 'dplyr-survey-join-integrity-audit',
      title: 'Relational survey join integrity and denominator auditor',
      level: 'core',
      pitch:
        'Audit multi-table survey responses (respondents, households, answers) using dplyr joins with strict relationship assertions and anti_join diagnostics to catch duplicate keys and orphan records before analysis. Output a tidy reconciliation report.',
      skills: ['dplyr relationship guards', 'anti_join / semi_join audits', 'tidyr pivot_longer & complete'],
      milestones: [
        'Ingest tables with explicit read_csv col_types preserving leading-zero string IDs',
        'Detect duplicate lookup keys and count unmatched respondent IDs via anti_join',
        'Produce grouped summary metrics using .by with explicit sample denominators',
      ],
    },
    {
      id: 'ggplot2-cohort-distribution-atlas',
      title: 'Publication-grade ggplot2 cohort comparison atlas',
      level: 'core',
      pitch:
        'Transform a wide longitudinal dataset into tidy long form with tidyr and build a cohesive multi-panel ggplot2 figure comparing distributions, medians, and uncertainty bands across cohorts. Apply viridis colorblind-safe scales, physical units, and automated ggsave() export.',
      skills: ['tidyr pivot_longer/wider', 'ggplot2 layering & faceting', 'viridis accessibility & ggsave'],
      milestones: [
        'Reshape wide raw measurements into tidy long format with ordered factor facets',
        'Layer raw jittered points, box/violin summaries, and group medians cleanly',
        'Export publication-ready PNG and SVG figures with clear titles, captions, and units',
      ],
    },
    {
      id: 'datatable-gigabyte-log-aggregator',
      title: 'High-speed data.table streaming telemetry aggregator',
      level: 'core',
      pitch:
        'Process multi-million-row synthetic HTTP or IoT telemetry logs using data.table\'s multi-threaded fread(), in-place := feature engineering, and keyed rolling joins. Benchmark wall time and peak memory against equivalent base R and dplyr pipelines.',
      skills: ['data.table DT[i, j, by] & :=', 'setkey() rolling joins', 'fread/fwrite benchmarking'],
      milestones: [
        'Generate and ingest a 2-million-row CSV dataset using multi-threaded fread()',
        'Perform in-place := timestamp bucketing and rolling nearest-event joins',
        'Publish timing and memory comparisons against base R and dplyr on the same host',
      ],
    },
    {
      id: 'bootstrap-and-permutation-lab',
      title: 'Seeded bootstrap CI and permutation test workbench',
      level: 'advanced',
      pitch:
        'Build a reusable statistical resampling toolkit implementing seeded nonparametric bootstrap intervals (percentile and studentized), cluster bootstrapping, and two-sample permutation tests using preallocated vectors and vapply(). Validate coverage probabilities via Monte Carlo simulation.',
      skills: ['set.seed() & resampling', 'vapply() & preallocation', 'Monte Carlo coverage validation'],
      milestones: [
        'Implement row-level and cluster-level bootstrap interval estimators for arbitrary statistics',
        'Add a two-sample permutation p-value calculator with clear distribution plots',
        'Verify empirical ~95% CI coverage over 1,000 simulated skewed samples with fixed seeds',
      ],
    },
    {
      id: 's3-validated-linear-diagnostic-suite',
      title: 'Custom S3 regression diagnostic & rlang plotting toolkit',
      level: 'advanced',
      pitch:
        'Design an S3 class wrapping lm/glm fits with clean new_/validate_/constructor functions, custom print/summary/plot methods, Cook\'s distance leverage flags, and rlang {{ }} tidy-eval plotting helpers. Compare baseline versus outlier-adjusted fits automatically.',
      skills: ['lm/glm & Cook\'s distance', 'S3 UseMethod() & constructors', 'rlang {{ }} tidy evaluation'],
      milestones: [
        'Build an S3 model-audit class flagging high leverage, non-normal residuals, and VIF collinearity',
        'Implement custom print(), summary(), and broom-powered tidy() methods',
        'Add an rlang {{ }} helper generating faceted residual diagnostic plots',
      ],
    },
    {
      id: 'duckdb-arrow-parquet-pipeline',
      title: 'Out-of-memory Parquet analytics pipeline with Arrow & DuckDB',
      level: 'advanced',
      pitch:
        'Partition a multi-million-row dataset into Hive-partitioned Parquet files via Apache Arrow and run analytical dplyr pipelines executed lazily inside DuckDB without exceeding a small RAM footprint. Inspect generated SQL via show_query() and verify parallel RNG with furrr.',
      skills: ['arrow::open_dataset Parquet', 'DuckDB + dbplyr SQL pushdown', 'furrr parallel RNG safety'],
      milestones: [
        'Write Hive-partitioned Parquet directories and query filtered subsets lazily via DuckDB',
        'Inspect and optimize generated SQL queries with dplyr::show_query()',
        'Run parallel seeded bootstraps on summarized partitions via future/furrr',
      ],
    },
    {
      id: 'rcpp-accelerated-mcmc-or-kernel-pkg',
      title: 'CRAN-clean R package with Rcpp kernel and bench::mark proofs',
      level: 'expert',
      pitch:
        'Author a full installable R package (DESCRIPTION, roxygen2, testthat, vignette) implementing a robust statistical estimator or rolling/MCMC kernel in both pure R and Rcpp C++ with NA safety and interrupt checks. Pass R CMD check --as-cran with zero notes and publish profvis + bench::mark() profiles.',
      skills: ['Rcpp / cpp11 native C++', 'R CMD check --as-cran', 'profvis & bench::mark()'],
      milestones: [
        'Implement bit-identical R reference and Rcpp C++ kernels handling NA and Ctrl-C interrupts',
        'Document exports with roxygen2 and write comprehensive testthat edition-3 suites',
        'Pass devtools::check() (0E/0W/0N) and include a bench::mark() performance vignette',
      ],
    },
    {
      id: 'reproducible-targets-quarto-atlas',
      title: 'End-to-end reproducible targets + renv + Quarto analysis & plumber API',
      level: 'expert',
      pitch:
        'Combine renv dependency locking, a cached targets DAG pipeline (ingest -> validate -> fit -> diagnose), and a parameterized Quarto HTML/PDF research report that rebuilds cleanly from a fresh session. Expose the final trained model via a validated plumber REST endpoint.',
      skills: ['targets DAG & renv.lock', 'Quarto reproducible publishing', 'plumber REST API deployment'],
      milestones: [
        'Pin all package versions in renv.lock and wire every analysis step into _targets.R',
        'Render a parameterized Quarto report from a fresh session logging full sessionInfo()',
        'Serve model predictions via plumber with strict input validation and curl smoke tests',
      ],
      stretch: 'Package the pipeline and plumber API inside a pinned Rocker Dockerfile for one-command rebuilds.',
    },
  ],
  books: [
    {
      title: 'R for Data Science (2nd Edition)',
      author: 'Hadley Wickham, Mine Çetinkaya-Rundel, and Garrett Grolemund',
      kind: 'book',
      free: true,
      url: 'https://r4ds.hadley.nz/',
      note: 'Modern, practical entry point covering tibbles, dplyr, tidyr, ggplot2, native pipes, and Quarto.',
    },
    {
      title: 'Advanced R (2nd Edition)',
      author: 'Hadley Wickham',
      kind: 'book',
      free: true,
      url: 'https://adv-r.hadley.nz/',
      note: 'Essential deep dive into copy-on-modify memory, environments, S3/S4, tidy evaluation, profiling, and Rcpp.',
    },
    {
      title: 'R Packages (2nd Edition)',
      author: 'Hadley Wickham and Jennifer Bryan',
      kind: 'book',
      free: true,
      url: 'https://r-pkgs.org/',
      note: 'Authoritative guide to DESCRIPTION, roxygen2, testthat, vignettes, and passing R CMD check.',
    },
    {
      title: 'Statistical Rethinking (2nd Edition)',
      author: 'Richard McElreath',
      kind: 'book',
      note: 'Superb applied Bayesian statistical modeling book taught directly through R simulations.',
    },
  ],
  resources: [
    {
      title: 'The R Manuals (CRAN)',
      url: 'https://cran.r-project.org/manuals.html',
      kind: 'docs',
      free: true,
      note: 'Official language definition, Writing R Extensions (C/C++ API & R CMD check), and administration manuals.',
    },
    {
      title: 'Posit Cheatsheets (dplyr, ggplot2, data.table, Quarto)',
      url: 'https://posit.co/resources/cheatsheets/',
      kind: 'docs',
      free: true,
      note: 'Dense, printable visual references for tidyverse verbs, ggplot2 layers, and package workflows.',
    },
    {
      title: 'data.table Documentation & Vignettes',
      url: 'https://rdatatable.gitlab.io/data.table/',
      kind: 'docs',
      free: true,
      note: 'Official reference for high-performance DT[i, j, by], := reference semantics, and fread/fwrite.',
    },
    {
      title: 'Quarto Documentation',
      url: 'https://quarto.org/docs/guide/',
      kind: 'docs',
      free: true,
      note: 'Official guide for reproducible technical papers, dashboards, and presentations powered by R.',
    },
    {
      title: 'Exercism R Track',
      url: 'https://exercism.org/tracks/r',
      kind: 'practice',
      free: true,
      note: 'Progressive R exercises with testthat suites and mentoring on vectorized idioms.',
    },
  ],
}
