#!/usr/bin/env python3
# usage: wb.py < bundle ; lines "//// FILE: relative/path" start a new file (relative to /workspace/marketiq-ai)
import sys, os
root = "/workspace/marketiq-ai"
cur = None; buf = []
def flush():
    global cur, buf
    if cur:
        p = os.path.join(root, cur); os.makedirs(os.path.dirname(p), exist_ok=True)
        open(p, "w").write("".join(buf)); print("wrote", cur)
    buf = []
for line in sys.stdin:
    if line.startswith("//// FILE: "):
        flush(); cur = line[len("//// FILE: "):].strip()
    else: buf.append(line)
flush()
