"""check_reading.py - ボイスの 読みを たしかめる。
 使い方: python tools/check_reading.py   (プロジェクトの フォルダで。Windowsの「Microsoft Haruka」が ひつよう)
 声の つく せりふを ぜんぶ 合成音声に とおし、エンジンが じっさいに 何と 読んだかを build_host/readings.txt に 書き出す。
 おかしい 読みが あったら tools/make_voice.py の READ_FIX に 言いかえを たして、ボイスを つくりなおす。
 読みの 見かた: 言葉ごとに / で くぎる。| は 間。ャ・ュ・ョは ヤ・ユ・ヨ、一部の 音は まとめて 表示する。 """
import importlib.util, os, re, subprocess, tempfile, shutil

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
spec = importlib.util.spec_from_file_location("make_voice", os.path.join(ROOT, "tools", "make_voice.py"))
mv = importlib.util.module_from_spec(spec); spec.loader.exec_module(mv)

PS1 = r'''
param([string]$In, [string]$Out)
Add-Type -AssemblyName System.Speech
$code = @"
using System; using System.Collections.Generic; using System.Text; using System.Speech.Synthesis;
public static class Phon {
  public static List<string> Run(string[] texts) {
    var s = new SpeechSynthesizer(); s.SelectVoice("Microsoft Haruka Desktop");
    var sb = new StringBuilder();
    s.PhonemeReached += (o, e) => { sb.Append(e.Phoneme); sb.Append(' '); };
    s.SpeakProgress += (o, e) => { sb.Append("[" + e.Text + "] "); };
    var res = new List<string>(); var ms = new System.IO.MemoryStream();
    foreach (var t in texts) { sb.Length = 0; s.SetOutputToWaveStream(ms); s.Speak(t); s.SetOutputToNull(); ms.SetLength(0); res.Add(sb.ToString()); }
    return res;
  }
}
"@
Add-Type -TypeDefinition $code -ReferencedAssemblies System.Speech
$r = [Phon]::Run([System.IO.File]::ReadAllLines($In, [System.Text.Encoding]::UTF8))
[System.IO.File]::WriteAllLines($Out, $r, (New-Object System.Text.UTF8Encoding($false)))
'''

def compact(ph):
    out = []
    for m in re.finditer(r"\[([^\]]*)\]([^\[]*)", ph):
        toks = [t for t in m.group(2).split() if t not in ("'", "+")]
        pause = " |" if "_" in toks else ""
        s = "".join(t for t in toks if t != "_")
        s = re.sub(r"ッ(?=[アィイゥウェエォオ])", "", s)
        for a, b in (("ヒイ", "ヒ"), ("??イ", "フィ"), ("??ア", "ファ"), ("?イ", "ジ"), ("?ア", "ジャ"), ("?ャ", "シャ"), ("?ョ", "チョ"), ("?ュ", "シュ")):
            s = s.replace(a, b)
        out.append(s.translate(str.maketrans("ャュョィ", "ヤユヨイ")) + pause)
    return "/".join(out)

def read(texts):
    tmp = tempfile.mkdtemp(prefix="reading_")
    try:
        ps, tin, tout = (os.path.join(tmp, n) for n in ("phon.ps1", "in.txt", "out.txt"))
        with open(ps, "w", encoding="utf-8-sig") as f: f.write(PS1)
        with open(tin, "w", encoding="utf-8") as f: f.write("".join(t + "\n" for t in texts))
        subprocess.check_call(["powershell", "-NoProfile", "-ExecutionPolicy", "Bypass", "-File", ps, "-In", tin, "-Out", tout])
        with open(tout, encoding="utf-8") as f: return [compact(l) for l in f.read().splitlines()]
    finally:
        shutil.rmtree(tmp, ignore_errors=True)

def main():
    rows = mv.dump_lines()
    reads = read([mv.tts_text(t) for _, _, _, t in rows])
    out = os.path.join(ROOT, "build_host", "readings.txt")
    with open(out, "w", encoding="utf-8") as f:
        for (sid, step, who, text), r in zip(rows, reads):
            f.write("%d_%d %s|%s\n    %s\n" % (sid, step, who, text, r))
    print("読みを 書き出した: %s (%d 行)" % (out, len(rows)))

if __name__ == "__main__":
    main()
