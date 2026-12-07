/* Push-Mitteilungen (OneSignal) für alle Apps unter /apps/.
   Einbinden mit <script src="../push.js"></script> (bzw. "push.js" auf der Startseite). */
(function(){
  var APP_ID = '78c1b385-afae-48b2-8858-23640672f9dc';
  window.PUSH_THEMEN = [
    ['alle', '📣 Mitteilungen an alle', true],
    ['pikett', '🚨 Wochenendpikett-Erinnerung', true],
    ['absenz', '✅ Meine Absenz wurde visiert', true],
    ['tagesprogramm', '📋 Tagesprogramm geändert', false],
    ['werkstatt', '🔧 Werkstatt: neue Mängelmeldung', false]
  ];
  var s = document.createElement('script');
  s.src = 'https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.page.js'; s.defer = true;
  document.head.appendChild(s);
  window.OneSignalDeferred = window.OneSignalDeferred || [];
  OneSignalDeferred.push(async function(OneSignal){
    await OneSignal.init({
      appId: APP_ID,
      serviceWorkerPath: '/apps/OneSignalSDKWorker.js',
      serviceWorkerParam: { scope: '/apps/' },
      notifyButton: { enable: false },
      allowLocalhostAsSecureOrigin: true
    });
  });
  // Hilfsfunktionen für die Einstellungsseite
  window.Push = {
    ready: function(){ return new Promise(function(r){ OneSignalDeferred.push(function(OS){ r(OS); }); }); },
    status: async function(){ var OS = await Push.ready(); return { erlaubt: OS.Notifications.permission, aktiv: OS.User.PushSubscription.optedIn, tags: await OS.User.getTags() }; },
    einschalten: async function(name, themen){
      var OS = await Push.ready();
      await OS.Notifications.requestPermission();
      if (!OS.Notifications.permission) return false;
      await OS.User.PushSubscription.optIn();
      var id = String(name || '').trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,'.').replace(/^\.|\.$/g,'');
      if (id) await OS.login(id);
      var t = { name: String(name||'').trim() }; PUSH_THEMEN.forEach(function(x){ t[x[0]] = themen.indexOf(x[0]) >= 0 ? '1' : '0'; });
      OS.User.addTags(t);
      return true;
    },
    ausschalten: async function(){ var OS = await Push.ready(); await OS.User.PushSubscription.optOut(); }
  };
})();
