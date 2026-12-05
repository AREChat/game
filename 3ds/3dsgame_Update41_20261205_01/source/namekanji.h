/* namekanji.h - 主人公の名前を 漢字にする ための 小さな 辞書(3DSの キーボードは 漢字が うてない ため) */
#ifndef NAMEKANJI_H
#define NAMEKANJI_H
#include <stddef.h>
#include <stdbool.h>

#define NK_MAX_NAME 8     /* 名前の 最大 文字数 */
#define NK_MAX_CAND 10    /* 候補の 最大 数 */
#define NK_STR 32         /* 候補1つの 最大 バイト数(UTF-8) */

/* ひらがな・カタカナ(と「ー」)だけの 名前か。空は false */
bool nk_is_kana_name(const char *name);
/* カタカナを ひらがなに そろえる(辞書を ひく ため)。out は sz バイト */
void nk_to_hira(const char *in, char *out, size_t sz);
/* 名前まるごとの 候補(例: ひなた → 日向 陽向 …)。見つかった 数を かえす */
int nk_whole(const char *name, char out[][NK_STR], int max);
/* 1文字(UTF-8のかな)の 候補(例: ひ → 日 陽 …)。見つかった 数を かえす */
int nk_char(const char *kana1, char out[][NK_STR], int max);
/* UTF-8 の 文字数 */
int nk_count(const char *s);

#endif
