/* 每日英文：單字快篩 → 間隔複習（隔 1、2、4、8、16 天）＋動詞、聽力、短文。進度只存在這台裝置。 */
{
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const today = () => { const d = new Date(); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };
const GAP = [0, 1, 2, 4, 8, 16], KNOWN = 6, ROUND = 50;
const KEY = "daily-en-v1";
const EXTRA = {ball:"球",secret:"祕密",message:"留言；訊息",scarf:"圍巾",asleep:"睡著的",soft:"輕柔的",cash:"現金",nap:"小睡",crow:"烏鴉",survey:"調查",lot:"很多",luck:"運氣",post:"郵政",japan:"日本",france:"法國",taipei:"台北",text:"簡訊",loudly:"大聲地",cookies:"餅乾",bikes:"腳踏車","don't":"不要；不（do not）","didn't":"沒有（did not）","can't":"不能（cannot）","couldn't":"不能（could not，過去式）",mr:"先生",ms:"女士"};

let S = {w:{}, vg:0, q:{}, d:0, r:0, log:{}, n:10};
let canSave = true;
try { const o = JSON.parse(localStorage.getItem(KEY)); if (o && o.w) S = Object.assign(S, o); } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { canSave = false; } };
const log = () => S.log[today()] || (S.log[today()] = {});
// 每個字：[盒子, 下次複習日, 答錯次數, 學會日]。盒子 0=篩出來不會、1~5=複習中、6=會了
const st = i => S.w[W[i][0]];
const put = (i, box, wrong) => { const o = st(i) || [0, 0, 0, 0]; S.w[W[i][0]] = [box, box >= 1 && box < KNOWN ? today() + GAP[box] : 0, o[2] + (wrong ? 1 : 0), o[3] || (box >= 1 && box < KNOWN ? today() : 0)]; save(); };

/* ---------- 語音 ---------- */
const say = t => Voice.say(t, $("slow").checked), hush = () => Voice.stop();
const spk = (t, label) => `<button class="btn" data-say="${esc(t)}">🔊 ${label || "再聽一次"}</button>`;

/* ---------- 圖片：表情圖，或自己畫的「球和箱子」位置圖 ---------- */
const BALL = {in:[60,62], inside:[60,62], on:[60,31], above:[60,12], over:[60,12], under:[60,104,1], below:[60,104,1], beside:[104,68], near:[106,68], behind:[78,42,0,1], front:[46,78], between:[60,68,2], into:[60,20,0,0,"M60 32V58"], out:[104,20,0,0,"M70 52L94 28"], outside:[104,68]};
function pos(w){
  const b = BALL[w]; if (!b) return ""; const [x, y, mode, back, arrow] = b, open = /^(in|inside|into|out)$/.test(w);
  const box = (x0, y0, s) => `<rect x="${x0}" y="${y0}" width="${s}" height="${s}" rx="3" fill="var(--box)" ${open ? 'fill-opacity=".45"' : ""} stroke="var(--ink)" stroke-width="3"/>`;
  const ball = `<circle cx="${x}" cy="${y}" r="10" fill="var(--red)" stroke="var(--ink)" stroke-width="2"/>`;
  const boxes = mode === 2 ? box(8, 52, 32) + box(80, 52, 32) : mode === 1 ? box(38, 44, 44) : box(38, 42, 44);
  return `<svg viewBox="0 0 124 118" width="140" height="133" role="img" aria-label="球和箱子的位置圖">${back ? ball + boxes : boxes + ball}${arrow ? `<path d="${arrow}" stroke="var(--ink)" stroke-width="3" fill="none" stroke-dasharray="5 4"/>` : ""}</svg>`;
}
const face = i => (PIC[W[i][0]] || "").replace("~", "");
const pic = (i, small) => { const f = face(i), p = f ? `<span class="pic${small ? " sm" : ""}" aria-hidden="true">${f}</span>` : small ? "" : pos(W[i][0]); return p; };
const canPic = i => { const p = PIC[W[i][0]]; return !!p && p[0] !== "~"; };

