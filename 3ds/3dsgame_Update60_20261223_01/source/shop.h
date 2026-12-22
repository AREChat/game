/* shop.h - ほしあかり英雄譚 ショップ・宿屋・装備ロジック(Update02)
 * game.c には依存しない純粋ロジック。SaveData と EquipState だけを操作する。
 * 町ミルフィの店/宿NPCとメニュー画面への組み込みは次回(DEVLOG参照)。 */
#ifndef SHOP_H
#define SHOP_H
#include "game.h"

#define ITEM_MAX_STACK 99
#define GOLD_MAX 999999

typedef enum { SHOP_OK, SHOP_NO_GOLD, SHOP_FULL, SHOP_NO_ITEM, SHOP_BAD_ARG, SHOP_IN_USE } ShopResult;

/* ---- 道具の売買 ---- */
int shop_buy_price(int item);   /* 不正IDは -1 */
int shop_sell_price(int item);  /* 買値の半分。不正IDは -1 */
ShopResult shop_buy(SaveData *g, int item, int count);
ShopResult shop_sell(SaveData *g, int item, int count);

/* ---- 宿屋 ---- */
int inn_price(const SaveData *g);   /* 10 + 3 * パーティ最高レベル */
bool inn_rest(SaveData *g);         /* 全員のHP/MPを全快(戦闘不能も復帰)。ゴールド不足ならfalse */

/* ---- 装備 ---- */
typedef struct { const char *name; int atk, def, spd, price; } EquipDef;
typedef enum { SLOT_WEAPON, SLOT_ARMOR } EquipSlot;

const EquipDef *equip_def(EquipSlot slot, int id);   /* 不正IDはNULL */
void equip_init(EquipState *e);
ShopResult equip_buy(SaveData *g, EquipState *e, EquipSlot slot, int id);
ShopResult equip_set(const SaveData *g, EquipState *e, int member, EquipSlot slot, int id);
/* Update45: そうびを うる(ねだんは 買値の半分)。うれるのは だれも つけていない ぶんだけ */
int equip_spare(const SaveData *g, const EquipState *e, EquipSlot slot, int id);   /* あまっている 数 */
int equip_sell_price(EquipSlot slot, int id);                                      /* 不正ID・なし は -1 */
ShopResult equip_sell(SaveData *g, EquipState *e, EquipSlot slot, int id);
/* Update46: さいきょう装備。ほかの なかまの そうびは とらずに、ぶき=こうげき、ぼうぐ=ぼうぎょ が
 * いちばん 高い ものを つける(同じ 値なら いまの そうびの まま)。かえた 部分の 数(0〜2)を かえす */
int equip_best(const SaveData *g, EquipState *e, int member);
/* Update47: パーティ ぜんいんの そうびを くばりなおす(まえの人が さき)。かえた 部分の 数を かえす */
int equip_best_all(const SaveData *g, EquipState *e);
/* Update48: ぜんいん そうびを はずす。はずした 数を かえす */
int equip_remove_all(const SaveData *g, EquipState *e);
int equip_total_atk(const SaveData *g, const EquipState *e, int member);
int equip_total_def(const SaveData *g, const EquipState *e, int member);
int equip_total_spd(const SaveData *g, const EquipState *e, int member);
#endif
