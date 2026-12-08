/* Money Center outside Claude: sign-in + cloud storage (Firebase) behind the same small API the app already uses. */
(function(){
  'use strict';
  var cfg = window.MC_FIREBASE, AR = false; try{ AR = localStorage.getItem('mc.lang')==='ar'; }catch(e){}
  var T = function(en, ar){ return AR ? ar : en; };
  var host = document.createElement('div'); host.id='authHost'; document.body.appendChild(host);
  var css = document.createElement('style');
  css.textContent = '.auth{position:fixed;inset:0;z-index:130;display:grid;align-content:center;justify-items:center;padding:24px;overflow:auto;color:var(--ink);background:radial-gradient(70% 38% at 0% 0%,color-mix(in srgb,var(--hero-2) 60%,transparent),transparent 72%),radial-gradient(60% 34% at 105% 30%,color-mix(in srgb,var(--mint) 45%,transparent),transparent 70%),radial-gradient(70% 40% at 50% 110%,color-mix(in srgb,var(--violet) 48%,transparent),transparent 72%),var(--bg)}'
    + '.auth form{width:min(360px,100%);display:grid;gap:12px;background:var(--glass);-webkit-backdrop-filter:blur(24px);backdrop-filter:blur(24px);border:1px solid var(--glass-b);border-radius:28px;padding:24px 20px;box-shadow:inset 0 1px 0 var(--glass-hi)}'
    + '.auth .logo{width:64px;height:64px;border-radius:20px;justify-self:center}.auth h1{font-size:1.4rem;text-align:center}.auth p{margin:0;text-align:center;color:var(--muted);font-size:.88rem}'
    + '.auth .lnk{border:0;background:none;color:var(--tone);font-weight:600;padding:8px;font-size:.88rem}';
  document.head.appendChild(css);
  function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];}); }
  function screen(inner){ host.innerHTML = '<div class="auth" data-notr><form id="authForm" novalidate><svg class="logo" aria-hidden="true"><use href="#logo"/></svg><h1>Money Center</h1>'+inner+'</form></div>'; }
  if(!cfg || !window.firebase){
    screen('<p>'+T('This copy is not connected to its cloud storage yet.','هذه النسخة غير مربوطة بالتخزين السحابي بعد.')+'</p>');
    window.claude = { use: function(){ return new Promise(function(){}); } }; return;
  }
  firebase.initializeApp(cfg);
  var auth = firebase.auth(), fs = firebase.firestore(), user = null, mode = 'in', readyRes, ready = new Promise(function(r){ readyRes = r; });
  /* stay signed in on this device until the person signs out; the passcode lock guards day-to-day opening */
  try{ auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL).catch(function(){}); }catch(e){}
  try{ fs.settings({ ignoreUndefinedProperties:true }); }catch(e){}
  try{ fs.enablePersistence({ synchronizeTabs:true }).catch(function(){}); }catch(e){}
  var MSG = { 'auth/invalid-credential':['Wrong email or password.','البريد أو كلمة المرور غير صحيحة.'], 'auth/wrong-password':['Wrong email or password.','البريد أو كلمة المرور غير صحيحة.'], 'auth/user-not-found':['No account with this email.','لا يوجد حساب بهذا البريد.'],
    'auth/email-already-in-use':['This email already has an account. Sign in instead.','هذا البريد له حساب. سجّل الدخول.'], 'auth/weak-password':['Use at least 6 characters.','استخدم 6 أحرف على الأقل.'], 'auth/invalid-email':['Check the email address.','تحقق من البريد الإلكتروني.'],
    'auth/network-request-failed':['No internet. Try again.','لا يوجد اتصال. حاول مجدداً.'], 'auth/too-many-requests':['Too many tries. Wait a little and try again.','محاولات كثيرة. انتظر قليلاً.'] };
  function drawLogin(note, bad){
    var up = mode==='up';
    screen('<p>'+(up?T('Create your account. Your money data is saved under it.','أنشئ حسابك. تُحفظ بياناتك المالية تحته.'):T('Sign in to see your money.','سجّل الدخول لرؤية أموالك.'))+'</p>'
      + '<label class="field"><span>'+T('Email','البريد الإلكتروني')+'</span><input class="input" id="au-email" type="email" autocomplete="username" inputmode="email" autocapitalize="none"></label>'
      + '<label class="field"><span>'+T('Password','كلمة المرور')+'</span><input class="input" id="au-pass" type="password" autocomplete="'+(up?'new-password':'current-password')+'"></label>'
      + (note?'<div class="'+(bad?'err':'small muted')+'" style="text-align:center">'+esc(note)+'</div>':'')
      + '<button class="btn block" type="submit" id="au-go">'+(up?T('Create account','إنشاء حساب'):T('Sign in','تسجيل الدخول'))+'</button>'
      + '<button class="lnk" type="button" id="au-swap">'+(up?T('I already have an account','لدي حساب'):T('Create a new account','إنشاء حساب جديد'))+'</button>'
      + (up?'':'<button class="lnk" type="button" id="au-reset">'+T('Forgot password?','نسيت كلمة المرور؟')+'</button>'));
    var f = document.getElementById('authForm'), em = function(){ return document.getElementById('au-email').value.trim(); };
    function fail(e){ var m = MSG[e && e.code]; drawLogin(m ? T(m[0],m[1]) : T('Could not sign in. Try again.','تعذّر الدخول. حاول مجدداً.'), true); document.getElementById('au-email').value = em.last||''; }
    f.addEventListener('submit', function(ev){ ev.preventDefault(); var e = em(), p = document.getElementById('au-pass').value; em.last = e; if(!e||!p) return;
      document.getElementById('au-go').disabled = true;
      (up ? auth.createUserWithEmailAndPassword(e,p) : auth.signInWithEmailAndPassword(e,p)).catch(fail); });
    document.getElementById('au-swap').addEventListener('click', function(){ mode = up?'in':'up'; drawLogin(); });
    var r = document.getElementById('au-reset'); if(r) r.addEventListener('click', function(){ var e = em(); if(!e){ drawLogin(T('Type your email first, then tap Forgot password.','اكتب بريدك أولاً ثم اضغط نسيت كلمة المرور.'), true); return; }
      auth.sendPasswordResetEmail(e).then(function(){ drawLogin(T('We sent a reset link to your email.','أرسلنا رابط إعادة الضبط إلى بريدك.')); }).catch(fail); });
  }
  var first = true;
  auth.onAuthStateChanged(function(u){
    if(u){ user = u; host.innerHTML = ''; if(first){ first=false; readyRes(); } else location.reload(); }
    else if(user){ location.reload(); }
    else { first = true; drawLogin(); }
  });
  var base = function(){ return fs.collection('users').doc(user.uid); };
  var ref = function(path){ var a = path.split('/'); return base().collection(a[0]).doc(a[1]); };
  var snap = function(d){ return { exists: d.exists, id: d.id, data: function(){ return d.data(); } }; };
  var db = {
    doc: function(p){ return { set: function(b){ return ref(p).set(b); }, delete: function(){ return ref(p).delete(); }, get: function(){ return ref(p).get().then(snap); }, onSnapshot: function(f,e){ return ref(p).onSnapshot(function(d){ f(snap(d)); }, e); } }; },
    collection: function(c){ return { onSnapshot: function(f,e){ return base().collection(c).onSnapshot(function(s){ f({ docs: s.docs.map(snap) }); }, e); }, get: function(){ return base().collection(c).get().then(function(s){ return { docs: s.docs.map(snap) }; }); } }; }
  };
  var downloads = { save: function(o){ var data = o.data, blob = data instanceof Blob ? data : new Blob([data], { type: /\.csv$/i.test(o.filename)?'text/csv':'application/json' });
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = o.filename; document.body.appendChild(a); a.click(); setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 4000); return Promise.resolve(); } };
  /* photos: shrunk and kept in the database next to the entries */
  var cache = {}, PIX = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
  function load(id){ if(cache[id]!==undefined) return; cache[id] = null;
    ref('blobs/'+id).get().then(function(d){ if(!d.exists) return; cache[id] = d.data().data; document.querySelectorAll('img,a').forEach(function(el){ var k = el.tagName==='IMG'?'src':'href'; if((el.getAttribute(k)||'').slice(-id.length-1)==='#'+id) el.setAttribute(k, cache[id]); }); }).catch(function(){ delete cache[id]; }); }
  window.MCBlob = { url: function(id){ if(cache[id]) return cache[id]; if(user) load(id); return PIX+'#'+id; } };
  function shrink(blob){ return new Promise(function(res, rej){ var img = new Image(), u = URL.createObjectURL(blob);
    img.onload = function(){ var m = 1280, k = Math.min(1, m/Math.max(img.width,img.height)), c = document.createElement('canvas'); c.width = Math.round(img.width*k); c.height = Math.round(img.height*k); c.getContext('2d').drawImage(img,0,0,c.width,c.height); URL.revokeObjectURL(u); res(c.toDataURL('image/jpeg', .72)); };
    img.onerror = function(){ URL.revokeObjectURL(u); rej(new Error('image')); }; img.src = u; }); }
  function asData(blob){ return new Promise(function(res, rej){ var r = new FileReader(); r.onload = function(){ res(r.result); }; r.onerror = rej; r.readAsDataURL(blob); }); }
  var assets = {
    upload: function(blob){ var isImg = /^image\//.test(blob.type||'image/jpeg');
      return (isImg ? shrink(blob) : asData(blob)).then(function(data){ if(data.length > 900000){ var e = new Error(T('This file is too big. Keep files under about 600 KB.','الملف كبير جداً. استخدم ملفات أقل من 600 كيلوبايت تقريباً.')); e.code = 'too_large'; throw e; }
        var id = (Date.now().toString(36)+Math.random().toString(36).slice(2,12)); cache[id] = data;
        return ref('blobs/'+id).set({ data: data, type: blob.type||'image/jpeg', at: new Date().toISOString() }).then(function(){ return { id: id, url: data, sizeBytes: data.length, contentType: blob.type }; }); }); },
    delete: function(id){ delete cache[id]; return ref('blobs/'+id).delete(); },
    list: function(){ return Promise.resolve({ assets: [], usage: {} }); }
  };
  window.MCAuth = { email: function(){ return user ? user.email : ''; }, signOut: function(){ return auth.signOut(); } };
  window.claude = { use: function(n){ return ready.then(function(){ return n==='db'?db : n==='downloads'?downloads : n==='assets'?assets : null; }); } };
  if('serviceWorker' in navigator) window.addEventListener('load', function(){ navigator.serviceWorker.register('sw.js').catch(function(){}); });
})();