/* ---------- 選項：避開意思太接近的字，免得出現兩個正解 ---------- */
const NEAR = "beautiful pretty lovely cute|maybe perhaps probably|big large great giant|small little|smart wise|delicious yummy|begin start|speak say talk tell|look see watch|store shop supermarket market|child kid baby|job work|boat ship|mad angry crazy|quick fast|happy glad|present gift prize|road street way|mail letter|bathroom restroom|home house apartment|couch sofa|above over on|below under down|beside near by|hello hi hey|cup glass|dish plate|hard difficult|end finish|problem question|shout cry|area place space|can able could|movie video|sea beach|nice kind good friendly|town city|rat mouse|also too either|the that this those these it|whether if|though but however|quite very so really|vacation holiday|class lesson course|a few|a little|jacket coat|hit knock|around about|choose pick|test quiz|group team band club|people person man guy|before ago past|after later then soon next|OK yes sure right fine|wonderful great excellent|arrive reach|sidewalk road|wet rainy|shirt T-shirt|bug insect|a.m. morning|p.m. afternoon evening night|autumn fall|will future|error mistake wrong|sick weak|learn study|noise sound voice|scooter motorcycle bicycle|drop fall|grass garden yard|country national|and with|money dollar cent|cost spend pay|bored boring|excited exciting|interested interesting|surprise surprised|show act|leave away|close near|theater movie|teach learn|clear sunny|cold cool|hot warm|every each all|may can|must should|envelope letter mail postcard|moon night|sun day|bowl soup pot|bed bedroom sleep|bath bathroom shower|rain umbrella|nurse doctor|fork knife spoon|mountain hill|car taxi drive|music song|clock time hour watch|girl child kid daughter sister|boy son brother|pig pork|cow beef milk|chicken hen egg|tree plant|flower rose|snow winter snowy|fire hot|run jog race|walk go|book notebook dictionary read|pencil pen write|newspaper news|money dollar cent|fish fisherman|bicycle ride|soccer sports|television screen|dog puppy|coffee tea|bread toast|jeans pants|mouth lip|in into inside|out outside|tooth dentist|camera photo picture|student teacher school|king queen|bus metro train|foot toe leg|hospital doctor nurse|police officer|toy doll|star sky|bee insect bug|umbrella rainy|computer Internet|key lock|trash garbage|earth world".split("|").map(s => s.split(" "));
const FEW = ["a few","a little","few","little","some","several","many","much","a lot","more","most"];
const gl = z => z.split("；").map(x => x.replace(/（.*?）/g, "").replace(/的$/, "").trim());
function clash(a, b){
  if (a === b) return true;
  const x = W[a], y = W[b];
  if (gl(x[1]).some(p => gl(y[1]).some(q => p === q || p.includes(q) || q.includes(p)))) return true;
  if (FEW.includes(x[0]) && FEW.includes(y[0])) return true;
  return NEAR.some(g => g.includes(x[0]) && g.includes(y[0]));
}
function others(i, n){
  const adj = /的$/.test(W[i][1]), out = [];
  const pool = shuffle(W.map((_, k) => k)); 
  for (const pass of [k => /的$/.test(W[k][1]) === adj, () => true]) for (const k of pool) {
    if (out.length >= n) return out;
    if (pass(k) && !out.includes(k) && !clash(i, k) && !out.some(o => clash(o, k))) out.push(k);
  }
  return out;
}
const escRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const hit = i => new RegExp("(^|[^A-Za-z])(" + escRe(W[i][0]) + ")(?![A-Za-z])", W[i][0] === "May" || W[i][0] === "March" ? "" : "i");

