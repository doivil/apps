/* Zeitlich begrenzter Festtags-Look: Christbaumkugeln am Warnband + Schnee (Variante A).
   Endet automatisch. Abschalten für eine Ansicht: ?normal an die Adresse hängen. */
(function(){
  var BIS = new Date(2026, 11, 27, 0, 0, 0);          // endet am So 27.12.2026 (letzter Tag 26.12.)
  var FEST = (location.search.match(/[?&]fest=(\w+)/) || [])[1];
  if (FEST !== 'xmas' && (FEST || new Date() >= BIS || /[?&]normal\b/.test(location.search))) return;

  function svg(s){ return 'url("data:image/svg+xml,' + encodeURIComponent(s) + '")'; }
  var cap = svg('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 30" preserveAspectRatio="none"><path d="M0 12C10 2 30 0 50 4s40-4 60 0 50-6 90 6v4c-6 0-8 4-10 10-2 6-8 6-9 0s-4-8-12-8-18 2-22 8-10 6-12 0-14-6-30-4-14 12-20 12-6-10-14-10-20 2-26 6-8 8-12 2-8-10-13-10z" fill="#fff"/><path d="M0 12C10 2 30 0 50 4s40-4 60 0 50-6 90 6" fill="none" stroke="#dfe9f2" stroke-width="2"/></svg>');

  var css =
  'header{position:relative;padding-top:calc(92px + env(safe-area-inset-top,0px))!important;padding-bottom:30px!important}' +
  'header::after{content:"";position:absolute;left:0;right:0;bottom:-1px;height:22px;background:' + cap + ' center/100% 100% no-repeat;pointer-events:none}' +
  '.tile{overflow:visible}.lgroup,.xcap{position:relative}.xcap{height:0;z-index:5}' +
  '.tiles .tile{background-image:linear-gradient(90deg,transparent calc(100% - 26px),rgba(255,255,255,.88) calc(100% - 26px),rgba(255,255,255,.88) calc(100% - 14px),transparent calc(100% - 14px)),linear-gradient(transparent 34px,rgba(255,255,255,.88) 34px,rgba(255,255,255,.88) 48px,transparent 48px)!important}' +
  '.tiles .tile .ic,.tiles .tile>div{position:relative;z-index:2}.tiles .tile::after{display:none!important}.tiles .tile .bow{position:absolute;right:2px;top:20px;font-size:34px;z-index:4;pointer-events:none;filter:drop-shadow(0 2px 1px rgba(0,0,0,.25))}' +
  '.editing .tile .bow{display:none}' +
  ':is(.tile,.lgroup,.xcap)::before{content:"";position:absolute;left:-4px;right:-4px;top:-12px;height:26px;background:' + cap + ' center/100% 100% no-repeat;z-index:2;pointer-events:none;filter:drop-shadow(0 2px 1px rgba(0,0,0,.12))}' +
  'html.xp body{background-image:linear-gradient(rgba(255,255,255,0) 70%,#fff 100%);background-attachment:fixed}' +
  'html.xp main::after{content:"";position:fixed;left:0;right:0;bottom:0;height:40px;background:#fff;border-radius:60% 60% 0 0/100% 100% 0 0;box-shadow:0 -4px 10px rgba(255,255,255,.8);z-index:1;pointer-events:none}' +
  '.xflakes{position:fixed;inset:0;pointer-events:none;z-index:50;overflow:hidden}' +
  '.xflakes i{position:absolute;top:-20px;color:#fff;text-shadow:0 0 3px rgba(80,110,140,.6);font-style:normal;animation:xfall linear infinite}' +
  '@keyframes xfall{to{transform:translateY(110vh) rotate(200deg)}}' +
  '.kugeln{position:fixed;top:calc(18px + env(safe-area-inset-top,0px));left:0;right:0;height:100px;pointer-events:none;z-index:59}' +
  '.kugeln .h{position:absolute;top:0;transform-origin:50% 0;animation:xsw 4s ease-in-out infinite alternate}' +
  '.kugeln .h::before{content:"";position:absolute;left:50%;top:0;width:1.5px;height:var(--l);background:#1b1b1b;opacity:.7}' +
  '.kugeln svg{position:absolute;top:var(--l);left:50%;transform:translateX(-50%);overflow:visible}' +
  '@keyframes xsw{from{transform:rotate(-4deg)}to{transform:rotate(4deg)}}' +
'.xfest{display:block;position:relative;z-index:0;pointer-events:none;width:100%;max-width:min(100%,400px);text-align:center;margin:0 0 4px;font:700 clamp(38px,10.5vw,58px)/1.05 "Mountains of Christmas","Berkshire Swash",cursive;color:#b3001b;letter-spacing:.02em;text-shadow:0 2px 0 #fff,0 0 14px rgba(255,255,255,.8),0 4px 10px rgba(120,0,20,.35);white-space:nowrap}' +
  'header .in{position:relative;z-index:1}' +
'.sleigh{position:fixed;top:calc(40px + env(safe-area-inset-top,0px));left:0;z-index:61;pointer-events:none;width:230px;filter:drop-shadow(0 3px 3px rgba(0,0,0,.25));animation:sfly 22s linear infinite;animation-delay:-4s}' +
  '@keyframes sfly{0%{transform:translate(-260px,40px)}45%{transform:translate(calc(100vw + 20px),0)}100%{transform:translate(calc(100vw + 20px),0)}}' +
  '.sleigh .bob{animation:sbob 1.2s ease-in-out infinite alternate}@keyframes sbob{to{transform:translateY(5px)}}' +
  '.sleigh .glit{animation:sglit .5s steps(2) infinite}@keyframes sglit{50%{opacity:.2}}' +
  'html.xp .xtree{position:fixed;left:50%;bottom:28px;transform:translateX(-50%);height:min(74vh,700px);width:auto;z-index:0;pointer-events:none;filter:drop-shadow(0 0 18px rgba(255,214,110,.45))}' +
  'html.xp main{position:relative;z-index:1}html.xp .xtree .lt{animation:sglit 1.4s steps(2) infinite}' +
  '@media (prefers-reduced-motion:reduce){.sleigh{display:none}}' +
  '@media (prefers-reduced-motion:reduce){.xflakes{display:none}.kugeln .h{animation:none}}' +
  '.xbadge{position:fixed;right:10px;bottom:calc(10px + env(safe-area-inset-bottom,0px));z-index:70;background:#1b1b1b;color:#f2c200;font:700 11px "IBM Plex Sans",system-ui,sans-serif;padding:5px 10px;border-radius:999px;text-decoration:none;opacity:.9}';

  var st = document.createElement('style'); st.textContent = css;
  document.head.appendChild(st);

  function ball(c, s){ return '<svg width="'+s+'" height="'+(s+6)+'" viewBox="0 0 30 36"><rect x="11" y="0" width="8" height="6" rx="1" fill="#c9a227"/><circle cx="15" cy="20" r="14" fill="'+c+'"/><path d="M3 18q12 6 24 0" stroke="#fff" stroke-opacity=".55" stroke-width="2" fill="none"/><ellipse cx="10" cy="14" rx="4" ry="3" fill="#fff" opacity=".55"/></svg>'; }
  function star(s){ return '<svg width="'+s+'" height="'+s+'" viewBox="0 0 30 30"><path d="M15 1l4 9 10 1-7.5 7 2 10-8.5-5-8.5 5 2-10L1 11l10-1z" fill="#f2c200" stroke="#1b1b1b" stroke-width="1.5"/></svg>'; }
  function cane(s){ var p='M5 42V12a5 5 0 0 1 10 0v3'; return '<svg width="'+(s*.6)+'" height="'+(s*1.3)+'" viewBox="0 0 20 44"><path d="'+p+'" stroke="#1b1b1b" stroke-width="8.5" fill="none" stroke-linecap="round"/><path d="'+p+'" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"/><path d="'+p+'" stroke="#d0021b" stroke-width="6" fill="none" stroke-linecap="round" stroke-dasharray="4 4"/></svg>'; }

  function kugeln(){
    var k = document.querySelector('.kugeln');
    if (!k){ k = document.createElement('div'); k.className = 'kugeln'; document.body.appendChild(k); }
    var items = ['b:#d0021b','s','b:#1f6b3a','c','b:#c9a227','b:#d0021b','s','b:#1e6fd9','c','b:#1f6b3a','b:#d0021b','s','b:#c9a227','c','b:#1e6fd9','b:#d0021b'];
    var W = document.documentElement.clientWidth, n = Math.max(10, Math.round(W/36)), h = '';
    var sz = W < 500 ? 20 : 24;
    // Girlande (Lametta) unter dem Band
    var gw = '';for (var q = 0; q < Math.ceil(W/80); q++) gw += 'Q' + (q*80+40) + ' 22 ' + (q*80+80) + ' 2 ';
    h += '<svg class="girl" width="'+W+'" height="30" viewBox="0 0 '+W+' 30" style="position:absolute;left:0;top:0"><path d="M0 2 '+gw+'" stroke="#1f6b3a" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M0 2 '+gw+'" stroke="#c9a227" stroke-width="2" stroke-dasharray="2 5" fill="none"/></svg>';
    for (var i = 0; i < n; i++){
      var it = items[i % items.length], x = (i + .5) * W / n + (i % 2 ? 4 : -4), l = [8,30,16,44,12,26,20,38][i % 8];
      var gr = sz * ([1,.8,1.15,.9,1.25,.85][i % 6]);
      var s = it === 's' ? star(gr) : it === 'c' ? cane(gr) : ball(it.slice(2), gr);
      h += '<div class="h" style="left:'+x+'px;--l:'+l+'px;animation-delay:'+(-(i*0.7)%4)+'s">'+s+'</div>';
    }
    k.innerHTML = h;
  }

  function init(){
    // Schriftzug «Frohe Festtage» über dem Logo, hinter den Kugeln
    if (!document.getElementById('xfestfont')){ var lf = document.createElement('link'); lf.id = 'xfestfont'; lf.rel = 'stylesheet'; lf.href = 'https://fonts.googleapis.com/css2?family=Mountains+of+Christmas:wght@700&display=swap'; document.head.appendChild(lf); }
    var hdr = document.querySelector('header');
    if (hdr && !hdr.querySelector('.xfest')){ var fx = document.createElement('div'); fx.className = 'xfest'; fx.textContent = 'Frohe Festtage'; var ziel = hdr.querySelector('h1') || hdr.firstElementChild; if (ziel && ziel.parentNode) ziel.parentNode.insertBefore(fx, ziel); else hdr.insertBefore(fx, hdr.firstChild); }
    // Rentierschlitten fliegt oben vorbei (eigene, einfache Zeichnung)
    var deer = function(x){ return '<g transform="translate('+x+',0)"><path d="M6 30c2-8 10-12 22-12 6 0 10 2 12-2l6-8 3 2-4 9c2 2 2 6-1 8l-2 3-3-1 1-4c-6 2-14 2-20 1l-4 10-3-1 2-10c-4 0-7 3-9 5z" fill="#6b4226"/><path d="M42 8l-2-8M42 8l4-6M44 6l5-1M40 4l-5-2" stroke="#6b4226" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="47" cy="15" r="1.6" fill="#1b1b1b"/></g>'; };
    var sl = document.createElement('div'); sl.className = 'sleigh';
    sl.innerHTML = '<svg viewBox="0 0 230 60" width="230" height="60"><g class="bob">' +
      '<path d="M10 30 Q60 20 120 26" stroke="#c9a227" stroke-width="1.5" fill="none"/>' + deer(118) + deer(168) +
      '<path d="M8 22h60l-6 18H14z" fill="#d0021b" stroke="#7a0010" stroke-width="2"/><path d="M4 44h68" stroke="#c9a227" stroke-width="3" stroke-linecap="round"/><path d="M4 44q-4-4 2-8" stroke="#c9a227" stroke-width="3" fill="none"/>' +
      '<rect x="20" y="10" width="16" height="14" rx="2" fill="#1e6fd9"/><rect x="26" y="10" width="4" height="14" fill="#f2c200"/><rect x="38" y="6" width="14" height="18" rx="2" fill="#0a8a3e"/><rect x="43" y="6" width="4" height="18" fill="#fff"/>' +
      '<circle cx="60" cy="12" r="6" fill="#f0c9a0"/><path d="M53 10q7-12 14 0z" fill="#d0021b"/><circle cx="67" cy="9" r="2.2" fill="#fff"/><path d="M54 15q6 8 12 0" fill="#fff"/><rect x="54" y="18" width="12" height="8" rx="2" fill="#d0021b"/>' +
      '<g class="glit" fill="#fff6c8"><circle cx="2" cy="36" r="1.5"/><circle cx="-6" cy="30" r="1"/><circle cx="-12" cy="38" r="1.2"/></g></g></svg>';
    document.body.appendChild(sl);
    // Weihnachtsbaum unten hinter den Kacheln (nur Startseite)
    if (document.querySelector('.tiles')){
      var tr = document.createElement('div'); tr.innerHTML = '<img class="xtree" src="' + (location.pathname.replace(/[^/]*$/, '')) + 'xmas-baum.webp" alt="">';
      document.body.insertBefore(tr.firstChild, document.body.firstChild);
    }
    var bows = function(){ var ts = document.querySelectorAll('.tiles .tile'); for (var q = 0; q < ts.length; q++){ if (ts[q].querySelector('.bow')) continue; var b = document.createElement('span'); b.className = 'bow'; b.textContent = '🎀'; ts[q].appendChild(b); } };
    var tb = document.querySelector('.tiles'); if (tb){ bows(); new MutationObserver(bows).observe(tb, { childList: true }); }
    if (document.querySelector('.tiles')) document.documentElement.classList.add('xp');
    var g = document.getElementById('gantt');
    if (g && !document.querySelector('.xcap')){ var c = document.createElement('div'); c.className = 'xcap'; g.parentNode.insertBefore(c, g); }
    var f = document.createElement('div'); f.className = 'xflakes'; var h = '';
    for (var i = 0; i < 30; i++){
      var s = 8 + Math.random()*14;
      h += '<i style="left:'+(Math.random()*100)+'%;font-size:'+s+'px;opacity:'+(.5+Math.random()*.5)+';animation-duration:'+(8+Math.random()*10)+'s;animation-delay:-'+(Math.random()*18)+'s">'+(Math.random()<.5?'❄':'•')+'</i>';
    }
    f.innerHTML = h; document.body.appendChild(f);
    kugeln();
    var t; addEventListener('resize', function(){ clearTimeout(t); t = setTimeout(kugeln, 200); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();

/* Neujahr: Feuerwerk + Konfetti, 31.12.2026 00.01 bis 1.1.2027 23.59. Vorschau: ?fest=neujahr */
(function(){
  var VON = new Date(2026, 11, 31, 0, 1, 0), BIS = new Date(2027, 0, 2, 0, 0, 0), now = new Date();   // 31.12. 00.01 bis 1.1. 23.59
  var FEST = (location.search.match(/[?&]fest=(\w+)/) || [])[1];
  if (FEST !== 'neujahr' && (FEST || now < VON || now >= BIS || /[?&]normal\b/.test(location.search))) return;
  var css =
  ':root{--head-bg:#131a40!important;--head-fg:#fff!important;--head-muted:#c9d1ff!important}' +
  'header{position:relative;background:#131a40!important;box-shadow:0 0 0 100vmax #131a40!important;color:#fff;overflow:hidden}' +
  'header .in,header>*:not(.fw){position:relative;z-index:1}' +
  'header .sub,header h1:not(.logo){color:#fff!important}' +
  '.fw{position:absolute;inset:0;pointer-events:none;z-index:0;overflow:hidden}' +
  '.fw .st{position:absolute;width:2px;height:2px;border-radius:50%;background:#fff;animation:njtw 2.4s ease-in-out infinite}' +
  '@keyframes njtw{50%{opacity:.15}}' +
  '.fw .k{position:absolute;width:0;height:0}' +
  '.fw .k .rk{position:absolute;left:-1.5px;top:0;width:3px;height:16px;border-radius:2px;background:linear-gradient(#fff,rgba(255,255,255,0));animation:njrk var(--d) linear infinite;animation-delay:var(--dl)}' +
  '.fw .k svg{position:absolute;left:calc(var(--r) * -1);top:calc(var(--r) * -1);width:calc(var(--r) * 2);height:calc(var(--r) * 2);overflow:visible;animation:njbu var(--d) ease-out infinite;animation-delay:var(--dl);opacity:0}' +
  '@keyframes njrk{0%{transform:translateY(var(--dy));opacity:1}24%{transform:translateY(0);opacity:1}26%,100%{opacity:0}}' +
  '@keyframes njbu{0%,24%{transform:scale(.05);opacity:0}27%{opacity:1}70%{opacity:1}100%{transform:scale(1.1) translateY(8px);opacity:0}}' +
  '.njgreet{display:block;width:100%;margin-top:14px;text-align:center;line-height:1}' +
  '.njgreet span{display:inline-block;font:700 40px/1.05 "Barlow Condensed","IBM Plex Sans",sans-serif;letter-spacing:.02em;text-transform:uppercase;white-space:nowrap;background:linear-gradient(90deg,#f2c200 0%,#fff6c8 20%,#f2c200 40%,#ff8a00 60%,#f2c200 80%,#fff6c8 100%);background-size:200% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 0 8px rgba(242,194,0,.55));animation:njglow 3s linear infinite}' +
  '@keyframes njglow{to{background-position:-200% 0}}' +
  '.njkonf{position:fixed;inset:0;pointer-events:none;z-index:50;overflow:hidden}' +
  '.njkonf i{position:absolute;top:-16px;display:block;border-radius:1px;animation:njfall linear infinite}' +
  '.njkonf i b{display:block;width:100%;height:100%;background:inherit;border-radius:inherit;animation:njflip ease-in-out infinite alternate}' +
  '@keyframes njfall{0%{transform:translate(0,0) rotate(0)}25%{transform:translate(14px,27vh) rotate(90deg)}50%{transform:translate(-10px,54vh) rotate(180deg)}75%{transform:translate(12px,81vh) rotate(270deg)}100%{transform:translate(0,110vh) rotate(360deg)}}' +
  '@keyframes njflip{from{transform:rotateX(0)}to{transform:rotateX(180deg)}}' +
  '@media (prefers-reduced-motion:reduce){.njkonf{display:none}.fw *,.njgreet{animation:none!important}.fw .k svg{opacity:1;transform:none}.fw .k .rk{display:none}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  var COLS = ['#f2c200','#ff4f8b','#4fd1ff','#ffffff','#7cff6b','#ff8a00','#c58bff'];
  function burst(c){
    var s = '<svg viewBox="-50 -50 100 100">';
    for (var i = 0; i < 18; i++){ var a = i/18*Math.PI*2, x1 = Math.cos(a)*12, y1 = Math.sin(a)*12, x2 = Math.cos(a)*42, y2 = Math.sin(a)*42;
      s += '<line x1="'+x1.toFixed(1)+'" y1="'+y1.toFixed(1)+'" x2="'+x2.toFixed(1)+'" y2="'+y2.toFixed(1)+'" stroke="'+c+'" stroke-width="3.5" stroke-linecap="round"/><circle cx="'+(Math.cos(a)*47).toFixed(1)+'" cy="'+(Math.sin(a)*47).toFixed(1)+'" r="3" fill="'+c+'"/>'; }
    return s + '<circle r="6" fill="#fff"/></svg>';
  }
  function place(k, H){
    var W = k.parentNode.clientWidth || 360, r = 22 + Math.random()*34, y = 26 + Math.random()*Math.max(30, H - 70);
    k.style.left = (6 + Math.random()*88) + '%'; k.style.top = y + 'px';
    k.style.setProperty('--r', r + 'px'); k.style.setProperty('--dy', (H - y + 20) + 'px');
    k.querySelector('.b').innerHTML = burst(COLS[Math.random()*COLS.length|0]);
  }
  function init(){
    var hd = document.querySelector('header'); if (!hd) return;
    var fw = document.createElement('div'); fw.className = 'fw'; hd.insertBefore(fw, hd.firstChild);
    var H = hd.offsetHeight, h = '';
    for (var i = 0; i < 26; i++) h += '<i class="st" style="left:'+(Math.random()*100)+'%;top:'+(Math.random()*100)+'%;animation-delay:-'+(Math.random()*2.4).toFixed(2)+'s;opacity:'+(.4+Math.random()*.6).toFixed(2)+'"></i>';
    fw.innerHTML = h;
    var n = document.documentElement.clientWidth < 600 ? 5 : 9;
    for (var j = 0; j < n; j++){
      var k = document.createElement('div'); k.className = 'k';
      var d = (2.6 + Math.random()*1.6).toFixed(2);
      k.style.setProperty('--d', d + 's'); k.style.setProperty('--dl', (-Math.random()*d).toFixed(2) + 's');
      k.innerHTML = '<span class="rk"></span><span class="b"></span>';
      fw.appendChild(k); place(k, H);
      (function(k){ k.addEventListener('animationiteration', function(e){ if (e.target.tagName === 'svg') place(k, hd.offsetHeight); }, true); })(k);
    }
    var kf = document.createElement('div'); kf.className = 'njkonf'; var kh = '';
    var KC = ['#d0021b','#1e6fd9','#0a8a3e','#ff8a00','#ff4f8b','#f2c200','#c58bff','#4fd1ff'];
    for (var q = 0; q < 46; q++){
      var w = 6 + Math.random()*6, du = 7 + Math.random()*8;
      kh += '<i style="left:'+(Math.random()*100).toFixed(1)+'%;width:'+w.toFixed(1)+'px;height:'+(w*.5).toFixed(1)+'px;background:'+KC[Math.random()*KC.length|0]+';opacity:'+(.75+Math.random()*.25).toFixed(2)+';animation-duration:'+du.toFixed(1)+'s;animation-delay:-'+(Math.random()*du).toFixed(1)+'s"><b style="animation-duration:'+(.4+Math.random()*.7).toFixed(2)+'s"></b></i>';
    }
    kf.innerHTML = kh; document.body.appendChild(kf);
    var hin = document.querySelector('header .in');
    if (hin && document.querySelector('.tiles')){ var g = document.createElement('div'); g.className = 'njgreet'; g.innerHTML = '<span>E guets Neus 2027!</span>'; hin.appendChild(g);
      var sp = g.firstChild;
      var fit = function(){ sp.style.fontSize = '40px'; var w = g.clientWidth, x = sp.offsetWidth; if (w && x) sp.style.fontSize = Math.min(96, 40 * w / x * 0.97).toFixed(1) + 'px'; };
      fit(); addEventListener('resize', fit); if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit); }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();

/* Basler Fasnacht 2027: Mo 15.2. 03.00–24.00 Morgestraich (Laternen), danach bis Do 18.2. 04.00 Trommeln, Piccolos, Räppli.
   Vorschau: ?fest=morgestraich bzw. ?fest=fasnacht */
(function(){
  var MS = new Date(2027, 1, 15, 3, 0, 0), TAG2 = new Date(2027, 1, 16, 0, 0, 0), ENDE = new Date(2027, 1, 18, 4, 0, 0), now = new Date();
  var FEST = (location.search.match(/[?&]fest=(\w+)/) || [])[1], art;
  if (FEST === 'morgestraich' || FEST === 'fasnacht') art = FEST;
  else if (FEST || /[?&]normal\b/.test(location.search)) return;
  else if (now >= MS && now < TAG2) art = 'morgestraich';
  else if (now >= TAG2 && now < ENDE) art = 'fasnacht';
  else return;

  var css =
  ':root{--head-bg:#0b0b14!important;--head-fg:#fff!important;--head-muted:#d6d6e6!important}' +
  'header{position:relative;background:#0b0b14!important;box-shadow:0 0 0 100vmax #0b0b14!important;color:#fff;padding-top:calc(110px + env(safe-area-inset-top,0px))!important}' +
  'header .sub,header h1:not(.logo){color:#fff!important}' +
  '.fhang{position:absolute;top:calc(18px + env(safe-area-inset-top,0px));left:0;right:0;height:100px;pointer-events:none;z-index:59}' +
  '.fhang .h{position:absolute;top:0;transform-origin:50% 0;animation:fsw 3.6s ease-in-out infinite alternate}' +
  '.fhang .h::before{content:"";position:absolute;left:50%;top:0;width:1.5px;height:var(--l);background:#888;opacity:.8}' +
  '.fhang .h>svg{position:absolute;top:var(--l);left:50%;transform:translateX(-50%);overflow:visible}' +
  '@keyframes fsw{from{transform:rotate(-5deg)}to{transform:rotate(5deg)}}' +
  '.fhang.lat .h>svg{filter:drop-shadow(0 0 10px rgba(255,214,110,.9));animation:fflk 1.7s ease-in-out infinite}' +
  '@keyframes fflk{0%,100%{opacity:1}40%{opacity:.82}55%{opacity:.95}70%{opacity:.78}}' +
  '.fhang.tr .h.dr>svg{animation:fbeat .5s ease-in-out infinite alternate}' +
  '@keyframes fbeat{to{transform:translateX(-50%) translateY(3px) scale(1.04)}}' +
  '.fag{display:block;width:100%;text-align:center;margin-top:14px;line-height:1}' +
  '.fag span{display:inline-block;font:700 40px/1.05 "Barlow Condensed","IBM Plex Sans",sans-serif;text-transform:uppercase;letter-spacing:.02em;white-space:nowrap;color:#fff6c8;text-shadow:0 0 14px rgba(255,214,110,.8)}' +
  '.fraeppli{position:fixed;inset:0;pointer-events:none;z-index:50;overflow:hidden}' +
  '.fraeppli i{position:absolute;top:-10px;border-radius:50%;box-shadow:0 0 0 .5px rgba(0,0,0,.15);animation:ffall linear infinite}' +
  '@keyframes ffall{0%{transform:translate(0,0)}33%{transform:translate(8px,36vh)}66%{transform:translate(-8px,72vh)}100%{transform:translate(0,110vh)}}' +
  '@media (prefers-reduced-motion:reduce){.fhang *,.fraeppli i{animation:none!important}.fraeppli{display:none}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  function laterne(s, c){ return '<svg width="'+s+'" height="'+(s*1.3)+'" viewBox="0 0 40 52"><rect x="16" y="0" width="8" height="5" fill="#333"/><path d="M6 6h28l-3 40H9z" fill="'+c+'" stroke="#1b1b1b" stroke-width="2"/><path d="M12 14h16M11 24h18M10 34h20" stroke="#1b1b1b" stroke-opacity=".35" stroke-width="1.5"/><circle cx="20" cy="26" r="7" fill="#fff6c8" opacity=".85"/><rect x="8" y="46" width="24" height="5" fill="#333"/></svg>'; }
  function trommel(s){ return '<svg width="'+s+'" height="'+s+'" viewBox="0 0 60 60"><ellipse cx="30" cy="16" rx="24" ry="8" fill="#f5f0e1" stroke="#1b1b1b" stroke-width="2.5"/><path d="M6 16v26c0 4 11 8 24 8s24-4 24-8V16" fill="#d0021b" stroke="#1b1b1b" stroke-width="2.5"/><path d="M6 22l12 24M18 22l12 26M30 22l12 26M42 22l12 22M18 22L6 40M30 22L14 48M42 22L26 50M54 22L40 50" stroke="#fff" stroke-width="2"/><path d="M8 4l20 10M52 4L32 14" stroke="#c89b5c" stroke-width="4" stroke-linecap="round"/></svg>'; }
  function piccolo(s){ return '<svg width="'+(s*.35)+'" height="'+(s*1.4)+'" viewBox="0 0 14 56"><rect x="4" y="0" width="6" height="56" rx="3" fill="#1b1b1b"/><rect x="4" y="0" width="6" height="6" rx="2" fill="#c0c0c0"/><rect x="4" y="50" width="6" height="6" rx="2" fill="#c0c0c0"/><g fill="#c0c0c0"><circle cx="7" cy="14" r="1.6"/><circle cx="7" cy="22" r="1.6"/><circle cx="7" cy="28" r="1.6"/><circle cx="7" cy="34" r="1.6"/><circle cx="7" cy="40" r="1.6"/><circle cx="7" cy="46" r="1.6"/></g></svg>'; }

  function init(){
    var W = document.documentElement.clientWidth, n = Math.max(5, Math.round(W/80)), s = '', klein = W < 500;
    var LC = ['#ffd84d','#ff8a3c','#7fd3ff','#ff6b9a','#9cff8a'];
    for (var i = 0; i < n; i++){
      var l = [12,30,20,36,16][i%5], it, cls = '';
      if (art === 'morgestraich') it = laterne(klein ? 30 : 38, LC[i%5]);
      else if (i % 2 === 0){ it = trommel(klein ? 36 : 44); cls = ' dr'; } else it = piccolo(klein ? 36 : 44);
      s += '<div class="h'+cls+'" style="left:'+((i+.5)*W/n)+'px;--l:'+l+'px;animation-delay:-'+(i*0.7%3.6).toFixed(1)+'s">'+it+'</div>';
    }
    var d = document.createElement('div'); d.className = 'fhang ' + (art === 'morgestraich' ? 'lat' : 'tr'); d.innerHTML = s; document.body.appendChild(d);
    if (art === 'fasnacht'){
      var RC = ['#d0021b','#1e6fd9','#0a8a3e','#ff8a00','#ff4f8b','#f2c200','#7b2cbf','#ffffff'], r = '';
      for (var q = 0; q < 110; q++){ var sz = 4 + Math.random()*4, du = 6 + Math.random()*8;
        r += '<i style="left:'+(Math.random()*100).toFixed(1)+'%;width:'+sz.toFixed(1)+'px;height:'+sz.toFixed(1)+'px;background:'+RC[Math.random()*8|0]+';animation-duration:'+du.toFixed(1)+'s;animation-delay:-'+(Math.random()*du).toFixed(1)+'s"></i>'; }
      var rp = document.createElement('div'); rp.className = 'fraeppli'; rp.innerHTML = r; document.body.appendChild(rp);
    }
    var hin = document.querySelector('header .in');
    if (hin && document.querySelector('.tiles')){
      var g = document.createElement('div'); g.className = 'fag';
      g.innerHTML = '<span>' + (art === 'morgestraich' ? 'Morgestraich – vorwärts, marsch!' : 'Drey scheenschti Dääg!') + '</span>';
      hin.appendChild(g); var sp = g.firstChild;
      var fit = function(){ sp.style.fontSize = '40px'; var w = g.clientWidth, x = sp.offsetWidth; if (w && x) sp.style.fontSize = Math.min(80, 40 * w / x * 0.97).toFixed(1) + 'px'; };
      fit(); addEventListener('resize', fit); if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
