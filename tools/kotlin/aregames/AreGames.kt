// aregames（Kotlin版）：ARE ゲーム置き場の「一覧（shared/games-registry.json）」を読んで、見たり・検査したりする道具。
// 外のライブラリは つかいません（Kotlin 標準ライブラリだけ。JSON も 自前の ちいさな 読み取りで）。
//
//   kotlinc AreGames.kt -include-runtime -d aregames.jar
//   java -jar aregames.jar list [-root ../../..] [-lang ja]    … ゲームの 一覧を 出す
//   java -jar aregames.jar lint [-root ../../..] [-strict]     … 一覧の 形・ことば（4言語）・色・場所・虫 を検査（NG があれば 終了コード 1）
//
// Go 版（tools/go/aregames）と おなじ 一覧を 読みます。
// ※ この環境には Kotlin の コンパイラが ないため、まだ コンパイルして 動かした 確認は できていません（README を見てください）。
import java.io.File
import kotlin.system.exitProcess

// ---------- ちいさな JSON よみとり ----------
class Json(private val s: String) {
    private var i = 0
    fun parse(): Any? { val v = value(); ws(); if (i != s.length) fail("おわりに よけいな ものが あります"); return v }
    private fun fail(m: String): Nothing = throw IllegalArgumentException("JSON が よめません（" + i + " 文字目）: " + m)
    private fun ws() { while (i < s.length && s[i].isWhitespace()) i++ }
    private fun value(): Any? {
        ws()
        if (i >= s.length) fail("とちゅうで おわっています")
        val c = s[i]
        if (c == '{') return obj()
        if (c == '[') return arr()
        if (c == '"') return str()
        if (c == 't') return lit("true", true)
        if (c == 'f') return lit("false", false)
        if (c == 'n') return lit("null", null)
        if (c == '-' || c.isDigit()) return num()
        fail("へんな 文字 '" + c + "'")
    }
    private fun lit(w: String, v: Any?): Any? { if (!s.startsWith(w, i)) fail(w); i += w.length; return v }
    private fun num(): Any {
        val st = i
        if (s[i] == '-') i++
        while (i < s.length && (s[i].isDigit() || s[i] == '.' || s[i] == 'e' || s[i] == 'E' || s[i] == '+' || s[i] == '-')) i++
        val t = s.substring(st, i)
        val l = t.toLongOrNull()
        if (l != null) return l
        return t.toDouble()
    }
    private fun str(): String {
        i++
        val b = StringBuilder()
        while (true) {
            if (i >= s.length) fail("文字列が とじていません")
            val c = s[i++]
            if (c == '"') return b.toString()
            if (c != '\\') { b.append(c); continue }
            val e = s[i++]
            if (e == 'n') b.append('\n')
            else if (e == 't') b.append('\t')
            else if (e == 'r') b.append('\r')
            else if (e == 'b') b.append('\b')
            else if (e == 'f') b.append('\u000c')
            else if (e == 'u') { b.append(s.substring(i, i + 4).toInt(16).toChar()); i += 4 }
            else b.append(e)
        }
    }
    private fun arr(): List<Any?> {
        i++
        val l = ArrayList<Any?>()
        ws()
        if (s[i] == ']') { i++; return l }
        while (true) {
            l.add(value()); ws()
            if (s[i] == ',') { i++; continue }
            if (s[i] == ']') { i++; return l }
            fail("',' か ']' が ひつようです")
        }
    }
    private fun obj(): Map<String, Any?> {
        i++
        val m = LinkedHashMap<String, Any?>()
        ws()
        if (s[i] == '}') { i++; return m }
        while (true) {
            ws()
            val k = str(); ws()
            if (s[i++] != ':') fail("':' が ひつようです")
            m[k] = value(); ws()
            if (s[i] == ',') { i++; continue }
            if (s[i] == '}') { i++; return m }
            fail("',' か '}' が ひつようです")
        }
    }
}

@Suppress("UNCHECKED_CAST")
fun Any?.asMap(): Map<String, Any?> = if (this is Map<*, *>) (this as Map<String, Any?>) else emptyMap()
@Suppress("UNCHECKED_CAST")
fun Any?.asList(): List<Any?> = if (this is List<*>) (this as List<Any?>) else emptyList()
fun Any?.asStr(): String = if (this is String) this else ""

val LANGS = listOf("ja", "en", "zh", "ko")
val COLOR = Regex("^#[0-9a-fA-F]{6}$")
val ID = Regex("^[a-z0-9-]+$")
val EXT_OK = Regex("^https://arechat\\.github\\.io/")
// 虫は 一切 出さない。語は 文字コードで 書く（虫チェックの道具に 自分が ひっかからないように）
val BUG = Regex("[\\x{1F41B}-\\x{1F41E}\\x{1FAB0}-\\x{1FAB3}\\x{1F577}\\x{1F578}\\x{1F982}]|\\x{866b}|\\x{87f2}|\\x{BC8C}\\x{B808}|\\x{ACE0}\\x{CDA9}")

class Issue(val level: String, val msg: String)