/* ---------- 題目 ---------- */
const T_ = {see:"這個字是什麼意思？", hear:"聽到的字是什麼意思？", fill:"空格要填哪個字？", pic:"這張圖是哪個英文字？"};
function wordQ(i, mode, on, noidea){
  const [en, zh, eg] = W[i];
  if (mode === "fill" && !hit(i).test(eg)) mode = "see";
  if (mode === "pic" && !canPic(i)) mode = "see";
  const word = mode === "fill" || mode === "pic", ks = shuffle([i, ...others(i, 3)]);
  const foot = `${pic(i, 1)}<b>${esc(en)}</b>　${esc(zh)}<br><span class="en">${esc(eg)}</span>`;
  const q = {id:"w" + i, how:T_[mode], foot, on, two:word, opts:ks.map(k => ({t:word ? W[k][0] : W[k][1], ok:k === i})), say:word ? null : en, after:mode === "fill" ? eg : mode === "pic" ? en : null};
  q.html = mode === "see" ? `<div class="big en">${esc(en)}</div>` : mode === "hear" ? `<div class="big">🔊</div>` : mode === "pic" ? `<div>${pic(i)}</div>` :
    `<p class="eg en">${esc(eg).replace(new RegExp(hit(i).source.replace(escRe(en), escRe(esc(en))), hit(i).flags), "$1＿＿＿")}</p><p class="zh">提示：${esc(zh)}</p>`;
  if (noidea) q.opts.push({t:"不知道", ok:false, idk:true});
  return q;
}
const sform = b => ({be:"is", have:"has", do:"does", go:"goes"}[b] || (/[^aeiou]y$/.test(b) ? b.slice(0, -1) + "ies" : /(ch|sh|s|x|z)$/.test(b) ? b + "es" : b + "s"));
const ING = {be:"being",cut:"cutting",put:"putting",let:"letting",hit:"hitting",set:"setting",get:"getting",sit:"sitting",win:"winning",run:"running",swim:"swimming",begin:"beginning",forget:"forgetting",stop:"stopping",plan:"planning"};
const ing = b => ING[b] || (/[^e]e$/.test(b) ? b.slice(0, -1) : b) + "ing";
const reg = b => /e$/.test(b) ? b + "d" : b + "ed";
const uniq = (ok, bad) => shuffle([ok, ...[...new Set(bad)].filter(x => x !== ok).slice(0, 3)]).map(t => ({t, ok:t === ok}));
const vsay = v => v[0] === "read" ? "read, red, red" : v[0] === "be" ? "be, was, were, been" : v.slice(0, 3).join(", ");
function verbQ(k, kind){
  const v = V[k], past = v[0] === "be" ? "was" : v[1], foot = `<b>${esc(v.slice(0, 3).join(" – "))}</b>　${esc(v[3])}`;
  const base = {id:kind + k, foot, two:true, after:vsay(v)};
  if (kind === "pp") return {...base, how:"選出過去分詞", html:`<p class="zh">${esc(v[3])}</p><div class="big en">${esc(v[0])}</div><p class="eg en">have ＿＿＿</p>`, opts:uniq(v[2], [v[1].split("/")[0], reg(v[0]), ing(v[0]), sform(v[0])])};
  const bad = [v[0], v[2], sform(v[0]), ing(v[0]), reg(v[0])];
  if (v[5] === VG.length - 1) bad.splice(1, 1);
  return {...base, how:"看時間，選出正確的動詞", html:`<p class="eg en">${esc(v[4]).replace("_", "＿＿＿")}</p><p class="zh">${esc(v[0])}　${esc(v[3])}</p>`, opts:uniq(past, bad)};
}
const threeOpts = a => shuffle(a.map((t, n) => ({t, ok:n === 0})));
const qaQ = k => ({id:"q" + k, how:"聽問句，選出最適合的回答", html:`<div class="big">🔊</div>`, say:QA[k][0], opts:threeOpts(QA[k].slice(1)), foot:`<span class="en">${esc(QA[k][0])}<br><b>${esc(QA[k][1])}</b></span>`, on:ok => { S.q[k] = (S.q[k] || 0) + (ok ? 2 : 1); save(); }});
const dlgQ = k => { const d = DLG[k], solo = d[0].length === 1; return {id:"d" + k, how:solo ? "聽完這段話，回答問題" : "聽完對話，回答問題", html:`<div class="big">🔊</div><p class="eg en">${esc(d[1])}</p>`, say:[...d[0], ["Q", d[1]]], opts:threeOpts(d.slice(2)), foot:`<span class="en">${d[0].map(([a, t]) => (solo ? "" : `<b>${a}:</b> `) + esc(t)).join("<br>")}</span>`}; };

