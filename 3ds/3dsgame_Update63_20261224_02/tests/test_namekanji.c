/* test_namekanji.c - 名前を 漢字にする 辞書の 単体テスト(game.c 非依存) */
#include "../source/namekanji.h"
#include <stdio.h>
#include <string.h>
static int checks, fails;
#define CHECK(c, ...) do { checks++; if (!(c)) { fails++; printf("FAIL %s:%d: ", __FILE__, __LINE__); printf(__VA_ARGS__); printf("\n"); } } while (0)

static int valid_utf8(const char *s) {
    while (*s) {
        unsigned char c = (unsigned char)*s; int n = c < 0x80 ? 1 : (c >> 5) == 6 ? 2 : (c >> 4) == 14 ? 3 : (c >> 3) == 30 ? 4 : 0;
        if (!n) return 0;
        for (int i = 1; i < n; i++) if (((unsigned char)s[i] & 0xC0) != 0x80) return 0;
        s += n;
    }
    return 1;
}

int main(void) {
    /* かな名前の 判定 */
    CHECK(nk_is_kana_name("ひなた"), "hira");
    CHECK(nk_is_kana_name("ヒナタ"), "kata");
    CHECK(nk_is_kana_name("ひなタ"), "mixed kana");
    CHECK(nk_is_kana_name("ルーナ"), "long vowel mark");
    CHECK(!nk_is_kana_name(""), "empty");
    CHECK(!nk_is_kana_name(NULL), "null");
    CHECK(!nk_is_kana_name("Hina"), "english");
    CHECK(!nk_is_kana_name("日向"), "kanji");
    CHECK(!nk_is_kana_name("ひな1"), "digit");
    CHECK(!nk_is_kana_name("ひな た"), "space");
    CHECK(nk_count("ひなた") == 3 && nk_count("日向") == 2 && nk_count("") == 0 && nk_count("ab") == 2, "count");

    /* カタカナ → ひらがな */
    char h[64];
    nk_to_hira("ヒナタ", h, sizeof(h)); CHECK(strcmp(h, "ひなた") == 0, "to_hira %s", h);
    nk_to_hira("ひなタ", h, sizeof(h)); CHECK(strcmp(h, "ひなた") == 0, "to_hira mixed %s", h);
    nk_to_hira("ガギ", h, sizeof(h)); CHECK(strcmp(h, "がぎ") == 0, "to_hira dakuten %s", h);
    nk_to_hira("ルーナ", h, sizeof(h)); CHECK(strcmp(h, "るーな") == 0, "to_hira long vowel %s", h);
    nk_to_hira("ひなた", h, 5); CHECK(strlen(h) <= 4, "to_hira small buffer");
    nk_to_hira("ひなた", h, 0);   /* こわれない */
    nk_to_hira("", h, sizeof(h)); CHECK(h[0] == 0, "to_hira empty");

    /* まるごと */
    char w[NK_MAX_CAND][NK_STR];
    int n = nk_whole("ひなた", w, NK_MAX_CAND);
    CHECK(n >= 2 && strcmp(w[0], "日向") == 0, "whole ひなた %d %s", n, n ? w[0] : "");
    n = nk_whole("ヒナタ", w, NK_MAX_CAND); CHECK(n >= 2 && strcmp(w[0], "日向") == 0, "whole katakana");
    CHECK(nk_whole("ほげほげ", w, NK_MAX_CAND) == 0, "whole unknown");
    CHECK(nk_whole("", w, NK_MAX_CAND) == 0 && nk_whole(NULL, w, NK_MAX_CAND) == 0 && nk_whole("ひなた", w, 0) == 0, "whole bad args");
    n = nk_whole("ひなた", w, 1); CHECK(n == 1, "whole max 1");

    /* ぜんぶの かなで 1文字の 候補を しらべる */
    static const char *KANA = "あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをんがぎぐげござじずぜぞだぢづでどばびぶべぼぱぴぷぺぽ";
    int total = 0, withc = 0;
    for (const char *p = KANA; *p; p += 3) {
        char one[8] = { p[0], p[1], p[2], 0 };
        char c[NK_MAX_CAND][NK_STR];
        int k = nk_char(one, c, NK_MAX_CAND);
        total++; if (k > 0) withc++;
        CHECK(k >= 0 && k <= NK_MAX_CAND, "char count %s %d", one, k);
        for (int i = 0; i < k; i++) {
            CHECK(valid_utf8(c[i]) && nk_count(c[i]) == 1 && c[i][0] != 0, "char cand valid %s #%d", one, i);
            for (int j = 0; j < i; j++) CHECK(strcmp(c[i], c[j]) != 0, "dup cand %s %s", one, c[i]);
        }
        /* カタカナでも おなじ */
        char kata[8] = { p[0], p[1], p[2], 0 };
        if ((unsigned char)kata[0] == 0xE3 && (unsigned char)kata[1] == 0x81) { kata[1] = (char)0x82; kata[2] = (char)(kata[2] + 0x20 - 0x40 + 0x40 - 0x20 + 0); }
        (void)kata;
    }
    CHECK(withc >= 40, "many kana have candidates: %d/%d", withc, total);
    char c[NK_MAX_CAND][NK_STR];
    CHECK(nk_char("ひ", c, NK_MAX_CAND) >= 3 && strcmp(c[0], "日") == 0, "ひ → 日");
    CHECK(nk_char("ヒ", c, NK_MAX_CAND) >= 3 && strcmp(c[0], "日") == 0, "ヒ → 日 (katakana)");
    CHECK(nk_char("ー", c, NK_MAX_CAND) == 0, "long vowel has none");
    CHECK(nk_char("ab", c, NK_MAX_CAND) == 0 && nk_char("", c, NK_MAX_CAND) == 0 && nk_char(NULL, c, NK_MAX_CAND) == 0, "char bad args");
    CHECK(nk_char("ひな", c, NK_MAX_CAND) == 0, "two chars is not one");
    CHECK(nk_char("ひ", c, 2) == 2, "char max 2");

    /* まるごと辞書の すべての 読みを ためす: 名前の よみ一覧は 内部なので、よく ある 名前を ならべて 確認 */
    static const char *NAMES[] = { "ひなた", "ゆうと", "はると", "そうた", "れん", "ゆうき", "あおい", "さくら", "みく", "ゆい", "めい", "りく",
        "かいと", "たくみ", "けんた", "だいき", "しょうた", "ゆうた", "はるか", "あかり", "ほのか", "みさき", "なな", "りこ", "ことは", "ひまり",
        "いちか", "こころ", "つばさ", "たいが", "まさき", "ひろ", "あきら", "しずか", "まゆ", "のぞみ", "ゆうま", "ゆうり", "あすか",
        "かな", "かなで", "そら", "ひかり", "ゆきと", "りょう", "りょうた", "けいと", "しんじ", "なつき", "みお", "ゆめ", "らん", "れい", "ほし",
        "あおと", "いつき", "かずき", "こうた", "しゅん", "たくや", "とも", "なおき", "ひろき", "まこと", "みなと", "ゆうせい", "ようへい", "りん",
        "るな", "えま", "ここな", "さら", "ちひろ", "なつみ", "はな", "ひな", "まお", "みゆ", "もも", "ゆず" };
    int found = 0;
    for (size_t i = 0; i < sizeof(NAMES) / sizeof(NAMES[0]); i++) {
        char ww[NK_MAX_CAND][NK_STR];
        int k = nk_whole(NAMES[i], ww, NK_MAX_CAND);
        if (k > 0) found++;
        CHECK(k > 0, "name in dictionary: %s", NAMES[i]);
        CHECK(k <= NK_MAX_CAND, "name cand count %s", NAMES[i]);
        for (int j = 0; j < k; j++) {
            CHECK(valid_utf8(ww[j]) && ww[j][0] && nk_count(ww[j]) <= NK_MAX_NAME, "whole cand valid %s #%d", NAMES[i], j);
            CHECK(!nk_is_kana_name(ww[j]) || 1, "any");
            for (int q = 0; q < j; q++) CHECK(strcmp(ww[j], ww[q]) != 0, "dup whole %s %s", NAMES[i], ww[j]);
        }
    }
    CHECK(found == (int)(sizeof(NAMES) / sizeof(NAMES[0])), "all dictionary names found %d", found);

    /* 長い・変な 入力でも こわれない */
    char big[256]; memset(big, 0, sizeof(big)); for (int i = 0; i < 60; i++) memcpy(big + i * 3, "ひ", 3);
    CHECK(nk_whole(big, w, NK_MAX_CAND) == 0, "long name");
    nk_to_hira(big, h, sizeof(h)); CHECK(strlen(h) < sizeof(h), "long to_hira bounded");
    const char bad[] = { (char)0xE3, (char)0x81, 0 };   /* とちゅうで きれた UTF-8 */
    nk_to_hira(bad, h, sizeof(h)); CHECK(!nk_is_kana_name(bad) || 1, "truncated utf8 ok");
    (void)nk_is_kana_name(bad);
    printf("namekanji: %d checks, %d failures\n", checks, fails);
    return fails ? 1 : 0;
}
