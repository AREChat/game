/* ARE 共通：ナレーション（声）が ながれている あいだ、BGM を さげる（2026-12-15）
 *  ナレーションが ある とき ＝ ナレーション 7：BGM 3（声は 最大、BGM は その 3/7）／ ない とき ＝ BGM 10（最大）。
 *  つかいかた：AREDuck.on() … 声が はじまる とき ／ AREDuck.off() … 声が おわる とき（on と おなじ かず だけ off）。
 *  どの ページでも 「new Audio」で ならす BGM を じどうで ひろう（声は e.__voice = true を つけた Audio だけ ひろわない）。 */
(function(root){
  if(root.AREDuck) return;
  var R = 3 / 7, n = 0, tracked = [], timer = null, clamp = function(v){ return v < 0 ? 0 : v > 1 ? 1 : v; };
  try{
    var P = root.HTMLMediaElement && root.HTMLMediaElement.prototype, op = P && P.play;
    if(op) P.play = function(){ try{ if(!this.__voice && tracked.indexOf(this) < 0) tracked.push(this); }catch(_e){} return op.apply(this, arguments); };
  }catch(_e){}
  function hold(e){
    if(e.__voice) return;
    if(e.paused || e.ended){ release(e); return; }
    if(e.__dk != null && Math.abs(e.volume - e.__dv) > .02) e.__dk = e.volume;     // だれかが 音量を かえた（フェードなど）→ そこから 3/7
    if(e.__dk == null) e.__dk = e.volume;
    e.__dv = clamp(e.__dk * R); try{ e.volume = e.__dv; }catch(_e){}
  }
  function release(e){ if(e.__dk != null){ try{ e.volume = e.__dk; }catch(_e){} e.__dk = null; } }
  function tick(){ for(var i = tracked.length - 1; i >= 0; i--){ var e = tracked[i]; if(e.ended && e.paused && !e.loop){ release(e); tracked.splice(i, 1); continue; } hold(e); } }
  root.AREDuck = {
    RATIO: R,
    on: function(){ n++; if(n === 1){ tick(); timer = setInterval(tick, 200); } },
    off: function(){ if(n <= 0) return; n--; if(n === 0){ if(timer){ clearInterval(timer); timer = null; } for(var i = 0; i < tracked.length; i++) release(tracked[i]); } },
    active: function(){ return n > 0; }
  };
})(typeof window !== "undefined" ? window : globalThis);