/* ---------- 作答流程 ---------- */
let run = null;
function quiz(title, how, items, done, opt = {}){
  run = {q:items.slice(), pos:0, right:0, first:0, seen:new Set(), done, opt, total:items.length};
  $("ttl").textContent = title; $("how").textContent = how; $("prog").hidden = false; ask();
}
function ask(){
  const r = run; hush(); document.body.classList.toggle('doing', r.pos < r.q.length);
  if (r.pos >= r.q.length) { $("prog").hidden = true; run = null; r.done(r.right, r.first); return; }
  const q = r.cur = r.q[r.pos]; r.locked = false;
  $("bar").style.width = r.pos / r.q.length * 100 + "%"; $("score").textContent = `第 ${r.pos + 1} / ${r.q.length} 題　第一次就答對 ${r.right} / ${r.first}`;
  $("stage").innerHTML = `<div class="stage"><p class="zh">${esc(q.how)}</p>${q.html}${q.say ? spk("", "再聽一次").replace('data-say=""', 'data-act="replay"') : ""}
    <div class="opts${q.two ? " two" : ""}">${q.opts.map((o, n) => `<button class="btn${/[A-Za-z]/.test(o.t) ? " en" : ""}" data-o="${n}">${esc(o.t)}</button>`).join("")}</div><div class="res left" id="res" aria-live="polite"></div></div>`;
  if (q.say) say(q.say);
}
function answer(n){
  const r = run; if (!r || r.locked) return; r.locked = true;
  const q = r.cur, ok = q.opts[n].ok, first = !r.seen.has(q.id + q.how);
  if (first) { r.seen.add(q.id + q.how); r.first++; if (ok) r.right++; if (q.on) q.on(ok); if (!ok && !r.opt.once) { r.q.splice(Math.min(r.q.length, r.pos + 4), 0, {...q, opts:shuffle(q.opts)}); } }
  else if (!ok && !r.opt.once) r.q.splice(Math.min(r.q.length, r.pos + 4), 0, {...q, opts:shuffle(q.opts)});
  $("stage").querySelectorAll("[data-o]").forEach((b, k) => { b.disabled = true; if (q.opts[k].ok) b.classList.add("good"); else if (k === n) b.classList.add("wrong"); });
  const quick = r.opt.once && ok;
  $("res").innerHTML = `<div class="tipbox">${ok ? '<b class="ok">答對了</b>' : `<b class="bad">${q.opts[n].idk ? "沒關係，等一下就會學到" : "再看一次"}</b>`}<br>${q.foot}</div>${quick ? "" : '<div class="row"><button class="btn main" data-act="next">下一題</button></div>'}`;
  if (q.after) say(q.after);
  if (quick) setTimeout(() => { if (run === r && r.cur === q && r.locked) { r.pos++; ask(); } }, 550);
  else { const b = $("stage").querySelector("[data-act=next]"); b.focus({preventScroll:true}); b.scrollIntoView({block:"nearest"}); }
}
function result(title, text, buttons){
  $("ttl").textContent = title; $("how").textContent = ""; $("prog").hidden = true;
  $("stage").innerHTML = `<div class="stage"><div class="big ok">✓</div><p>${text}</p><div class="row">${buttons}</div></div>`;
}
const BACK = '<button class="btn main" data-act="today">回今天的清單</button>';
const mark = k => { log()[k] = 1; save(); };

/* ---------- 各功能 ---------- */
const unscreened = () => RANK.filter(i => !st(i));
const queue0 = () => RANK.filter(i => st(i) && st(i)[0] === 0);
const due = () => RANK.filter(i => st(i) && st(i)[0] >= 1 && st(i)[0] < KNOWN && st(i)[1] <= today());
const newToday = () => W.filter(w => S.w[w[0]] && S.w[w[0]][3] === today()).length;
const newLeft = () => Math.min(Math.max(0, S.n - newToday()), queue0().length);

