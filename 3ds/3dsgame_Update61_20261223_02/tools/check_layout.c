/* check_layout.c - お店・宿屋・メニューなどの 画面で 文字が 重ならないか・はみ出さないかを しらべる。
 * platform_host.c の かわりに リンクする。文字の 大きさは めやす(全角=30×倍率、半角=その半分、高さ=24×倍率)。
 * キーを でたらめに おして いろいろな 画面を つくり、まいコマ しらべる。 */
#include <stdio.h>
#include <string.h>
#include <stdlib.h>
#include "platform.h"
#include "host_api.h"
#include "game.h"
#include "ids.h"
#include "monster.h"
#include "help.h"
#include "action.h"
#include "cheat.h"

#define MAXT 256
typedef struct { int x, y, w, h; char s[200]; } Box;
static Box box[2][MAXT];
static int nbox[2], cur;
static unsigned g_key;
static int bad;
static char seen_msg[400][480];
static int nseen;
static const char *g_where = "";

static void report(const char *kind, int scr, const Box *a, const Box *b) {
    char m[480];
    snprintf(m, sizeof(m), "%s [%s %s] \"%s\"(%d,%d,w%d)%s%s%s", kind, g_where, scr ? "下" : "上", a->s, a->x, a->y, a->w,
             b ? " x \"" : "", b ? b->s : "", b ? "\"" : "");
    /* 数字だけ ちがう 同じ 指摘は まとめる */
    char key[480]; int j = 0;
    for (const char *p = m; *p && j < 479; p++) if (*p < '0' || *p > '9') key[j++] = *p;
    key[j] = 0;
    for (int i = 0; i < nseen; i++) if (!strcmp(seen_msg[i], key)) return;
    if (nseen < 400) { strcpy(seen_msg[nseen++], key); puts(m); bad++; }
}

static int is_pop(const char *s) {
    if (*s == '+') s++;
    if (!*s) return 0;
    for (; *s; s++) if (*s < '0' || *s > '9') return 0;
    return 1;
}

static void check_frame(void) {
    for (int s = 0; s < 2; s++) {
        int W = s == SCR_TOP ? TOP_W : BOT_W;
        for (int i = 0; i < nbox[s]; i++) {
            Box *a = &box[s][i];
            if (!a->w) continue;
            if (a->x < 0 || a->x + a->w > W || a->y + a->h > 240) report("はみ出し", s, a, NULL);
            for (int k = i + 1; k < nbox[s]; k++) {
                Box *b = &box[s][k];
                if (!b->w || !strcmp(a->s, b->s) || is_pop(a->s) || is_pop(b->s)) continue;   /* ダメージの 数字は とんで 消える */
                (void)0;
                if (0) continue;   /* 同じ 文字は 影つき文字 */
                if (a->x < b->x + b->w && b->x < a->x + a->w && a->y < b->y + b->h && b->y < a->y + a->h) report("重なり", s, a, b);
            }
        }
    }
}

void host_set_script(const unsigned *keys, int n) { (void)keys; (void)n; }
void host_set_max_frames(int n) { (void)n; }
void host_set_input_name(const char *s) { (void)s; }
void host_set_save_path(const char *p) { (void)p; }
const char *host_screen_text(void) { return ""; }
int host_frame(void) { return 0; }
int host_rect_count(void) { return 0; }
int host_sfx_count(int id) { (void)id; return 0; }
int host_sfx_total(void) { return 0; }
int host_shake_x(void) { return 0; }
int host_shake_y(void) { return 0; }
int host_art_count(int a) { (void)a; return 0; }
int host_voice_count(void) { return 0; }

