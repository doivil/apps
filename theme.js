/* Zeitlich begrenzter Festtags-Look: Christbaumkugeln am Warnband + Schnee (Variante A).
   Endet automatisch. Abschalten für eine Ansicht: ?normal an die Adresse hängen. */
(function(){
  var BIS = new Date(2026, 11, 27, 0, 0, 0);          // endet am So 27.12.2026 (letzter Tag 26.12.)
  if (new Date() >= BIS || /[?&]normal\b/.test(location.search)) return;

  function svg(s){ return 'url("data:image/svg+xml,' + encodeURIComponent(s) + '")'; }
  var cap = svg('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 30" preserveAspectRatio="none"><path d="M0 12C10 2 30 0 50 4s40-4 60 0 50-6 90 6v4c-6 0-8 4-10 10-2 6-8 6-9 0s-4-8-12-8-18 2-22 8-10 6-12 0-14-6-30-4-14 12-20 12-6-10-14-10-20 2-26 6-8 8-12 2-8-10-13-10z" fill="#fff"/><path d="M0 12C10 2 30 0 50 4s40-4 60 0 50-6 90 6" fill="none" stroke="#dfe9f2" stroke-width="2"/></svg>');

  var css =
  'header{position:relative;padding-top:calc(84px + env(safe-area-inset-top,0px))!important;padding-bottom:30px!important}' +
  'header::after{content:"";position:absolute;left:0;right:0;bottom:-1px;height:22px;background:' + cap + ' center/100% 100% no-repeat;pointer-events:none}' +
  '.tile{overflow:visible}.lgroup,.xcap{position:relative}.xcap{height:0;z-index:5}' +
  ':is(.tile,.lgroup,.xcap)::before{content:"";position:absolute;left:-4px;right:-4px;top:-12px;height:26px;background:' + cap + ' center/100% 100% no-repeat;z-index:2;pointer-events:none;filter:drop-shadow(0 2px 1px rgba(0,0,0,.12))}' +
  'html.xp body{background-image:linear-gradient(rgba(255,255,255,0) 70%,#fff 100%);background-attachment:fixed}' +
  'html.xp main::after{content:"";position:fixed;left:0;right:0;bottom:0;height:40px;background:#fff;border-radius:60% 60% 0 0/100% 100% 0 0;box-shadow:0 -4px 10px rgba(255,255,255,.8);z-index:1;pointer-events:none}' +
  '.xflakes{position:fixed;inset:0;pointer-events:none;z-index:50;overflow:hidden}' +
  '.xflakes i{position:absolute;top:-20px;color:#fff;text-shadow:0 0 3px rgba(80,110,140,.6);font-style:normal;animation:xfall linear infinite}' +
  '@keyframes xfall{to{transform:translateY(110vh) rotate(200deg)}}' +
  '.kugeln{position:fixed;top:calc(18px + env(safe-area-inset-top,0px));left:0;right:0;height:90px;pointer-events:none;z-index:59}' +
  '.kugeln .h{position:absolute;top:0;transform-origin:50% 0;animation:xsw 4s ease-in-out infinite alternate}' +
  '.kugeln .h::before{content:"";position:absolute;left:50%;top:0;width:1.5px;height:var(--l);background:#1b1b1b;opacity:.7}' +
  '.kugeln svg{position:absolute;top:var(--l);left:50%;transform:translateX(-50%);overflow:visible}' +
  '@keyframes xsw{from{transform:rotate(-4deg)}to{transform:rotate(4deg)}}' +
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
    var W = document.documentElement.clientWidth, n = Math.max(6, Math.round(W/70)), h = '';
    var sz = W < 500 ? 22 : 26;
    for (var i = 0; i < n; i++){
      var it = items[i % items.length], x = (i + .5) * W / n + (i % 2 ? 6 : -6), l = [10,24,16,30,12,22][i % 6];
      var s = it === 's' ? star(sz) : it === 'c' ? cane(sz) : ball(it.slice(2), sz);
      h += '<div class="h" style="left:'+x+'px;--l:'+l+'px;animation-delay:'+(-(i*0.7)%4)+'s">'+s+'</div>';
    }
    k.innerHTML = h;
  }

  function init(){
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
