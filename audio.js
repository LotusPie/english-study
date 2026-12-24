/* 全站共用語音：先放錄好的 audio/<編號>.mp3，沒有檔案或放不出來才用手機內建語音。
   音檔由 english/tts/gen.py 產生，編號算法兩邊要一致（FNV-1a）。 */
window.Voice = (() => {
  const base = document.currentScript.src.replace(/audio\.js.*$/, "audio/");
  const el = new Audio(); el.preload = "auto"; let id = 0, unlocked = false, voice = null;
  const key = t => { let h = 0x811c9dc5; for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 0x01000193) >>> 0; return h.toString(16).padStart(8, "0"); };
  const SPOKEN = {"a/an":"a, an","Mr.":"mister","Mrs.":"missus","Ms.":"miz","R.O.C.":"R O C","U.S.A.":"U S A","PE":"P E"};
  const synth = window.speechSynthesis;
  const pick = () => { if (!synth) return; const v = synth.getVoices(); voice = v.find(x => /en[-_]US/i.test(x.lang) && /Samantha|Google US|Aria|Jenny|Zira|Ava/i.test(x.name)) || v.find(x => /en[-_]US/i.test(x.lang)) || v.find(x => /^en/i.test(x.lang)) || null; };
  if (synth) { pick(); synth.onvoiceschanged = pick; }
  // 手機要先點過一次才准自動播放：第一次點擊時放一段無聲
  const SILENT = "data:audio/wav;base64,UklGRiwAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQgAAAAAAAAAAAAAAA==";
  addEventListener("click", () => { if (unlocked) return; unlocked = true; if (!el.src) { el.src = SILENT; el.play().catch(() => {}); } }, true);
  function stop(){ id++; el.onerror = null; el.pause(); if (synth) synth.cancel(); }
  function builtin(rows, slow){
    if (!synth) { const w = document.getElementById("warn"); if (w) w.style.display = "block"; return; }
    rows.forEach(([who, t]) => { const u = new SpeechSynthesisUtterance(SPOKEN[t] || t); u.lang = "en-US"; if (voice) u.voice = voice; u.rate = slow ? .6 : .9; if (who === "M") u.pitch = .6; synth.speak(u); });
  }
  // t：字串，或 [["W","..."],["M","..."]] 這種對話
  function say(t, slow){
    stop(); const me = id, rows = Array.isArray(t) ? t : [["W", t]];
    const fail = () => { if (me === id) { id++; builtin(rows, slow); } };
    el.onerror = fail; el.src = base + key(Array.isArray(t) ? rows.map(r => r[0] + ":" + r[1]).join("|") : t) + ".mp3";
    el.preservesPitch = el.webkitPreservesPitch = true; el.defaultPlaybackRate = el.playbackRate = slow ? .7 : 1;
    const p = el.play(); if (p) p.catch(e => { if (e.name === "NotSupportedError") fail(); });
  }
  return {say, stop};
})();