void plat_init(void) {}
void plat_exit(void) {}
bool plat_running(void) { return true; }
void plat_poll(void) {}
unsigned plat_keys_down(void) { return g_key; }
unsigned plat_keys_held(void) { return g_key; }
void plat_frame_begin(void) { nbox[0] = nbox[1] = 0; }
void plat_frame_end(void) {}
void plat_screen(int s, unsigned char r, unsigned char g, unsigned char b) { (void)r; (void)g; (void)b; cur = s; nbox[s] = 0; }
void plat_rect(int x, int y, int w, int h, unsigned char r, unsigned char g, unsigned char b) {
    (void)r; (void)g; (void)b;
    /* あとから かいた 四角が かくした 文字は しらべない */
    for (int i = 0; i < nbox[cur]; i++) {
        Box *a = &box[cur][i];
        if (x <= a->x && y <= a->y && x + w >= a->x + a->w && y + h >= a->y + a->h) a->w = 0;
    }
}
void plat_text(int x, int y, float sc, unsigned char r, unsigned char g, unsigned char b, const char *s) {
    (void)r; (void)g; (void)b;
    float w = 0;
    for (const char *p = s; *p; p++) {
        unsigned char c = (unsigned char)*p;
        if ((c & 0xC0) == 0x80) continue;
        w += (c < 0x80 ? 15.0f : 30.0f) * sc;
    }
    if (!*s || nbox[cur] >= MAXT) return;
    Box *a = &box[cur][nbox[cur]++];
    a->x = x; a->y = y; a->w = (int)w; a->h = (int)(24.0f * sc);
    snprintf(a->s, sizeof(a->s), "%s", s);
}
static const char *g_input = "あああ";
bool plat_kanji_prompt(void) { return false; }
bool plat_text_input(const char *hint, char *out, int outsz, int maxChars) { (void)hint; (void)maxChars; snprintf(out, (size_t)outsz, "%s", g_input); return true; }
/* Update58: セーブ・ロードの 画面も しらべられるように、メモリの 中に セーブする */
static unsigned char g_sav[sizeof(SaveData)];
static size_t g_savN;
static int g_savFail;
bool plat_save_write(const void *d, size_t sz) { if (g_savFail || sz > sizeof(g_sav)) return false; memcpy(g_sav, d, sz); g_savN = sz; return true; }
bool plat_save_read(void *d, size_t sz) { if (!g_savN || sz > g_savN) return false; memcpy(d, g_sav, sz); return true; }
unsigned plat_time_seed(void) { return 1; }
bool plat_draw_enemy(int e, int x, int y, int size) { (void)e; (void)x; (void)y; (void)size; return true; }
bool plat_draw_battle_bg(int a) { (void)a; return true; }
void plat_bgm_enable(bool on) { (void)on; }
bool plat_bgm_enabled(void) { return true; }
void plat_sfx(int id) { (void)id; }
bool plat_art(int a, int c, int x, int y, float s) { (void)a; (void)c; (void)x; (void)y; (void)s; return true; }
void plat_art_unload(int a) { (void)a; }
bool plat_voice(int s, int st) { (void)s; (void)st; return false; }
void plat_voice_stop(void) {}
void plat_voice_enable(bool on) { (void)on; }
bool plat_voice_enabled(void) { return true; }
void plat_shake(int dx, int dy) { (void)dx; (void)dy; }

static void frame(unsigned k) { g_key = k; game_frame(); check_frame(); }

static void setup(int partyN) {
    static const char *NM[MAX_PARTY] = { "あいうえおかきく", "さしすせそたちつ", "なにぬねのはひふ", "まみむめもやゆよ" };
    g_key = 0; g_savN = 0; g_savFail = 0;
    game_init(); game_seed(3);
    SaveData *g = game_data(); g->partyN = partyN;
    for (int i = 0; i < partyN; i++) { game_member_init(&g->party[i], i, 99); snprintf(g->party[i].name, sizeof(g->party[i].name), "%s", NM[i]); }
    g->flags[F_CH2_START] = 1; g->area = AREA_MILFI; g->px = 11; g->py = 8; g->chapter = 6;
    g->gold = 999999; g->ext.coins = 999999;
    for (int i = 0; i < ITEM_COUNT; i++) g->items[i] = 98;
    for (int i = 1; i < WEAPON_COUNT; i++) g->ext.eq.ownedWeapon[i] = 9;
    for (int i = 1; i < ARMOR_COUNT; i++) g->ext.eq.ownedArmor[i] = 9;
    g->ext.monN = MON_BOX;
    for (int i = 0; i < MON_BOX; i++) { g->ext.mon[i].enemy = i % 8; g->ext.mon[i].level = MON_MAX_LV; }
    for (int i = 0; i < ENEMY_MAX; i++) g->ext.seen[i] = 2;
    g->ext.arenaRank = 3;
    frame(PK_A);
    for (int i = 0; i < 400 && strcmp(game_scene_name(), "map"); i++) frame(i & 1 ? 0 : PK_A);
}