function screen_(){
  const L = unscreened().slice(0, ROUND);
  if (!L.length) { result("快篩完成", "1200 字都篩過了。不會的字會照順序出現在每天的新單字裡。", BACK); return; }
  quiz("單字快篩", "看字、聽音，選意思。不會就按「不知道」，不要用猜的，這不是考試。", L.map(i => wordQ(i, "see", ok => put(i, ok ? KNOWN : 0, false), true)), (a, b) => {
    mark("scr"); const n = unscreened().length;
    result("這一輪篩完了", `這 ${b} 個字，你認得 ${a} 個。還有 ${n} 個字沒篩${n ? `，大約 ${Math.ceil(n / ROUND)} 輪` : ""}。`, (n ? '<button class="btn" data-act="screen">再篩 50 個</button>' : "") + BACK);
  }, {once:true});
}
function review(){
  const known = shuffle(RANK.filter(i => st(i) && st(i)[0] === KNOWN)), L = due().slice(0, 40);
  const spot = known.length >= 50 ? known.slice(0, 5) : [];
  if (!L.length && !spot.length) { mark("rev"); today_(); return; }
  const modes = ["see", "hear", "fill", "pic"];
  const items = shuffle([...L.map(i => wordQ(i, modes[(st(i)[0] + i) % 4], ok => put(i, ok ? Math.min(KNOWN, st(i)[0] + 1) : 1, !ok))), ...spot.map(i => wordQ(i, "hear", ok => { if (!ok) put(i, 1, true); }))]);
  quiz("複習舊單字", "答錯的字明天會再出現，答對的字會隔更久才出現。", items, (a, b) => { mark("rev"); result("複習完成", `第一次就答對 ${a} / ${b}。`, BACK); });
}
let cards = null;
function learn(){
  const L = queue0().slice(0, newLeft());
  if (!L.length) { result("今天沒有新單字", queue0().length ? "今天的新單字已經學完了。" : "先做單字快篩，找出不會的字。", queue0().length ? BACK : '<button class="btn main" data-act="screen">開始快篩</button>'); return; }
  cards = {L, p:0}; card();
}
function card(){
  const i = cards.L[cards.p], [en, zh, eg] = W[i];
  $("ttl").textContent = `新單字 ${cards.p + 1} / ${cards.L.length}`; $("how").textContent = "先聽，再大聲跟著念三次，最後看意思和例句。"; $("prog").hidden = true;
  $("stage").innerHTML = `<div class="stage">${pic(i)}<div class="big en">${esc(en)}</div><div class="zh" style="font-size:22px">${esc(zh)}</div>
    <div class="row">${spk(en, "聽單字")}${spk(eg, "聽例句")}</div><p class="eg en">${esc(eg)}</p>
    <div class="row">${cards.p ? '<button class="btn" data-act="prevcard">上一個</button>' : ""}<button class="btn main" data-act="nextcard">${cards.p + 1 < cards.L.length ? "念過三次了，下一個" : "開始小測驗"}</button></div></div>`;
  say(en);
}
function learnQuiz(){
  const L = cards.L; cards = null;
  quiz("新單字小測驗", "每個字考兩次：看一次、聽一次。有圖的字再看圖選一次。", [...shuffle(L).map(i => wordQ(i, "see", ok => put(i, 1, !ok))), ...shuffle(L).map(i => wordQ(i, "hear")), ...shuffle(L.filter(canPic)).map(i => wordQ(i, "pic"))], (a, b) => { mark("new"); result("新單字學完了", `今天多了 ${L.length} 個字。明天會自動考你一次。`, BACK); });
}
const CH = []; VG.forEach((g, n) => { const ks = V.map((v, k) => k).filter(k => V[k][5] === n), m = Math.ceil(ks.length / 8), z = Math.ceil(ks.length / m); for (let p = 0; p < m; p++) CH.push({t:g[0] + (m > 1 ? `（${p + 1}）` : ""), h:g[1], ks:ks.slice(p * z, p * z + z)}); });
const vtable = ks => `<div class="wrap"><table><thead><tr><th>原形</th><th>過去式</th><th>過去分詞</th><th>意思</th></tr></thead><tbody>${ks.map(k => `<tr class="en"><td><button class="x" data-say="${esc(vsay(V[k]))}" aria-label="聽 ${esc(V[k][0])} 三態">🔊 ${esc(V[k][0])}</button></td><td>${esc(V[k][1])}</td><td>${esc(V[k][2])}</td><td>${esc(V[k][3])}</td></tr>`).join("")}</tbody></table></div>`;
function verbs(n = S.vg % CH.length){
  const c = CH[n]; $("prog").hidden = true;
  $("ttl").textContent = "動詞三態"; $("how").textContent = "先把過去式背熟，過去分詞等教到完成式和被動再加強。點動詞就會念。";
  $("stage").innerHTML = `<p><label>選一組：<select id="vsel">${CH.map((x, k) => `<option value="${k}"${k === n ? " selected" : ""}>${k + 1}. ${esc(x.t)}</option>`).join("")}</select></label></p>
    <div class="stage left"><b>${esc(c.t)}</b><p class="how">${esc(c.h)}</p>${vtable(c.ks)}<div class="row"><button class="btn main" data-act="vq" data-n="${n}">考過去式</button><button class="btn" data-act="vpp" data-n="${n}">考過去分詞</button><button class="btn" data-act="vmix">混合考 15 題</button></div></div>`;
}
function verbQuiz(ks, kind, n){
  quiz(kind === "pp" ? "過去分詞" : "過去式", "", shuffle(ks).map(k => verbQ(k, kind)), (a, b) => {
    mark("verb"); const pass = a / b >= .8;
    if (pass && kind === "past" && n === S.vg % CH.length) { S.vg++; save(); }
    result("動詞練習完成", `第一次就答對 ${a} / ${b}。${n == null ? "" : pass ? "這一組過關！" : "明天會再練同一組，目標答對八成。"}`, (n == null ? "" : `<button class="btn" data-act="vshow" data-n="${n}">再看一次這組</button>`) + BACK);
  });
}
function listen(){
  const qs = QA.map((_, k) => k).sort((a, b) => (S.q[a] || 0) - (S.q[b] || 0) || a - b).slice(0, 5), d = S.d % DLG.length;
  quiz("聽力", "先聽，再看選項。答完會出現文字，跟著念一次。", [...qs.map(qaQ), dlgQ(d)], (a, b) => { S.d++; mark("lis"); result("聽力完成", `第一次就答對 ${a} / ${b}。`, '<button class="btn" data-act="listen">再練一回</button>' + BACK); });
}
const LOW = {}, EXACT = {}; W.forEach(w => { EXACT[w[0]] = w; LOW[w[0].toLowerCase()] ||= w; });
function look(t){
  if (t === "May") return EXACT.May; t = t.toLowerCase().replace("’", "'"); if (EXTRA[t]) return [t, EXTRA[t]];
  if (IRR[t] && LOW[IRR[t].toLowerCase()]) return LOW[IRR[t].toLowerCase()]; if (LOW[t]) return LOW[t];
  for (const [a, b] of [["'s",""],["ies","y"],["ied","y"],["ves","f"],["es",""],["s",""],["ed",""],["ed","e"],["ing",""],["ing","e"],["er",""],["er","e"],["est",""],["ly",""]]) if (t.endsWith(a) && LOW[t.slice(0, -a.length) + b]) return LOW[t.slice(0, -a.length) + b];
  const m = t.match(/^(.+)(.)\2(ing|ed|er|est)$/); return m ? LOW[m[1] + m[2]] : null;
}
let rd = 0;
function read(n = S.r % RD.length){
  rd = n; const p = RD[n]; $("prog").hidden = true; $("ttl").textContent = `短文 ${n + 1} / ${RD.length}`; $("how").textContent = "先自己讀一遍，看不懂的字點一下就有中文。讀完再作答。";
  const words = p[1].split(/([ap]\.m\.|[A-Za-z][A-Za-z'’\-]*)/).map((t, k) => k % 2 ? `<button class="x" data-g="${esc(t)}">${esc(t)}</button>` : esc(t)).join("");
  $("stage").innerHTML = `<div class="stage left"><h3 class="en" style="margin-top:0">${esc(p[0])}</h3><p class="pass en">${words}</p><div class="gl" id="gl" aria-live="polite">點單字看中文</div><div class="row">${spk(p[1], "聽全文")}<button class="btn main" data-act="rq">讀完了，作答</button></div></div>`;
}
function readQuiz(){
  const p = RD[rd], mk = a => ({id:"r" + rd + a[0], how:"根據短文回答", html:`<details class="left"><summary>再看一次短文</summary><p class="pass en">${esc(p[1])}</p></details><p class="eg en">${esc(a[0])}</p>`, opts:threeOpts(a.slice(1)), foot:`<span class="en">${esc(a[0])}<br><b>${esc(a[1])}</b></span>`});
  quiz(p[0], "", [mk(p[2]), mk(p[3])], (a, b) => { if (rd === S.r % RD.length) S.r++; mark("read"); result("短文完成", `第一次就答對 ${a} / ${b}。把短文大聲念一次，效果更好。`, '<button class="btn" data-act="read">再讀一篇</button>' + BACK); });
}
const tasks = () => {
  const l = log(), un = unscreened().length, d = due().length, L = [];
  if (un) L.push(["scr", "screen", "單字快篩一輪", `50 個字，找出不會的。還剩 ${un} 個字`]);
  L.push(["rev", "review", "複習舊單字", l.rev ? "今天複習過了" : d ? `今天有 ${Math.min(40, d)} 個字要複習` : "今天沒有到期的字"]);
  L.push(["new", "learn", "學新單字", newLeft() ? `今天 ${newLeft()} 個，跟著念再小測驗` : queue0().length ? "今天的份學完了" : "先做快篩，才知道要學哪些字"]);
  L.push(["verb", "verbs", "動詞三態一組", CH[S.vg % CH.length].t], ["lis", "listen", "聽力", "5 題問答＋1 段對話"], ["read", "read", "短文一篇", RD[S.r % RD.length][0]]);
  return L.map(t => [...t, !!l[t[0]] || (t[0] === "rev" && !d && !l.rev && Object.keys(S.w).length > 0) || (t[0] === "new" && !newLeft() && queue0().length > 0)]);
};
function today_(){
  const T = tasks(), n = T.filter(t => t[4]).length; tab = 0; tabs(); hush(); run = null; document.body.classList.remove('doing'); $("prog").hidden = true;
  if (n === T.length && !log().all) mark("all");
  $("ttl").textContent = "今天的清單"; $("how").textContent = n === T.length ? "今天全部完成，明天見！" : `完成 ${n} / ${T.length}。從上往下做，做到哪裡都會自動存。`;
  $("stage").innerHTML = T.map(t => `<button class="task${t[4] ? " done" : ""}" data-act="${t[1]}"><span class="ck">${t[4] ? "✓" : ""}</span><span><b>${esc(t[2])}</b><small>${esc(t[3])}</small></span><span class="go">${t[4] ? "" : "開始"}</span></button>`).join("") +
    (canSave ? "" : '<div class="tipbox">這個瀏覽器不能存進度，請關掉無痕模式。</div>');
}
let find = "", show = 0;
const boxName = b => b === undefined ? "還沒篩" : b === 0 ? "要學" : b === KNOWN ? "會了" : "複習中";
function book(){
  $("prog").hidden = true; $("ttl").textContent = "1200 單字本"; $("how").textContent = "教育部課綱基本 1200 字。點單字就會念，可以用英文或中文找。";
  $("stage").innerHTML = `<p><input id="find" placeholder="找單字" aria-label="找單字" value="${esc(find)}"></p><p><label>顯示：<select id="show">${["全部", "要學", "複習中", "會了", "還沒篩"].map((t, k) => `<option value="${k}"${k === show ? " selected" : ""}>${t}</option>`).join("")}</select></label></p><div id="rows"></div>`; rows();
}
function rows(){
  const f = find.trim().toLowerCase(), want = ["", "要學", "複習中", "會了", "還沒篩"][show];
  const L = W.map((_, i) => i).filter(i => (!f || W[i][0].toLowerCase().includes(f) || W[i][1].includes(f)) && (!show || boxName(st(i) && st(i)[0]) === want));
  $("rows").innerHTML = `<p class="score">${L.length} 個字${L.length > 150 ? "，先顯示前 150 個" : ""}</p>` + wtable(L.slice(0, 150));
}
const wtable = L => L.length ? `<div class="wrap"><table><thead><tr><th>單字</th><th>意思</th><th>例句</th></tr></thead><tbody>${L.map(i => `<tr><td class="en"><button class="x" data-say="${esc(W[i][0])}">${esc(W[i][0])}</button></td><td>${pic(i, 1)}${esc(W[i][1])}</td><td class="en">${esc(W[i][2])}</td></tr>`).join("")}</tbody></table></div>` : "<p>沒有符合的字。</p>";
function counts(){ const c = {known:0, mid:0, todo:0, un:0}; W.forEach((_, i) => { const s = st(i); c[!s ? "un" : s[0] === KNOWN ? "known" : s[0] ? "mid" : "todo"]++; }); return c; }
const hardest = () => RANK.filter(i => st(i) && st(i)[2] >= 2 && st(i)[0] < KNOWN).sort((a, b) => st(b)[2] - st(a)[2]).slice(0, 20);
const week = () => RANK.filter(i => st(i) && st(i)[3] > today() - 7);
const dayName = d => { const x = new Date(d * 864e5); return `${x.getUTCMonth() + 1}/${x.getUTCDate()}`; };
function report(){
  const c = counts(), ds = Object.keys(S.log).filter(d => +d > today() - 7), h = hardest();
  return [`英文練習進度 ${dayName(today())}`, `會了 ${c.known}、複習中 ${c.mid}、要學 ${c.todo}、還沒篩 ${c.un}`, `最近 7 天練習 ${ds.length} 天，全部完成 ${ds.filter(d => S.log[d].all).length} 天`, `本週新單字 ${week().length} 個`, `動詞第 ${S.vg % CH.length + 1} 組，共 ${CH.length} 組`, h.length ? "常錯：" + h.map(i => W[i][0]).join("、") : ""].filter(Boolean).join("\n");
}
function progress_(){
  const c = counts(), w = week(), h = hardest(), pc = n => n / W.length * 100 + "%"; $("prog").hidden = true;
  $("ttl").textContent = "我的進度"; $("how").textContent = "進度只存在這台手機的這個瀏覽器裡。";
  $("stage").innerHTML = `<div class="nums"><div><b>${c.known}</b>會了</div><div><b>${c.mid}</b>複習中</div><div><b>${c.todo}</b>要學</div></div>
    <div class="stack" aria-hidden="true"><i style="width:${pc(c.known)};background:var(--ok)"></i><i style="width:${pc(c.mid)};background:var(--box)"></i><i style="width:${pc(c.todo)};background:var(--red)"></i></div><p class="score">還沒篩：${c.un} 個字</p>
    <h3>最近 14 天</h3><div class="days">${Array.from({length:14}, (_, k) => today() - 13 + k).map(d => `<span class="${S.log[d] && Object.keys(S.log[d]).length ? S.log[d].all ? "d2" : "d1" : ""}">${dayName(d)}</span>`).join("")}</div><p class="score">綠色：全部完成。淺黃：有練習。</p>
    <p><label>每天新單字：<select id="nset">${[5, 8, 10, 12, 15].map(n => `<option${n === S.n ? " selected" : ""}>${n}</option>`).join("")}</select> 個</label></p>
    <h3>給老師看</h3><div class="row" style="justify-content:flex-start"><button class="btn main" data-act="copy">複製進度文字</button></div><p class="score" id="cp"></p>
    ${h.length ? `<h3>常錯的字</h3>${wtable(h)}` : ""}
    <h3>最近 7 天學的字（${w.length} 個，上課抽考用）</h3>${w.length ? `<label><input type="checkbox" id="hid"> 蓋住中文</label><div id="wk">${wtable(w)}</div>` : "<p>還沒有。</p>"}
    <h3>備份</h3><p class="how">換手機或清除瀏覽器資料前，先複製備份碼存起來。</p><textarea id="bk" aria-label="備份碼" placeholder="要還原時，把備份碼貼在這裡"></textarea><div class="row"><button class="btn" data-act="backup">產生並複製備份碼</button><button class="btn" data-act="restore">用這個備份碼還原</button></div><p class="score" id="bm" aria-live="polite"></p>`;
}
const backup = () => "E1:" + W.map(w => S.w[w[0]] ? S.w[w[0]][0] : "-").join("") + ":" + [S.vg, S.d, S.r, S.n].join(",");
function restore(t){
  const m = t.trim().match(/^E1:([-0-6]+):(\d+),(\d+),(\d+),(\d+)$/); if (!m || m[1].length > W.length) return false;
  S.w = {}; [...m[1]].forEach((ch, i) => { if (ch === "-") return; const b = +ch; S.w[W[i][0]] = [b, b >= 1 && b < KNOWN ? today() + i % (GAP[b] + 1) : 0, 0, b >= 1 && b < KNOWN ? 1 : 0]; });
  S.vg = +m[2]; S.d = +m[3]; S.r = +m[4]; S.n = [5, 8, 10, 12, 15].includes(+m[5]) ? +m[5] : 10; save(); return true;
}
async function copy(t, where){ try { await navigator.clipboard.writeText(t); $(where).textContent = "已複製，可以貼到 LINE。"; } catch (e) { $("bk").value = t; $("bk").select(); $(where).textContent = "無法自動複製，內容已放在下面的「備份」框，請手動複製。"; } }

/* ---------- 分頁與事件 ---------- */
let tab = 0;
const TABS = [["今天", today_], ["單字本", book], ["動詞", () => verbs()], ["聽力", listen], ["短文", () => read()], ["快篩", screen_], ["進度", progress_]];
const tabs = () => { $("tabs").innerHTML = TABS.map((t, i) => `<button role="tab" aria-selected="${i === tab}" data-t="${i}">${t[0]}</button>`).join(""); };
const open_ = i => { document.body.classList.remove('doing'); tab = i; tabs(); hush(); run = null; TABS[i][1](); scrollTo(0, 0); };
$("tabs").addEventListener("click", e => { const b = e.target.closest("[data-t]"); if (b) open_(+b.dataset.t); });
const ACT = {today:today_, screen:screen_, review, learn, verbs:() => verbs(), listen, read:() => read(), rq:readQuiz,
  replay:() => run && say(run.cur.say), next:() => { if (run && run.locked) { run.pos++; ask(); } },
  nextcard:() => { if (++cards.p < cards.L.length) card(); else learnQuiz(); }, prevcard:() => { cards.p--; card(); },
  vq:b => verbQuiz(CH[+b.dataset.n].ks, "past", +b.dataset.n), vpp:b => verbQuiz(CH[+b.dataset.n].ks, "pp", +b.dataset.n), vshow:b => verbs(+b.dataset.n), vmix:() => verbQuiz(shuffle(V.map((_, k) => k)).slice(0, 15), "past", null),
  copy:() => copy(report(), "cp"), backup:() => { $("bk").value = backup(); copy(backup(), "bm"); },
  restore:() => { if (!confirm("還原會蓋掉現在的進度，確定嗎？")) return; const ok = restore($("bk").value); if (ok) progress_(); $("bm").textContent = ok ? "已還原。" : "備份碼不對，進度沒有改變。"; }};
$("stage").addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return;
  if (b.dataset.o !== undefined) answer(+b.dataset.o);
  else if (b.dataset.say) say(b.dataset.say);
  else if (b.dataset.g) { const g = look(b.dataset.g); say(b.dataset.g); $("gl").innerHTML = g ? `<b class="en">${esc(b.dataset.g)}</b>　${esc(g[1])}` : `<b class="en">${esc(b.dataset.g)}</b>　（人名或地名）`; }
  else if (b.dataset.act) { ACT[b.dataset.act](b); if (!["replay", "copy", "backup", "restore"].includes(b.dataset.act)) scrollTo(0, 0); }
});
$("stage").addEventListener("change", e => {
  if (e.target.id === "vsel") verbs(+e.target.value); if (e.target.id === "show") { show = +e.target.value; rows(); }
  if (e.target.id === "nset") { S.n = +e.target.value; save(); } if (e.target.id === "hid") $("wk").classList.toggle("hide", e.target.checked);
});
$("stage").addEventListener("input", e => { if (e.target.id === "find") { find = e.target.value; rows(); } });
today_();
}
