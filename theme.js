/* Zeitlich begrenzter Look «Vice Sunset» (Miami-Sonnenuntergang). Endet automatisch. */
(function(){
  var BIS = new Date(2026, 11, 7, 0, 0, 0);           // vorzeitig beendet am 7.12.2026
  if (new Date() >= BIS || /[?&]normal\b/.test(location.search)) return;
  var css = `
html.vice{--y:#ff3fa4;--head-bg:#ff7a59;--head-fg:#1a0b2e;--head-muted:#3a1340;--bg:#ffd9ec}
html.vice body{background:linear-gradient(180deg,#ffe3f1 0%,#f3d9ff 55%,#d9f4ff 100%) fixed !important}
html.vice body::after{background:repeating-linear-gradient(-45deg,#ff2d95 0 18px,#14e0ff 18px 36px) !important}
html.vice header{background:linear-gradient(100deg,#2a0b4d 0%,#9b1f8f 35%,#ff4f8b 62%,#ff9a3c 85%,#ffd36e 100%) !important;box-shadow:0 0 0 100vmax #2a0b4d !important;color:#fff}
html.vice{--fh:"Anton",Impact,sans-serif;--f-head:"Anton",Impact,sans-serif}
html.vice header h1{color:#fff !important;font-family:"Anton",Impact,sans-serif !important;font-weight:400 !important;font-style:italic;text-transform:uppercase;letter-spacing:.03em;font-size:38px !important;text-shadow:0 0 6px #ff3fa4,0 0 14px #ff3fa4,3px 3px 0 #2a0b4d}
html.vice .tile b,html.vice h2,html.vice .row.group .lab .t,html.vice .pikett .pp,html.vice .pikett b.k,html.vice .dcard .dh h3,html.vice .abshd,html.vice .edit,html.vice .gebhd{font-family:"Anton",Impact,sans-serif !important;font-weight:400 !important;letter-spacing:.04em;text-transform:uppercase}
html.vice .tile b{font-style:italic;font-size:21px !important}
html.vice .row.group .lab .t{font-style:italic;font-size:17px}
html.vice body,html.vice .legend,html.vice .chip,html.vice button,html.vice input{font-family:"Rubik",system-ui,sans-serif}
html.vice header .sub,html.vice #statusText,html.vice .status,html.vice .legend,html.vice .legend span{color:#fff !important;text-shadow:0 1px 2px rgba(0,0,0,.5)}
html.vice .tile{border-color:#ff2d95 !important;box-shadow:0 4px 0 #14e0ff,0 0 18px rgba(255,45,149,.35) !important}
html.vice .tile .ic{background:linear-gradient(135deg,#ff2d95,#ff9a3c) !important;border-color:#2a0b4d !important}
html.vice .tile.dunkel{background:linear-gradient(160deg,#2a0b4d,#5a1670) !important;color:#ffd36e !important}
html.vice .tile.dunkel .ic{background:linear-gradient(135deg,#14e0ff,#ff2d95) !important}
html.vice h2{color:#7a1268 !important}
html.vice .edit{border-color:#7a1268;color:#7a1268}
html.vice .card,html.vice .picker,html.vice .sbox input,html.vice .q{border-color:#ff2d95 !important}
html.vice .row.group .lab{background:linear-gradient(90deg,#2a0b4d,#7a1268) !important;color:#ffd36e !important}
html.vice .homebtn,html.vice .back{border-color:#ff2d95 !important}
html.vice .vicebadge{position:fixed;right:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px));z-index:70;font:700 11px/1 system-ui,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#fff;background:linear-gradient(90deg,#ff2d95,#ff9a3c);padding:6px 10px;border-radius:999px;box-shadow:0 0 12px rgba(255,45,149,.6);pointer-events:none}
`;
  var l = document.createElement('link'); l.rel='stylesheet'; l.href='https://fonts.googleapis.com/css2?family=Anton&family=Rubik:wght@400;500;600;700&display=swap'; document.head.appendChild(l);
  var s = document.createElement('style'); s.textContent = css; document.head.appendChild(s);
  document.documentElement.classList.add('vice');
  addEventListener('DOMContentLoaded', function(){ var b=document.createElement('div'); b.className='vicebadge'; b.textContent='🌴 Vice Week · bis 12.12.'; document.body.appendChild(b); });
})();