static void pick_start(int a, int *x, int *y) {
    for (int yy = 0; yy < AREAS[a].h; yy++) for (int xx = 0; xx < AREAS[a].w; xx++) {
        if (game_is_walkable(&AREAS[a], xx, yy)) { *x = xx; *y = yy; return; }
    }
    *x = 1; *y = 1;
}

int main(void) {
    static const char *FN[FAC_COUNT] = { "道具屋", "宿屋", "転職", "格闘場", "カジノ", "ぼくじょう", "ずかん", "そうび" };
    static const unsigned KEYS[] = { PK_UP, PK_DOWN, PK_LEFT, PK_RIGHT, PK_A, PK_A, PK_A, PK_B };
    unsigned rng = 12345;
    game_set_testmode(1); game_set_typewriter(0);
    for (int kind = 0; kind < FAC_COUNT; kind++) {
        for (int round = 0; round < 8; round++) {
            g_where = FN[kind];
            setup(1 + round % 4);
            if (round >= 4) { game_data()->gold = 0; game_data()->ext.coins = 0; }
            game_test_open_facility(kind); frame(0);
            for (int i = 0; i < 1500; i++) {
                rng = rng * 1103515245u + 12345u;
                frame(KEYS[(rng >> 16) % 8]); frame(0);
                if (!strcmp(game_scene_name(), "map") || !strcmp(game_scene_name(), "menu")) { game_test_open_facility(kind); frame(0); }
            }
        }
    }
    g_where = "メニュー";
    for (int round = 0; round < 8; round++) {
        setup(1 + round % 4);
        for (int i = 0; i < 4000; i++) {
            rng = rng * 1103515245u + 12345u;
            if (!strcmp(game_scene_name(), "map")) frame(PK_X); else frame(KEYS[(rng >> 16) % 8]);
            frame(0);
            if (strcmp(game_scene_name(), "map") && strcmp(game_scene_name(), "menu")) setup(1 + round % 4);
        }
    }
    /* Update54: 戦闘・ヘルプ・会話(台本)の 画面も しらべる */
    g_where = "戦闘";
    for (int g = 0; g < GROUP_COUNT; g++) {
        for (int round = 0; round < 4; round++) {
            setup(1 + (g + round) % 4);
            game_test_start_battle(g); frame(0);
            for (int i = 0; i < 1200; i++) {
                rng = rng * 1103515245u + 12345u;
                frame(KEYS[(rng >> 16) % 8]); frame(0);
                if (strcmp(game_scene_name(), "battle")) {
                    if (!strcmp(game_scene_name(), "gameover")) setup(1 + (g + round) % 4);
                    game_test_start_battle(g); frame(0);
                }
            }
        }
    }
    g_where = "ヘルプ";
    for (int round = 0; round < 4; round++) {
        setup(1 + round % 4);
        for (int pg = 0; pg < HELP_PAGES; pg++) {
            game_test_open_help(pg); frame(0);
            for (int i = 0; i < 40; i++) {
                rng = rng * 1103515245u + 12345u;
                unsigned k = (rng >> 16) % 4 == 0 ? PK_LEFT : (rng >> 16) % 4 == 1 ? PK_RIGHT : (rng >> 16) % 4 == 2 ? PK_UP : PK_DOWN;
                frame(k); frame(0);
                game_test_open_help(pg);
            }
        }
    }
    g_where = "会話";
    for (int id = 0; id < SCRIPT_COUNT; id++) {
        for (int round = 0; round < 2; round++) {
            setup(1 + (id + round) % 4);
            game_test_run_script(id); frame(0);
            for (int i = 0; i < 600 && (!strcmp(game_scene_name(), "script") || !strcmp(game_scene_name(), "choice")); i++) {
                rng = rng * 1103515245u + 12345u;
                frame(round ? PK_A : KEYS[(rng >> 16) % 8]); frame(0);
            }
        }
    }
    /* Update55: タイトル・マップ(ぜんぶの 場所)・名前入力・2Dアクション・エンディングの 画面も しらべる */
    g_where = "タイトル";
    for (int round = 0; round < 6; round++) {
        setup(1 + round % 4);
        game_test_reset_to_title(); frame(0);
        for (int i = 0; i < 600; i++) {
            rng = rng * 1103515245u + 12345u;
            frame(KEYS[(rng >> 16) % 8]); frame(0);
            if (!strcmp(game_scene_name(), "map")) { game_test_reset_to_title(); frame(0); }
        }
    }
    g_where = "マップ";
    for (int a = 0; a < AREA_COUNT; a++) {
        for (int round = 0; round < 4; round++) {
            setup(1 + round % 4);
            SaveData *g = game_data(); g->area = a; pick_start(a, &g->px, &g->py);
            for (int i = 0; i < 1500; i++) {
                rng = rng * 1103515245u + 12345u;
                frame(KEYS[(rng >> 16) % 8]); frame(0);
                if (!strcmp(game_scene_name(), "gameover") || !strcmp(game_scene_name(), "title")) {
                    setup(1 + round % 4); g = game_data(); g->area = a; pick_start(a, &g->px, &g->py);
                }
            }
        }
    }
    g_where = "名前入力";
    for (int round = 0; round < 4; round++) {
        setup(1 + round % 4);
        game_test_force_name_kanji("あいうえお"); frame(0);
        for (int i = 0; i < 300; i++) {
            rng = rng * 1103515245u + 12345u;
            frame(KEYS[(rng >> 16) % 8]); frame(0);
        }
    }
    g_where = "アクション";
    for (int st = 0; st < ACT_STAGE_COUNT; st++) {
        setup(1 + st % 4);
        game_test_start_action(st); frame(0);
        for (int i = 0; i < 1500; i++) {
            rng = rng * 1103515245u + 12345u;
            frame(KEYS[(rng >> 16) % 8] | ((rng >> 8) & 1 ? PK_A : 0)); frame(0);
            if (strcmp(game_scene_name(), "action")) { setup(1 + st % 4); game_test_start_action(st); frame(0); }
        }
    }
    /* Update56: 章カード・ゲームオーバー・エンディング・ひらめき(推理)の 画面も しらべる */
    g_where = "章カード";
    for (int ch = 0; ch < CHAPTER_TITLE_COUNT + 1; ch++) {
        for (int round = 0; round < 2; round++) {
            setup(1 + (ch + round) % 4);
            game_test_open_scene(0, ch); frame(0); frame(PK_A); frame(0);
        }
    }
    g_where = "ゲームオーバー";
    for (int round = 0; round < 8; round++) {
        setup(1 + round % 4);
        game_test_open_scene(1, round); frame(0);
        for (int i = 0; i < 40; i++) {
            rng = rng * 1103515245u + 12345u;
            frame(KEYS[(rng >> 16) % 8]); frame(0);
            if (strcmp(game_scene_name(), "gameover")) game_test_open_scene(1, round);
        }
    }
    g_where = "エンディング";
    for (int n = 1; n <= 9; n++) {
        setup(1 + n % 4);
        game_test_open_scene(2, n); frame(0);
        for (int i = 0; i < 700; i++) { frame(i % 7 == 0 ? PK_A : 0); }
    }
    g_where = "ひらめき";
    for (int id = 0; id < DEDUCTION_COUNT; id++) {
        for (int round = 0; round < 2; round++) {
            setup(1 + (id + round) % 4);
            game_test_open_scene(3, id); frame(0);
            for (int i = 0; i < 80; i++) {
                rng = rng * 1103515245u + 12345u;
                frame(KEYS[(rng >> 16) % 8]); frame(0);
                if (strcmp(game_scene_name(), "deduct")) game_test_open_scene(3, id);
            }
        }
    }
    /* Update58: せってい・きろく・ステータス・セーブ/ロード・戦闘の かち/にげる 画面 */
    g_where = "せってい・きろく";
    for (int round = 0; round < 8; round++) {
        setup(1 + round % 4);
        SaveData *g = game_data();
        g->steps = 999999; g->playFrames = 60u * 60u * 60u * 999u;
        g->ext.reserved[9] = 999999; g->ext.reserved[10] = 999999; g->ext.arenaWins = 999999; g->ext.casinoBest = 9999999;
        if (round >= 4) for (int i = 0; i < 9; i++) g->flags[F_END_A1 + i] = 1;
        g->flags[F_CNT_YES] = g->flags[F_CNT_NO] = g->flags[F_CNT_UNS] = 9;
        for (int st = 10; st <= 11; st++) {
            game_test_open_menu(st); frame(0);
            for (int i = 0; i < 200; i++) {
                rng = rng * 1103515245u + 12345u;
                unsigned k = KEYS[(rng >> 16) % 8];
                if (k == PK_B) k = PK_A;
                frame(k); frame(0);
                if (strcmp(game_scene_name(), "menu")) game_test_open_menu(st);
            }
        }
    }
    g_where = "セーブ・ロード";
    for (int round = 0; round < 8; round++) {
        setup(1 + round % 4);
        g_savFail = round >= 4;
        game_test_open_menu(0); frame(0);
        for (int i = 0; i < 14; i++) { frame(PK_DOWN); frame(0); }   /* 14番め = セーブ */
        frame(PK_A);
        for (int i = 0; i < 200; i++) frame(0);
        game_save();
        game_test_reset_to_title(); frame(0);
        frame(PK_A); frame(0); frame(0);                /* はじめから → 上書きの たしかめ */
        frame(PK_B); frame(PK_DOWN); frame(0);
        frame(PK_A);                                    /* つづきから */
        for (int i = 0; i < 200; i++) frame(0);
        frame(PK_START); frame(0); frame(PK_B); frame(0);   /* 終了の たしかめ */
        g_savN = 0; game_test_reset_to_title(); frame(PK_DOWN); frame(PK_A); frame(0);   /* セーブが ない とき */
        frame(PK_UP); frame(0);
    }
    g_where = "勝ち・にげる";
    for (int gr = 0; gr < GROUP_COUNT; gr++) {
        for (int round = 0; round < 8; round++) {
            setup(1 + (gr + round) % 4);
            game_test_start_battle(gr); frame(0);
            for (int i = 0; i < 900 && !strcmp(game_scene_name(), "battle"); i++) {
                if (round < 4) frame(PK_A);                              /* こうげきを つづける */
                else if (round < 6) { frame(PK_X); frame(0); frame(PK_A); }   /* おまかせ */
                else { frame(PK_DOWN); frame(0); frame(PK_DOWN); frame(0); frame(PK_RIGHT); frame(0); frame(PK_A); }   /* にげる */
                frame(0);
            }
        }
    }
    /* Update59: コード入力の けっか(ぜんぶの コードと まちがい)・ショートカットの 画面 */
    g_where = "コード入力";
    for (int c = 0; c <= cheat_count(); c++) {
        for (int round = 0; round < 2; round++) {
            setup(1 + (c + round) % 4);
            if (round) { game_data()->gold = 0; game_data()->ext.coins = 0; }
            g_input = c < cheat_count() ? cheat_code(c) : "zzzzzzzzzzzzzzzz";
            game_test_open_menu(0); frame(0);
            for (int i = 0; i < 16; i++) { frame(PK_DOWN); frame(0); }   /* 16番め = コード入力 */
            frame(PK_A);
            for (int i = 0; i < 100; i++) frame(0);   /* けっかの 文と ワープの あとの おしらせ */
        }
    }
    g_input = "あああ";
    g_where = "ショートカット";
    for (int a = 0; a < 19; a++) {
        for (int round = 0; round < 4; round++) {
            setup(1 + round);
            SaveData *g = game_data();
            g_savFail = round & 1;
            if (round >= 2) for (int i = 0; i < g->partyN; i++) g->party[i].hp = 1;
            for (int sl = 0; sl < 8; sl++) g->ext.reserved[1 + sl] = a + 1;
            frame(PK_L); frame(0); frame(PK_R); frame(0);   /* 一らん */
            frame(PK_L | PK_UP);
            for (int i = 0; i < 100; i++) frame(0);
        }
    }
    g_where = "じゅもん・だれに";
    for (int mem = 0; mem < MAX_PARTY; mem++) {
        for (int down = 0; down < 30; down++) {
            setup(MAX_PARTY);
            SaveData *g = game_data();
            for (int i = 0; i < g->partyN; i++) if (i != mem) g->party[i].hp = down & 1 ? 0 : 1;
            game_test_open_menu(5); frame(0);   /* 5 = だれが つかう？ */
            for (int i = 0; i < mem; i++) { frame(PK_DOWN); frame(0); }
            frame(PK_A); frame(0);
            for (int i = 0; i < down; i++) { frame(PK_DOWN); frame(0); }
            frame(PK_A); frame(0);
            for (int i = 0; i < MAX_PARTY; i++) { frame(PK_RIGHT); frame(0); }
        }
    }
    /* Update61: おしらせが 出た ときの マップ・会話・アクションの 画面 */
    g_where = "おしらせ";
    {
        static const char *TM[] = { "かいふくの どうぐを 98こ つかった", "星のかけら 999 こ  +99999G", "ぼくじょうが いっぱい", "オートセーブ しました" };
        for (int t = 0; t < 4; t++) {
            for (int a = 0; a < AREA_COUNT; a++) {
                for (int pn = 1; pn <= MAX_PARTY; pn++) {
                    setup(pn);
                    SaveData *g = game_data(); g->area = a; pick_start(a, &g->px, &g->py);
                    for (int i = 0; i < g->partyN; i++) g->party[i].hp = 1;
                    game_test_toast(TM[t]); frame(0);
                    frame(PK_START); game_test_toast(TM[t]); frame(0); frame(PK_B);   /* 終了の たしかめ */
                    frame(PK_L); game_test_toast(TM[t]); frame(PK_L);                /* ショートカットの 一覧 */
                }
            }
            for (int id = 0; id < SCRIPT_COUNT; id++) {
                setup(1 + id % 4);
                game_test_run_script(id); frame(0);
                for (int i = 0; i < 600 && !strcmp(game_scene_name(), "script"); i++) { game_test_toast(TM[t]); frame(PK_A); frame(0); }
            }
            for (int st = 0; st < ACT_STAGE_COUNT; st++) {
                setup(1 + st % 4);
                game_test_start_action(st); frame(0);
                for (int i = 0; i < 300 && !strcmp(game_scene_name(), "action"); i++) { game_test_toast(TM[t]); frame(i % 40 == 0 ? PK_A : PK_RIGHT); }
            }
        }
    }
    if (bad) { printf("画面の 重なり・はみ出し: %d 件\n", bad); return 1; }
    puts("check_layout: OK(お店・宿屋・メニュー・戦闘・ヘルプ・会話・タイトル・マップ・名前入力・アクション・章カード・ゲームオーバー・エンディング・ひらめき・せってい・きろく・セーブ・勝ち/にげる・コード入力・ショートカット・おしらせの 画面に 重なり・はみ出し なし)");
    return 0;
}
