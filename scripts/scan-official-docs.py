#!/usr/bin/env python3
"""Scan real Python 3.14 built-ins, core type methods, and stdlib signatures for Tracewise Function Atlas."""
import builtins
import inspect
import json
import math
import random
import os
import pathlib
import sys
import re
import datetime
import collections
import itertools
import functools
import csv
import time
import statistics
import heapq
import bisect
import copy
import subprocess
import shutil
import glob
import hashlib
import urllib.parse
import asyncio
import dataclasses
import argparse
import logging
from pathlib import Path

OUT = Path("/home/chivda/tracewise/tasks/doc-scans")
OUT.mkdir(parents=True, exist_ok=True)

def sig_info(obj, fallback_name=""):
    try:
        sig = str(inspect.signature(obj))
    except Exception:
        sig = "(...)"
    doc = (inspect.getdoc(obj) or "").splitlines()
    first_line = doc[0] if doc else ""
    return {"sig": sig, "doc": first_line[:220]}

# 1. Builtins (excluding exceptions and REPL helper constants)
py_builtins = {}
for name in sorted(vars(builtins)):
    if name.startswith("_") or name in {"copyright", "credits", "license", "quit"}:
        continue
    obj = getattr(builtins, name)
    if callable(obj) and not (isinstance(obj, type) and issubclass(obj, BaseException)):
        py_builtins[name] = sig_info(obj, name)

# 2. Core type methods
type_methods = {}
for tname, typ in [("str", str), ("list", list), ("dict", dict), ("set", set), ("tuple", tuple), ("bytes", bytes), ("int", int), ("float", float)]:
    methods = {}
    for m in sorted(dir(typ)):
        if m.startswith("_"):
            continue
        attr = getattr(typ, m)
        if callable(attr):
            methods[m] = sig_info(attr, f"{tname}.{m}")
    type_methods[tname] = methods

# 3. Core stdlib modules
stdlib_modules = {
    "math": (math, ["sqrt", "pow", "fabs", "floor", "ceil", "trunc", "round", "isclose", "gcd", "lcm", "factorial", "comb", "perm", "log", "log2", "log10", "exp", "sin", "cos", "tan", "radians", "degrees", "hypot", "dist", "fsum", "prod", "isnan", "isinf", "isfinite"]),
    "random": (random, ["random", "randint", "randrange", "uniform", "choice", "choices", "sample", "shuffle", "seed", "gauss"]),
    "os": (os, ["getcwd", "chdir", "listdir", "mkdir", "makedirs", "remove", "rmdir", "rename", "getenv", "environ", "walk", "scandir", "system", "cpu_count"]),
    "os.path": (os.path, ["join", "exists", "isfile", "isdir", "basename", "dirname", "split", "splitext", "abspath", "realpath", "getsize"]),
    "pathlib.Path": (pathlib.Path, ["cwd", "home", "exists", "is_file", "is_dir", "read_text", "write_text", "read_bytes", "write_bytes", "mkdir", "unlink", "rename", "glob", "rglob", "iterdir", "resolve", "with_suffix", "with_name"]),
    "json": (json, ["loads", "dumps", "load", "dump"]),
    "re": (re, ["search", "match", "fullmatch", "findall", "finditer", "sub", "subn", "split", "compile", "escape"]),
    "collections": (collections, ["Counter", "defaultdict", "deque", "namedtuple", "OrderedDict", "ChainMap"]),
    "itertools": (itertools, ["chain", "islice", "cycle", "repeat", "count", "accumulate", "groupby", "product", "permutations", "combinations", "combinations_with_replacement", "zip_longest", "batched", "pairwise", "compress", "dropwhile", "takewhile", "filterfalse", "starmap"]),
    "functools": (functools, ["reduce", "partial", "lru_cache", "cache", "wraps", "cmp_to_key", "singledispatch", "total_ordering"]),
    "datetime": (datetime.datetime, ["now", "utcnow", "today", "fromtimestamp", "strptime", "strftime", "isoformat", "fromisoformat", "replace"]),
    "time": (time, ["time", "perf_counter", "monotonic", "sleep", "strftime", "localtime", "gmtime"]),
    "statistics": (statistics, ["mean", "median", "mode", "multimode", "stdev", "pstdev", "variance", "quantiles"]),
    "heapq": (heapq, ["heappush", "heappop", "heapify", "heappushpop", "heapreplace", "nlargest", "nsmallest", "merge"]),
    "bisect": (bisect, ["bisect_left", "bisect_right", "insort_left", "insort_right"]),
    "copy": (copy, ["copy", "deepcopy"]),
    "csv": (csv, ["reader", "writer", "DictReader", "DictWriter"]),
    "subprocess": (subprocess, ["run", "Popen", "check_output"]),
    "shutil": (shutil, ["copy2", "copytree", "move", "rmtree", "which", "make_archive"]),
    "glob": (glob, ["glob", "iglob"]),
    "hashlib": (hashlib, ["sha256", "md5", "sha512", "pbkdf2_hmac"]),
    "urllib.parse": (urllib.parse, ["urlparse", "urljoin", "urlencode", "parse_qs", "quote", "unquote"]),
    "asyncio": (asyncio, ["run", "gather", "create_task", "sleep", "wait_for", "to_thread"]),
    "dataclasses": (dataclasses, ["dataclass", "field", "asdict", "astuple", "replace"]),
    "sys": (sys, ["exit", "getsizeof"]),
}

py_stdlib = {}
for mod_name, (mod_obj, names) in stdlib_modules.items():
    py_stdlib[mod_name] = {}
    for n in names:
        if hasattr(mod_obj, n):
            py_stdlib[mod_name][n] = sig_info(getattr(mod_obj, n), f"{mod_name}.{n}")

summary = {
    "python_version": sys.version.split()[0],
    "builtins_count": len(py_builtins),
    "type_methods_counts": {k: len(v) for k, v in type_methods.items()},
    "stdlib_count": sum(len(v) for v in py_stdlib.values()),
    "builtins": py_builtins,
    "type_methods": type_methods,
    "stdlib": py_stdlib,
}
(OUT / "python-official-scan.json").write_text(json.dumps(summary, indent=2), encoding="utf-8")
print(f"Scanned Python {summary['python_version']}: {summary['builtins_count']} builtins, {sum(summary['type_methods_counts'].values())} type methods, {summary['stdlib_count']} stdlib items.")
