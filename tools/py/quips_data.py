# -*- coding: utf-8 -*-
# 100発言：[カテゴリ, ja, en, zh, ko]
Q = [
# offline (8)
("offline","インターネットが切断されたので、読み込めなーい","The internet got disconnected, so I can't load anything~","网络断开了，加载不出来啦～","인터넷이 끊겨서 불러올 수가 없어~"),
("offline","ネットさん、どこ行ったのー？おーい！","Hey internet, where did you go? Hellooo!","网络先生，你跑哪去了？喂——！","인터넷아, 어디 갔어~? 여보세요!"),
("offline","電波が迷子になったみたい…探しに行ってくるね","The signal seems to be lost… I'll go look for it","信号好像迷路了……我去找找看","전파가 길을 잃었나 봐… 찾으러 다녀올게"),
("offline","オフラインでも遊べるよ！ オンラインのお楽しみだけお休みね","You can still play offline! Only the online fun takes a nap","离线也能玩哦！只有在线的乐趣先休息啦","오프라인에서도 놀 수 있어! 온라인 기능만 잠깐 쉬어"),
("offline","ひゅるる〜…ネットが旅に出ました","Whoosh… the internet went on a trip","呼噜噜～……网络出去旅行了","휘이잉~ 인터넷이 여행을 떠났어요"),
("offline","Wi-Fiさんがふて寝しちゃった","The Wi-Fi is sulking in bed","Wi-Fi 先生赌气睡觉去了","Wi-Fi가 삐져서 자버렸어"),
("offline","つながらないときは深呼吸。すぅ〜、はぁ〜","No connection? Deep breath. Inhale… exhale…","连不上的时候先深呼吸。呼～吸～","연결이 안 될 땐 심호흡. 스읍~ 하~"),
("offline","ネットがないぞ！ でもこのゲームはへっちゃらだぞ！","No internet! But this game doesn't mind one bit!","没有网络！不过这个游戏才不在乎呢！","인터넷이 없네! 그래도 이 게임은 끄떡없어!"),
# online (5)
("online","ネット復活！ おかえりなさーい！","Internet is back! Welcome back!","网络恢复啦！欢迎回来！","인터넷 복구! 어서 와~!"),
("online","つながったー！ ばんざーい！","Connected! Hooray!","连上了——！万岁！","연결됐다! 만세~!"),
("online","電波が戻ってきたよ。迷子じゃなかった！","The signal is back. It wasn't lost after all!","信号回来啦。原来没有迷路！","전파가 돌아왔어. 길 잃은 게 아니었네!"),
("online","オンライン再開！ さっきの続きをどうぞ","Back online! Carry on where you left off","在线恢复！请继续刚才的吧","온라인 재개! 아까 하던 거 이어서 해요"),
("online","ピコーン！ ネットとなかなおりしました","Ding! Made up with the internet","叮咚！和网络和好啦","띠링! 인터넷이랑 화해했어요"),
# battery low (8)
("battery","バッテリーが少ないなー","The battery is getting low~","电量有点少呢～","배터리가 얼마 안 남았네~"),
("battery","充電しないと、眠くなっちゃうよ〜","If we don't charge, I'll get sleepy~","不充电的话，我会犯困的～","충전 안 하면 졸려질 거야~"),
("battery","電池が20％以下！ そろそろ充電器さんの出番だね","Battery under 20%! Time for the charger to shine","电量低于20%！该充电器出场啦","배터리 20% 이하! 충전기가 나설 차례네"),
("battery","スマホがおなかすいたって言ってるよ（電池）","Your phone says it's hungry (battery)","手机说它饿了（电量）","폰이 배고프대 (배터리)"),
("battery","バッテリー、ピンチ！ 遊ぶ前に充電をおすすめ","Battery in danger! Charge before playing more","电量告急！建议先充电再玩","배터리 위기! 놀기 전에 충전을 추천해"),
("battery","電池ちょっぴり。プレイは短めがおすすめ","Just a little battery left. Short sessions recommended","电量不多了。建议少玩一会儿","배터리가 조금 남았어. 짧게 노는 게 좋아"),
("battery","充電ケーブルを探す旅に出よう","Let's go on a quest for the charging cable","出发去寻找充电线的旅程吧","충전 케이블을 찾는 여행을 떠나자"),
("battery","バッテリー少なめ。画面を暗くすると長持ちするよ","Battery is low. Dimming the screen makes it last longer","电量偏低。把屏幕调暗会更耐用哦","배터리가 적어. 화면을 어둡게 하면 오래 가"),
# battery critical (4)
("battery2","電池10％以下！ ほんとに危ないよー！","Under 10% battery! This is really dangerous!","电量低于10%！真的很危险啦！","배터리 10% 이하! 진짜 위험해~!"),
("battery2","バッテリーが風前のともしび…今すぐ充電！","The battery is a candle in the wind… charge now!","电量风中残烛……马上充电！","배터리가 바람 앞의 등불… 지금 바로 충전!"),
("battery2","あと少しで寝ちゃう（電池切れ）…セーブしてね","Almost asleep (battery dead)… please save","马上要睡着了（没电）……请存档","곧 잠들 거야 (방전)… 저장해 줘"),
("battery2","ブチッとなる前に、充電とセーブを！","Before it goes click-off, charge and save!","在“啪”地关机之前，快充电和存档！","툭 꺼지기 전에 충전하고 저장하자!"),
# charging (3)
("charging","充電中だ！ ありがとう、元気が出る〜","Charging! Thanks, I feel energized~","在充电！谢谢，感觉有精神了～","충전 중이다! 고마워, 힘이 나~"),
("charging","ぐびぐび…電気おいしい","Gulp gulp… electricity is yummy","咕嘟咕嘟……电好好喝","꿀꺽꿀꺽… 전기 맛있다"),
("charging","充電しながらでも遊べるけど、熱くなったら休憩してね","You can play while charging, but rest if it gets hot","边充电边玩也行，不过发烫了就休息一下","충전하면서도 놀 수 있지만 뜨거워지면 쉬어줘"),
# hp low (8)
("hp","やばいよー 回復しないとー","Uh-oh, we need to heal up~","糟糕啦～得回复一下才行～","큰일이야~ 회복해야 해~"),
("hp","HPが少ないよ！ 薬草、薬草〜！","HP is low! Herbs, herbs~!","HP 很少啦！药草，药草～！","HP가 적어! 약초, 약초~!"),
("hp","倒れそう…！ ちょっと休憩しよう","About to collapse…! Let's take a break","快倒下了……！休息一下吧","쓰러질 것 같아…! 잠깐 쉬자"),
("hp","ひえぇ、ぎりぎりだぁ！ 回復のチャンスを探そう","Eek, that was close! Let's find a chance to heal","呀，千钧一发！找机会回复吧","히에엑, 아슬아슬해! 회복할 기회를 찾자"),
("hp","からだがふらふら…回復アイテム、ありませんか〜","I'm wobbly… any healing items around~?","身体晃晃悠悠……有回复道具吗～","몸이 비틀비틀… 회복 아이템 없나요~?"),
("hp","HPがピンチ！ 無理しないで回復しよう","HP in danger! Don't push it, heal up","HP 告急！别勉强，先回复吧","HP 위험해! 무리하지 말고 회복하자"),
("hp","足がガクガクしてきた…","My legs are starting to shake…","腿开始发抖了……","다리가 후들후들해졌어…"),
("hp","ここは一旦、にげるが勝ち、かも？","Maybe running away is the winning move here?","这时候也许溜之大吉才是赢？","여기선 도망치는 게 이기는 걸지도?"),
# hp critical (4)
("hp2","あと一撃で倒れちゃう！","One more hit and we're down!","再挨一下就倒了！","한 방만 더 맞으면 쓰러져!"),
("hp2","ひとけたHP！ 祈るしかない…！","Single-digit HP! All we can do is pray…!","HP 只剩个位数！只能祈祷了……！","HP가 한 자리! 기도할 수밖에…!"),
("hp2","気絶寸前だよ〜！ いますぐ回復ー！","About to faint~! Heal right now!","快要晕倒啦～！马上回复——！","기절 직전이야~! 지금 바로 회복해!"),
("hp2","ドキドキ…心臓が口から出そう！","Thump thump… my heart's about to jump out!","怦怦……心脏要从嘴里蹦出来了！","두근두근… 심장이 입으로 나올 것 같아!"),
# miss x3 (8)
("miss3","適当にやり過ぎじゃ","You're being a bit too casual about this","也太随便了吧","너무 대충 하는 거 아니야?"),
("miss3","3回連続ミス…ちゃんと見てる？","Three misses in a row… are you even looking?","连续三次失误……有在认真看吗？","3연속 실수… 제대로 보고 있는 거 맞아?"),
("miss3","それ、目をつぶって選んだでしょ？","You picked that with your eyes closed, right?","这个是闭着眼选的吧？","그거 눈 감고 골랐지?"),
("miss3","おーい、考える時間は無料だよ〜","Heeey, thinking time is free~","喂——，思考时间是免费的哦～","저기요~ 생각하는 시간은 공짜야~"),
("miss3","勘だけで進むのは、ちょっとハラハラするね","Going on gut alone is a little nerve-wracking","光凭直觉前进有点让人提心吊胆呢","감만으로 가는 건 좀 조마조마하네"),
("miss3","3連続ハズレ！ サイコロのほうがまだ当たるかも","Three whiffs! A die might do better","连续三次落空！骰子都许比这准","3연속 꽝! 주사위가 더 잘 맞히겠다"),
("miss3","ふぅ、深呼吸。もう一度ゆっくり見てみよう","Phew, deep breath. Let's look again, slowly","呼，深呼吸。再慢慢看一遍吧","후, 심호흡. 다시 천천히 보자"),
("miss3","ツッコミ入れていい？…いまのは惜しくないよ","Can I roast you a little? …That wasn't close at all","可以吐槽一下吗？……刚才一点都不接近","태클 걸어도 돼? …방금 건 아깝지도 않아"),
# miss x5 (4)
("miss5","5連続ミス…もしかして、わざとやってる？","Five misses in a row… are you doing this on purpose?","连续五次失误……难道是故意的？","5연속 실수… 혹시 일부러 그러는 거야?"),
("miss5","ここまで外すと、逆にすごい才能かも","Missing this much might actually be a talent","错到这个地步，反而是种了不起的才能","이 정도로 빗나가면 오히려 대단한 재능일지도"),
("miss5","ヒントを見る勇気も大事だよ","Having the courage to check the hint matters too","敢于看提示也很重要哦","힌트를 볼 용기도 중요해"),
("miss5","いったんお茶でも飲んで、休憩しない？","How about a cup of tea and a short break?","要不先喝杯茶休息一下？","차라도 한 잔 마시면서 잠깐 쉴래?"),
# win streak (5)
("streak","3連続せいかい！ 天才じゃない？","Three right in a row! Are you a genius?","连续三次答对！是天才吧？","3연속 정답! 천재 아니야?"),
("streak","絶好調！ 今日は運がいいね","On fire! Lucky day, huh","状态绝佳！今天运气不错呢","절호조! 오늘 운이 좋네"),
("streak","やるじゃん！ その調子！","Nice one! Keep it up!","不错嘛！保持这个势头！","잘하는데! 그 기세로!"),
("streak","止まらないね！ ノリノリだ〜","Unstoppable! You're on a roll~","停不下来呢！兴致勃勃～","멈추질 않네! 신나는데~"),
("streak","全問正解の予感がする…！","I sense a perfect score coming…!","有种全对的预感……！","전부 맞힐 것 같은 예감이…!"),
# clear (4)
("clear","ノーミスクリア！ すごすぎる！","A no-miss clear! Amazing!","零失误通关！太厉害了！","노미스 클리어! 너무 대단해!"),
("clear","完璧！ 拍手〜パチパチパチ","Perfect! A round of applause~ clap clap clap","完美！鼓掌～啪啪啪","완벽해! 박수~ 짝짝짝"),
("clear","クリア！ おめでとう！ ごほうびにストレッチしよう","Cleared! Congrats! Treat yourself to a stretch","通关！恭喜！奖励自己伸个懒腰吧","클리어! 축하해! 보상으로 스트레칭하자"),
("clear","やったね！ 今日いちばんの笑顔が出たよ","You did it! That's the best smile of the day","太棒了！今天最灿烂的笑容出现啦","해냈다! 오늘 최고의 미소가 나왔어"),
# game over (6)
("over","ドンマイ！ 次はきっとうまくいくよ","No worries! You'll nail it next time","别在意！下次一定能行","괜찮아! 다음엔 분명 잘될 거야"),
("over","やられちゃった…でも、いい経験だよ","We got beaten… but it's good experience","被打败了……不过是个好经验","당했네… 그래도 좋은 경험이야"),
("over","失敗は成功のもと。…たぶん","Failure is the mother of success. …Probably","失败是成功之母。……大概吧","실패는 성공의 어머니. …아마도"),
("over","もう一回やる？ ぼくは応援してるよ","One more try? I'm cheering for you","再来一次吗？我在为你加油","한 번 더 할래? 난 응원하고 있어"),
("over","ゲームオーバー！ でも「コンティニュー」って魔法の言葉があるよ","Game over! But there's a magic word: \"Continue\"","游戏结束！不过还有个魔法词叫“继续”","게임 오버! 하지만 '컨티뉴'라는 마법의 말이 있어"),
("over","ひとやすみして、また挑戦しよう","Take a short rest, then challenge it again","休息一下，再来挑战吧","잠깐 쉬었다가 다시 도전하자"),
# retry (4)
("retry","おっ、リベンジだね！","Oh, a rematch!","哦，复仇战吗！","오, 리벤지구나!"),
("retry","二回目は、ぐっと上手くなるはず","The second time should go much better","第二次应该会好很多","두 번째는 훨씬 잘할 거야"),
("retry","もう一度！ 負けても笑える人が強い人","Again! Those who can laugh after losing are strong","再来一次！输了还能笑的人才是强者","한 번 더! 져도 웃을 수 있는 사람이 강한 사람"),
("retry","何度でも挑戦、いいねぇ","Trying again and again — I like it","不管几次都挑战，真棒","몇 번이든 도전, 좋은데~"),
# idle (5)
("idle","…ぼーっとしてた？","…Zoning out?","……在发呆吗？","…멍 때리고 있었어?"),
("idle","おーい、動かないとゲームが寝ちゃうよ〜","Hey, if you don't move the game will fall asleep~","喂——，不动的话游戏要睡着啦～","저기~ 안 움직이면 게임이 잠들어버려~"),
("idle","考え中かな？ ゆっくりでいいからね","Thinking? Take your time","在思考吗？慢慢来就好","생각 중이야? 천천히 해도 돼"),
("idle","そろそろ次の手、いこうか","Shall we make the next move?","差不多该走下一步了吧","슬슬 다음 수를 둘까?"),
("idle","いっしょにぼーっとするのも悪くない","Zoning out together isn't bad either","一起发发呆也不错","같이 멍 때리는 것도 나쁘지 않네"),
# long play 30 (3)
("long30","30分たったよ。水分補給のチャンス！","30 minutes have passed. Time for some water!","30分钟了。是补充水分的好时机！","30분 지났어. 수분 보충할 타이밍!"),
("long30","ずっと楽しんでるね！ 目を休めよう、遠くを見てね","Having fun the whole time! Rest your eyes — look far away","一直玩得很开心呢！让眼睛休息一下，看看远处吧","계속 즐기고 있네! 눈을 쉬게 하자, 멀리 봐봐"),
("long30","そろそろ肩をぐるぐる〜","Time to roll your shoulders~","该转转肩膀啦～","슬슬 어깨 빙글빙글~"),
# long play 60 (3)
("long60","1時間も遊んでる！ すごい集中力！","A whole hour of play! Impressive focus!","已经玩了一个小时！好专注！","1시간이나 놀았네! 대단한 집중력!"),
("long60","ひと休みしないと、目がチカチカしちゃうよ","Without a break your eyes will go blinky","不休息一下，眼睛会花的哦","좀 쉬지 않으면 눈이 번쩍번쩍해져"),
("long60","立ち上がって、のびーーっ！","Stand up and stretch… ooooh!","站起来，伸——个懒腰！","일어나서 쭈우우욱~ 기지개!"),
# long play 120 (2)
("long120","2時間も！？ そろそろ本気で休憩だよ","Two hours!? It's really time for a break","都两个小时了！？该认真休息了","2시간이나!? 이제 정말 쉬어야 해"),
("long120","ご飯は食べた？ 寝る時間は大丈夫？","Have you eaten? Is it still okay for bedtime?","吃饭了吗？睡觉时间还来得及吗？","밥은 먹었어? 잘 시간은 괜찮아?"),
# return after away (3)
("back","おかえり！ 待ってたよ〜","Welcome back! I was waiting~","欢迎回来！我等你好久啦～","어서 와! 기다렸어~"),
("back","ひさしぶり！ 続きからいこう","Long time no see! Let's pick up where we left off","好久不见！从上次的地方继续吧","오랜만이야! 이어서 가자"),
("back","戻ってきたね。さっきの続きをどうぞ","You're back. Carry on from before","你回来啦。请继续刚才的吧","돌아왔구나. 아까 하던 거 이어서 해"),
# night (4)
("night","こんな夜ふかしさん、嫌いじゃないけど…そろそろ寝ようね","I don't mind a night owl, but… time to sleep soon","这样的夜猫子我也不讨厌……不过该睡了哦","이런 밤샘꾼 싫지 않지만… 슬슬 자자"),
("night","夜は静かにね。ご近所さんにやさしく","Keep it quiet at night. Be kind to the neighbors","夜里要安静哦。对邻居温柔一点","밤에는 조용히. 이웃에게 상냥하게"),
("night","ふぁ〜…ぼくも眠くなってきた","Yaaawn… I'm getting sleepy too","哈啊～……我也困了","하암~ 나도 졸려져"),
("night","明日もあるから、きりのいいところで終わろう","There's tomorrow too, so let's stop at a good point","明天还有，找个合适的地方结束吧","내일도 있으니까 적당한 데서 끝내자"),
# morning (2)
("morning","おはよう！ 朝からゲームなんて元気だね","Good morning! Gaming this early — so energetic","早上好！一大早就玩游戏，真有精神","좋은 아침! 아침부터 게임이라니 기운 넘치네"),
("morning","朝ごはんは食べた？","Did you have breakfast?","吃早饭了吗？","아침밥은 먹었어?"),
# save (3)
("save","セーブ完了！ これで安心","Saved! Now you can relax","存档完成！这下放心了","저장 완료! 이제 안심이야"),
("save","ちゃんと記録したよ、えらい！","Recorded properly. Good job!","好好记录下来了，真棒！","제대로 기록했어, 잘했어!"),
("save","データ保存、ばっちり！","Data saved, perfectly!","数据保存，万无一失！","데이터 저장, 완벽해!"),
# new best (4)
("best","新記録！ すごいすごい！","New record! Wow wow!","新纪录！太厉害了太厉害了！","신기록! 대박 대박!"),
("best","自己ベスト更新！ 伸びてるね〜","Personal best! You're improving~","刷新个人最佳！在进步呢～","자기 최고 기록 갱신! 실력 늘고 있네~"),
("best","記録更新！ 紙吹雪を撒きたい気分！","Record broken! I feel like throwing confetti!","刷新纪录！真想撒彩纸！","기록 경신! 색종이를 뿌리고 싶은 기분!"),
("best","ハイスコアだー！ おめでとう！","A high score! Congratulations!","高分啦！恭喜！","하이스코어다! 축하해!"),
]
assert len(Q)==100, len(Q)