fun load(root: String): Map<String, Any?> {
    val f = File(root, "shared/games-registry.json")
    require(f.isFile) { "一覧が よめません: " + f.path }
    return Json(f.readText(Charsets.UTF_8)).parse().asMap()
}

fun lint(root: String): List<Issue> {
    val out = ArrayList<Issue>()
    fun ng(m: String) { out.add(Issue("NG", m)) }
    fun warn(m: String) { out.add(Issue("警告", m)) }
    val reg = try { load(root) } catch (e: Exception) { return listOf(Issue("NG", e.message ?: "よめません")) }
    val schema = reg["schema"]
    if (!(schema is Long && schema == 1L)) ng("schema は 1 のはず: " + schema)
    if (reg["langs"].asList() != LANGS) ng("langs は " + LANGS + " のはず: " + reg["langs"])
    val genres = HashSet<String>()
    for (g in reg["genres"].asList()) {
        val m = g.asMap()
        val id = m["id"].asStr()
        if (!ID.matches(id)) ng("ジャンル \"" + id + "\": id の 文字")
        if (!genres.add(id)) ng("ジャンル \"" + id + "\": ダブり")
        for (k in listOf("name", "blurb")) for (l in LANGS) if (m[k].asMap()[l].asStr().isBlank()) ng("ジャンル " + id + ": " + k + "." + l + " が ありません")
    }
    val ids = HashSet<String>()
    val orders = HashSet<Long>()
    for (g in reg["games"].asList()) {
        val m = g.asMap()
        val id = m["id"].asStr()
        val tag = "ゲーム " + id
        if (!ID.matches(id)) ng(tag + ": id の 文字")
        if (!ids.add(id)) ng(tag + ": ダブり")
        if (!genres.contains(m["genre"].asStr())) ng(tag + ": ジャンル " + m["genre"] + " が ありません")
        for (k in listOf("c1", "c2")) if (!COLOR.matches(m[k].asStr())) ng(tag + ": " + k + " は #rrggbb のはず: " + m[k])
        for (k in listOf("name", "sub", "desc")) for (l in LANGS) if (m[k].asMap()[l].asStr().isBlank()) ng(tag + ": " + k + "." + l + " が ありません")
        val order = m["order"]
        if (order !is Long) ng(tag + ": order が ありません") else if (!orders.add(order)) ng(tag + ": order " + order + " が ダブり")
        val href = m["href"].asStr()
        if (m["ext"] == true) {
            if (!EXT_OK.containsMatchIn(href)) ng(tag + ": 外のリンクは https://arechat.github.io/ だけ: " + href)
        } else {
            if (!File(root, m["folder"].asStr()).isDirectory) ng(tag + ": フォルダ " + m["folder"] + " が ありません")
            if (!File(root, href).isFile) ng(tag + ": " + href + " が ありません")
        }
        val img = m["img"]
        if (img !is String) warn(tag + ": img（サムネ）が ありません") else if (!File(root, img).isFile) ng(tag + ": 画像 " + img + " が ありません")
        val parts = ArrayList<String>()
        for (k in listOf("name", "sub", "desc")) for (l in LANGS) parts.add(m[k].asMap()[l].asStr())
        parts.add(m["emoji"].asStr())
        if (BUG.containsMatchIn(parts.joinToString(" "))) ng(tag + ": 虫に あたる ことばや 絵文字")
    }
    return out
}

fun main(args: Array<String>) {
    if (args.isEmpty()) { System.err.println("つかいかた: list | lint  [-root DIR] [-lang ja|en|zh|ko] [-strict]"); exitProcess(2) }
    var root = "."
    var lang = "ja"
    var strict = false
    var i = 1
    while (i < args.size) {
        val a = args[i]
        if (a == "-root" && i + 1 < args.size) { root = args[i + 1]; i++ }
        else if (a == "-lang" && i + 1 < args.size) { lang = args[i + 1]; i++ }
        else if (a == "-strict") strict = true
        else { System.err.println("しらない 引数: " + a); exitProcess(2) }
        i++
    }
    if (args[0] == "list") {
        val reg = load(root)
        val gn = HashMap<String, String>()
        for (g in reg["genres"].asList()) gn[g.asMap()["id"].asStr()] = g.asMap()["name"].asMap()[lang].asStr()
        val games = reg["games"].asList().sortedBy { val o = it.asMap()["order"]; if (o is Long) o else 0L }
        for (g in games) {
            val m = g.asMap()
            val o = m["order"]
            println(String.format("%2d  %-14s %-10s %s", if (o is Long) o else 0L, m["id"].asStr(), gn[m["genre"].asStr()] ?: "", m["name"].asMap()[lang].asStr()))
        }
    } else if (args[0] == "lint") {
        val issues = lint(root).sortedBy { it.level }
        var ng = 0
        var w = 0
        for (x in issues) { println(x.level + ": " + x.msg); if (x.level == "NG") ng++ else w++ }
        val ok = ng == 0 && (!strict || w == 0)
        println(if (ok) "OK（NG 0 ／ 警告 " + w + "）" else "NG " + ng + " ／ 警告 " + w)
        exitProcess(if (ok) 0 else 1)
    } else {
        System.err.println("しらない コマンド: " + args[0]); exitProcess(2)
    }
}
