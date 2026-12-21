# 小さな MIDI ライター（依存なし）
import struct
NOTE = {"C":0,"D":2,"E":4,"F":5,"G":7,"A":9,"B":11}
def n(s):
    if s is None or s == "r": return None
    i = 1; acc = 0
    while i < len(s) and s[i] in "#b":
        acc += 1 if s[i] == "#" else -1; i += 1
    return 12 * (int(s[i:]) + 1) + NOTE[s[0]] + acc
def vlq(v):
    b = [v & 0x7f]; v >>= 7
    while v: b.insert(0, (v & 0x7f) | 0x80); v >>= 7
    return bytes(b)
class Track:
    def __init__(s, ch, prog, vol=100, pan=64, rev=50, cho=0, name=""):
        s.ch = ch; s.ev = []; s.name = name
        s.ev.append((0, 0, bytes([0xC0 | ch, prog])))
        for cc, v in ((7, vol), (10, pan), (91, rev), (93, cho)):
            s.ev.append((0, 0, bytes([0xB0 | ch, cc, v])))
    def note(s, t, dur, pitch, vel):
        if pitch is None: return
        p = n(pitch) if isinstance(pitch, str) else pitch
        s.ev.append((t, 2, bytes([0x90 | s.ch, p, max(1, min(127, int(vel)))])))
        s.ev.append((t + dur, 1, bytes([0x80 | s.ch, p, 0])))
    def cc(s, t, c, v): s.ev.append((t, 0, bytes([0xB0 | s.ch, c, int(v)])))
    def bytes(s):
        out = b""; last = 0
        for t, _, d in sorted(s.ev, key=lambda e: (e[0], e[1])):
            out += vlq(int(t) - last) + d; last = int(t)
        out += vlq(0) + b"\xff\x2f\x00"
        return b"MTrk" + struct.pack(">I", len(out)) + out
def write(path, tracks, bpm, tpq=480, ts=(3, 4)):
    us = int(60000000 / bpm)
    tempo = b"\x00\xff\x51\x03" + us.to_bytes(3, "big") + b"\x00\xff\x58\x04" + bytes([ts[0], {2:1,4:2,8:3}[ts[1]], 24, 8]) + b"\x00\xff\x2f\x00"
    data = b"MThd" + struct.pack(">IHHH", 6, 1, len(tracks) + 1, tpq)
    data += b"MTrk" + struct.pack(">I", len(tempo)) + tempo
    for tr in tracks: data += tr.bytes()
    open(path, "wb").write(data)
