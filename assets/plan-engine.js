/* 가지런 앱 일정 엔진 — 앱 index.html의 makePlan과 그 의존 함수를 그대로 옮김(자동 추출, 2026-12-14). 고치지 말고 앱에서 다시 추출할 것.
   GJ.planRun(store, todayISO) → {plan, prof, goal, survey, fz}  · store = {survey, prof, goal} 같은 앱 저장 값 */
(function(root){
const SRC=function(localStorage,window,document,navigator,__today){
const $=()=>({style:{},classList:{add(){},remove(){},toggle(){}},addEventListener(){},querySelector(){return null},querySelectorAll(){return []}}), go=()=>{}, BT=null, CAD_FB=null, EXTCAD=null, QUIET=false, S=null, summary=()=>{}, trkRep=(k,v)=>v, trkSaveFail=()=>{}, voiceClean=x=>x, rlogSync=()=>{}, GLOG=[], toast=()=>{}, MUS=new Proxy({},{get:()=>()=>{}}), MIC={}, MDB=null, VC=new Proxy({},{get:()=>()=>true}), VOPT={}, MUS_EXT=null;
const DEV = {
  geo:{ start(cb,err){ if(!navigator.geolocation)return null;
          return navigator.geolocation.watchPosition(cb,err,
            {enableHighAccuracy:true,maximumAge:0,timeout:20000}); },
        stop(id){ if(id!=null&&navigator.geolocation)navigator.geolocation.clearWatch(id); } },
  /* 걸음 센서 — 앱(설치본 3판부터)에서는 휴대폰 센서를 직접 읽는다. 화면의 센서(devicemotion)는 화면이 꺼지면 멈춰 케이던스가 '—'가 됐다.
     둘을 같이 켜면 걸음이 두 번 세어지므로 하나만 쓴다 */
  motion:{ _n:null,
           start(cb){ const N=window.GAJI_NATIVE; if(N&&N.motion&&N.shell>=3){ this._n=N.motion; return N.motion.start(cb); }
             if(!window.DeviceMotionEvent)return false;
             try{ if(typeof DeviceMotionEvent.requestPermission==='function')DeviceMotionEvent.requestPermission(); }catch(e){}
             window.addEventListener('devicemotion',cb); return true; },
           stop(cb){ if(this._n){ try{ this._n.stop(cb); }catch(e){} this._n=null; } window.removeEventListener('devicemotion',cb); } },
  /* 2초 안에 답이 없으면 기다리지 않는다 — 달리기 시작(startRun)이 이 답을 기다리는데, 휴대폰이 답하지 않으면 위치 기록이 영영 시작되지 않는다 */
  wake:{ async on(){ try{ return await Promise.race([navigator.wakeLock.request('screen'),new Promise(r=>setTimeout(()=>r(null),2000))]); }catch(e){ return null; } },
         off(l){ try{ l&&l.release(); }catch(e){} } },
  speak(text,force,critical){ if(!('speechSynthesis'in window))return;
    /* 괄호 속 전문용어는 화면용 — 소리로는 읽지 않는다 */
    text=String(text||'').replace(/\s*\([^)]*\)/g,'');
    text=voiceClean(text).replace(/\s{2,}/g,' ').trim();
    /* 조용히 모드 — 평범한 안내만 끈다. 심박 경고는 끌 수 없다 */
    if(typeof QUIET!=='undefined'&&QUIET&&!critical)return;
    /* 시작 전 '음성' 체크를 껐으면 평범한 안내는 내지 않는다 — 심박 경고(critical)는 예외 */
    if(typeof S!=='undefined'&&S&&S.running&&S.opts&&S.opts.voice===false&&!critical)return;
    if(typeof VC!=='undefined'&&!VC.gate(text,critical?3:force?2:1))return false;   /* 더 중요한 말에 밀려 못 나감 — 부른 쪽이 알고 다시 시도할 수 있게 */
    /* 앞 단어가 잘리던 문제 — 안드로이드는 소리 출력이 잠들어 있다가 말이 시작될 때 깨어나면서
       첫 0.2~0.4초를 먹는다(음악 볼륨 낮추기도 이때 걸린다). 그래서
       1) 달리는 동안 거의 들리지 않는 소리로 출력 경로를 깨워 둔다(VC.keepAlive)
       2) 말머리에 짧은 쉼표 구간을 둔다 — 잘려도 쉼이 잘린다
       3) 앞말을 끊고(cancel) 바로 말하면 끊김이 겹쳐 더 잘리므로 0.25초 뒤에 말한다 */
    try{ if(typeof VC!=='undefined')VC.keepAlive(true);
      const go=()=>{ const u=new SpeechSynthesisUtterance(text); u.lang='ko-KR'; u.rate=(typeof VOPT!=='undefined'&&VOPT.rate)||1.05;
        const ko=(speechSynthesis.getVoices()||[]).find(v=>/^ko/i.test(v.lang)); if(ko)u.voice=ko;
        try{ if(typeof MUS!=='undefined'){ MUS.duck(); u.onend=u.onerror=()=>{ setTimeout(()=>{ try{ if(!speechSynthesis.speaking&&!speechSynthesis.pending)MUS.unduck(); }catch(e){} },350); }; } }catch(e){}
        speechSynthesis.speak(u); };
      /* 말하는 중에 새 말이 오면 — 전엔 force면 무조건 앞말을 끊었다. 그래서 '1킬로미터 지났습…' 하다 끊기고 다음 말이 나와, 낱말만 들렸다(실제 기기 2026-11-18).
         이제 끊는 것은 위험 경고(force+critical)뿐이다. 나머지는 앞말이 끝난 뒤에 이어서 말한다. 5·4·3·2·1 숫자는 때를 놓치면 뜻이 없으므로, 말하는 중이면 건너뛴다(삐 소리는 그대로) */
      const busy=speechSynthesis.speaking||speechSynthesis.pending, now=Date.now();
      /* 안전장치 — 일부 안드로이드에서 말이 끝났는데도 '말하는 중'으로 남는 일이 있다. 앞말을 끊지 않게 바꾼 뒤로는 그러면 뒤 안내가 줄만 서고 영영 안 나온다.
         줄 선 말이 다 끝났을 시각(글자당 0.25초 + 여유 5초)을 넘겼는데도 말하는 중이면 막힌 것으로 보고 한 번 비운 뒤 말한다 */
      const stuck=busy&&this._spUntil&&now>this._spUntil+5000;
      const mark=()=>{ this._spUntil=Math.max(now,busy&&!stuck?(this._spUntil||now):now)+text.length*250+600; };
      if(stuck||(busy&&force&&critical)){ speechSynthesis.cancel(); mark(); setTimeout(go,250); }
      else if(busy&&/^\d{1,2}$/.test(text)){ return false; }
      else { mark(); go(); } }catch(e){} },
  /* 진동 문법 — 셋뿐이다. 뛰면서 다섯 가지를 구분할 수 없다.
       BZ.tick  툭        — 구간이 바뀌었다 · 1km
       BZ.off   툭툭툭    — 계획에서 벗어났다 (빠르든 느리든)
       BZ.stop  우웅×3    — 멈춰라
     아이폰 사파리는 진동 API를 지원하지 않는다. 안드로이드에서만 울린다. */
  buzz(p){ if(navigator.vibrate)try{navigator.vibrate(p);}catch(e){} },
  canBuzz(){ return !!navigator.vibrate; },
  store:{ get(k,d){ try{ return JSON.parse(localStorage.getItem('rc_'+k)) ?? d; }catch(e){ return d; } },
          /* 값이 실제로 달라졌을 때만 '바꿨다'고 알린다(__rcTouch) — 같은 값을 다시 쓰는 것은 바꾼 것이 아니다.
             예전엔 쓸 때마다 알려서, 동기화가 끝날 때마다 다시 쓰는 '지운 기록 목록'(값은 그대로)이 '바뀜'으로 찍혔고,
             v20.68에서 넣은 '바꾸면 1.5초 뒤 올리기'와 맞물려 앱을 켜 둔 동안 1.5초마다 동기화가 끝없이 돌았다(2026-11-15 시험에서 발견) */
          /* '바뀜' 알림을 쓰는 항목(__rcKeys = 동기화하는 설정)만 옛 값을 읽어 견준다 — 기록 전체(runs, 수 MB)는 쓸 때마다 옛 값을 통째로 읽어 견주고 있었다(쓰는 시간의 절반) */
          set(k,v){ let s, old=null; const need=!!window.__rcTouch&&(!window.__rcKeys||window.__rcKeys.has(k)); try{ s=(k==='runs'||k==='acts')&&typeof trkRep==='function'?JSON.stringify(v,trkRep):JSON.stringify(v); if(need)old=localStorage.getItem('rc_'+k); localStorage.setItem('rc_'+k,s); }catch(e){ if((k==='runs'||k==='acts')&&typeof trkSaveFail==='function')setTimeout(()=>trkSaveFail(k),0); return false; }   /* 기록을 못 썼으면 어디서 썼든 경로를 큰 저장소로 옮기고 다시 쓴다 */
            try{ if(need&&s!==old)window.__rcTouch(k,old,s); }catch(e){} return true; } },
  async hr(onBpm, known){
    if(!navigator.bluetooth) throw new Error(window.GAJI_NATIVE?'블루투스 준비 안 됨 → 앱을 완전히 닫고 다시 열기':'블루투스 미지원 → 크롬');
    // 중요 — 어메이핏 GTR 2e 등 상당수 워치는 표준 심박 서비스(0x180D)를
    // '가지고 있어도 광고(advertise)하지 않는다'. 그래서
    // filters:[{services:['heart_rate']}] 로는 선택창에 아예 뜨지 않는다.
    // 전체 기기를 띄우고, 고른 기기에서 심박 서비스를 직접 확인하는 방식으로 바꿨다.
    /* 선택창에는 심박 기기만 — 심박 서비스를 광고하는 기기 + 흔한 워치·심박계 이름.
       (어메이핏처럼 서비스를 광고하지 않는 워치는 이름으로 잡는다. 그래도 안 보이면 '전체 기기' 로 다시 연다) */
    let dev=known;
    if(!dev){
      const saved=(typeof BT!=='undefined'&&BT.name)?String(BT.name):'';
      const prefixes=['Amazfit','Zepp','Garmin','Polar','Wahoo','TICKR','COROS','Suunto','Galaxy','Watch','Mi ','Xiaomi','Redmi','Huawei','HUAWEI','HONOR','Fitbit','Coospo','COOSPO','Magene','XOSS','HRM','HR ','Scosche','Whoop','Forerunner','Venu','Fenix','fenix','Epix','Instinct','Enduro','vivo','Pace','PACE','Apex','APEX','Vertix','Race','Vertical','Peak','Vantage','Pacer','Grit','Ignite','Verity','OH1','GTR','GTS','T-Rex','Cheetah','Balance','Active','Bip','Band','Heart for Bluetooth','HeartCast',
        /* 가민 시계 이름들 */ 'Approach','Descent','Lily','Bounce','MARQ','quatix','tactix','D2','Edge',
        /* 삼성 */ 'Samsung','SM-R',
        /* 중국 브랜드 */ 'OPPO','OnePlus','realme','Realme','Mibro','KOSPET','Kospet','Haylou','HAYLOU','IMILAB','Imilab','QCY','Lenovo','Zeblaze','Redmi','Smart Band','Mi Band','Mi Watch','Xiaomi Watch','Xiaomi Smart','Amazfit Balance','Helio','Zepp E','Zepp Z','HUAWEI WATCH','HUAWEI Band','HONOR Watch','HONOR Band','Ticwatch','TicWatch','Mobvoi','vivo WATCH','iGPSPORT','Magene','Coospo H','H6','H808','HW9','HW706','Chileaf','CL8','Moofit','Wahoo','Bryton','Rider'];
      const filters=[{services:['heart_rate']}].concat(saved?[{name:saved}]:[]).concat(prefixes.map(p=>({namePrefix:p})));
      const all=DEV._btAll; DEV._btAll=false;
      dev = await navigator.bluetooth.requestDevice(all?{acceptAllDevices:true, optionalServices:['heart_rate','battery_service','running_speed_and_cadence']}:{filters, optionalServices:['heart_rate','battery_service','running_speed_and_cadence']});
    }
    const srv = await dev.gatt.connect();
    let hsvc;
    try{ hsvc = await srv.getPrimaryService('heart_rate'); }
    catch(e){
      try{ dev.gatt.disconnect(); }catch(_){}
      const nm=String(dev.name||''); const err = new Error(/Galaxy|Watch4|Watch5|Watch6|Watch7|SM-R/i.test(nm)?`'${nm}' — 갤럭시워치는 심박을 밖으로 내보내지 않아요. 워치에 심박 송출 앱을 켜고 다시 연결`:/Apple/i.test(nm)?'애플워치는 연결 불가 — 가슴 심박계 사용':`'${nm||'선택한 기기'}' 심박 없음 — 워치에서 심박 송출 켜기`);
      err.name = 'NoHeartRate'; throw err;
    }
    const ch = await hsvc.getCharacteristic('heart_rate_measurement');
    await ch.startNotifications();
    ch.addEventListener('characteristicvaluechanged',e=>{
      const v=e.target.value,f=v.getUint8(0);
      const bpm=(f&1)?v.getUint16(1,true):v.getUint8(1);
      if(bpm>30&&bpm<240)onBpm(bpm); });
    /* 워치·신발 센서가 블루투스 표준 '달리기 속도·케이던스'(0x1814)를 보내면 그 케이던스를 받는다(가민 '가상 러닝' 모드, 풋팟 등).
       없으면 조용히 넘어가고 휴대폰 센서로 잰다(2026-11-20 결정) */
    let rsc=false;
    try{ const rc=await (await srv.getPrimaryService('running_speed_and_cadence')).getCharacteristic('rsc_measurement');
      await rc.startNotifications();
      rc.addEventListener('characteristicvaluechanged',e=>{ try{ const v=e.target.value; if(!v||v.byteLength<4)return; EXTCAD.feed(v.getUint8(3),v.getUint16(1,true)/256); }catch(_){} });
      rsc=true; }catch(e){}
    let batt=null;
    try{ const b=await (await srv.getPrimaryService('battery_service'))
           .getCharacteristic('battery_level');
         batt=(await b.readValue()).getUint8(0); }catch(e){}
    return {dev,batt,rsc};
  },
  async knownDevices(){ try{ return await navigator.bluetooth.getDevices(); }catch(e){ return []; } },
  /* 파일 저장은 전부 이 하나(saveBlob)를 거친다 — 이미지·꾸민 사진·백업·GPX·캘린더.
     앱에서는 브라우저의 '내려받기'가 없다(앱 화면에는 내려받기를 받아 주는 장치가 없어 파일이 그냥 버려졌다 — 그런데도 '저장됨'이라고 떴다. 2026-11-15).
     앱: 휴대폰 저장소에 직접 쓴다(사진 → 갤러리 '가지런' 앨범, 그 밖 → 내 파일 Download/가지런). 돌려주는 값 = 저장된 곳 이름. 실패하면 던진다. */
  async saveBlob(blob,name){
    if(window.GAJI_NATIVE){
      if(!GAJI_NATIVE.saveFile){ const e=new Error('NO_BRIDGE'); throw e; }
      const r=await GAJI_NATIVE.saveFile(blob,name);
      return /^image\//.test(blob.type)?'갤러리 › 가지런':'내 파일 › Download › 가지런'; }
    const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=name;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(a.href),6000);
    return '다운로드';
  },
  saveErr(e){ const m=String(e&&e.message||e||'');
    /* 휴대폰이 15초 안에 답하지 않은 것은 '예전 설치본'과 다른 일이다 — 다시 해 보라고 안내한다(예전엔 둘 다 '새로 설치'라고 떴다) */
    if(/SAVE_TIMEOUT/.test(m))return '저장이 끝나지 않았어요 — 잠시 뒤 다시 눌러 주세요';
    /* 설치본 판을 같이 보여 준다 — 새로 깔았는데도 이 안내가 뜨면, 예전 설치본이 남은 것인지(1판) 새 설치본의 저장 기능이 고장인지(2판 이상) 문구만으로 가릴 수 있게(실제 기기 2026-11-18) */
    const sh=(window.GAJI_NATIVE&&GAJI_NATIVE.shell)||0, tag=window.GAJI_NATIVE?` (설치본 ${sh||'?'}판)`:'';
    if(/NO_BRIDGE|not implemented|unable to find plugin|GajiFile/i.test(m))
      return sh>=2?`저장 실패${tag} — ${m.slice(0,50)}`:`저장 안 됨 — 앱을 새로 받아 덮어 설치해야 저장돼요${tag}`;
    return /OLD_ANDROID/.test(m)?'저장 안 됨 — 안드로이드 10 이상에서만 저장돼요':`저장 실패${tag} — `+m.slice(0,60); },
  /* 글자 파일(백업·GPX·캘린더) — 성공하면 true */
  async saveFile(name,text,mime){
    try{ const w=await DEV.saveBlob(new Blob([text],{type:mime}),name); toast('저장됨 · '+w); return true; }
    catch(e){ toast(DEV.saveErr(e)); return false; }
  },
};

/* ───────── 훈련 종류 — 문헌 근거 + 1차 지표 ───────── */
const P=(m,s)=>m*60+s;
const midPace=p=>p?(p[0]+p[1])/2:null;
/* 목표 범위와의 차이(초) — 범위 안 0, 빠르면 −, 느리면 +. 뛰는 화면·1km 음성·구간 표·결과가 모두 이 하나로 */
const vo2=v=>-4.60+0.182258*v+0.000104*v*v;
const pctMax=t=>0.8+0.1894393*Math.exp(-0.012778*t)+0.2989558*Math.exp(-0.1932605*t);
function bisect(f,lo,hi){let a=lo,b=hi;const fa=f(a),fb=f(b);
  if(fa*fb>0)return Math.abs(fa)<Math.abs(fb)?a:b;
  for(let i=0;i<100;i++){const m=(a+b)/2;
  if(f(a)*f(m)<=0)b=m;else a=m;}return (a+b)/2;}
const raceTime=(vd,m)=>bisect(t=>vo2(m/t)-vd*pctMax(t),0.5,1200);
const vdotOf=(m,tmin)=>bisect(vd=>raceTime(vd,m)-tmin,10,90);
const vFromVo2=x=>bisect(v=>vo2(v)-x,40,700);
function zonesOf(vd){const I=60000/vFromVo2(vd*0.975);
  return {E:[60000/vFromVo2(vd*0.74),60000/vFromVo2(vd*0.59)],
    M:raceTime(vd,42195)/42.195*60, T:60000/vFromVo2(vd*0.88),
    I, R:I-15};}
/* 템포(역치)·인터벌·레페티션 속도는 앱 전체에서 이 하나 — Daniels' Running Formula 4판(2021) 표 5.2에 맞춤: T = VO₂max 88% 속도(본문 85~88%), I = 97.5% 속도, R = I보다 400m에 6초(1km 15초) 빠름.
   표 대조: VDOT 51 → T 4:11 · I 3:51 · R 3:35(86초/400m), VDOT 60 → T 3:40 · I 3:22.5 · R 3:07.5. 전엔 60분 한계 +8초 · 3km +6초 · 1.2km 속도라 T가 6~7초 느리고 R이 7~8초 빨랐다.
   일정·안내·판정·rTSS·훈련 원리·훈련 기준이 모두 Z.T / Z.I(= PACE.T / PACE.I)를 쓴다 */

/* 새 사용자의 기본값은 비워둔다. 예전에는 만든 사람의 나이·심박·기록이 박혀 있어서
   설문을 건너뛴 사람도 그 사람의 속도로 코칭을 받았다. */
const DEFAULT_PROF={
  birth:null, sex:null, age:null, w:null,
  hrmaxSrc:'estimated',          /* 'measured' | 'estimated' */
  hrmax:null, hrmaxObs:null, rhr:null,
  race:null                      /* {m, sec, kind:'race'|'solo'|'tt'} */
};
/* 생년월일 → 오늘 기준 만 나이. 해가 바뀌면 저절로 바뀐다 */
function ageOf(birth){
  if(!birth)return null;
  const [y,m,d]=String(birth).slice(0,10).split('-').map(Number);
  if(!y)return null;
  const t=new Date(); let a=t.getFullYear()-y;
  if(t.getMonth()+1<m||(t.getMonth()+1===m&&t.getDate()<(d||1)))a--;
  return a;
}
const THR_AT={};   /* 날짜별 역치 페이스 캐시(thrAt) */
let PROF=Object.assign({},DEFAULT_PROF,DEV.store.get('prof',{}));

let HRMAX, VDOT, Z, PACE, ZONES;

/* 최대심박을 실측한 사람은 거의 없다. 없으면 Tanaka 식으로 추정하고,
   추정값이라는 사실을 화면에 표시한다 — 추정 존으로 불합격을 주면 안 된다. */
const estHrMax = age => Math.round(208 - 0.7*(age||40));

/* 언덕 코스 기록 → 평지 기준. 오르막 1m마다 약 0.8초(내리막에서 일부 돌려받은 뒤의 순손실,
   경험칙 · C). 지나친 보정을 막으려고 기록의 5%까지만 뺀다. */
function raceFlat(r){
  if(!r||!r.sec)return {sec:null,adj:0};
  /* 순환·왕복 코스(상승=하강) 기준 순손실 약 0.4초/m — Daniels: 오르막 +0.75~0.93초/m, 내리막 −0.4~0.5초/m. 편도 오르막만이면 두 배쯤이지만 보수적으로 잡는다 (C) */
  const adj = r.asc>0 ? Math.round(Math.min(r.sec*0.05, r.asc*0.4)) : 0;
  return {sec:r.sec-adj, adj};
}
function profVdot(p){
  const r=(p&&p.race)||(p&&p.ov&&p.ov.race);   /* 기준 기록은 PROF.race 하나 — TT·대회 기록·설정·내 숫자가 모두 여기에 쓴다 (예전 ov.race는 기록이 없을 때만) */
  if(!r||!r.m||!r.sec)return 38;
  /* 혼자 뛴 기록(혼자 측정·TT)은 3%로 보정한다(C). 달리기 연구 세 편: 3km 함께 4.1% 빠름(Tomazini 2015, 9명) · 10km 맞대결 2.3% 빠름(do Carmo 2020 IJSPP, 11명) · 5km 차이 없음(Bath 2012 IJSPP, 11명). 3%는 그 범위 안 */
  const f=raceFlat(r).sec;
  const sec = (r.kind==='solo'||r.kind==='tt') ? f*0.97 : f;
  return vdotOf(r.m, sec/60);
}

/* ───────── 개인 기준 — 실측으로 계속 맞춘다 ─────────
   공식(VDOT)은 대회 기록 하나로 모든 속도를 정한다. 그런데 같은 대회 기록이라도
   쉬운 속도에서 심박이 얼마나 오르는지는 사람마다, 시기마다 다르다.
   그래서 천천히 뛴 날의 1km 기록(속도·심박 짝)을 모아 '편함(Z2) 상한 심박에서의 속도'를 구하고,
   공식보다 느리면 그 속도로 쉬운 날을 코칭한다. 공식보다 빨라도 더 빨리 시키지는 않는다.
   기록이 모자라면 추정하지 않고 '임시 기준'이라고 밝힌다. */
let LEARN=null;
/* 사용자가 직접 정한 기준 — 앱의 제안보다 우선한다. {E:[빠른,느린], T, I, hrmax, easyCap, longMax}
   제안값은 SUG에 따로 남겨 화면에 '제안 OO'로 함께 보여준다 */
let SUG={};
function ovGet(){ const o=(PROF&&PROF.ov)||{}; return o; }
/* 편한 달리기 능력 목표가 정한 기준 심박 — 부팅 순서상 GOAL 변수보다 먼저 쓰일 수 있어 저장소에서 읽는다 */
let AERO_PREVIEW=null;
function aeroGoal(){ if(AERO_PREVIEW)return AERO_PREVIEW; try{ const g=(typeof GOAL!=='undefined'&&GOAL)||DEV.store.get('goal',null); return g&&g.kind==='aero'&&g.aero?g.aero:null; }catch(e){ return null; } }
function easyCapOv(){ const o=ovGet(), a=aeroGoal(); return o.easyCap||(a&&a.hrCap)||null; }
/* 심박 = 케이던스(손목 센서가 발걸음을 심박으로 읽음, cadence lock) — km 평균이 ±3 안으로 같은 km가 절반 넘게·3km 이상이면 그 기록의 심박은 믿지 않는다 (C) */
/* 반복 패턴 — 최근 같은 종류(또는 빠른 날 쿨다운) 기록 10개 중 3번 넘게 나온 실수 */
function hrLocked(r){ try{ const sc=(r&&r.splits||[]).filter(x=>x&&x.hr&&x.cad); const lock=sc.filter(x=>Math.abs(x.hr-x.cad)<=3).length; return sc.length>=4&&lock>=3&&lock/sc.length>=0.5; }catch(e){ return false; } }
/* 존 2 윗선 = 쉬운 날 심박 상한. 안정심박이 하나라도 있으면 여유심박 70%, 아니면 최대심박 80% — recalcProfile의 ZONES와 같은 식 */
function rhrMedian(){ try{ const a=(DEV.store.get('rhr',[])||[]).map(x=>x&&(x.bpm||x.v)).filter(v=>v>30&&v<110).slice(-30); if(a.length) return Math.round(a.reduce((x,y)=>x+y,0)/a.length);   /* 안정 심박 = 아침에 잰 값 최근 30번 평균 — 존·부하·설정·훈련 기준이 모두 이 값 */ const p=(typeof PROF!=='undefined'&&PROF&&+PROF.rhr)||0; return p>30&&p<110?p:null; }catch(e){ return null; } }   /* 안정심박이 하나라도 있으면(잰 값 중앙값, 없으면 설정에 넣은 값) 여유심박 존 — 사용자 결정 2026-11-02 */
function z2Top(hrmax){ const rl=rhrMedian(); return (rl&&hrmax>rl+40)?Math.round(rl+(hrmax-rl)*.7):Math.round(hrmax*.80); }
function learnEasy(hrmax,capIn){
  let runs=[]; try{ runs=DEV.store.get('runs',[])||[]; }catch(e){}
  /* 베타차단제 등 심박을 누르는 약 — 심박으로 속도를 배우지 않는다 */
  try{ const sv=DEV.store.get('survey',null); if(sv&&sv.f&&sv.f.med)runs=[]; }catch(e){}
  const cap=capIn||z2Top(hrmax), since=Date.now()-42*864e5;   /* 존 2 윗선 — 존 표시·뛸 때 상한과 같은 값 */
  const use=runs.filter(r=>r&&(r.act||'run')==='run'&&['easy','recovery','long','free'].includes(r.type)
    &&!r.hrSuspect&&!(r.factors&&r.factors.length)&&!hrLocked(r)&&Date.parse(r.date)>since&&Array.isArray(r.splits)&&r.splits.some(x=>x&&x.hr));
  const pts=[]; const usedRuns=new Set();
  use.forEach(r=>r.splits.forEach((x,i)=>{
    if(i===0||!x||x.part||!x.hr||!x.pace||x.pace<240||x.pace>660||x.hr<80||x.hr>hrmax)return;   /* 첫 1km는 심박이 아직 안 올라와서 뺀다 */
    pts.push({sp:1000/x.pace,hr:x.hr}); usedRuns.add(r.date); }));
  const out={cap,n:usedRuns.size,pts:pts.length,paceAtCap:null,slope:null};
  if(usedRuns.size<3||pts.length<8)return out;
  /* 심박 = a + b·속도(m/s). 속도 폭이 너무 좁으면 기울기를 믿지 않는다 */
  const n=pts.length, mx=pts.reduce((a,p)=>a+p.sp,0)/n, my=pts.reduce((a,p)=>a+p.hr,0)/n;
  const sxx=pts.reduce((a,p)=>a+(p.sp-mx)**2,0), sxy=pts.reduce((a,p)=>a+(p.sp-mx)*(p.hr-my),0);
  const b=sxx>0?sxy/sxx:0, a=my-b*mx;
  const spRange=Math.max(...pts.map(p=>p.sp))-Math.min(...pts.map(p=>p.sp));
  if(b>5&&spRange>=0.15){
    const spCap=(cap-a)/b;
    /* 모은 속도 범위에서 너무 멀리 밖으로 늘이지 않는다 (±0.4m/s) */
    const lo=Math.min(...pts.map(p=>p.sp))-0.4, hi=Math.max(...pts.map(p=>p.sp))+0.4;
    if(spCap>lo&&spCap<hi){ out.paceAtCap=Math.round(1000/spCap); out.slope=b; return out; }
  }
  /* 기울기를 못 믿으면 상한 근처(±4) 실제 기록의 가운데 값만 쓴다 */
  const near=pts.filter(p=>Math.abs(p.hr-cap)<=4).map(p=>1000/p.sp).sort((x,y)=>x-y);
  if(near.length>=5) out.paceAtCap=Math.round(near[Math.floor(near.length/2)]);
  return out;
}
/* 다른 화면이 '왜 이 속도인가'를 보여줄 때 쓴다 */
/* 최대 심박 출처 이름 — 앱 어디서나 이 네 가지 */
function goalMP(){ try{ const pl=DEV.store.get('plan',null), g=(pl&&pl.goal)||DEV.store.get('goal',null); if(!g||!g.m)return null;
  const sec=(pl&&pl.ladder&&pl.goal)?pl.ladder:(g.final||g.sec||(g.perKm?g.perKm*g.m/1000:null)); if(!sec)return null;
  if(g.m>=42000)return sec/(g.m/1000);
  const v=vdotOf(g.m,sec/60); return v>20&&v<90?raceTime(v,42195)*60/42.195:null; }catch(e){ return null; } }
function longRange(E0,E1){ const mp=goalMP(); if(!mp)return [E0,E1];
  const cl=(v,a,b)=>Math.min(b,Math.max(a,v)), w=Math.min(20,E1-E0), lo=cl(mp+60,E0,E1-w), hi=cl(mp+90,lo+w,E1); return hi>lo?[lo,hi]:[E0,E1]; }   /* MP+60이 E1보다 느리면 이지런의 느린 20초 */
function recalcProfile(){
  if(PROF.birth){ const a=ageOf(PROF.birth); if(a)PROF.age=a; }
  /* 실측이 있으면 실측. 없으면 Tanaka 추정(남녀 차이 없음, 개인 오차 ±10)과
     내 기록에서 실제로 본 최고 심박 중 큰 쪽 — 근거 대장 #6 */
  SUG.hrmax = (PROF.hrmaxSrc==='measured' && PROF.hrmax) ? PROF.hrmax : Math.max(estHrMax(PROF.age), PROF.hrmaxObs||0);
  HRMAX = ovGet().hrmax ? ovGet().hrmax : (PROF.hrmaxSrc==='measured' && PROF.hrmax) ? PROF.hrmax
        : Math.max(estHrMax(PROF.age), PROF.hrmaxObs||0);
  VDOT  = profVdot(PROF);
  /* 실력 기록 — 새로 잰 날만 쌓는다. 같은 날 다시 재면 덮는다 */
  if(PROF.race&&PROF.race.at&&typeof vhistAdd==='function'&&PROF.race.kind!=='est'&&PROF.race.src!=='cb'){
    const h=PROF.vhist||[], last=h.find(x=>x.d===PROF.race.at);
    if(!last||Math.abs(last.v-VDOT)>0.01){
      PROF.vhist=h.filter(x=>x.d!==PROF.race.at);
      PROF.vhist.push({d:PROF.race.at,v:+VDOT.toFixed(2),src:PROF.race.kind,from:PROF.race.src||null,m:PROF.race.m,sec:PROF.race.sec,asc:PROF.race.asc||null,manual:!!PROF.race.manual});
      PROF.vhist.sort((a,b)=>a.d<b.d?-1:1); try{ for(const k in THR_AT)delete THR_AT[k]; }catch(e){} } }
  Z     = zonesOf(VDOT);
  /* 쉬운 날은 전부 Daniels E 범위 안에서 — 근거 대장 #18.
     예전에는 E의 느린 끝보다도 20~45초 더 느리게 시켰다(출처 없음). */
  let E0 = Z.E[0], E1 = Z.E[1];
  /* 개인 기준 — 편함 상한 심박에서의 실제 속도가 공식보다 느리면 그쪽으로 (더 빠르게는 안 시킨다) */
  LEARN=learnEasy(HRMAX,easyCapOv()); LEARN.applied=false;
  if(LEARN.paceAtCap&&LEARN.paceAtCap>E0+3){
    /* 공식의 느린 끝보다 45초 넘게는 늦추지 않는다. 그보다 더 느려야 한다면 속도가 아니라
       최대 심박(추정값)이 낮게 잡혔을 가능성이 크다 — 그 사실을 따로 알린다 */
    /* 최대심박을 실제로 쟀으면(기록 최고값) 내 기록이 우선 — 한도 없이 따른다. 나이 공식(±10~12)일 때만 45초 한도 (D > C) */
    const hmOk=!!(ovGet().hrmax||PROF.hrmaxSrc==='measured'||(PROF.hrmaxObs&&PROF.hrmaxObs>=estHrMax(PROF.age))), lim=hmOk?E1+150:E1+45, w=E1-E0;   /* 실측이어도 2분 30초를 넘으면 걷기에 가까워 기록 쪽을 의심한다 */
    LEARN.capped = LEARN.paceAtCap>lim;
    E0=Math.min(LEARN.paceAtCap,lim); E1=Math.max(E1,E0+w); LEARN.applied=true; }
  if(LEARN.applied) Z=Object.assign({},Z,{E:[E0,E1]});
  SUG.E=[Math.round(E0),Math.round(E1)]; SUG.T=Math.round(Z.T); SUG.I=Math.round(Z.I);
  { const o=ovGet();   /* 직접 정한 값이 있으면 그걸로 */
    if(o.E&&o.E[0]&&o.E[1]){ E0=o.E[0]; E1=o.E[1]; }
    if(o.E||o.T||o.I) Z=Object.assign({},Z,{E:[E0,E1],T:o.T||Z.T,I:o.I||Z.I}); }
  const Em = (E0+E1)/2;
  PACE = {
    rec:[Em, E1],      recCeil: Em,        /* 회복조깅: E 범위의 느린 절반 */
    easyIn:[Em, E1],   easy:[E0, E1],      easyCeil: E0,   /* 상한 = E의 빠른 끝 */
    longIn:[Em, E1],   long:longRange(E0,E1),   /* LSD = 마라톤 속도 +60~90초 — 이지런 범위 안에서 (v20.26) */
    recJog:[E1, E1+90],                    /* 회차 사이: 판정하지 않음 */
    warmIn:[E1, E1+45],                    /* 쉬운 날 시작 1km — 이지런 느린 끝보다 더 천천히(Daniels: 처음 5~10분은 느리게) */
    coolOut:[E1, E1+75],                   /* 마무리 — 걷기 섞어도 됨 */
    M:Z.M, T:Z.T, I:Z.I, R:Z.R
  };
  const f = x => Math.round(HRMAX*x);
  /* 앱의 5존 — Daniels 강도의 %HRmax 경계에 맞춤: E 65~79 · M 80~89 · T 88~92 · I 92~100 (시계 앱의 Z1~Z5와는 경계가 다르다) */
  ZONES = [[0,f(.70),'아주 편함 (Z1)'],[f(.70),f(.80),'편함 (Z2)'],[f(.80),f(.88),'보통 (Z3)'],
           [f(.88),f(.92),'힘듦 (Z4)'],[f(.92),f(.97),'아주 힘듦 (Z5)'],[f(.97),999,'한계']];
  /* 아침 안정심박이 하나라도 있으면(잰 값, 없으면 설정 값) 여유심박(Karvonen) 존 — %여유심박이 실제 산소 섭취(%VO2R)와 더 잘 맞는다 (Swain & Leutholtz 1997 · B, ACSM 지침 C).
     안정심박이 없으면 위의 최대심박 % 존을 그대로 쓴다(틀린 방법은 아님, Daniels C) */
  try{ const rl=rhrMedian();
    if(rl&&HRMAX>rl+40){ const k=x=>Math.round(rl+(HRMAX-rl)*x);
      ZONES=[[0,k(.6),'아주 편함 (Z1)'],[k(.6),k(.7),'편함 (Z2)'],[k(.7),k(.8),'보통 (Z3)'],[k(.8),k(.9),'힘듦 (Z4)'],[k(.9),Math.max(k(.9)+1,f(.97)),'아주 힘듦 (Z5)'],[Math.max(k(.9)+1,f(.97)),999,'한계']];
      ZONES.kind='hrr'; ZONES.rhr=rl; } }catch(e){}
}
/* 예전에 '내 숫자'로 넣은 기준 기록(ov.race)은 PROF.race로 옮긴다 — 그래야 '측정 전' 표시·TT·설정 저장이 같은 기록을 본다 */
try{ const o=PROF&&PROF.ov&&PROF.ov.race; if(o&&o.sec){ if(!(PROF.race&&PROF.race.sec&&PROF.race.kind!=='est'&&String(PROF.race.at||'')>=String(o.at||'')))PROF.race=Object.assign({kind:'race'},o);
  const ov=Object.assign({},PROF.ov); delete ov.race; PROF=Object.assign({},PROF,{ov}); DEV.store.set('prof',PROF); } }catch(e){}
recalcProfile();
/* ══════════════════════════════════════════════════════════════════════
   용어집 — 앱 전체 공통 규칙
   쉬운 말이 기본이고, 괄호에 실제 러너들이 쓰는 용어, 그리고 한 줄 설명.
   화면 어디서든 용어는 이 표에서만 꺼내 쓴다.
   ══════════════════════════════════════════════════════════════════════ */
const GL={
  z1:{e:'Z1',t:'존1',d:'여유 심박 60%↓ (안정 심박 없으면 최대 70%↓) · 아주 편함 · 웜업·쿨다운'},
  z2:{e:'Z2',t:'존2',d:'여유 심박 60~70% (최대 70~80%) · 이지런·LSD'},
  z3:{e:'Z3',t:'존3',d:'여유 심박 70~80% (최대 80~88%) · 보통 · 마라톤(Daniels M)'},
  z4:{e:'Z4',t:'존4',d:'여유 심박 80~90% (최대 88~92%) · 힘듦 · 템포(Daniels T)'},
  z5:{e:'Z5',t:'존5',d:'여유 심박 90%↑ (최대 92~97%) · 인터벌(Daniels I)'},
  interval: {e:'인터벌',      t:'인터벌',       d:'숨찬 속도 3~5분 반복 → 박출량↑'},
  threshold:{e:'템포런',      t:'템포런',       d:'1시간 버틸 속도(역치) · 템포 20~30분'},
  long:     {e:'LSD',        t:'LSD',          d:'천천히 오래 → 지구력'},
  easy:     {e:'이지런',      t:'이지런',       d:'대화 가능 속도'},
  recovery: {e:'리커버리런',    t:'리커버리런',   d:'이지런보다 느리게'},
  goalpace: {e:'페이스주', t:'페이스주',     d:'대회 속도 적응'},
  mpace:    {e:'마라톤 페이스', t:'마라톤 페이스', d:'풀코스 완주 속도'},
  rep:      {e:'레페티션', t:'레페티션',     d:'1~2분 전력 · 완전 휴식'},
  stride:   {e:'스트라이드', t:'스트라이드', d:'20초 가볍게 빠르게 · 폼'},
  hill:     {e:'힐 트레이닝',        t:'힐 트레이닝',  d:'오르막 근력 · 저충격'},
  tt:       {e:'TT',   t:'TT',           d:'평지·같은 코스에서 전력 · 4주마다 실력 확인'},
  free:     {e:'프리런',    t:'프리런',       d:'기록만'},
  off:      {e:'쉬는 날',     t:'쉬는 날',         d:'쉴 때 실력이 붙는다'},
  warm:     {e:'웜업',        t:'웜업',         d:'천천히 몸을 데운다'},
  cool:     {e:'쿨다운',      t:'쿨다운',       d:'천천히 숨을 내린다'},
  rest:     {e:'레스트',   t:'회복 조깅',    d:'숨 고르기'},
  pace:     {e:'페이스',        t:'페이스',       d:'1km 소요 시간'},
  cad:      {e:'케이던스',      t:'케이던스',     d:'분당 걸음 수'},
  hr:       {e:'심박',        t:'BPM',          d:'분당 심장 박동 수'},
  split:    {e:'스플릿', t:'스플릿',      d:'1km 구간 기록'},
  rpe:      {e:'RPE',   t:'RPE',          d:'1 편함 · 10 한계'},
  vdot:     {e:'VDOT',   t:'VDOT',         d:'대회 기록 → 목표 속도'},
  acwr:     {e:'ACWR', t:'ACWR', d:'4주 평균 대비 이번 주'},
};
const kmLab=k=>k>=1?(+k)+'km':Math.round(k*1000)+'m';
const tm=k=>GL[k]?GL[k].e:k;      /* 러너 용어 그대로 */
const tmd=k=>GL[k]?GL[k].d:'';                         /* 한 줄 설명 */
/* 제목 앞머리를 용어집 표기로 바꾼다 — 이미 저장된 일정도 이걸로 고쳐 읽는다 */
const TERMIFY=[[/^빠르게 (?!\()/,'interval'],[/^벅차게 (?!\()/,'threshold'],[/^길게 (?!\()/,'long'],
  [/^천천히 (?!\()/,'easy'],[/^회복조깅 (?!\()/,'recovery'],[/^목표 속도로? (?!\()/,'goalpace'],
  [/^롱런 /,'long'],[/^인터벌 /,'interval']];
function termify(t){
  if(!t)return t;
  t=String(t).replace(/^[가-힣 ]+? \(([^)]+)\)(?= |$)/,(m,x)=>{ const k=Object.keys(GL).find(k=>GL[k].t===x||GL[k].e===x); return k?GL[k].e:x; });
  if(/^테스트 러닝/.test(t))return t.replace(/^테스트 러닝/,tm('tt'));
  if(/^휴식(?=$| )/.test(t))return t.replace(/^휴식/,tm('off'));
  for(const [re,k] of TERMIFY) if(re.test(t)) return t.replace(re, tm(k)+' ');
  return t;
}
const SEGFIX={'웜업':'warm','도입':'warm','출발':'warm','쿨다운':'cool','회복 조깅':'rest',
  '유지':'recovery','롱런':'long','천천히 (이지)':'easy'};
function termSeg(g){ if(!g)return g; if(SEGFIX[g.nm])g.nm=tm(SEGFIX[g.nm]);
  if(g.hard&&/^\d+(세트|구간)$/.test(String(g.nm||'')))g.nm=String(g.nm).replace(/(세트|구간)$/,'회차');   /* 반복 한 번 = 회차 (예전 저장분 세트·구간도) */
  const m=String(g.nm||'').match(/^(준비|마무리|사이 쉬기)(?: \([^)]*\))?$/); if(m)g.nm=tm({'준비':'warm','마무리':'cool','사이 쉬기':'rest'}[m[1]]);
  else g.nm=String(g.nm||'').replace(/^[가-힣 ]+? \(([^)]+)\)$/,(x,y)=>{ const k=Object.keys(GL).find(k=>GL[k].t===y); return k?GL[k].e:y; }); return g; }
function termSess(x){ if(!x)return x;
  /* 받아 적은 훈련 제목 — 종류 이름이 빠졌거나(예: '1km × 5 · 4'25"') 속도가 붙어 있으면 맞춘다. 속도는 아랫줄에 따로 나온다 */
  if(x.type&&GL[x.type]&&x.t){ let t=String(x.t).replace(/\s*·\s*\d+'\d\d"$/,'').replace(/\s+\d+'\d\d"로$/,''); if(/^\d/.test(t))t=tm(x.type)+' '+t; x.t=t; }
  x.t=x.type==='tt'?termify(x.t):totalFirst(termify(x.t),x.dist);   /* TT는 'TT 3km'(힘껏 뛰는 거리)로 — 전체 거리는 아랫줄 */ (x.segs||[]).forEach(termSeg); return x; }
/* 그날 전체 거리를 제목 맨 앞에 — '템포런 1.5km × 2'가 아니라 '템포런 6.5km · 1.5km × 2' (웜업·쿨다운 포함 합계). 일정이 나오는 모든 곳이 이 제목을 쓴다 */
function totalFirst(t,km){ t=String(t||''); if(!(+km>0))return t;
  const m=t.match(/^([^\d]*?)\s*(\d+(?:\.\d+)?)\s*(km|m)(?![a-z])/); if(!m)return t;
  const first=m[3]==='km'?+m[2]:+m[2]/1000; if(Math.abs(first-km)<0.05&&!/^\s*[×x]/.test(t.slice(m[0].length)))return t;
  return `${m[1].trim()} ${fmtKm1(+km)}km · ${t.slice(m[1].length).trim()}`; }

const TYPES={
  recovery:{nm:tm('recovery'),desc:tmd('recovery'),chip:'c-rec',col:'#2B7BB9',
    develops:'쉬면서 실력 느는 날',
    primary:'hr', primaryLabel:'천천히 · 숨차면 과속',
    ignore:'거리·속도 · 과속=실패',
    src:'Pfitzinger 최대 심박 76%↓ · 앱 = 이지런 상한 × 0.95', hrZone:[0,145], judgeBy:'ceiling'},
  easy:{nm:tm('easy'),desc:tmd('easy'),chip:'c-easy',col:'#0E9B72',
    develops:'지구력 쌓는 날',
    primary:'hr', primaryLabel:'대화 가능 속도',
    ignore:'속도 · 욕심 금지',
    src:'Daniels E (59~74% VO2max)', hrZone:[134,153], judgeBy:'range'},
  long:{nm:tm('long'),desc:tmd('long'),chip:'c-long',col:'#0F8E70',
    develops:'지구력 · 고갈 대비',
    primary:'dist', primaryLabel:'완주',
    ignore:'속도 · 느려도 완주',
    src:'Daniels L (2시간 30분 이내)', hrZone:[134,153], judgeBy:'distance'},
  mpace:{nm:tm('mpace'),desc:tmd('mpace'),chip:'c-goal',col:'#7A55B8',
    develops:'대회 속도 적응',
    primary:'pace', primaryLabel:'끝까지 같은 속도',
    src:'Daniels M (75~84% VO2max)', hrZone:[153,172], judgeBy:'range'},
  goalpace:{nm:tm('goalpace'),desc:tmd('goalpace'),chip:'c-goal',col:'#7A55B8',
    develops:'목표 속도 적응',
    primary:'pace', primaryLabel:'끝까지 같은 속도',
    ignore:'첫 회차 과속 · 균등',
    src:'목표 역산 · 상한 10km↓ 8%(최대 10km), 초과 20%', paceSource:'goal', judgeBy:'spread', cap:0.10},
  threshold:{nm:tm('threshold'),desc:tmd('threshold'),chip:'c-thr',col:'#9A7E0A',
    develops:'역치(1시간 버틸 속도) 20분 안팎',
    primary:'pace', primaryLabel:'속도 유지 · 횟수 완수',
    src:'Daniels T (83~88% VO2max, 세션 주간 10% 이내, W:R 5:1)',
    hrZone:[168,176], judgeBy:'spread', cap:0.10},
  interval:{nm:tm('interval'),desc:tmd('interval'),chip:'c-int',col:'#C9661F',
    develops:'박출량↑ · 최고 난도',
    primary:'pace', primaryLabel:'회차 편차↓ (내 기록)',
    ignore:'1회차 기록 · 균등 목적',
    hint:'페이스는 심박 도달 수단 · 더위·피로 시 더 느림 → 고집 시 과훈련',
    src:'Daniels I (95~100% VO2max, 3~5분, 10km·주간 8% 중 작은 값)',
    hrZone:[176,191], judgeBy:'spread', cap:0.08, bout:[180,300]},
  rep:{nm:tm('rep'),desc:tmd('rep'),chip:'c-rep',col:'#C9661F',
    develops:'이코노미·신경근 → 산소↓',
    primary:'pace', primaryLabel:'폼 · 케이던스 · 편차',
    ignore:'심박 · 짧아 안 오름 (Daniels R 기준 없음)',
    src:'Daniels R (105~120% VO2max, 2분 이내, 주간 5% 이내)',
    judgeBy:'spread', cap:0.05, noHR:true},
  stride:{nm:tm('stride'),desc:tmd('stride'),chip:'c-str',col:'#3E8FBF',
    develops:'신경근·폼 탄성',
    primary:'count', primaryLabel:'횟수·폼',
    ignore:'페이스·심박 부정확',
    src:'완전 회복 반복, 10~20초', judgeBy:'count', noHR:true, noPace:true},
  hill:{nm:tm('hill'),desc:tmd('hill'),chip:'c-rep',col:'#B05C1C',
    develops:'근력+심폐 · 저충격',
    primary:'count', primaryLabel:'횟수·노력도',
    ignore:'페이스 무의미(경사)',
    src:'Lydiard 힐 저항 훈련', judgeBy:'count', noPace:true},
  tt:{nm:tm('tt'),desc:tmd('tt'),chip:'c-tt',col:'#CF3B36',
    develops:'측정일 · 가운데 구간 = 이후 목표 속도 기준',
    primary:'pace', primaryLabel:'중간 전력 · 앞뒤 조깅',
    ignore:'앞뒤 속도 · 무리 시 기록↓ → 목표 느슨',
    src:'목표 속도 재계산', judgeBy:'none'},
  free:{nm:tm('free'),desc:tmd('free'),chip:'c-off',col:'#5F7A6E',
    develops:'자유 러닝 · 판정 없음',
    primary:'pace', primaryLabel:'목표 없음 — 편한 대로',
    src:'—', judgeBy:'none'},
  off:{nm:tm('off'),desc:tmd('off'),chip:'c-off',col:'#5E6A63',develops:'적응하는 날',primary:'none',judgeBy:'none'},
};

/* TYPES의 심박대는 191 기준 절대값으로 적혀 있었다.
   한 번만 비율로 환산해 두고, 프로필이 바뀔 때마다 다시 계산한다. */
TYPES.runwalk={nm:'걷기+달리기',desc:'걷기·뛰기 교대 · 입문',chip:'c-easy',col:'#3FA37A',
  develops:'힘줄·뼈 적응 느림 → 뛰는 시간 점진↑',
  primary:'time',primaryLabel:'말할 수 있을 만큼 천천히',ignore:'속도·거리 · 완수·느낌',
  src:'걷기·달리기 단계(C) · 말하기 테스트(Persinger 2004, B)',noHR:true,judgeBy:'complete',rw:true};
TYPES.check={nm:'기본 상태 체크',desc:'1분 뛰기+2분 걷기 ×5 · 측정',chip:'c-easy',col:'#3FA37A',
  develops:'첫 측정 · 잘잘못 없음',
  primary:'time',primaryLabel:'말할 수 있을 만큼 천천히',ignore:'속도·거리 · 지시대로',
  src:'운동 전 확인(ACSM 2015, B) · 말하기 테스트(B)',noHR:true,judgeBy:'complete',rw:true};
function recalcTypes(){
  Object.values(TYPES).forEach(T=>{
    if(!T.hrZone)return;
    if(!T.hrZf)T.hrZf=T.hrZone.map(v=>v?+(v/191).toFixed(4):v);
    T.hrZone=T.hrZf.map(f=>f?Math.round(f*HRMAX):f);
  });
  /* 쉬운 날·긴 날 심박 상한 = 앱 존의 Z2 윗선 하나 — 존 표시(Z2)와 뛸 때 안내·판정이 같은 숫자를 쓴다.
     안정심박이 생겨 여유심박 존으로 바뀌면 상한도 같이 바뀐다 (예전엔 존은 바뀌고 상한은 최대심박 80%에 남았다) */
  if(ZONES&&ZONES[1]){ const k=TYPES.recovery.hrZone[1]/TYPES.easy.hrZone[1], z2=ZONES[1][1];
    TYPES.easy.hrZone=[ZONES[1][0],z2]; TYPES.long.hrZone=[ZONES[1][0],z2]; TYPES.recovery.hrZone=[0,Math.round(z2*k)]; }
  /* 빠른 날 심박도 같은 존에서 — 템포 = Z4, 목표 속도 = Z3, 인터벌 = Z5 이상. 예전엔 최대심박 %로 따로 계산해서
     여유심박 존(Z4 156~168)과 템포 심박(158~166)이 서로 다르게 보였다 */
  if(ZONES&&ZONES[4]){ TYPES.threshold.hrZone=[ZONES[3][0],ZONES[3][1]]; if(TYPES.mpace)TYPES.mpace.hrZone=[ZONES[2][0],ZONES[2][1]];
    if(TYPES.goalpace&&TYPES.goalpace.hrZone)TYPES.goalpace.hrZone=[ZONES[2][0],ZONES[2][1]]; TYPES.interval.hrZone=[ZONES[4][0],HRMAX]; }
  SUG.easyCap=TYPES.easy.hrZone[1];
  /* 쉬운 날 심박 상한을 직접 정했거나, 편한 달리기 목표가 기준 심박을 정했으면 그걸로 — 회복은 같은 비율로 낮게 */
  const cap=easyCapOv();
  if(cap){ const k=TYPES.recovery.hrZone[1]/TYPES.easy.hrZone[1];
    TYPES.easy.hrZone=[Math.min(ZONES[1][0],cap-8),cap]; TYPES.long.hrZone=[Math.min(ZONES[1][0],cap-8),cap];
    TYPES.recovery.hrZone=[0,Math.round(cap*k)]; }
}
recalcTypes();

/* ───────── 구간 생성기 ─────────
   tol: 숫자=±초, 'ceil'=상한만(느린 건 통과), null=교정 안 함
   end: 'dist'(기본) | 'time'  /  sec: 시간 기준일 때 초 */
const wuOf=(km,w)=>Math.min(w,+(km/2).toFixed(2));    /* 1km 이하 세션에서 웜업이 전체보다 길어지지 않게 */
/* 쉬운 날 = 시작 천천히(웜업, 본 구간보다 느리게) → 본 구간 → 마무리(쿨다운, 판정 없음).
   Daniels: 이지런은 전체가 편한 속도이되 처음 5~10분은 더 느리게 시작, 끝엔 몇 분 조깅·걷기로 내린다. */
const cdOf=(km)=>km>=8?1:km>=4?0.5:0;
const recovery=km=>{ const wu=wuOf(km,0.5), cd=cdOf(km); return {type:'recovery',dist:km,ceiling:PACE.recCeil,segs:[
  {to:wu,nm:tm('warm'),pace:PACE.warmIn,tol:'ceil'},
  {to:km-cd,nm:tm('recovery'),pace:PACE.rec,tol:'ceil'}].concat(cd?[{to:km,nm:tm('cool'),pace:PACE.coolOut,tol:null}]:[])}; };
const easy=km=>{ const wu=wuOf(km,1), cd=cdOf(km); return {type:'easy',dist:km,ceiling:PACE.easyCeil,segs:[
  {to:wu,nm:tm('warm'),pace:PACE.warmIn,tol:'ceil'},
  {to:km-cd,nm:tm('easy'),pace:PACE.easy,tol:15}].concat(cd?[{to:km,nm:tm('cool'),pace:PACE.coolOut,tol:null}]:[])}; };
const long=km=>{ const wu=wuOf(km,1.5), cd=cdOf(km); return {type:'long',dist:km,ceiling:PACE.easyCeil,segs:[
  {to:wu,nm:tm('warm'),pace:PACE.warmIn,tol:'ceil'},
  {to:km-cd,nm:tm('long'),pace:PACE.long,tol:20}].concat(cd?[{to:km,nm:tm('cool'),pace:PACE.coolOut,tol:null}]:[])}; };
/* 시간으로 정한 쉬기(예: 2분)는 거리가 정해져 있지 않다. 그 시간을 쉬기 속도의 가운데로
   뛰었을 때의 거리로 잡는다 (50m 단위). 예전엔 2분 = 350m로 박혀 있어서
   쉬기 속도(6'27"~7'57")로는 나올 수 없는 거리(5'43")가 표에 찍혔다. */
const restKm=(sec,pace)=>Math.max(0.05,Math.round(sec/midPace(pace)*20)/20);
function fixRestDist(sess){
  if(!sess||!sess.segs||sess.segs.length<2)return sess;
  const segs=sess.segs, last=segs.length-1; let prev=0, shift=0;
  segs.forEach((g,i)=>{
    if(i<last&&g.to!=null)g.to=+(g.to+shift).toFixed(2);
    if(i<last&&g.end==='time'&&g.sec&&g.pace){
      const want=restKm(g.sec,g.pace), has=g.to-prev, d=want-has;
      if(Math.abs(d)>0.001&&segs[last].to-(g.to+d)>0.2){ g.to=+(g.to+d).toFixed(2); shift+=d; } }
    prev=g.to; });
  return sess;
}
/* 일정에 실제로 넣는 빠른 날 목표 속도 — 템포 = Z.T, 인터벌 = Z.I (보정은 zonesOf 안에서), 각각 ±3초 (repsBuild와 같은 폭).
   '훈련 기준'·공유 이미지·훈련 원리가 모두 이 값을 보여준다 — 화면마다 다른 숫자가 나오던 원인 */
function sessTgt(k){ return k==='threshold'?Math.round(Z.T):k==='interval'?Math.round(Z.I):null; }
/* 빠른 날 목표 범위는 모두 ±3초, 판정은 범위 밖 5초까지 — 템포·인터벌·목표 속도(반복·이어 달리기 모두) 같은 규칙 */
function repsBuild(total,wu,n,len,tgt,recDist,recSec,label){
  const segs=[{to:wu,nm:tm('warm'),pace:PACE.warmIn,tol:'ceil'}]; let at=wu;
  for(let i=1;i<=n;i++){
    at+=len; segs.push({to:+at.toFixed(2),nm:i+label,pace:[tgt-3,tgt+3],tol:5,hard:true,rep:i});
    if(i<n){ at+=recSec?restKm(recSec,PACE.recJog):recDist;
      segs.push({to:+at.toFixed(2),nm:tm('rest'),pace:PACE.recJog,tol:'ceil',
                 end:recSec?'time':'dist',sec:recSec||null}); }
  }
  /* 쿨다운은 1~2km — 거리가 더 남으면 그건 쿨다운이 아니라 이지런이다. 따로 '이지런' 구간으로 두고 마지막 2km만 쿨다운 */
  const left=+(total-at).toFixed(2);
  if(left>2.5){ segs.push({to:+(total-2).toFixed(2),nm:tm('easy'),pace:PACE.easy,tol:20}); }   /* 쿨다운은 2km까지 — 남는 건 이지런 구간 */
  segs.push({to:total,nm:tm('cool'),pace:PACE.coolOut||PACE.easyIn,tol:null});
  return {segs,reps:n,repTarget:tgt,repLen:len,qvol:n*len,bout:len*tgt};
}
const interval=(t,wu,n,len,tgt,rd,rs)=>({type:'interval',dist:t,...repsBuild(t,wu,n,len,tgt,rd,rs,'회차')});
const thresh  =(t,wu,n,len,tgt,rd,rs)=>({type:'threshold',dist:t,...repsBuild(t,wu,n,len,tgt,rd,rs,'회차')});

/* ───────── 심폐 강화 블록 ─────────
   반복 목표는 절대 페이스가 아니라 존 상대값이다. VDOT가 바뀌면 같이 움직인다. */
function buildBlock(){ const R=x=>Math.round(x); return [
 {d:'2026-10-11',wk:1,t:'회복조깅 12km',...recovery(12),
  note:'느리게 · 과속 → 내일 지장'},
 {d:'2026-10-12',wk:1,t:'회복조깅 6km + 근력',...recovery(6),extra:'근력'},
 {d:'2026-10-13',wk:1,t:'천천히 9km',...easy(9)},
 {d:'2026-10-14',wk:1,t:'회복조깅 7km',...recovery(7)},
 {d:'2026-10-15',wk:1,t:'빠르게 1km × 4',...interval(10.5,2,4,1,R(PACE.I),0.5,null),
  note:'4회 균등 · 첫 회차 과속 금지'},
 {d:'2026-10-16',wk:1,t:'천천히 9km + 근력',...easy(9),extra:'근력'},
 {d:'2026-10-17',wk:1,t:'회복조깅 7km',...recovery(7)},
 {d:'2026-10-18',wk:1,t:'천천히 8km',...easy(8),note:'이번 주 긴 날 없음 · 적응'},
 {d:'2026-10-19',wk:2,t:'회복조깅 8km + 근력',...recovery(8),extra:'근력'},
 {d:'2026-10-20',wk:2,t:'천천히 12km',...easy(12)},
 {d:'2026-10-21',wk:2,t:'빠르게 1.5km × 3',...interval(11,2,3,1.5,R(PACE.I),0.5,180)},
 {d:'2026-10-22',wk:2,t:'더블 — 아침 5km',...recovery(5),note:'저녁 5km 별도 · 10km 몰기 금지'},
 {d:'2026-10-22b',wk:2,t:'더블 — 저녁 5km',...recovery(5)},
 {d:'2026-10-23',wk:2,t:'천천히 10km + 근력',...easy(10),extra:'근력'},
 {d:'2026-10-24',wk:2,t:'회복조깅 7km',...recovery(7)},
 {d:'2026-10-25',wk:2,t:'길게 16km',...long(16)},
 {d:'2026-10-26',wk:3,t:'회복조깅 8km + 근력',...recovery(8),extra:'근력'},
 {d:'2026-10-27',wk:3,t:'천천히 13km',...easy(13)},
 {d:'2026-10-28',wk:3,t:'빠르게 1km × 5 · 제일 힘든 날',...interval(11.5,2,5,1,R(PACE.I),0.5,null),role:'피크',
  note:'4회차 10초↑ 처지면 5회차 생략'},
 {d:'2026-10-29',wk:3,t:'더블 — 아침 6km',...recovery(6),note:'저녁 6km 별도'},
 {d:'2026-10-29b',wk:3,t:'더블 — 저녁 6km',...recovery(6)},
 {d:'2026-10-30',wk:3,t:'천천히 11km + 근력',...easy(11),extra:'근력'},
 {d:'2026-10-31',wk:3,t:'회복조깅 7km',...recovery(7)},
 {d:'2026-11-01',wk:3,t:'길게 18km',...long(18)},
 {d:'2026-11-02',wk:4,t:'회복조깅 6km',...recovery(6),role:'감량'},
 {d:'2026-11-03',wk:4,t:'천천히 8km',...easy(8),role:'감량'},
 {d:'2026-11-04',wk:4,t:'벅차게 2km × 3',...thresh(11,2,3,2,R(PACE.T),0.35,120),role:'감량'},
 {d:'2026-11-05',wk:4,t:'쉬는 날',type:'off',dist:0,segs:[]},
 {d:'2026-11-06',wk:4,t:'천천히 7km',...easy(7),role:'감량'},
 {d:'2026-11-07',wk:4,t:'쉬는 날',type:'off',dist:0,segs:[]},
 {d:'2026-11-08',wk:4,t:'길게 12km',...long(12),role:'감량',
  note:'회복 주 · 가벼워도 유지'},
];}
let BLOCK=buildBlock();

/* ══════════════════════════════════════════════════════════════════════
   목표 → 타당성 → 일정 만들기
   ──────────────────────────────────────────────────────────────────────
   예전에는 4주 일정 31줄이 코드에 그대로 박혀 있었다. 한 사람을 위해 쓴 것이라
   남이 설문을 해도 그 일정에 자기 페이스만 입혀진 걸 봤다.
   이제 일정은 '만들어진다' — 목표, 가능한 날, 지금 뛰는 양에서.
   ══════════════════════════════════════════════════════════════════════ */

var GOAL = DEV.store.get('goal', null);   /* var — 선언 전에 typeof로 들여다보는 곳(aeroGoal)이 있다 */
let PLAN = DEV.store.get('plan', null);      /* {made, weeks, why[], goal, base} */
let CUSTOM = DEV.store.get('custom', {});    /* 받아적은 훈련 — 날짜별로 그날 일정을 덮는다 */

/* 목표 종류 이름 — 목표 고르기 화면(GOALS)과 홈·플랜·결정 기록이 모두 이 이름을 쓴다. 예전엔 같은 목표가 '체중 감량'/'체중', '1km 더 빠르게'/'1km 속도', '쉬었다 다시 시작'/'다시 시작', '직접 목표 설정'/'직접 세운 계획'/'직접 세운 목표'로 화면마다 달랐다 */
const RATE_LO=1/6, RATE_HI=1/4;          /* 주당 실력 점수 — Daniels 3판: 4~6주 훈련마다 VDOT 1점 상향 (B) */
function vTrend(){
  const h=fitPoints();
  if(h.length<2)return null;
  const a=h[0], b=h[h.length-1], wk=(Date.parse(b.d)-Date.parse(a.d))/6048e5;
  if(wk<3)return null;
  return {rate:Math.max(0,(b.v-a.v)/wk), n:h.length, wk:+wk.toFixed(1)};
}
/* 실력 그래프의 점 — 전력으로 뛴 기록(TT·대회·혼자 전력)만. 평소 훈련·추정·직접 고친 기준·뺀 점은 넣지 않는다 */
function fitPoints(){ return (PROF.vhist||[]).filter(x=>x&&x.v&&x.d&&(x.src==='tt'||x.from==='rlog')&&!x.manual&&!x.off).sort((a,b)=>a.d<b.d?-1:1); }
function vhistAdd(v,src){
  for(const k in THR_AT)delete THR_AT[k];
  PROF.vhist=(PROF.vhist||[]).filter(x=>x.d!==todayStr());
  PROF.vhist.push({d:todayStr(),v:+v.toFixed(2),src:src||'tt'});
  if(PROF.vhist.length>40)PROF.vhist=PROF.vhist.slice(-40);
}

/* 목표일까지 남은 날 — 한국 날짜(자정) 기준 하나로. D-day·'N주 남음'·가능성 판단이 모두 이걸 쓴다 */
/* 시간 버튼 — 모든 화면이 같은 목록. 설문에서 고른 값이 목록에 없으면 그 값도 버튼으로 보인다(선택된 버튼이 없는 화면이 없게) */
function nvInfo(){ try{ if(!SURVEY||SURVEY.notNovice||SURVEY.nvGrad)return null;
  const rr=(RUNS||[]).filter(r=>(r.act||'run')==='run'), sn=SURVEY.nvSince||null;
  /* 초보자가 되기 전에 이미 30분 넘게 뛴 기록이 있으면 초보자가 아니다. 된 뒤의 30분 기록은 '쉬지 않고 뛰었나요?'로 묻는다(v23.25 — 휴대폰 데이터로는 천천히 뛰기와 걷기를 믿을 만하게 못 가른다) */
  if(rr.some(r=>(+r.sec||0)>=1800&&(!sn||ldate(r.date).slice(0,10)<sn)))return null;
  if(SURVEY.novice)return {why:"설문에서 '처음이에요'를 골랐고, 30분 넘게 달린 기록이 아직 없어요."};
  if(SURVEY.long!=null&&+SURVEY.long<=4)return {why:"설문에서 가장 길게 뛴 거리를 '~5km'로 답했고, 30분 넘게 달린 기록이 아직 없어요."};
  if(rr.length)return {why:`앱에 남은 달리기 기록 ${rr.length}번이 모두 30분이 안 돼요.`};   /* 설문 답과 달라도 실제 기록이 먼저 */
  return null; }catch(e){ return null; } }
/* 목표의 주말 긴 날 시간(분) — 엔진 SEA.longT와 같은 표. 초보자 10km는 75분(REI 10K 계획(모든 수준용)의 최장 장거리 75분 — 엔진 120분보다 보수적) */
/* v23.34 거리 구분 — 풀코스 규칙은 하프(21.1km)와 풀(42.2km)의 기하 중간 29.8km 이상에 쓴다(전에는 42km 이상만 풀 → 32.195km가 하프 규칙·'하프' 이름).
   이름은 표준 거리 가까이(풀 ±500m · 하프 ±300m)만 '풀'·'하프', 그 밖은 km 그대로 */
function isFullG(m){ return (+m||0)>=29836; }
function dKm(m){ return ((+m||0)/1000).toFixed(1).replace(/\.0$/,'')+'km'; }
function dShort(m){ m=+m||0; return Math.abs(m-42195)<=500?'풀':Math.abs(m-21097)<=300?'하프':dKm(m); }
function dLong(m){ const s=dShort(m); return s==='풀'?'풀코스':s; }
/* v23.34 TT 거리 — 일정에 잡힌 다음 TT의 거리(10km 이상 목표는 5km, 그 밖·한도 넘으면 2km). 안내 화면도 이 값을 쓴다 */
const NV_NM=g=>dLong(g.m);
function daysLeft(ds){ return Math.round((Date.parse(String(ds).slice(0,10)+'T00:00:00')-Date.parse(todayStr()+'T00:00:00'))/864e5); }
function feasible(g){
  if(!g||!g.m||!g.sec) return null;
  const needV = vdotOf(g.m, g.sec/60);
  const gap   = needV - VDOT;
  const tr    = vTrend();
  /* 필요 주 수는 아래 reach()와 같은 식(20주 뒤엔 향상 절반)을 거꾸로 푼다 — '약 N주'와 '그 날짜에 닿는 기록'이 서로 맞게 */
  const invW=x=>x<=20?x:20+(x-20)*2;
  const needWlo = Math.max(0, Math.ceil(invW(gap/RATE_HI)));
  const needWhi = Math.max(0, Math.ceil(invW(gap/RATE_LO)));
  const needWme = (tr&&tr.rate>0.01) ? Math.ceil(gap/tr.rate) : null;
  const haveW = g.date ? Math.max(0,Math.floor(daysLeft(g.date)/7)) : null;   /* D-day와 같은 날 수(한국 날짜 기준)로 */
  const nowSec = raceTime(VDOT, g.m)*60;
  const out = {needV:+needV.toFixed(1), gap:+gap.toFixed(1), needWlo, needWhi, needWme, trend:tr,
               needW:Math.round((needWlo+needWhi)/2), fullW:needWhi, haveW,
               nowSec:Math.round(nowSec), goalSec:g.sec};
  if(gap<=0){ out.verdict='already'; return out; }
  /* 날짜까지 갈 수 있는 데까지 — 범위로 */
  /* 향상은 무한히 선형이 아니다 — 20주 넘어가면 절반 속도로 둔화시켜 외삽(경험칙 C; Daniels도 훈련 연차가 쌓일수록 향상 폭이 준다고 적는다) */
  const effW=w=>Math.min(w,20)+Math.max(0,w-20)*0.5;
  const reach=w=>({lo:Math.round(raceTime(VDOT+RATE_LO*effW(w), g.m)*60), hi:Math.round(raceTime(VDOT+RATE_HI*effW(w), g.m)*60)});
  out.reach=reach;
  if(haveW===null){ out.verdict='noDate'; return out; }
  const me = needWme!==null ? needWme<=haveW : null;
  if(needWhi<=haveW || me===true&&needWlo<=haveW){ out.verdict='ok'; return out; }
  if(needWlo<=haveW){ out.verdict='maybe'; }
  else out.verdict='short';
  const r=reach(haveW);
  out.ladderSec = r.lo;                  /* 보수적 쪽(느린 끝)을 연습 목표로 */
  out.ladderFast= r.hi;
  out.ladderV   = +(VDOT+RATE_LO*haveW).toFixed(1);
  const ymd=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());   /* toISOString은 UTC — 한국 오전 9시 전엔 하루 전 날짜 */
  out.dateOk    = (()=>{ const d=new Date(); d.setDate(d.getDate()+needWhi*7); return ymd(d); })();
  out.dateFast  = (()=>{ const d=new Date(); d.setDate(d.getDate()+needWlo*7); return ymd(d); })();
  return out;
}
const DOWIX={'월':1,'화':2,'수':3,'목':4,'금':5,'토':6,'일':0};
const IXDOW=['일','월','화','수','목','금','토'];

/* 목표마다 주의 성격이 다르다 */
function shapeKind(g){ return !g?'health':g.kind==='aero'?'aero_'+((g.aero&&g.aero.mode)||'hr'):g.kind; }
function planShape(kind, nDays){
  const hardMax = nDays>=5?2 : nDays>=3?1 : 0;
  switch(kind){
    case 'race':   return {hard:hardMax,          long:1, longPct:.30, mix:['I','T'], grow:1.08};
    case 'pace':   return {hard:hardMax,          long:1, longPct:.26, mix:['T','I'], grow:1.08};
    case 'finish': return {hard:Math.min(1,hardMax), long:1, longPct:.30, mix:['T'],  grow:1.10};
    case 'weight': return {hard:Math.min(1,hardMax), long:1, longPct:.28, mix:['T'],  grow:1.07};
    case 'back':   return {hard:0,                long:1, longPct:.24, mix:[],       grow:1.05};
    /* 편한 달리기 — 속도 개선: 쉬운 날 위주 + 주 1회 벅차게(역치)로 같은 심박의 속도를 끌어올린다.
       심박 개선: 빠른 날 없이 심박 상한 아래로 양을 쌓는다(유산소 바탕) */
    case 'aero_speed': return {hard:Math.min(1,hardMax), long:1, longPct:.30, mix:['T'], grow:1.07};
    case 'aero_hr':    return {hard:0,                long:1, longPct:.30, mix:[],       grow:1.06};
    /* 케이던스 개선: 걸음 바꾸기 첫 몇 주는 종아리·아킬레스 부담이 새로 생긴다 — 거리 증가를 낮게(경험칙 C). 빠른 날은 1회 그대로 */
    case 'aero_cad':   return {hard:Math.min(1,hardMax), long:1, longPct:.28, mix:['T'], grow:1.03};
    /* 호흡 개선: 쉬운 날 양 + 주 1회 역치(템포) — 역치 훈련은 환기 역치 속도를 끌어올린다(Daniels T, B) */
    case 'aero_breath':return {hard:Math.min(1,hardMax), long:1, longPct:.28, mix:['T'], grow:1.06};
    default:       return {hard:0,                long:1, longPct:.26, mix:[],       grow:1.05};
  }
}

/* 그 사람이 쓸 수 있는 시간으로 거리 상한을 잡는다 — 못 지킬 일정은 안 만든다 */
function timeCapKm(days, twd, twe){
  const ePace=(PACE&&PACE.easy&&midPace(PACE.easy))||(Z.E[0]+Z.E[1])/2;   /* 쉬운 날 1km에 몇 초 — 심박으로 늦춘 실제 이지 속도를 쓴다 */
  let cap=0;
  days.forEach(d=>{ const wkend=(d==='토'||d==='일');
    cap += ((wkend?twe:twd)||40)*60/ePace; });
  return cap;
}


/* ══════════ 대회 찾기 — 국내 마라톤 대회 일정 ══════════
   출처: 마라톤온라인(roadrun.co.kr · marathon.pe.kr). 깃허브 액션이 매일 새벽 4시쯤 races.json으로 받아 둔다(앱이 남의 사이트를 직접 읽을 수 없어서).
   '실시간'이 아니라 하루 한 번이라는 걸 화면에 밝힌다. 원본 링크를 항상 단다. */
const RW_WARM=300, RW_COOL=300;
const RW_LV=[
  {run:30, walk:90, n:8},   /* 0 — 1분이 힘든 사람 */
  {run:60, walk:120,n:6},   /* 1 */
  {run:120,walk:120,n:5},   /* 2 */
  {run:180,walk:120,n:5},   /* 3 */
  {run:300,walk:120,n:4},   /* 4 */
  {run:480,walk:120,n:3},   /* 5 */
  {run:720,walk:120,n:2},   /* 6 */
  {run:[1200,480],walk:120,n:2}, /* 7 — 20분 + 2분 걷기 + 8분 */
  {run:1800,walk:0,  n:1}   /* 8 — 30분 연속 = 졸업 */
];
const RW_CHECK={run:60,walk:120,n:5};
const rwMin=s=>s%60?`${Math.floor(s/60)?Math.floor(s/60)+'분 ':''}${s%60}초`:`${s/60}분`;
function rwRunSec(L){ return Array.isArray(L.run)?L.run.reduce((a,b)=>a+b,0):L.run*L.n; }
function rwLabel(L){ if(Array.isArray(L.run))return `뛰기 ${rwMin(L.run[0])} + 걷기 ${rwMin(L.walk)} + 뛰기 ${rwMin(L.run[1])}`;
  if(!L.walk)return `${rwMin(L.run)} 연속 뛰기`; return `뛰기 ${rwMin(L.run)} × ${L.n}(사이 걷기 ${rwMin(L.walk)})`; }
/* v23.54 전에 만든 일정·기록에 저장된 옛 문구('뛰기 1분 + 걷기 2분 × 6')도 같은 뜻으로 — 걷기는 뛰기 사이에만(6번 뛰면 5번 걷기) */
function rwSegs(L){ const segs=[]; let km=0; const add=(sec,nm,k,rep)=>{ km+=sec*(k==='run'?1/480:1/600); segs.push({to:+km.toFixed(3),nm,end:'time',sec,pace:null,tol:null,rwk:k,rep:rep||null}); };
  add(RW_WARM,'걷기로 시작','warm');
  const runs=Array.isArray(L.run)?L.run:Array(L.n).fill(L.run);
  runs.forEach((r,i)=>{ add(r,'달리기','run',i+1); if(i<runs.length-1&&L.walk)add(L.walk,'걷기','walk',i+1); });
  add(RW_COOL,'걷기로 마무리','cool'); return segs; }
function rwBuild(d,wk,lv,check){ const L=check?RW_CHECK:RW_LV[lv], segs=rwSegs(L), tot=segs.reduce((a,g)=>a+g.sec,0);
  const sum=`${rwLabel(L)} · ${Math.round(tot/60)}분`;
  return {d,wk,type:check?'check':'runwalk',t:check?'기본 상태 체크':`걷기+달리기 ${lv}단계`,dist:0,estKm:+segs[segs.length-1].to.toFixed(2),segs,rw:{lv:check?null:lv,check:!!check,sum,runSec:rwRunSec(L),totSec:tot}}; }
/* 지금 어디까지 왔나 — 기록만 보고 매번 다시 계산한다(저장된 단계 숫자를 믿지 않는다) */
/* 목표 짜기 미리 보기 중의 '처음 시작' 목표 — 저장 전이라 GOAL에 없다. 없으면 '5분쯤 달려요'를 골라도 미리 보기·저장 일정이 체크 2번으로 나왔다 */
var START_PREVIEW=null;
function starterState(){
  const g=START_PREVIEW||((PLAN&&PLAN.goal&&(PLAN.goal.kind==='start'||PLAN.nvRace))?PLAN.goal:(GOAL&&GOAL.kind==='start'?GOAL:null));
  const st=(g&&g.st)||{}, can=+st.can||0;
  const rs=RUNS.filter(r=>r.rw).sort((a,b)=>String(a.date)<String(b.date)?-1:1);
  const checks=rs.filter(r=>r.rw.check&&!r.rw.recheck), needCheck=(can===0||can===2), checksN=checks.length;
  let lv, why='';
  if(needCheck&&checksN<2){ return {phase:'check',checksN,lv:null,ok:0,why:`기본 상태 체크 ${checksN}/2`,g,can}; }
  if(needCheck){ const c=checks.slice(0,2), bad=c.some(r=>r.pain||!r.rw.done), hard=c.some(r=>r.feel==='hard'), easy=c.every(r=>r.feel==='easy');
    lv=bad||hard?0:easy?2:1; why=bad?'통증·미완 → 최저 단계':hard?'힘듦 → 30초 뛰기부터':easy?'2번 모두 쉬움 → 2단계':'적당 → 1단계'; }
  else { lv=can===1?0:can===3?4:can===4?6:can>=5?8:1; why='그대로 시작 · 힘들면↓'; }
  let ok=0, since=null, painN=0, lastPain=false, grad=false;
  rs.filter(r=>!r.rw.check).forEach(r=>{ const d=ldate(r.date).slice(0,10); if(since==null)since=d;
    if(r.pain||!r.rw.done){ painN=r.pain?painN+1:0; lastPain=!!r.pain; lv=Math.max(0,lv-1); ok=0; since=d; return; }
    painN=0; lastPain=false;
    if(lv===8&&r.rw.lv===8&&r.rw.cont===true){ grad=true; return; }   /* v23.34 '쉬지 않고 뛰었다' → 느낌과 상관없이 졸업 */
    if(r.feel==='hard'){ ok=0; return; }
    if(r.feel!=='easy'&&r.feel!=='ok')return;            /* 느낌을 안 고른 날은 올리지도 내리지도 않는다 */
    if(lv===8){ if(r.rw.cont===false||(r.rw.cont==null&&d>=ST_CONT_SINCE))return; grad=true; return; }   /* 아니요·아직 안 물음 → 졸업 아님(이전 기록은 그대로) */
    ok++; if(ok>=2&&(Date.parse(d)-Date.parse(since))>=6*864e5){ lv=Math.min(8,lv+1); ok=0; since=d; } });
  /* 다시 체크 — 마지막 체크(처음 체크 포함)에서 4주가 지나면 같은 체크를 한 번 더 한다. 같은 조건이어야 늘어난 게 보인다 */
  const allC=rs.filter(r=>r.rw.check), lastC=allC.length?ldate(allC[allC.length-1].date).slice(0,10):(rs.length?ldate(rs[0].date).slice(0,10):null);
  const recheckDue=!grad&&!!lastC&&rs.some(r=>!r.rw.check)&&(Date.parse(todayStr())-Date.parse(lastC))>=28*864e5;
  return {phase:grad?'grad':'ladder',checksN,lv,ok,since,painN,lastPain,grad,why,g,can,recheckDue,firstCheck:allC[0]||null}; }
/* 일정의 걷기+달리기·체크 칸은 열 때마다 지금 상태로 다시 만든다 — 일정을 다시 짜지 않아도 단계가 따라온다 */
function rwPickDays(days){ const ix=days.map(x=>(DOWIX[x]+6)%7).sort((a,b)=>a-b); if(ix.length<=3)return days.slice();
  let best=null,score=-1; for(let a=0;a<ix.length;a++)for(let b=a+1;b<ix.length;b++)for(let c=b+1;c<ix.length;c++){ const t=[ix[a],ix[b],ix[c]], gaps=[t[1]-t[0],t[2]-t[1],7-t[2]+t[0]], m=Math.min(...gaps);
    if(m>score){ score=m; best=t; } }
  const W=['월','화','수','목','금','토','일']; return best.map(i=>W[i]); }
/* v23.34 걷기+달리기 졸업 묻기 — 8단계(30분 연속)를 끝까지 하면 '쉬지 않고 뛰었나요?'(초보자 대회 준비와 같은 질문).
   전에는 타이머가 끝나기만 하면 졸업으로 셌다 → 중간에 걸어도 졸업. 네 → 졸업 · 목표 고르기 / 아니요 → 8단계 한 번 더 */
const ST_CONT_SINCE='2026-12-08';
function startPlan(opts,days){
  const g=opts.goal||GOAL, why=[], pick=rwPickDays(days);
  const t0=opts.start?new Date(opts.start+'T00:00:00'):new Date(); t0.setHours(0,0,0,0);
  const st=starterState(), out=[];
  if(pick.length<days.length) why.push(`${days.length}일 중 ${pick.join('·')} 3일만 · 힘줄·뼈 적응 느림 → 격일 (ACSM 주 3~5일, B)`);
  else why.push(`${pick.join('·')} 주 ${pick.length}번 · 격일 쉬는 날`);
  why.push('입문 부상 2배↑(1000시간당 17.8건 vs 7.7건, Videbæk 2015 메타분석 A) → 예방 우선');
  if(st.phase==='check') why.push('첫 2번 체크 · 걷기 5분 → 뛰기 1분 × 5(사이 걷기 2분) → 걷기 5분 · 느낌 따라 단계');
  else why.push(`${st.lv}단계 — ${rwLabel(RW_LV[st.lv])}. ${st.why}.`);
  why.push('같은 단계 2번 "쉬웠음·적당" → 주 1단계↑ · 8주·13주 부상률 동일(20.3% vs 20.8%, Buist 2008 RCT B)');
  why.push('1회 30분 안팎 · 뛰는 시간만↑ · 2주 30%↑ 증가 시 부상↑(Nielsen 2014, B)');
  why.push('"말할 수 있을 만큼" 속도(Persinger 2004, B) · 초기엔 이게 정확');
  if(g&&g.st&&g.st.sym===2) why.push('⚠ 흉통·어지럼·실신·심장 진단 → 시작 전 의사 상담(ACSM 2015, B)');
  let checkLeft=st.phase==='check'?2-st.checksN:0, n=0;
  for(let k=0;k<28;k++){ const d=new Date(t0); d.setDate(d.getDate()+k); const ds=d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
    if(!pick.includes(dowOf(ds)))continue; const wk=Math.floor(k/7)+1;
    if(checkLeft>0){ out.push(rwBuild(ds,wk,0,true)); checkLeft--; }
    else { const lvGuess=Math.min(8,(st.lv==null?1:st.lv)+Math.floor(n/3)); out.push(rwBuild(ds,wk,lvGuess,false)); n++; } }
  const start=new Date(t0); start.setDate(start.getDate()-((start.getDay()+6)%7));
  return {made:new Date().toISOString(),start:start.getFullYear()+'-'+pad(start.getMonth()+1)+'-'+pad(start.getDate()),weeks:4,base:0,goal:g||null,ladder:null,why,days:pick.slice(),sessions:out,starter:true}; }
/* 결과 — 걷기+달리기는 '다 했는지'와 '느낌'만 본다 */
function makePlan(opts){
  opts=opts||{};
  /* 통째로 받아적은 플랜은 앱이 다시 짜지 않는다 — 기록·속도가 바뀌어도 받은 그대로. 목표 짜기에서 새로 정할 때(fresh)만 바뀐다 */
  if(!opts.seasonBase&&PLAN&&PLAN.seasonBase&&opts.goal&&JSON.stringify(opts.goal)===JSON.stringify(PLAN.goal))opts.seasonBase=PLAN.seasonBase;   /* 같은 목표면 주간 상한의 기준(시작 양)을 덩어리마다 새로 잡지 않는다 */
  if(PLAN&&PLAN.imported&&!opts.fresh&&!opts.capFrom&&(!opts.goal||JSON.stringify(opts.goal)===JSON.stringify(PLAN.goal)))
    return Object.assign(JSON.parse(JSON.stringify(PLAN)),{made:new Date().toISOString()});
  const g    = opts.goal || GOAL;
  const days = (opts.days&&opts.days.length ? opts.days
              : opts.keepDays&&PLAN&&PLAN.days&&PLAN.days.length ? PLAN.days
              : SURVEY.days&&SURVEY.days.length?SURVEY.days:['화','목','토']).slice()
              .sort((a,b)=>((DOWIX[a]+6)%7)-((DOWIX[b]+6)%7));
  if(g&&g.kind==='start') return startPlan(opts,days);
  if(g&&['race','finish'].includes(g.kind)&&g.m&&nvInfo()){   /* v23.25 초보자 — 대회 목표는 보관하고 걷기+달리기부터. 졸업하면 대회 일정 */
    const sp=startPlan(opts,days); sp.goal=g; sp.nvRace=true; sp.why.unshift(`초보자 → 걷기+달리기부터 · 30분 연속 뒤 TT → ${NV_NM(g)} 대회 일정`);
    if(!SURVEY.nvSince){ SURVEY=Object.assign({},SURVEY,{nvSince:todayStr()}); DEV.store.set('survey',SURVEY); } return sp; }
  /* 목표 짜기에서 고른 것(연습 목표·빠른 날 수·C 길의 증가율)은 같은 목표로 다시 짤 때도 그대로 — 시간 버튼 한 번에 사라지던 버그 */
  const KEEP=(!opts.fresh&&PLAN&&PLAN.opts&&PLAN.opts.keep&&JSON.stringify(PLAN.goal||null)===JSON.stringify(g||null))?PLAN.opts.keep:null;
  if(KEEP)['practiceSec','hard','growOverride'].forEach(k=>{ if(opts[k]==null&&KEEP[k]!=null)opts[k]=KEEP[k]; });
  const twd  = SURVEY.twd||40, twe=SURVEY.twe||90;
  const shape= planShape(shapeKind(g), days.length);
  if(opts.hardMinus) shape.hard=Math.max(0,shape.hard-opts.hardMinus);
  if(opts.growOverride) shape.grow=opts.growOverride;
  if(opts.hard!=null) shape.hard=Math.max(0,Math.min(2,opts.hard,days.length-1));
   /* 빠른 날은 주 2회까지 — 3회부터 회복이 안 된다(Seiler 80/20 · C, 사용자 결정 2026-11-02) */
  const why  = [];
  const hold=DEV.store.get('holdGrow',null);
  /* '늘리지 않기'는 고른 날부터 2주만 — 시즌 전체(미리 보기 포함)를 평평하게 만들지 않는다 */
  const holdTil=(hold&&!opts.growOverride)?Date.parse(hold)+14*864e5:0;
  const holdStart=Date.parse(opts.start?opts.start+'T00:00:00':todayStr()+'T00:00:00');
  if(holdTil&&holdStart<holdTil){ shape.grow=1.0; why.push(`2주간 급증 → ${new Date(holdTil).getMonth()+1}월 ${new Date(holdTil).getDate()}일까지 동결`); }
  let qDropped=false;

  /* 시작 주간 거리 — 실제로 뛰던 양과 쓸 수 있는 시간 중 작은 쪽 */
  const fromRuns = recentWeekKm();
  const fromSurv = SURVEY.wk||null;
  const cap      = timeCapKm(days,twd,twe);
  let base = Math.max(6,Math.min(220, opts.baseOverride || fromRuns || fromSurv || 12));
  if(opts.baseOverride){ why.push(opts.fromReview?`결산 반영 · 주 ${base.toFixed(0)}km`:`직접 설정 주 ${base.toFixed(0)}km (계산 ${fromRuns?fromRuns.toFixed(0)+'km':'없음'})`); }
  else if(base>cap){ base=Math.max(6,cap); why.push(`시간 한계 · 주 ${base.toFixed(0)}km`); }
  else if(!opts.baseOverride) why.push(fromRuns
    ? `기록 기준 주 ${base.toFixed(0)}km · ${RWK?(RWK.src==='typ'?`4주 평균 ${RWK.avg4.toFixed(0)}km < 1회 거리(${RWK.typ.toFixed(0)}km)×2`:RWK.src==='avg2'?`2주 평균(${RWK.avg2.toFixed(0)}km) > 4주 평균(${RWK.avg4.toFixed(0)}km)`:`최근 4주 평균(안 뛴 주는 0)`):'최근 기록'}`
    : fromSurv?`설문 기준 주 ${base.toFixed(0)}km`:`기록·설문 없음 → 기본 주 ${base.toFixed(0)}km`);
  base=Math.max(6,Math.min(220,base));   /* 120 → 220 — 서브2:30보다 빠른 목표의 훈련량(아래 goalLevel)을 담을 수 있게 */

  why.push(`${days.join('·')} ${days.length}일 → 주 ${days.length}번`);
  if(shape.hard===0) why.push('빠른 날 없음 · 거리 적응');
  else why.push(`빠른 날 주 ${shape.hard}번 · 사이 48시간↑`);

  /* 목표 속도 — 날짜까지 못 닿는 목표면 '그 날짜에 닿을 수 있는 기록'으로 바꿔 쓴다.
     못 갈 속도로 연습시키면 매번 불합격이 나오고, 사람은 앱을 지운다. */
  const fz = feasible(g);
  let gPaceSec = g ? (g.perKm || (g.sec&&g.m ? g.sec/(g.m/1000) : null)) : null;
  let ladder = null;
  const hasRec=!!(PROF.race&&PROF.race.sec);   /* 기록이 없으면 '지금'은 기본값이라 연습 기록(계단)을 만들지 않는다 — 첫날 TT 뒤 다시 */
  if(!hasRec&&fz&&(fz.verdict==='short'||fz.verdict==='maybe')&&g.m) why.push('기록 없음 → 연습 속도는 첫날 TT 뒤 다시 계산');
  if(hasRec&&fz&&(fz.verdict==='short'||fz.verdict==='maybe')&&g.m&&!opts.practiceSec){
    ladder = fz.ladderSec;
    gPaceSec = fz.ladderSec/(g.m/1000);
    why.push(`목표 ${fmtClock(fz.goalSec)} 유지 · ${fz.haveW}주 뒤 ${fmtClock(Math.min(fz.ladderSec,fz.ladderFast))}~${fmtClock(Math.max(fz.ladderSec,fz.ladderFast))} 중 느린 쪽 연습`);
  }
  if(opts.practiceSec&&g&&g.m){
    gPaceSec = opts.practiceSec/(g.m/1000); ladder = opts.practiceSec;
    why.push(`연습 목표: ${fmtClock(opts.practiceSec)}`);
  }

  /* 4주 한 덩어리 — 3주 늘리고 1주 줄인다. 줄이는 주에 실력이 붙는다 */
  const wkKm=[base, base*shape.grow, base*shape.grow*shape.grow, base*0.72];
  const wkRole=['','','','줄이는 주'];
  for(let i=1;i<3;i++) wkKm[i]=Math.min(wkKm[i],Math.max(base,cap));   /* 시간 한계를 말해 놓고 넘기지 않는다 */
  /* 목표 종류마다 주간 상한 — 거리 목표는 거리별(관행 C), 그 외 50~60km. 시작 양의 +40%도 넘지 않는다(경험칙 C). 이게 없으면 완주 목표가 주 100km를 넘었다 */
  { const kTop=(g&&g.m)?(isFullG(g.m)?75:g.m>=21000?60:g.m>=10000?55:50):(g&&(g.kind==='pace'||g.kind==='aero'))?60:50;
    const top=Math.max(base,g&&isFullG(g.m)?kTop:Math.min(kTop,(opts.seasonBase||base)*1.4)); let hit=false;
    for(let i=0;i<4;i++){ if(wkKm[i]>top){ wkKm[i]=top; hit=true; } }
    if(hit) why.push(`주 상한 ${top.toFixed(0)}km · 목표 상한·시작+40% 중 최소 (경험칙 · C)`); }
  if(shape.grow>1.001) why.push(`3주 ${Math.round((shape.grow-1)*100)}%씩↑ · 4주차↓`);
  else if(!holdTil) why.push('이번 덩어리 유지');

  const out=[];
  const dayIx=days.map(d=>DOWIX[d]).sort((a,b)=>a-b);
  let weekendPick = days.includes('토')?'토' : days.includes('일')?'일' : days[days.length-1];
  /* 내가 정한 훈련 요일 — LSD는 그 요일에. 달리는 요일에 없으면 원래 긴 날 자리를 그 요일로 바꾼다(주 횟수는 그대로) */
  const DP=(SURVEY&&SURVEY.dayPref)||{};
  if(DP.long&&DOWIX[DP.long]!=null){ if(!days.includes(DP.long)){ const ix=days.indexOf(weekendPick); if(ix>=0)days.splice(ix,1,DP.long); days.sort((a,b)=>((DOWIX[a]+6)%7)-((DOWIX[b]+6)%7)); dayIx.splice(0,dayIx.length,...days.map(d=>DOWIX[d]).sort((a,b)=>a-b)); }
    weekendPick=DP.long; why.push(`LSD ${DP.long}요일`); }
  /* 빠른 날 요일도 같은 방식 — 달리는 요일에 없으면 긴 날·정한 날이 아닌 가장 가까운 요일과 바꾼다 */
  (DP.hard||[]).forEach(h=>{ if(DOWIX[h]==null||days.includes(h))return; const W=x=>(DOWIX[x]+6)%7;
    const cand=days.filter(x=>x!==weekendPick&&!(DP.hard||[]).includes(x)).sort((a,b)=>Math.abs(W(a)-W(h))-Math.abs(W(b)-W(h)));
    if(!cand.length)return; days.splice(days.indexOf(cand[0]),1,h); days.sort((a,b)=>W(a)-W(b)); dayIx.splice(0,dayIx.length,...days.map(d=>DOWIX[d]).sort((a,b)=>a-b)); });
  { const i=why.findIndex(x=>/^가능한 날이 /.test(x)); if(i>=0)why[i]=`${days.join('·')} ${days.length}일 → 주 ${days.length}번`; }   /* 긴 날·빠른 날 요일을 바꾼 뒤의 실제 요일로 */
  if((DP.hard||[]).length)why.push(`빠른 날 ${DP.hard.join('·')}요일 · 이틀 간격 유지`);

  /* 시작일 — 이번 주에 뛸 날이 둘 이상 남았으면 이번 주 월요일부터 센다.
     아니면 다음 주 월요일. 일정을 만들어 놓고 며칠을 기다리게 하지 않는다. */
  const t0=opts.start?new Date(opts.start+'T00:00:00'):new Date();
  t0.setHours(0,0,0,0);
  const start=new Date(t0); start.setDate(start.getDate()-((start.getDay()+6)%7));
  if(opts.start) why.push(`${+opts.start.slice(5,7)}월 ${+opts.start.slice(8,10)}일 ${dowOf(opts.start)}요일 시작`);
  if(!opts.start){
    const left=dayIx.filter(ix=>{ const z=new Date(start);
      z.setDate(z.getDate()+((ix+6)%7)); return z>=t0; }).length;
    if(left<2){ start.setDate(start.getDate()+7);
      why.push(`${start.getMonth()+1}월 ${start.getDate()}일 월 시작 · 이번 주 제외`); }
    else why.push('이번 주부터 · 지난 요일은 약속에 안 셈');   /* 전엔 '지난 날 생략'이라 적었지만 지난 요일 칸은 일정에 남는다(약속으로 세지 않을 뿐) — 사실대로 */
  }
  /* 대회 전 2주는 거리를 절반으로, 세기는 그대로 — Bosquet 2007 메타분석(A):
     8~14일, 거리 41~60% 줄이기가 가장 효과. 대회 날 이후는 이 덩어리에 넣지 않는다. */
  const raceT = (g&&g.date&&g.kind!=='health'&&g.kind!=='aero') ? Date.parse(g.date+'T00:00:00') : null;
  if(g&&g.kind==='aero'&&g.aero){ const a=g.aero;
    if(a.mode==='cad') why.push(`편한 달리기 — 케이던스: ${a.cad0||'측정 전'} → ${a.cadT}보/분 · 박자 1주 100%, 2주 60%, 3주 30%, 4주 0%(Willy 외 2016, 점점 줄이는 피드백 · B) · 보폭만↓ · 5~10%↑ → 관절 부담↓(Heiderscheit 외 2011 · B) · 거리 유지(C)`);
    else if(a.mode==='breath') why.push(`편한 달리기 — 호흡: ${fmtPace(a.ref)} 강도 ${a.rpe0||'측정 전'} → ${a.rpeT} · 쉬운 날 양 쌓기 · 주 1회 템포(B) · 주 1회 말하기 테스트(Persinger 2004 · Reed 2014 리뷰 · B) · 호흡근 훈련(하루 2번 30회) 기구 있을 때(Illi 2012 · HajGhanbari 2013 · A)`);
    else why.push(a.mode==='speed'
      ? `편한 달리기 — 속도: 심박 ${a.hrCap}↓ ${a.pace0?fmtPace(a.pace0):'측정 전'} → ${fmtPace(a.paceT)} · 평소 ${a.hrCap}↓ · 주1 역치`
      : `편한 달리기 — 심박: ${fmtPace(a.ref)} 심박 ${a.hr0||'측정 전'} → ${a.hrT} · ${a.hrCap}↓로 양 쌓기 · 수 주 소요(경험칙 C)`); }
  let tapered=false;
  if(raceT){
    for(let w=0;w<4;w++){
      const ws=new Date(start); ws.setDate(ws.getDate()+w*7);
      const mid=ws.getTime()+3.5*864e5;          /* 주의 가운데가 대회 전 14일 안이면 */
      if(mid>=raceT-14*864e5 && ws.getTime()<=raceT){
        const prev=wkKm.slice(0,w).filter((_,i)=>wkRole[i]!=='대회 전 줄이기');
        const peak=prev.length?Math.max(...prev):base;
        const daysTo=(raceT-mid)/864e5; wkKm[w]=Math.max(6,peak*(daysTo>7?0.65:0.5)); wkRole[w]='대회 전 줄이기'; tapered=true; }   /* 점진 테이퍼: 2주 전 65%, 대회 주 50% = 평균 42.5% 감소 — Bosquet 2007 · Wang 2023 메타분석의 41~60% 감소 범위 안(v22.41, 전엔 72%라 평균 39%로 범위 아래) */
    }
    if(tapered) why.push(`대회 전 2주 거리↓(65% → 50%) · 속도 유지. 8~14일·41~60% 감소 최적(Bosquet 2007 · Wang 2023 메타분석 · A).`)
  }
  /* ═══ 대회 시즌 — 대회일까지 주마다 다르게 (거리별) ═══
     4주 덩어리를 똑같이 되풀이하지 않는다. 대회까지 남은 주(wtr)로 시기를 정한다:
     기초 → 강화 → 실전 → 줄이기(테이퍼). 줄이는 주는 대회일에서 거꾸로 4주마다 — 덩어리가 바뀌어도 같은 자리.
     · 긴 날 최장: 풀 32km · 하프 22km · 10km 18km · 5km 14km (Pfitzinger·Higdon·Daniels 계획의 관행, C)
     · 긴 날은 주마다 +10%까지만 (Frandsen 2025, B) — 아래 capW
     · 풀 마지막 장거리는 대회 3주 전, 그 뒤 3주 줄이기 / 그 외 2주 (Bosquet 2007 메타분석: 8~14일·41~60% 감소, A — 풀 3주는 관행 C)
     · 빠른 날 종류는 시기마다 바뀐다: 기초 T → 강화 T·I → 실전 T·목표 속도(풀·하프: 긴 날 후반 목표 속도) (Daniels 4단계 · Pfitzinger, C) */
  /* 대회·완주 목표면 시즌으로. 날짜 없는 하프·풀은 16주 시즌으로 본다(관행 C) — 날짜를 정하면 그 날로 다시 센다 */
  const sameG=PLAN&&JSON.stringify(PLAN.goal||null)===JSON.stringify(g||null);
  const seaDate=(g&&(g.kind==='race'||g.kind==='finish')&&g.m)?(g.date?g.date.slice(0,10):opts.seaDate?opts.seaDate:(sameG&&PLAN.seaDate)?PLAN.seaDate:g.m>=21000?addDays(weekMonday(start.getFullYear()+'-'+pad(start.getMonth()+1)+'-'+pad(start.getDate())),16*7-1):null):null;
  if(seaDate&&!g.date) why.push('대회일 없음 → 16주 뒤로 가정');
  const SEA=seaDate?(()=>{ const D=isFullG(g.m)?'M':g.m>=21000?'H':g.m>=10000?'T10':'T5';
    const P={M:{Lmax:32,taperW:3,longT:240,share:.5,wkTop:75,wkRec:'55~70',nm:'풀코스'},H:{Lmax:22,taperW:2,longT:150,share:.42,wkTop:60,wkRec:'40~55',nm:'하프'},T10:{Lmax:18,taperW:2,longT:120,share:.38,wkTop:55,wkRec:'35~50',nm:'10km'},T5:{Lmax:14,taperW:2,longT:100,share:.35,wkTop:50,wkRec:'30~45',nm:'5km'}}[D];
    /* 목표 기록이 빠르면 정점 주간 거리·최장 거리도 커진다 — 전엔 풀코스 정점 75km(또는 시작 양)·최장 32km가 서브3부터 2시간까지 똑같아 속도만 달랐다(2026-11-11 요청).
       목표 기록의 VDOT로 단계를 정한다(풀코스 기준 3:20→75 · 서브3→100 · 2:43→125 · 서브2:30→150 · 2:15→175 · 2:05↓→200km). 하프 0.8 · 10km 0.7 · 5km 0.65배.
       최장: VDOT 60↑(풀 2:43) +3km, 67↑(풀 2:29) +6km. 근거는 준엘리트·엘리트 훈련 관행(C)과 '주간 거리가 많을수록 마라톤 기록이 빨랐다'(Tanda 2011 · B).
       늘리는 속도는 그대로다 — 주마다 8%·4주마다 줄이는 주·한 번 거리 +10%·쓸 수 있는 시간 한계. 지금 뛰는 양에서 한 번에 뛰어오르지 않는다 */
    { let gv=null; try{ if(g.kind==='race'&&g.sec&&g.m)gv=vdotOf(g.m,g.sec/60); }catch(e){}
      if(gv&&isFinite(gv)&&gv>47){ const pts=[[47,75],[54,100],[60,125],[67,150],[75,175],[82,200]]; let top=200;
        for(let i=1;i<pts.length;i++){ if(gv<=pts[i][0]){ const a=pts[i-1], b=pts[i]; top=a[1]+(b[1]-a[1])*(gv-a[0])/(b[0]-a[0]); break; } }
        const f={M:1,H:0.8,T10:0.7,T5:0.65}[D], add=gv>=67?6:gv>=60?3:0;
        P.wkTop=Math.max(P.wkTop,Math.round(top*f)); P.Lmax=P.Lmax+add; P.lvl=Math.round(gv);
        if(P.wkTop>({M:75,H:60,T10:55,T5:50}[D])) P.wkRec=`${Math.round(P.wkTop*0.8)}~${P.wkTop}`; } }
    const raceMon=Date.parse(weekMonday(seaDate)+'T00:00:00');
    const wtrOf=w=>{ const ws=new Date(start); ws.setDate(ws.getDate()+w*7); return Math.round((raceMon-ws.getTime())/6048e5); };
    const phaseOf=wtr=>wtr<P.taperW?'taper':wtr<P.taperW+5?'peak':wtr<P.taperW+10?'build':'base';
    const cutOf=wtr=>wtr>P.taperW&&(wtr-P.taperW)%4===1;
    return Object.assign({D,wtrOf,phaseOf,cutOf},P); })():null;
  if(SEA){
    /* 주간 거리 — 줄이는 주는 대회 기준 자리에. 그 외엔 앞 주보다 grow만큼. 테이퍼는 정점 대비 */
    let last=opts.prevPeak||null, peak=0; tapered=false;
    for(let w=0;w<4;w++){ const wtr=SEA.wtrOf(w), ph=SEA.phaseOf(wtr);
      if(ph==='taper'){ const pk=Math.max(peak,base), f=SEA.D==='M'?[0.4,0.6,0.75][wtr]:[0.5,0.65][wtr];   /* 풀: Pfitzinger 'Advanced Marathoning' 3주 테이퍼(3주 전 20~25% · 2주 전 40% · 대회 주 60% 줄임) = 평균 41.7% 감소 · 그 외 42.5% — 메타분석 41~60% 범위 안(v22.42) */
        wkKm[w]=Math.max(6,pk*(f||0.5)); wkRole[w]='대회 전 줄이기'; tapered=true; continue; }
      /* v22.14 — 예외는 처음 짜는 일정만. 전엔 '이어서 확정'이 그 주 안(월요일 새벽)에 돌아 이번 주 회복 주·TT가 빠졌고(예상 화면엔 12/1 TT), 11/2·11/30 두 덩어리 모두 회복 주 없이 8주가 됐다(실제 백업 2026-11-30) */
      if(SEA.cutOf(wtr)&&!(w===0&&!opts.fromReview&&(!opts.start||(()=>{ const ws=new Date(start); return Date.now()-ws.getTime()<7*864e5&&Date.now()>=ws.getTime(); })()))){ wkKm[w]=Math.max(6,(last||base)*0.72); wkRole[w]='줄이는 주'; continue; }
      /* 정점 주간 — 거리별 상한(관행 C)과 시작 양의 +40%(급격한 증가를 막는 경험칙 C) 중 작은 쪽. 시간 한계도 넘지 않는다 */
      const top=SEA.D==='M'?Math.max(base,SEA.wkTop):Math.max(base,Math.min(SEA.wkTop,Math.max(opts.seasonBase||base,recentWeekKm()||0,SEA.lvl?base:0)*1.4));   /* 풀코스는 시작 양 기준 상한 없음(사용자 결정 2026-11-02) — 주마다 8%·4주마다 줄이는 주·+10% 사다리·거리별 상한 75km만. 그 외 +40% */   /* 기준(시작 양)은 지금 실제로 뛰는 양보다 낮게 남지 않는다 — 옛 덩어리의 작은 값이 남아 시즌 내내 평평해지던 버그 */   /* 풀코스는 +60%까지(사용자 선택 · 경험칙 C), 그 외 +40% */
      const gw=(holdTil&&(()=>{ const ws=new Date(start); ws.setDate(ws.getDate()+w*7); return ws.getTime()<holdTil; })())?1:(holdTil?planShape(shapeKind(g),days.length).grow:shape.grow);
      let k=last==null?Math.min(base,Math.max(top,base)):Math.max(w===0&&opts.prevPeak?Math.min(base,top):0,Math.min(last*gw,top,Math.max(base,cap)));
      /* 블록 안에서 줄이는 주가 아니면 앞 주보다 적어지지 않는다 — 상한·안전선에 걸리면 줄이지 않고 유지 (A-6) */
      if(w>0&&last!=null&&k<last-0.01){ k=last; if(!why.some(x=>/유지 — 상한/.test(x))) why.push(`${w+1}주차 거리 유지 — 상한(거리별 최대·안전선)에 닿아 더 늘리지 않음`); }
      wkKm[w]=k; wkRole[w]=''; last=k; peak=Math.max(peak,k); }
    const w0=SEA.wtrOf(0);
    { const i=why.findIndex(x=>/힘든 날 사이엔 최소 하루\(48시간\)/.test(x)); if(i>=0)why[i]=why[i].replace('최소 하루(48시간)','72시간(사흘)'); }
    why.push(`${SEA.nm} 대회 ${w0}주 전 · '${{base:'기초',build:'강화',peak:'실전',taper:'대회 전 줄이기'}[SEA.phaseOf(w0)]}' 시기 · 기초 → 강화 → 실전 → 줄이기 (Daniels·Pfitzinger 관행, C).`);
    why.push(`긴 날 +10% · 최장 ${SEA.Lmax}km${SEA.D==='M'?' — 최종 장거리: 3주 전':''} · 4주↓ (Frandsen 2025 · B / 최장 거리는 관행 · C).${SEA.D==='M'?' 긴 날 ≤ 주간 절반 (Higdon 계획 등 관행 · C).':''}`);
    why.push(`감량 주 첫 빠른 날 = TT ${SEA.D==='T5'?3:5}km → 목표 재설정 (Daniels·Pfitzinger 관행, C).`);
    if(tapered) why.push(SEA.D==='M'?'거리 75% → 60% → 40% · 속도 유지 (41~60% 감소 · 21일 이하 — Bosquet 2007 · Wang 2023 메타분석 · A / 주별 값은 Pfitzinger · C).':'2주 거리만 65% → 50% · 속도 유지 (Bosquet 2007 · Wang 2023 메타분석 · A).');
    const lc=Math.floor(Math.min(SEA.longT,twe)*60/midPace(PACE.long)*2)/2;
    if(lc<SEA.Lmax*0.9) why.push(`⚠ 주말 ${fmtHM(twe*60)} · 1km ${fmtPace(midPace(PACE.long))}면 긴 날 ${lc}km 한계 · ${SEA.nm} 최장 ${SEA.Lmax}km(${fmtHM(SEA.Lmax*midPace(PACE.long))}) → 플랜 → 전체 고치기에서 시간↑`);
    if(SEA.lvl) why.push(`목표 기록 기준 정점 주간 ${SEA.wkRec}km · 최장 ${SEA.Lmax}km — 빠른 목표일수록 훈련량↑ (준엘리트·엘리트 관행 · C / Tanda 2011 · B). 주마다 8%↓로만 늘림.`);
    if(Math.max(...wkKm)<+SEA.wkRec.split('~')[0]) why.push(`정점 주간 ${Math.max(...wkKm).toFixed(0)}km · ${SEA.nm} ${SEA.wkRec}km(관행 · C) · 급증 = 부상 위험 → 점진 증가`);
    if(SEA.D==='M') why.push('VDOT·Riegel 풀코스 예상 → 주간 거리 적으면 과대평가 (Vickers & Vertosick 2016 · B).');
    if(cap<SEA.Lmax*2&&SEA.D==='M') why.push(`⚠ 주 ${cap.toFixed(0)}km 한계 · 정점 55~70km+(관행 · C; 주간 거리가 많을수록 마라톤 기록이 빨랐다 — Tanda 2011 · B)`);
  }
  const wantTest = needTest()&&!opts.noTest;   /* 미리 보기 덩어리: 앞에서 TT로 이미 잴 예정이면 또 넣지 않는다 */
  if(wantTest) why.push(`검증된 기록 없음 → 첫날 TT ${((opts.goal&&opts.goal.m)||0)>=10000?5:2}km 전력 · 예상 기록·훈련 속도`);

  let prevHard=opts.prevHard?new Date(opts.prevHard+'T00:00:00'):null, hardCut=false, prevLong=planPrevLong(start,opts), testDone=false, dayCut=false, seaPrevLong=0, seaPeakLong=opts.peakLong||0, seaHist=(opts.longHist||[]).slice();
  /* 반복 세션의 최소 거리: 웜업 + 반복 + 사이 쉬기 + 쿨다운 1km (0.5km 단위 올림) */
  const fitKm=(wu,n,len,rest)=>Math.ceil((wu+n*len+(n-1)*rest+1)*2)/2;
  const fitN=(tot,wu,n,len,rest)=>Math.max(2,Math.min(n,Math.floor((tot-wu-1+rest)/(len+rest))));
  for(let w=0; w<4; w++){
    let km=wkKm[w]; const taper=!!wkRole[w], raceTaper=wkRole[w]==='대회 전 줄이기';
    const wtr=SEA?SEA.wtrOf(w):null, phase=SEA?SEA.phaseOf(wtr):null;
    /* 이번 주에 쓸 날짜들 */
    const dates=[];
    for(let i=0;i<7;i++){
      const d=new Date(start); d.setDate(d.getDate()+w*7+i);
      if(dayIx.includes(d.getDay()) && !(raceT&&d.getTime()>=raceT) && !(opts.start&&d<t0)) dates.push(d);
    }
    if(!dates.length) continue;

    /* 테스트 러닝은 첫 주 첫날 하나만 — 그날은 훈련이 아니라 측정이다 */
    const fut   = dates.filter(d=>d>=t0);
    /* 시즌 점검 TT가 들어가는 주(줄이는 주)·대회 주에는 2km TT를 따로 넣지 않는다 — 이틀 연달아 TT가 되거나 대회 주에 전력 달리기가 생겼다 */
    const seaTTwk = SEA&&wkRole[w]==='줄이는 주'&&phase!=='taper';
    const testD = (wantTest&&!testDone&&fut.length>1&&!seaTTwk&&!raceTaper) ? fut[0] : null;
    if(testD) testDone=true;
    let pick  = dates.filter(d=>d!==testD);
    /* 하루 최소 3km인데 주간 거리가 그만큼 안 되면 뛰는 날 수를 줄인다 — '주 7km 시작'이라 말하고 16km를 짜면 거짓말이다 */
    const minDay=opts.baseOverride?4:Math.max(4,(typicalRunKm()||0)*0.6);   /* 하루 최소 = 4km(약 30분 · Daniels E 최소) 또는 평소 거리의 60% — 회복조깅만 3km 허용 (A-5) */
    if(pick.length>=3&&pick.length*minDay>km*1.15){
      const n=Math.max(pick.length>=3?Math.min(3,pick.length):2,Math.min(pick.length,Math.floor(km/minDay+0.34)));
      if(n<pick.length){ const keep=new Set(); const wkd=pick.find(d=>IXDOW[d.getDay()]===weekendPick); if(wkd)keep.add(wkd);
        for(let i=0;i<n;i++){ const ix=Math.round(i*(pick.length-1)/Math.max(1,n-1)); keep.add(pick[ix]); if(keep.size>=n)break; }
        pick=pick.filter(d=>keep.has(d)); const km0=km; km=Math.max(km,pick.length*minDay);
        if(!dayCut){ dayCut=true; why.push(`주 ${km0.toFixed(0)}km · 하루 최소 ${minDay.toFixed(0)}km → ${days.length}일 중 ${pick.length}일만 달리기`); } }
      else km=Math.max(km,pick.length*minDay); }
    /* 롱런 하나, 고강도 몇 개, 나머지는 쉬운 날 */
    const longD = pick.find(d=>IXDOW[d.getDay()]===weekendPick) || pick[pick.length-1];
    const hardN = raceTaper ? Math.min(1,days.length>=3?(shape.hard||1):shape.hard) : taper?Math.max(0,shape.hard-1):SEA&&((phase==='base'&&wtr%2)||(phase==='peak'&&wtr%2&&(SEA.D==='M'||SEA.D==='H')))?Math.min(1,Math.max(days.length>=3?1:0,shape.hard)):SEA?Math.max(days.length>=3?1:0,shape.hard):shape.hard;   /* 주 2일이면 빠른 날 없음(planShape) — 시즌이라고 1회를 강제하면 긴 날 다음 날 인터벌이 붙었다 */
    /* 바닥값(A-5): 역치 본 운동 20분(≈ 20×60/T km) 또는 주간 10% 중 큰 쪽 · 인터벌 3회 또는 2.4km.
       주간 거리가 작아 둘 다 넣으면 질 세션이 주간 20%를 넘길 때는 빠른 날을 1회(역치)로 줄인다 — 자극 미달 세션 둘보다 제대로 된 하나 (Daniels, C) */
    const tFloorKm=Math.round(20*60/Z.T*10)/10, iLen0=Math.max(0.4,Math.min(1.6,+(240/Z.I).toFixed(1))), iFloorKm=Math.max(2.4,3*iLen0);
    let hardNx=hardN, qNote=null;
    if(hardNx>=2&&Math.max(tFloorKm,km*0.10)+iFloorKm>km*0.20){ hardNx=1; qNote=`주 ${km.toFixed(0)}km — 템포런 20분(${tFloorKm}km)과 인터벌 ${iFloorKm}km를 둘 다 넣으면 질 세션이 20%를 넘음 → 빠른 날 1회(역치)`; }
    /* 시즌의 빠른 날 종류 — 시기별 (위 주석). 풀코스 강화기의 I는 격주 */
    const seaMix = !SEA?null : phase==='taper'?['GP'] : phase==='base'?(wtr%2?['T']:['T','I'])
      : phase==='build'?(SEA.D==='M'?(wtr%2?['T','I']:['T','GP']):SEA.D==='H'?['T','I']:['I','T'])
      : (SEA.D==='M'||SEA.D==='H')?(wtr%2?['T']:['T','GP']):['I','GP'];   /* 풀·하프: 긴 날 후반 목표 속도 주(홀수)엔 주중 목표 속도를 빼고 역치만 — 한 주에 목표 속도가 겹치지 않게 (C) */
    /* 긴 날 바로 앞뒤는 비운다. 이어서 힘든 날이 오면 둘 다 망친다 */
    const near=d=>Math.abs(d-longD)<=864e5*1.5||(prevLong&&Math.abs(d-prevLong)<=864e5*1.5);
    let pool = pick.filter(d=>d!==longD&&!near(d));
    /* 비울 수 없으면 긴 날 옆에 붙이지 않고 빠른 날 수를 줄인다 — 전엔 긴 날 다음 날 템포·인터벌이 붙었다 */
    if(pool.length<hardN&&hardN>0&&!why.some(x=>/긴 날 앞뒤/.test(x))) why.push('긴 날 앞뒤는 비움 → 빠른 날 줄임 · 요일을 더 띄우면 늘어남');
    /* 힘든 날은 서로 이틀 이상 띄운다(지난주 마지막 힘든 날 포함). 못 띄우면 개수를 줄인다 —
       '주 3회'를 골라도 요일상 불가능하면 이어 붙이지 않는다 */
    const hardD=[];
    if(qNote&&!why.some(x=>/둘 다 넣으면/.test(x))) why.push(qNote);
    if(hardNx>0&&pool.length){
      const ok=set=>{ const all=(prevHard?[prevHard]:[]).concat(testD?[testD]:[]).concat(set).sort((a,b)=>a-b);   /* TT(측정)도 전력 달리기 — 빠른 날과 같은 간격을 둔다 */
        for(let i=1;i<all.length;i++) if(all[i]-all[i-1]<(SEA?3:2)*864e5-1)return false; return true; };   /* 시즌에선 빠른 날 사이 72시간 — 앱 선(D). Pfitzinger 책은 '힘든 날 뒤 회복 날 하루 이상 · 템포런끼리는 4일'이고 72시간이라는 값은 없음(2026-12-02 원문 확인) */
      const combos=(arr,k,st=0,cur=[],out=[])=>{ if(cur.length===k){out.push(cur.slice());return out;}
        for(let i=st;i<arr.length;i++){ cur.push(arr[i]); combos(arr,k,i+1,cur,out); cur.pop(); } return out; };
      const spread=set=>{ const a=set.slice().sort((x,y)=>x-y); let m=99; for(let i=1;i<a.length;i++)m=Math.min(m,a[i]-a[i-1]); return a.length>1?m:0; };
      for(let k=Math.min(hardNx,pool.length);k>=1&&!hardD.length;k--){
        const good=combos(pool,k).filter(ok);
        const pfH=(DP.hard||[]).map(x=>DOWIX[x]), pfN=set=>set.filter(d=>pfH.includes(d.getDay())).length;   /* 정해 둔 빠른 날 요일을 먼저 — 이틀 간격 규칙은 그대로 지킨다 */
        if(good.length){ good.sort((a,b)=>pfN(b)-pfN(a)||spread(b)-spread(a)||(k===1?Math.abs(a[0]-pool[Math.floor((pool.length-1)/2)])-Math.abs(b[0]-pool[Math.floor((pool.length-1)/2)]):0)); hardD.push(...good[0]); }
      }
      if(hardD.length<hardNx&&!hardCut){ hardCut=true; why.push(testD&&!hardD.length?'TT가 있는 주 → 빠른 날 따로 없음 (TT가 전력 달리기 · 간격 유지)':`빠른 날 이틀 간격(주 ${hardD.length}회) · 연속 금지`); }   /* 전엔 TT 주에도 '빠른 날 이틀 간격(주 0회)'라 적어, 바로 위 '빠른 날 주 1번'과 어긋나 보였다 */
      if(hardD.length)prevHard=Math.max(...hardD);
    }
    if(testD&&!(prevHard&&prevHard>testD))prevHard=testD;
    prevLong=longD;

    const longCap = Math.min(ovGet().longMax||999, Math.floor(Math.min(150,twe)*60/midPace(PACE.long)*2)/2);   /* Daniels L 2시간 30분 · 주말에 쓸 수 있는 시간 이내 */
    /* 한 번 거리 안전선 — 최근 30일 최장 +10%를 주마다 한 단계씩(Frandsen 2025 · B). 기록이 없으면 적용 안 함 */
    const capW = (()=>{ const c=opts.capFrom||sessionCap(); return c?Math.round(c*Math.pow(1.1,opts.capFrom?w+1:w)*2)/2:999; })();   /* capFrom = 미리 보기에서 앞 덩어리의 가장 긴 날(그만큼 뛰었다고 본다) */
    /* 달리는 날이 적으면 긴 날 몫을 키운다 — 주 30%쯤은 5~6일 뛰는 사람 기준이라, 3~4일 뛰는 사람은 그 몫으로는 주간 거리를 채울 수 없었다
       (주 40km를 3일에: 긴 날 10.5 + 쉬운 날 6·6 = 22.5km, 말한 기준의 56% — 모의 2026-11-18). 2일 50% · 3일 40% · 4일 34% (주 3일 계획들의 관행, C). 시간·+10% 안전선·직접 정한 최장은 그대로 */
    const lp=Math.max(shape.longPct, pick.length<=2?0.50:pick.length===3?0.40:pick.length===4?0.34:shape.longPct);
    let longKm = Math.min(longCap, capW, Math.max(4, Math.round(km*lp*2)/2));
    /* 긴 날을 실제로 묶은 항 — 경고·설명이 '어느 항 때문인지'를 추측하지 않고 이 값을 읽는다 */
    const byOf=T=>{ const m=Math.min(...Object.values(T)); return ['manual','time','ladder','weekly','phase'].find(k=>T[k]!=null&&T[k]<=m+0.25)||'weekly'; };
    let longBy=byOf({manual:ovGet().longMax||999, time:Math.floor(Math.min(150,twe)*60/midPace(PACE.long)*2)/2, ladder:capW, weekly:Math.max(4, Math.round(km*lp*2)/2)});
    let longUp=true;
    if(SEA){ /* 시즌 긴 날 — 최장까지 사다리, 줄이는 주는 앞 주의 72%, 최장에 닿으면 다음 긴 날은 2/3로 쉬어 간다 */
      const pl=w===0?(opts.prevLong||longest30()||0):(seaPrevLong||0);
      let tgt=phase==='peak'?SEA.Lmax:phase==='build'?Math.round(SEA.Lmax*0.9*2)/2:Math.round(SEA.Lmax*0.75*2)/2;   /* 기초기는 최장의 75%까지 — 긴 시즌에 28km+를 너무 자주 뛰지 않게 (관행 3~4번, C) */   /* 최장 거리는 실전기에만 — 그 전엔 90%까지 (28km 넘는 날 3~4번이 관행, C) */
      if(phase==='taper'){ const pk=Math.max(seaPeakLong,pl,8); tgt=SEA.D==='M'?pk*[0.3,0.5,0.75][wtr]:pk*[0.35,0.6][wtr]; }
      else if(wkRole[w]==='줄이는 주') tgt=Math.max(6,pl*0.72);   /* 주간 거리와 같은 판정 — 첫 주는 줄이는 주가 아니다 */
      else if(pl>=tgt*0.95) tgt=SEA.Lmax*0.66;
      const lcS=Math.min(ovGet().longMax||999, Math.floor(Math.min(SEA.longT,twe)*60/midPace(PACE.long)*2)/2);
      /* +10% 안전선은 '최근 4주(30일) 가장 긴 날' 기준 — 줄인 주 다음에 한꺼번에 뛰어오르지 않게 (Frandsen 2025 · B) */
      if(!seaHist.length)seaHist.push(opts.capFrom||longest30()||0);
      const lad=Math.max(...seaHist.slice(-4)); const capL=lad?Math.round(lad*1.1*2)/2:999;
      longKm=Math.max(4,Math.round(Math.min(tgt,capL,lcS,Math.max(km*SEA.share,8))*2)/2); seaHist.push(longKm);
      longBy=(phase==='taper'||wkRole[w]==='줄이는 주'||tgt<SEA.Lmax*0.9)&&tgt<=Math.min(capL,lcS,Math.max(km*SEA.share,8))+0.25?'phase'
        :byOf({manual:ovGet().longMax||999, time:Math.floor(Math.min(SEA.longT,twe)*60/midPace(PACE.long)*2)/2, ladder:capL, weekly:Math.max(km*SEA.share,8), phase:tgt});
      if(km<longKm/SEA.share)km=Math.min(Math.max(km,longKm/SEA.share),Math.max(km,cap));   /* 긴 날이 주간의 상한 비율을 넘지 않게 주간을 맞춘다(시간 한계 안) */
      longUp=longKm>pl+0.25; seaPrevLong=longKm; if(phase!=='taper')seaPeakLong=Math.max(seaPeakLong,longKm); }
    if(capW<999&&Math.round(km*lp*2)/2>capW&&!why.some(x=>/30일 가장/.test(x))) why.push(`긴 날 ≤ 30일 최장(${fmtKm1(opts.capFrom||longest30()||0)}km) +10%(Frandsen 2025).`);
    const rest = km - longKm - (testD?4.5:0);
    const easyDs = pick.filter(d=>d!==longD&&!hardD.includes(d));
    /* 빠른 날이 쉬운 날보다 조금 길다 — 웜업·쿨다운이 붙으니까 */
    const units=easyDs.length + hardD.length*1.15;
    let unit=Math.max(3, rest/Math.max(1,units));
    let easyKm=Math.max(4,Math.round(unit*2)/2), hardKm=Math.round(unit*1.15*2)/2;
    /* 빠른 날의 길이는 주간 거리에 비례하지 않는다 — 웜업 2~3km + 본 운동(T는 주간의 10%, I는 8% 이내) + 쿨다운 1~2km (Daniels).
       주간 거리가 커져도 남는 거리는 쉬운 날·긴 날로 간다. 24km짜리 템포런은 템포런이 아니다 */
    const hardMax=Math.round((Math.min(10,km*0.10)+5)*2)/2;
    if(hardKm>hardMax&&hardD.length){ const over=(hardKm-hardMax)*hardD.length; hardKm=hardMax;
      if(easyDs.length){ easyKm=Math.min(Math.max(3,longKm-1), Math.round((easyKm+over/easyDs.length)*2)/2); } }
    if(capW<999){ easyKm=Math.min(easyKm,Math.max(3,capW-1)); hardKm=Math.min(hardKm,capW); }
    easyKm=Math.min(easyKm,Math.max(6,Math.round(longKm*0.5*2)/2));   /* 쉬운 날이 긴 날의 절반을 넘으면 '긴 날'의 의미가 없다 (관행 C) — 모든 목표 */   /* 쉬운 날이 긴 날의 절반을 넘으면 '긴 날'의 의미가 없다 (관행 C) */   /* 쉬운 날·빠른 날도 한 번 거리 안전선 안 */
    /* 주간 거리 유지가 '쉬운 날 ≤ 긴 날 절반'보다 먼저다 — 절반 규칙(관행 C)만 지키면 달리는 날이 적은 사람은 평소 뛰던 양보다 크게 줄어든 일정을 받았다(위 설명).
       모자라면 쉬운 날을 긴 날보다 1km 짧은 데까지 늘린다(긴 날이 가장 긴 날인 것은 지킨다). 한 번 거리 안전선도 그대로 */
    { const tt0=testD?4.5:0, tot0=longKm+easyKm*easyDs.length+hardKm*hardD.length+tt0;
      if(easyDs.length&&tot0<km*0.97){ const need=Math.floor(((km-longKm-hardKm*hardD.length-tt0)/easyDs.length)*2)/2, top=Math.min(Math.max(3,longKm-1), capW<999?Math.max(3,capW-1):999), e2=Math.min(need,top);
        if(e2>easyKm+0.01){ easyKm=e2; if(!why.some(x=>/주간 거리 유지가 먼저/.test(x))) why.push('쉬운 날이 긴 날의 절반을 넘음 — 주간 거리 유지가 먼저 · 긴 날보다는 짧게'); } } }
    /* 합이 이번 주 목표를 넘으면 줄인다. 넘치면 계획이 아니라 거짓말이 된다 */
    const tot=longKm+easyKm*easyDs.length+hardKm*hardD.length;
    if(tot>km*1.03&&tot>longKm){
      const f=(km-longKm)/(tot-longKm);
      easyKm=Math.max(4,Math.round(easyKm*f*2)/2);   /* 이지런 바닥 4km (A-5) */
      hardKm=Math.max(4,Math.round(hardKm*f*2)/2);
    }

    let ttOver=0;
    dates.forEach(d=>{
      if(d!==testD&&!pick.includes(d))return;   /* 날 수를 줄인 주 — 빠진 날은 쉬는 날 */
      const ds=d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
      let s;
      if(d===testD){
        { const gm=(opts.goal&&opts.goal.m)||0; let k=(gm>=10000&&!SURVEY.nvGrad)?5:2; if(capW<999&&testRun(k).dist>capW)k=2;   /* 한 번 거리 한도(+10%)를 넘는 5km TT(앞뒤 포함 9km) 대신 2km */
          s={d:ds,wk:w+1,t:`TT ${k}km`,...testRun(k)}; }   /* 10km 이상 목표는 5km TT — 예상 기록 근거로 2km는 너무 짧다 */
      } else if(d===longD){
        s={d:ds,wk:w+1,t:`길게 ${longKm}km`,...long(longKm)}; s.longBy=longBy;
        /* 실전기 긴 날 후반을 목표 속도로 (Pfitzinger 'MP long run', C) — 풀 최대 12km·하프 최대 5km, 줄이는 주·테이퍼 제외 */
        if(SEA&&phase==='peak'&&!taper&&wtr%2&&gPaceSec&&(SEA.D==='M'||SEA.D==='H')&&longKm>=12){
          const mp=Math.min(SEA.D==='M'?12:5,Math.round(longKm*(SEA.D==='M'?0.35:0.25)*2)/2), cdK=s.segs[s.segs.length-1].to-s.segs[s.segs.length-2].to;
          const mainEnd=+(longKm-cdK-mp).toFixed(2), gp=Math.round(gPaceSec);
          if(mainEnd>s.segs[0].to+2){ const seg=s.segs; seg[1].to=mainEnd; seg.splice(2,0,{to:+(mainEnd+mp).toFixed(2),nm:'목표 속도',pace:[gp-3,gp+3],tol:5,hard:true});
            s.t=`길게 ${longKm}km · 후반 ${mp}km 목표 속도`; s.mpFinish=mp; } }
        /* 기초기 긴 날 후반 목표 속도 3~5km — 지친 다리로 대회 속도 익히기 (Pfitzinger 지구력 시기 MP 피니시, C).
           긴 날 거리가 늘어나는 주·줄이는 주는 뺀다 — 거리와 강도를 같은 주에 같이 올리지 않는다 (결정 2026-11-09) */
        if(SEA&&phase==='base'&&!taper&&!longUp&&gPaceSec&&(SEA.D==='M'||SEA.D==='H')&&longKm>=12&&!s.mpFinish){
          const mp=Math.max(3,Math.min(5,Math.round(longKm*0.2))), cdK=s.segs[s.segs.length-1].to-s.segs[s.segs.length-2].to;
          const mainEnd=+(longKm-cdK-mp).toFixed(2), gp=Math.round(gPaceSec);
          if(mainEnd>s.segs[0].to+2){ const seg=s.segs; seg[1].to=mainEnd; seg.splice(2,0,{to:+(mainEnd+mp).toFixed(2),nm:'목표 속도',pace:[gp-3,gp+3],tol:5,hard:true});
            s.t=`길게 ${longKm}km · 후반 ${mp}km 목표 속도`; s.mpFinish=mp; } }
        if(taper)s.role=wkRole[w];
      } else if(hardD.includes(d)&&SEA&&wkRole[w]==='줄이는 주'&&hardD.indexOf(d)===0&&phase!=='taper'){
        /* 시즌 점검 TT — 줄이는 주(다리가 덜 지친 주)의 첫 빠른 날. 기록으로 VDOT·모든 속도를 다시 맞춘다 (Daniels: 경기·TT로 VDOT 갱신 · Pfitzinger 중간 점검 경기, C) */
        let ttK=SEA.D==='T5'?3:5; if(capW<999&&testRun(ttK).dist>capW)ttK=testRun(3).dist<=capW?3:2; s={d:ds,wk:w+1,t:`TT ${ttK}km — 실력 점검`,...testRun(ttK),role:wkRole[w]}; s.seaTT=true; testDone=true; ttOver=Math.max(0,s.dist-hardKm);   /* 이 TT가 측정을 겸한다 — 뒤 주에 2km TT를 또 넣지 않는다 */
      } else if(hardD.includes(d)&&capW<7){
        /* 한 번 거리 한도가 7km보다 짧으면 빠른 날(웜업+본 운동+쿨다운 6.5km↑)을 못 넣는다 — 쉬운 날로, 거리가 늘면 다시 (+10%, Frandsen 2025 · B) */
        s={d:ds,wk:w+1,t:`천천히 ${easyKm}km`,...easy(easyKm)};
        if(!why.some(x=>/빠른 날 대신/.test(x)))why.push(`한 번 거리 한도 ${fmtKm1(capW)}km → 빠른 날 대신 쉬운 날 · 늘면 다시`);
      } else if(hardD.includes(d)){
        const mixL=seaMix||shape.mix, kind=mixL[hardD.indexOf(d)%Math.max(1,mixL.length)]||'T';
        const goalDay = gPaceSec && (SEA ? kind==='GP' : (w===1||w===2) && hardD.indexOf(d)===hardD.length-1);
        /* 빠른 날 그날 거리 — 바닥(6~7km)을 채우려 이지런을 끼워 넣어도 그 주 긴 날보다 길게 하지 않는다. 긴 날이 그 주 가장 긴 날이다(관행 C).
           전엔 주 3일·적게 뛰는 사람에게 '페이스주 7km'(500m × 2 + 이지런 2.25km)가 토요일 LSD 5km보다 길었다(모의 2026-11-20). 본 운동에 꼭 필요한 거리(fit)는 줄이지 않는다 */
        const qT=(fl,fit)=>Math.max(fit,Math.min(Math.max(fl,hardKm),longKm));
        if(goalDay&&SEA&&(SEA.D==='M'||SEA.D==='H')&&!raceTaper){
          /* 풀·하프 실전기 주중 목표 속도 — 3km(풀)·2km(하프) 구간을 이어서 (Pfitzinger MP 훈련, C). 주간 20% 상한은 아래에서 다시 맞춘다 */
          /* 쉬지 않고 이어서 — 풀 6~10km · 하프 4~6km, 주간의 ~14% (Pfitzinger MP run, C) */
          const mp=Math.max(SEA.D==='M'?6:4,Math.min(SEA.D==='M'?10:6,Math.round(km*0.14*2)/2)), wu=2, tot=mp+wu+2, gp=Math.round(gPaceSec);
          s={d:ds,wk:w+1,type:'goalpace',dist:tot,t:`목표 속도 ${mp}km 이어서`,segs:[{to:wu,nm:tm('warm'),pace:PACE.warmIn,tol:'ceil'},{to:wu+mp,nm:'목표 속도',pace:[gp-3,gp+3],tol:5,hard:true},{to:tot,nm:tm('cool'),pace:PACE.coolOut||PACE.easyIn,tol:null}],reps:1,repTarget:gp,repLen:mp,qvol:mp,bout:mp*gp};
        } else if(goalDay){
          const nn=fitN(Math.max(7,hardKm),1.5,Math.max(2,Math.min(4,Math.round(Math.min(8,km*0.12)/2))),2,restKm(120,PACE.recJog));
          s={d:ds,wk:w+1,t:`목표 속도 2km × ${nn}`,...goalPaceRun(qT(7,fitKm(1.5,nn,2,restKm(120,PACE.recJog))),2,nn,gPaceSec)};
        } else if(kind==='I'){
          /* 한 번에 3~5분 걸리는 길이를 먼저 정한다. 0.5km짜리 '빠르게'는
             심장이 반응하기 전에 끝나서 힘만 든다. 양은 횟수로 맞춘다. */
          const len=iLen0;
          let n=Math.max(3,Math.min(6,Math.floor(Math.min(10,km*0.08)/len)));   /* 상한(주간 8%·10km)까지 채운다 · 최소 3회 (A-5) */
          if(n*len<2.4) n=Math.min(8,Math.ceil(2.4/len));
          while(capW<999&&n>2&&fitKm(2,n,len,0.5)>capW)n--;   /* 그날 전체 거리 ≤ 한 번 거리 한도 */
          const tgt=sessTgt('interval');
          s={d:ds,wk:w+1,t:`빠르게 ${kmLab(len)} × ${n}`,...interval(Math.min(qT(6,fitKm(2,n,len,0.5)),Math.max(capW<999?capW:99,fitKm(2,n,len,0.5))),2,n,len,tgt,0.5,null)};
        } else {
          /* 벅차게 — 한 번에 5~15분. 주간 10% 안에서 길이와 횟수를 잡는다 */
          const cp=Math.max(km*0.10, 20*60/Z.T);   /* 본 운동 = 20분 이상 또는 주간 10% 중 큰 쪽 (A-5 · Daniels T 20분, C) — 20분 거리는 반올림하지 않은 값으로: 0.1km로 반올림한 값의 95%를 쓰면 19분에 조금 못 미치는 조합(18분 58초)이 통과했다 */
          let len=2, n=2, bestOver=Infinity;   /* cp의 95% 이상을 채우는 (길이×횟수) 중 넘침이 가장 적은 것 — 같으면 긴 반복 */
          const fitsCap=(L,N)=>{ const f=fitKm(2,N,L,restKm(Math.max(60,Math.round(L*60)),PACE.recJog)); return (capW>=999||f<=capW)&&f<=longKm+0.01; };   /* 그 주 긴 날보다 길지 않게도 — 주 15km·긴 날 5.5km 사람에게 템포 2km×2(그날 7.5km)가 나오던 것(시즌 모의 2026-11-20). 맞는 조합이 없으면 아래 가장 작은 조합 */   /* 웜업·쿨다운·사이 조깅까지 더한 그날 거리도 한 번 거리 한도(+10%) 안 — 9km 템포가 30일 최장 7.5km 사람에게 나오던 것 */
          /* 본 운동 상한 — 전엔 모든 수준이 2km×5(본 운동 10km, 그날 약 15km)에서 멈춰, 주 100km 넘게 뛰는 빠른 목표는 주간 10%를 채우지 못했다.
             목표 수준(목표 기록의 VDOT)에 따라: 서브3 수준(54)부터 본 운동 13km(그날 약 18km) · 서브2:30 수준(67)부터 16km(약 21km) · 한 번 3km까지(T 속도로 15분 안, Daniels C) (2026-11-11 결정) */
          const tLvl=(SEA&&SEA.lvl)||0, tMax=tLvl>=67?16:tLvl>=54?13:10, tLens=tMax>10?[3,2,1.5,1]:[2,1.5,1], tN=tMax>10?6:5;
          for(const L of tLens) for(let N=2;N<=tN;N++){ const v=N*L; if(v>tMax+0.01||v<cp*0.95||!fitsCap(L,N))continue; const over=v-cp; if(over<bestOver-0.01){ bestOver=over; len=L; n=N; } }
          if(bestOver===Infinity){ len=1; n=2; for(const L of tLens) for(let N=tN;N>=2;N--){ if(N*L<=tMax+0.01&&fitsCap(L,N)&&N*L>n*len){ len=L; n=N; } } }
          const tgt=sessTgt('threshold');
          const tRest=Math.max(60,Math.round(len*60));   /* Daniels 크루즈 인터벌: 일:휴 5:1 → 1km마다 약 1분 */
          /* 가장 작은 조합(1km × 2)도 웜업 2km로는 긴 날을 넘으면 웜업을 1.5km로 — 긴 날 5km 사람에게 템포 그날 5.5km가 남던 것(시즌 모의 2026-11-20) */
          const tRR=restKm(tRest,PACE.recJog), wuT=fitKm(2,n,len,tRR)<=longKm+0.01?2:1.5;
          s={d:ds,wk:w+1,t:`벅차게 ${kmLab(len)} × ${n}`,...thresh(Math.min(qT(6,fitKm(wuT,n,len,tRR)),Math.max(capW<999?capW:99,fitKm(wuT,n,len,tRR))),wuT,n,len,tgt,0.35,tRest)};
        }
        if(taper)s.role=wkRole[w];
      } else {
        /* 리커버리런은 '힘든 날·긴 날 다음 날'의 짧은 달리기(≤6km, 40분 안쪽)다 — Daniels·Pfitzinger.
           그 외 쉬운 날은 이지런. 첫 주·줄이는 주라고 전부 리커버리로 부르지 않는다 */
        const prevD=new Date(d); prevD.setDate(prevD.getDate()-1);
        const afterHard=(prevHard&&Math.abs(prevD-prevHard)<864e5/2)||(prevLong&&Math.abs(prevD-prevLong)<864e5/2)||hardD.some(x=>Math.abs(prevD-x)<864e5/2)||Math.abs(prevD-longD)<864e5/2;
        const slow = afterHard && easyKm<=6;
        s = slow ? {d:ds,wk:w+1,t:`회복조깅 ${easyKm}km`,...recovery(easyKm)}
                 : {d:ds,wk:w+1,t:`천천히 ${easyKm}km`,...easy(easyKm)};
        if(taper)s.role=wkRole[w];
      }
      out.push(s);
    });
    /* 주 합계가 이번 주 목표(km)를 넘으면 — TT·목표 속도 이어 달리기처럼 정해진 길이의 날 때문 — 쉬운 날에서 덜어 맞춘다.
       그래야 '주마다 8%·줄이는 주 72%'가 실제 합계에서도 지켜진다 */
    { const wkSum=out.filter(x=>x.wk===w+1).reduce((a,x)=>a+(x.dist||0),0); ttOver=Math.max(ttOver>0.4?ttOver:0, wkSum-km*1.02); }
    /* 긴 날 후반 목표 속도도 빠른 날 — 다음 빠른 날과 72시간 띄우게 기억한다 */
    { const mp=out.filter(x=>x.wk===w+1&&x.mpFinish).map(x=>new Date(x.d.slice(0,10)+'T00:00:00')); if(mp.length){ const t=Math.max(...mp); prevHard=prevHard?new Date(Math.max(prevHard,t)):new Date(t); } }
    if(ttOver>0.4){ const E=out.filter(x=>x.wk===w+1&&(x.type==='easy'||x.type==='recovery')); let left=ttOver;
      E.forEach((x,i)=>{ const cut=Math.min(Math.max(0,x.dist-(x.type==='recovery'?3:4)),Math.round(left/(E.length-i)*2)/2); if(cut>0){ const nk=x.dist-cut, j=out.indexOf(x);
        out[j]=Object.assign({d:x.d,wk:x.wk,t:x.type==='recovery'?`회복조깅 ${nk}km`:`천천히 ${nk}km`},x.type==='recovery'?recovery(nk):easy(nk),x.role?{role:x.role}:{}); left-=cut; } }); }
  }

  /* 대회 주 — 긴 날은 없다. 전날은 3km + 스트라이드, 그 주 남은 날은 짧게 (테이퍼 마지막 주 관행 C · Bosquet 2007 A) */
  if(SEA&&seaDate){ const rm=weekMonday(seaDate), eve=addDays(seaDate,-1);
    out.forEach((x,i)=>{ const d=String(x.d).slice(0,10); if(weekMonday(d)!==rm||d>=seaDate)return;
      if(d===eve){ out[i]=Object.assign({d:x.d,wk:x.wk,t:'천천히 3km + 스트라이드',role:'대회 전 줄이기',note:'대회 전날 — 3km + 스트라이드 3×20초'},easy(3)); return; }
      if(x.type==='long'){ const k=Math.min(8,x.dist||8); out[i]=Object.assign({d:x.d,wk:x.wk,t:`천천히 ${k}km`,role:'대회 전 줄이기'},easy(k)); } });
    if(out.length&&seaDate>=out[0].d.slice(0,10)&&seaDate<=addDays(weekMonday(out[out.length-1].d),6)) why.push(`${seaDate.slice(5).replace('-','.')} 대회 — 긴 날 제외 · 전날 3km`); }

  /* 문헌 상한(T 주간 10% · I 8% · R 5%)을 넘는 세션은 조용히 줄인다.
     경고창을 띄우는 대신 앱이 알아서 맞춘다. 사용자가 할 일이 아니다. */
  const kmByWk={}; out.forEach(s=>{kmByWk[s.wk]=(kmByWk[s.wk]||0)+(s.dist||0);});
  out.forEach((s,i)=>{
    const T=TYPES[s.type]||{}; if(!T.cap||!s.reps||!s.repLen)return;
    const w2=kmByWk[s.wk]||0; if(!(w2>0))return;
    const capKm = qualCap(s.type,w2,g&&g.m);
    const minLen = s.type==='threshold'?1
                 : s.type==='interval'?Math.max(0.4,Math.ceil(TYPES.interval.bout[0]/s.repTarget*10)/10) : 0.4;   /* 이보다 짧으면 자극이 안 된다 */
    const floorQ = s.type==='threshold'?(Z&&Z.T?20*60/Z.T*0.95:0) : s.type==='interval'?2.4 : 0;   /* 이 아래로는 깎지 않는다 (A-5) */
    let guard=14;
    while(s.qvol>capKm+0.01&&guard--){
      if(s.reps>2){ if((s.reps-1)*s.repLen<floorQ-0.01)break; shrinkReps(s,s.reps-1); }
      else if(+(s.repLen-0.5).toFixed(2)>=minLen){ if(s.reps*(s.repLen-0.5)<floorQ-0.01)break; shrinkReps(s,s.reps,+(s.repLen-0.5).toFixed(2)); }
      else break;
    }
    /* 템포런: 횟수만 줄여서는 못 맞출 때 길이×횟수를 다시 고른다 — 전엔 1.5km×3(4.5km)이 상한 4.35km를 0.15km 넘으면, 2회로 줄이면 20분 바닥(3.6km) 아래라 줄이지 못하고
       그날을 통째로 쉬운 날로 바꿨다('주간 거리 부족 → 빠른 날 제외'). 2km×2(4km)면 바닥과 상한 사이에 들어간다(모의 2026-11-18 · 풀코스 3:59 주 44km의 2주차) */
    if(s.type==='threshold'&&s.qvol>capKm+0.01){ let bL=0,bN=0; for(const L of [3,2,1.5,1]) for(let N=2;N<=6;N++){ const v=N*L; if(L<minLen||v>capKm+0.01||v<floorQ-0.01||v>=s.qvol)continue; if(v>bL*bN+0.01){ bL=L; bN=N; } }
      if(bN) shrinkReps(s,bN,bL); }
    if(s.qvol>capKm+0.01&&s.qvol>floorQ*1.25){            /* 그래도 넘치면 빠르게 뛰는 날 자체를 뺀다 — 단 바닥 근처(바닥의 125% 이내)면 그대로 둔다 (A-5) */
      const k2=s.dist; qDropped=true;
      out[i]=Object.assign({d:s.d,wk:s.wk,t:`천천히 ${k2}km`},easy(k2),s.role?{role:s.role}:{});
    }
  });
  if(gPaceSec&&!SEA&&out.some(s=>s.type==='goalpace')) why.push(`목표 속도(1km ${fmtPace(gPaceSec)}) 2·3주차 → 당일 적응`);
  if(SEA&&gPaceSec&&out.some(s=>s.type==='goalpace'||s.mpFinish)) why.push(`실전 시기 목표 속도(1km ${fmtPace(gPaceSec)}) 주 1회${(SEA.D==='M'||SEA.D==='H')?' · 긴 날 후반':''} (C).`);
  if(qDropped) why.push('주간 거리 부족 → 빠른 날 제외');
  /* A-6: 세션 조합(빠른 날 종류·긴 날 사다리) 때문에 줄이는 주가 아닌데 앞 주보다 합이 적으면, 쉬운 날에 0.5km씩 보태 앞 주 이상으로 */
  { const sumW=w=>out.filter(x=>x.wk===w).reduce((a,x)=>a+(x.dist||0),0);
    for(let w=2;w<=4;w++){ if(wkRole[w-1])continue; const prev=sumW(w-1); if(!(prev>0))continue; let need=prev-sumW(w); if(need<=0.01)continue;
      const E=out.filter(x=>x.wk===w&&(x.type==='easy'||x.type==='recovery')), lg=out.find(x=>x.wk===w&&x.type==='long'), lim=Math.max(6,lg?lg.dist*0.6:6);   /* 이 보정에서만 긴 날의 60%까지 */
      let guard=40; while(need>0.01&&guard--){ let did=false; for(const x of E){ if(need<=0.01)break; if(x.dist+0.5>lim+0.01)continue; const j=out.indexOf(x); const nk=+(x.dist+0.5).toFixed(1); out[j]=Object.assign({d:x.d,wk:x.wk,t:`${x.type==='recovery'?'회복조깅':'천천히'} ${nk}km`},x.type==='recovery'?recovery(nk):easy(nk),x.role?{role:x.role}:{}); E[E.indexOf(x)]=out[j]; need-=0.5; did=true; } if(!did)break; }
      if(need>0.01&&!why.some(x=>/합이 앞 주보다/.test(x))) why.push(`${w}주차 합이 앞 주보다 적음 — 쉬운 날 상한(긴 날 절반)에 닿아 더 보태지 않음`); } }
  /* 자동 점검 — 만든 일정이 스스로 정한 규칙을 어기면 숨기지 않고 알린다 */
  { const HD=x=>['threshold','interval','goalpace','rep','mpace'].includes(x.type)||x.mpFinish, H=out.filter(HD).sort((a,b)=>a.d<b.d?-1:1), bad=[];
    for(let i=1;i<H.length;i++){ const gap=(Date.parse(H[i].d.slice(0,10))-Date.parse(H[i-1].d.slice(0,10)))/864e5; if(gap<2)bad.push(`${H[i-1].d.slice(5,10).replace('-','.')}·${H[i].d.slice(5,10).replace('-','.')} 빠른 날 연속`); }
    [...new Set(out.map(x=>x.wk))].forEach(w=>{ const T=out.filter(x=>x.wk===w&&HD(x)&&!x.mpFinish).map(x=>x.type); if(T.length>1&&new Set(T).size<T.length&&!(SEA&&SEA.wtrOf(w-1)<SEA.taperW))bad.push(`${w}주차 같은 종류 빠른 날 ${T.length}번`); });
    if(bad.length) why.push('⚠ 자동 점검: '+bad.join(' · ')+' — 요일 변경 시 재구성'); }
  if(g&&g.kind==='weight') why.push('체중 목적 → 천천히 오래');
  if(g&&g.date) why.push(`${+g.date.slice(5,7)}월 ${+g.date.slice(8,10)}일까지 ${Math.max(0,Math.floor(daysLeft(g.date)/7))}주 남음`);

  /* 쉬운 날 최소 거리 — 평소 뛰는 거리의 60% 아래로는 내리지 않는다(주간 합은 그만큼 늘고, 이유를 적는다) */
  { const typ=opts.baseOverride?null:typicalRunKm(); if(typ&&typ>=5){ const floor=Math.round(typ*0.6*2)/2; let bumped=0;
      out.forEach(x=>{ if(['easy','recovery'].includes(x.type)&&x.dist&&x.dist<floor){ const ns=x.type==='easy'?easy(floor):recovery(floor); Object.assign(x,ns,{t:`${tm(x.type)} ${floor}km`}); bumped++; } });
      /* 긴 날은 쉬운 날보다 길어야 '긴 날'이다 */
      out.forEach(x=>{ if(x.type==='long'&&x.dist&&x.dist<floor+1.5){ const L=Math.round((floor+1.5)*2)/2; Object.assign(x,long(L),{t:`${tm('long')} ${L}km`}); } });
      if(bumped) why.push(`평소 ${typ.toFixed(0)}km → 쉬운 날 ${floor}km 이상`); } }
  /* 그 주 긴 날보다 긴 날이 있으면 이지런·리커버리런 구간을 줄인다 — 긴 날이 그 주 가장 긴 날이다(관행 C).
     맨 끝(주간 합 맞추기·쉬운 날 최소 거리 뒤)에 둔다 — 앞에 두면 합 맞추기가 쉬운 날에 다시 보태 쉬운 날 3.5km > 긴 날 2km가 남았다(시즌 모의 2026-11-20).
     전엔 주 3일·적게 뛰는 사람에게 '페이스주 7km'(본 운동을 500m × 2로 줄인 뒤에도 그날 거리는 그대로, 남은 거리는 이지런 2.25km)가 토요일 LSD 5km보다 길었다(모의 2026-11-20).
     본 운동·웜업·쿨다운은 건드리지 않는다 — 이지런 구간이 없으면 그대로 */
  { let trimmed=false; const EZ=tm('easy'), RC=tm('recovery');
    out.forEach(s=>{ if(!s||s.type==='long'||!Array.isArray(s.segs)||!(s.dist>0))return; const lg=out.find(x=>x.wk===s.wk&&x.type==='long'); if(!lg||!(s.dist>lg.dist+0.01))return;
      const k=s.segs.findIndex(g=>(g.nm===EZ||g.nm===RC)&&!g.hard); if(k<1)return; const len0=+(s.segs[k].to-s.segs[k-1].to).toFixed(2), len=Math.max(0,len0-(s.type==='easy'||s.type==='recovery'?1:0)), cut=Math.min(len,+(s.dist-lg.dist).toFixed(2)); if(!(cut>0.01))return;
      for(let j=k;j<s.segs.length;j++)s.segs[j].to=+(s.segs[j].to-cut).toFixed(2);
      if(s.segs[k].to-s.segs[k-1].to<0.05)s.segs.splice(k,1);
      s.dist=+(s.dist-cut).toFixed(2); if(s.type==='easy'||s.type==='recovery')s.t=`${s.type==='recovery'?'회복조깅':'천천히'} ${s.dist}km`; trimmed=true; });
    /* 이지런 구간을 1km 남기고 다 줄여도 웜업·쿨다운 때문에 긴 날보다 긴 쉬운 날 — 입문자 '천천히 2.5km'(웜업 1 + 이지런 1 + 쿨다운 0.5) > 긴 날 2km(시즌 모의 2026-11-20).
       쉬운 날·회복 날은 전 구간이 천천히라 긴 날 거리로 새로 짠다(구간 구성은 같은 규칙) */
    out.forEach(s=>{ if(!s||!(s.type==='easy'||s.type==='recovery')||!(s.dist>0))return; const lg=out.find(x=>x.wk===s.wk&&x.type==='long'); if(!lg||!(lg.dist>0)||!(s.dist>lg.dist+0.01))return;
      Object.assign(s,(s.type==='easy'?easy:recovery)(lg.dist),{t:`${s.type==='recovery'?'회복조깅':'천천히'} ${lg.dist}km`}); trimmed=true; });
    /* 빠른 날은 이지런 구간이 없어 위에서 못 줄인다 — 페이스주 5km(웜업 1.5 + 1km×2 + 쿨다운 1.4) > 긴 날 4.5km(시즌 모의 2026-11-20).
       본 운동은 그대로 두고 쿨다운(0.5km까지)·웜업(1km까지) 순으로 줄인다. 그래도 길면 그대로 둔다(본 운동이 긴 날보다 긴 것은 계획 쪽에서 막는다) */
    out.forEach(s=>{ if(!s||s.type==='long'||!Array.isArray(s.segs)||s.segs.length<2||!(s.dist>0))return; const lg=out.find(x=>x.wk===s.wk&&x.type==='long'); if(!lg||!(s.dist>lg.dist+0.01))return;
      let ex=+(s.dist-lg.dist).toFixed(2); const G=s.segs, n=G.length, WM=tm('warm'), CL=tm('cool');
      if(G[n-1].nm===CL){ const c=+(G[n-1].to-G[n-2].to).toFixed(2), cut=Math.max(0,Math.min(ex,+(c-0.5).toFixed(2))); if(cut>0.01){ G[n-1].to=+(G[n-1].to-cut).toFixed(2); ex=+(ex-cut).toFixed(2); } }
      if(ex>0.01&&G[0].nm===WM){ const w=G[0].to, cut=Math.max(0,Math.min(ex,+(w-1).toFixed(2))); if(cut>0.01){ G.forEach(g=>{ g.to=+(g.to-cut).toFixed(2); }); ex=+(ex-cut).toFixed(2); } }
      const nd=+G[G.length-1].to.toFixed(2); if(nd<s.dist-0.01){ if(s.t)s.t=s.t.replace(new RegExp(String(s.dist).replace('.','\\.')+'km'),nd+'km'); s.dist=nd; trimmed=true; } });
    if(trimmed&&!why.some(x=>/긴 날보다 긴 날 없게/.test(x)))why.push('그 주 긴 날보다 긴 날 없게 — 이지런·리커버리런 구간을 줄임'); }
  out.forEach(termSess);
  /* 케이던스·호흡 — 날마다 무엇을 할지 일정에 적는다 */
  if(g&&g.kind==='aero'&&aeroX(g.aero)){ const a=g.aero, st0=start.getFullYear()+'-'+pad(start.getMonth()+1)+'-'+pad(start.getDate()); if(!a.since)a.since=st0;
    if(a.mode==='cad'&&a.cadT) out.forEach(x=>{ if(['easy','recovery','long'].includes(x.type)&&x.dist){ x.cadT=a.cadT; x.cadFb=CAD_FB[Math.min(3,aeroWeekIx(a,x.d.slice(0,10)))]; } });
    if(a.mode==='breath'){ const wks={}; out.forEach(x=>{ if(x.type==='easy'&&x.dist)(wks[weekMonday(x.d)]=wks[weekMonday(x.d)]||[]).push(x); });
      Object.values(wks).forEach(L=>{ const x=L[Math.floor((L.length-1)/2)]; if(x)x.talkCheck=a.ref; }); } }
  const w1=out.filter(x=>x.wk===1).reduce((a,x)=>a+(x.dist||0),0);
  if(w1>base*1.15) why.push(`하루·긴 날 최소 4km → 시작 주 ${fmtKm1(w1)}km`);   /* '1주차'라고 쓰면 화면 위의 목표 주차(2주차 등)와 어긋나 보인다 — 이 숫자는 이 4주 일정의 첫 주다 */
  return {made:new Date().toISOString(),
          start:start.getFullYear()+'-'+pad(start.getMonth()+1)+'-'+pad(start.getDate()),
          weeks:4, base:+(w1||base).toFixed(1),   /* base = 실제 1주차 거리 — 화면의 '주간 거리'와 같은 숫자 */ goal:g||null, ladder, why, days:days.slice(), sessions:out, season:SEA?2:0, opts:KEEP?PLAN.opts:undefined, seasonBase:opts.seasonBase||+base.toFixed(1), seaDate:seaDate||undefined};
}

/* 저장된 일정이 있으면 그걸 쓰고, 없으면 예전 하드코딩 일정을 쓴다 */
/* 일정은 만든 날의 속도를 구간마다 적어 둔다. 개인 기준이 바뀌면 쉬운 구간(준비·마무리·사이 쉬기·
   회복·이지·롱런 본 구간)은 지금 기준으로 다시 맞춘다. 빠른 구간 목표는 건드리지 않는다. */
function refreshEasyPaces(sess){
  if(!sess||!sess.segs||!PACE)return sess;
  const t=sess.type;
  sess.segs.forEach(g=>{
    if(g.hard||g.fixed||!g.pace)return;   /* fixed = 받아적은 플랜에 적힌 속도 — 그대로 둔다 */
    const nm=g.nm||'';
    const k=/사이 쉬기|회복 조깅|레스트/.test(nm)?'rest':/준비|웜업|마무리|쿨다운/.test(nm)?'wc':'main';
    let np=null;
    /* 만들 때(easy·long·recovery·repsBuild)와 같은 정의로 되돌린다 — 웜업은 더 천천히(warmIn), 쿨다운은 coolOut. 세 곳의 정의가 달라 화면·판정이 어긋났다 */
    const cool=/마무리|쿨다운/.test(nm);
    if(k==='rest') np=PACE.recJog;
    else if(k==='wc') np= cool?(PACE.coolOut||PACE.easyIn) : (PACE.warmIn||PACE.easyIn);   /* 웜업은 어느 날이든 하나 — warmIn */
    else if(t==='recovery') np=PACE.rec; else if(t==='easy') np=PACE.easy; else if(t==='long') np=PACE.long;
    else if(nm===tm('easy')) np=PACE.easy;   /* 빠른 날 안의 '이지런' 구간도 지금 속도로 */
    if(np) g.pace=[Math.round(np[0]),Math.round(np[1])];
    if(k==='wc') g.tol=cool?null:'ceil';   /* 예전에 저장된 일정의 웜업(±20초)도 지금 규칙(상한만)으로 */
  });
  if(t==='recovery') sess.ceiling=Math.round(PACE.recCeil);
  else if(t==='easy'||t==='long') sess.ceiling=Math.round(PACE.easyCeil);
  /* 아직 안 뛴 앞날의 템포·인터벌도 지금 기준(sessTgt)으로 — 기준표는 5'23"인데 이번 주 일정은 만든 날 속도 5'26"로 남아 있었다.
     뛴 날·지난날·받아 적은 일정(fixed)은 그대로 둔다 */
  let tg=null, td=''; try{ tg=(t==='threshold'||t==='interval')?sessTgt(t):null; td=todayStr(); }catch(e){ const d=new Date(); td=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); }   /* 부팅 중엔 todayStr가 아직 없다 */
  if(tg&&sess.d&&sess.d.slice(0,10)>=td&&!(()=>{ try{ return RUNS.some(r=>r.planId===sess.d); }catch(e){ return false; } })()&&!sess.segs.some(g=>g.hard&&g.fixed)){
    sess.segs.forEach(g=>{ if(g.hard)g.pace=[tg-3,tg+3]; }); sess.repTarget=tg; if(sess.repLen)sess.bout=sess.repLen*tg; }
  /* 목표 속도 구간도 같은 폭(±3초, 판정 5초) — 예전 일정의 ±5초·8초를 앞날에 한해 맞춘다 */
  try{ if(sess.d&&sess.d.slice(0,10)>=td) sess.segs.forEach(g=>{ if(g.hard&&!g.fixed&&g.pace&&g.pace[1]-g.pace[0]===10&&g.tol===8){ const m=(g.pace[0]+g.pace[1])/2; g.pace=[m-3,m+3]; g.tol=5; } }); }catch(e){}
  return sess;
}
function goalKey(g){ return g?[g.kind,g.m||0,(g.aero&&g.aero.mode)||''].join(':'):''; }
function pastSlim(s,g){ return {gk:s.gk||goalKey(g),d:s.d,t:s.t,type:s.type,dist:(typeof DIST!=='undefined'&&DIST[s.d])||s.dist||0,role:s.role||null,reps:s.reps||null,repLen:s.repLen||null}; }
function planRecoverPast(){ try{
  if(!PLAN||!PLAN.sessions||!PLAN.sessions.length||PLAN.pastFix)return;
  const first=String(PLAN.sessions[0].d).slice(0,10), pv=DEV.store.get('planPrev',null), have=new Set((PLAN.past||[]).map(x=>String(x.d).slice(0,10)+'|'+x.t));
  let add=[];
  if(pv&&pv.plan) add=add.concat(pv.plan.past||[],(pv.plan.sessions||[]).filter(x=>x.type!=='off').map(x=>pastSlim(x,pv.plan.goal)));
  const since=addDays(todayStr(),-366);   /* 일정에 붙은 기록 — 최근 1년 */
  RUNS.forEach(r=>{ if(!r.planId||String(r.planId).startsWith('free-')||!isRun(r))return; const d=String(r.planId).slice(0,10);   /* 'free-날짜'는 일정이 아니다 — 전엔 문자열 비교가 우연히 걸러 줬다 */ if(d>=first||(since&&d<since))return;
    if(!add.some(x=>String(x.d).slice(0,10)===d)) add.push({d:r.planId,t:r.name||'달리기',type:r.type||'easy',dist:+r.planKm||+r.km||0,role:null}); });
  add=add.filter(x=>{ const d=String(x.d).slice(0,10), k=d+'|'+x.t; if(d>=first||have.has(k))return false; have.add(k); return true; });
  if(add.length){ PLAN.past=(PLAN.past||[]).concat(add).sort((a,b)=>a.d<b.d?-1:1); PLAN.since0=PLAN.since0||weekMonday(PLAN.past[0].d); }
  PLAN.pastFix=1; DEV.store.set('plan',PLAN);
}catch(e){ console.warn('recover past',e); } }
/* 주차 = 지금 진행 중인 목표를 시작한 주부터 (목표 목록의 시작일). 그 전 주는 이전 목표 — 지우지 않고 날짜로 보여 준다 */
/* 월요일 결산으로 진행 중이던 4주가 오늘부터 새로 짜였으면 한 번 되돌린다 — 직전 일정(같은 목표·더 이른 시작·아직 안 끝난 4주) */
function planRestoreBlock(){ try{
  if(!PLAN||!PLAN.sessions||DEV.store.get('blockFix',0))return; DEV.store.set('blockFix',1);
  const pv=DEV.store.get('planPrev',null), op=pv&&pv.plan; if(!op||!op.sessions||!op.start||!PLAN.start)return;
  const t=todayStr(), recent=PLAN.made&&Date.now()-Date.parse(PLAN.made)<4*864e5, last=op.sessions.length?String(op.sessions[op.sessions.length-1].d).slice(0,10):'';
  if(!recent||!goalKey(op.goal)||goalKey(op.goal)!==goalKey(PLAN.goal)||!(op.start<PLAN.start)||last<t)return;
  /* 바뀐 뒤 뛰거나 직접 고친 날은 옮겨 담는다 */
  const keep=PLAN.sessions.filter(x=>RUNS.some(r=>r.planId===x.d)||x.edited), kd=new Set(keep.map(x=>String(x.d).slice(0,10)));
  const cur=PLAN; op.sessions=op.sessions.filter(x=>!kd.has(String(x.d).slice(0,10))).concat(keep).sort((a,b)=>a.d<b.d?-1:1);
  op.past=(cur.past||[]).filter(x=>String(x.d).slice(0,10)<op.start);
  DEV.store.set('planPrev',{at:new Date().toISOString(),plan:cur,goal:GOAL});
  PLAN=op; DEV.store.set('plan',PLAN); BLOCK=loadPlan(); setTimeout(()=>{ try{ toast(`${+op.start.slice(5,7)}.${+op.start.slice(8,10)} 시작 일정으로 되돌림`); }catch(e){} },1500);
}catch(e){ console.warn('restore block',e); } }
function loadPlan(){
  const base=(PLAN&&PLAN.sessions&&PLAN.sessions.length) ? PLAN.sessions : buildBlock();
  base.forEach(termSess); base.forEach(refreshEasyPaces); base.forEach(fixRestDist);
  return mergeCustom(base);
}
/* 이미 지난 날·이미 뛴 날은 다시 짜도 바뀌지 않는다 — 기록이 붙어 있는 일정이 사라지거나 다른 훈련으로 바뀌면 안 된다.
   같은 목표를 다시 계산할 때(속도 재계산·기록 반영)는 내가 직접 고친 앞날의 일정도 그대로 둔다 */
function planPrevLong(start,opts){ try{
  const sS=start.getFullYear()+'-'+String(start.getMonth()+1).padStart(2,'0')+'-'+String(start.getDate()).padStart(2,'0'), lo=addDays(sS,-2);
  let d=opts&&opts.prevLongD?String(opts.prevLongD).slice(0,10):null;
  if(!d){ const L=((typeof PLAN!=='undefined'&&PLAN&&PLAN.sessions)||[]).filter(x=>x.type==='long').map(x=>String(x.d).slice(0,10))
      .concat((typeof RUNS!=='undefined'?RUNS:[]).filter(r=>r.type==='long').map(r=>ldate(r.date).slice(0,10)));
    d=L.filter(x=>x<sS&&x>=lo).sort().pop()||null; }
  return d&&d<sS&&d>=lo?new Date(d+'T00:00:00'):null; }catch(e){ return null; } }
/* ───────── 일정 규칙 마지막 점검 — 어떤 길로 만들어진 일정이든 저장 전에 한 번 더 본다 ─────────
   규칙은 일정을 짜는 곳(makePlan)·미루는 곳(shiftFrom)·TT 적용에 따로따로 들어 있어, 그 사이(다시 짤 때 남겨 둔 훈련 + 새로 짠 훈련, 주 중간에 시작한 첫 주,
   어제 이미 빠른 날을 뛴 다음 날 다시 짜기)에서 빠른 날이 LSD 옆이나 다른 빠른 날 48시간 안에 놓였다(2026-11-11 무작위 시즌 시험).
   앱이 놓은 빠른 날만 고친다: ① 같은 주 쉬운 날과 날짜 맞바꾸기 ② 안 되면 그 빠른 날을 쉬운 달리기로(개수를 줄인다) ③ TT가 LSD와 붙으면 LSD를 쉬운 달리기로.
   사용자가 직접 옮기거나 고친 날·이미 뛴 날은 건드리지 않는다. 목표 날짜 뒤의 훈련은 뺀다 */
/* 확정 일정이 끝나는 일요일 — 밀린 훈련은 원래 날짜(moved)로 센다. 밀려서 이 날을 넘어가면 다음 주가 그 훈련 하나만 있는 '확정 주'가 되고,
   예상 일정은 그다음 주부터 이어져 그 주 나머지가 통째로 '쉬는 날'로 보였다(2026-11-22 사용자 화면: 5주차 11.30 이지런 하나 + 6일 쉬는 날) */
let RUNS=DEV.store.get('runs',[]), SHOES=DEV.store.get('shoes',[]);
let DIST=DEV.store.get('dist',{});   // 세션별 거리 임의 수정값
const pad=n=>String(n).padStart(2,'0');
const fmtPace=s=>{if(!isFinite(s)||s<=0||s>1800)return "--'--\"";
  const r=Math.round(s);return Math.floor(r/60)+"'"+pad(r%60)+'"';};
function fmtClock(sec){sec=Math.max(0,Math.round(sec));const h=Math.floor(sec/3600),
  m=Math.floor(sec%3600/60),s=sec%60;return h?`${h}:${pad(m)}:${pad(s)}`:`${m}:${pad(s)}`;}
const hrZone=b=>{for(const[lo,hi,nm]of ZONES)if(b>=lo&&b<hi)return nm;return '—';};
/* 심박 존 짧은 표시 — 'Z2' */
const todayStr=()=>{const d=new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());};
/* 1회 정리 — 예전 '하루씩 미루기'가 남긴 엉뚱한 거리 수정(옮겨 온 훈련에 붙은 다른 날의 수정)을 앞날 일정에서 지운다 */
try{ if(!DEV.store.get('distFix1',false)&&PLAN&&PLAN.sessions){ const t=todayStr(); let n=0;
  PLAN.sessions.forEach(x=>{ if(x.moved&&x.d.slice(0,10)>=t&&DIST[x.d]!=null&&!RUNS.some(r=>r.planId===x.d)){ delete DIST[x.d]; n++; } });
  if(n){ DEV.store.set('dist',DIST); DEV.store.set('distFixN',n); } DEV.store.set('distFix1',true); } }catch(e){}
/* 기록 시각은 toISOString(UTC)으로 저장된다. 앞 10글자를 그대로 쓰면 한국 오전 9시 전 기록이 전날로 잡힌다.
   시간대가 붙은 값은 이 기기의 현지 날짜로, 붙지 않은 값(직접 입력 'YYYY-MM-DDTHH:MM')은 그대로. */
/* 해외에서도 날짜가 바뀌지 않게(2026-11-19) — 전엔 '지금 폰의 시간대'로 바꿔서, 파리에서 일요일 밤에 뛴 기록이 한국에 오면 월요일(다음 주)로,
   한국 월요일 아침 기록이 유럽에서는 일요일로 보였다.
   · 새 기록은 뛴 곳의 현지 시각을 시간대와 함께 적는다(isoLocal, 예: 2026-11-22T23:30:00.000+01:00) → 적힌 날짜·시각을 그대로 쓴다
   · 옛 기록(UTC 'Z')은 이 판을 처음 켠 때의 시간대('집 시간대', rc_tzHome)로 — 여행 중에 폰 시간대가 바뀌어도 그대로 */
const TZ_HOME=(()=>{ try{ let v=localStorage.getItem('rc_tzHome'); if(v==null||!isFinite(+v)){ v=String(-new Date().getTimezoneOffset()); localStorage.setItem('rc_tzHome',v); } return +v; }catch(e){ return -new Date().getTimezoneOffset(); } })();
function lwhen(v){ const s=String(v||''), m=s.match(/^(\d{4})-(\d\d)-(\d\d)T(\d\d):(\d\d)(?::(\d\d))?/);
  if(m&&/[+-]\d\d:?\d\d$/.test(s))return new Date(+m[1],+m[2]-1,+m[3],+m[4],+m[5],+(m[6]||0));
  if(/[zZ]$/.test(s)){ const t=Date.parse(s); if(isFinite(t)){ const u=new Date(t+TZ_HOME*60000); return new Date(u.getUTCFullYear(),u.getUTCMonth(),u.getUTCDate(),u.getUTCHours(),u.getUTCMinutes(),u.getUTCSeconds()); } }
  const d=new Date(s); return d; }
function ldate(v){ const s=String(v||'');
  if(/[+-]\d\d:?\d\d$/.test(s)&&/^\d{4}-\d\d-\d\d/.test(s))return s.slice(0,10);   /* 적힌 현지 날짜 그대로 */
  if(/[zZ]$/.test(s)){ const d=lwhen(s); if(!isNaN(d)) return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate()); }
  return s.slice(0,10); }
const dowOf=ds=>{const[y,m,d]=ds.slice(0,10).split('-').map(Number);return '일월화수목금토'[new Date(y,m-1,d).getDay()];};
function weekMonday(ds){const[y,m,d]=ds.slice(0,10).split('-').map(Number);
  const dt=new Date(y,m-1,d); dt.setDate(dt.getDate()-((dt.getDay()+6)%7));
  return dt.getFullYear()+'-'+pad(dt.getMonth()+1)+'-'+pad(dt.getDate());}
function typicalRunKm(){ const a=RUNS.filter(r=>isRun(r)&&(+r.km||0)>=1).slice(-6).map(r=>+r.km).sort((x,y)=>x-y); return a.length>=2?a[Math.floor((a.length-1)/2)]:null; }
var RWK=null;   /* recentWeekKm이 어떤 값을 골랐는지 — 설명 문구가 실제 계산과 같게 */
function recentWeekKm(){ RWK=null;
  const bins={};
  RUNS.forEach(r=>{ if(!r.date||!isRun(r))return; const w=weekMonday(ldate(r.date)); if(w)bins[w]=(bins[w]||0)+(r.km||0); });
  const thisWk=weekMonday(todayStr()), lo=addDays(thisWk,-28);
  /* 달력상 최근 4주 — 안 뛴 주도 0으로 센다. 쉬었다 돌아온 사람이 예전 거리로 시작하면 다친다 */
  const keys=Object.keys(bins).filter(k=>k<thisWk&&k>=lo).sort();
  if(keys.length>=2||(keys.length===1&&bins[keys[0]]>0)){
    const avg4=keys.reduce((a,k)=>a+bins[k],0)/4;
    const k2=keys.filter(k=>k>=addDays(thisWk,-14)), avg2=k2.length?k2.reduce((a,k)=>a+bins[k],0)/2:0;
    /* 최근 2주가 4주 평균보다 많으면 그쪽 — 늘려가는 중인 사람을 옛 평균으로 끌어내리지 않는다 */
    let base=Math.max(avg4,avg2); RWK={avg4,avg2,typ:null,src:avg2>avg4?'avg2':'avg4'};
    /* 한 번에 뛰는 거리도 본다 — 평소 9km씩 뛰는 사람에게 3km짜리 훈련은 훈련이 아니다 */
    const typ=typicalRunKm();
    if(typ&&typ*2>base){ RWK.typ=typ; RWK.src='typ'; } if(typ) base=Math.max(base, typ*2);   /* 적어도 평소 거리로 두 번은 뛰는 주 — 더 늘리는 건 10% 규칙이 맡는다 */
    return base; }
  /* 기록이 없으면 null — 설문 숫자는 부르는 쪽에서 '설문'이라고 밝히고 쓴다(예전엔 설문 값을 '요즘 기록'이라고 적었다) */
  return keys.length?bins[keys[0]]:null;
}
/* 상한의 분모는 '계획'이 아니라 '계획과 실제 중 작은 쪽'이다.
   계획을 부풀리면 질 구간 상한도 같이 부풀어버리는 구멍이 있었다. */
function qualCap(type,wk,gm){ const T=TYPES[type]||{};
  /* 바닥(A-5): 역치는 20분 분량(또는 10% 중 큰 쪽) · 인터벌은 2.4km — 주간 거리가 작아도 이 아래로는 줄이지 않는다(자극 미달 세션은 안 하느니만 못함, Daniels C) */
  if(type==='threshold') return Math.max(wk*(T.cap||0.10), Z&&Z.T?Math.round(20*60/Z.T*1.12*10)/10:0);   /* 20분 분량 +12% — 반복 길이가 0.5km 단위라 생기는 넘침 허용 */
  if(type==='interval') return Math.max(2.4,Math.min(10,wk*T.cap));
  return type==='rep'?Math.min(8,wk*T.cap):type==='goalpace'?((gm&&gm<=10000)?Math.min(10,wk*0.08):wk*0.20):wk*(T.cap||0); }
var SURVEY=DEV.store.get('survey',{});   /* var — 위쪽(judgeTh·hrJudged)에서 typeof 없이 참조한다 */
const ttSegName=km=>`힘껏 ${fmtKm1(km)}km (TT)`;
function raceVerified(r){ if(!r||!r.sec||!r.m||r.manual||r.kind==='est'||r.src==='cb'||r.src==='survey')return false;
  if(r.kind==='tt'||r.src==='rlog')return true;
  try{ return RLOG_ALL().some(x=>x.src==='manual'&&x.date===r.at&&x.sec===r.sec&&x.m===r.m); }catch(e){ return false; } }
const needTest=()=>!raceVerified(PROF.race);
function testRun(ttKm){
  const tt=ttKm||2, wu=tt>=5?2.5:1.5, cd=tt>=5?1.5:1;
  return {type:'tt',dist:wu+tt+cd,ttKm:tt,
    segs:[{to:wu,nm:tm('warm'),pace:PACE.warmIn,tol:'ceil'},
          {to:wu+tt,nm:ttSegName(tt),pace:null,tol:null,hard:true,ptxt:'힘껏'},
          {to:wu+tt+cd,nm:tm('cool'),pace:PACE.coolOut,tol:null}],
    note:`측정 · 중간 ${tt}km 힘껏 고르게. `+
         `${tt}km로 VDOT·목표 속도 재설정 · 앞뒤 천천히`};
}
/* ══════════════════════════════════════════════════════════════════════
   훈련 기준 바뀜 — TT·대회 기록 → 실력 점수 → 결과 시트
   예전엔 확인창(전력이었나요? / 3% 느린데 반영할까요?) 뒤에 조용히 바뀌었다.
   이제 한 시트에서: 지금 점수·바뀔 점수(+/−)·판정 기준·바뀌는 속도를 보여 주고
   [나중에 → 알림에 남김] [적용 안 함 → 지금 기준 유지] [적용하기 → 숫자가 슬롯처럼 돌며 바뀜] 중 고른다.
   ══════════════════════════════════════════════════════════════════════ */
/* TT 기록 → 후보. 실력 계산에 못 쓰는 기록(너무 짧음·범위 밖)은 null */
function goalPaceRun(total,repKm,n,perKm){
  const rest=restKm(120,PACE.recJog);
  const wu=Math.max(1.5,Math.floor((total-repKm*n-rest*(n-1))*0.5*2)/2);
  return {type:'goalpace',dist:total,...repsBuild(total,wu,n,repKm,Math.round(perKm),0.4,120,'회차')};
}
/* 반복 횟수·길이를 줄인다. 상한을 넘는 세션은 경고하지 않고 조용히 줄인다. */
function shrinkReps(s,n,len){
  const wu=s.segs[0].to;
  const rec=s.segs.find(g=>/사이 쉬기|회복 조깅|레스트/.test(g.nm));
  const i=rec?s.segs.indexOf(rec):-1;
  const rd=i>0?Math.max(0.2,+(rec.to-s.segs[i-1].to).toFixed(2)):0.5;
  const rs=rec&&rec.end==='time'?rec.sec:null;
  const lb='회차';
  const L=len||s.repLen;
  Object.assign(s,repsBuild(s.dist,wu,n,L,s.repTarget,rd,rs,lb));
  s.repLen=L;
  const m=s.t.match(/^(.+?)\s[\d.]+\s*(?:km|m)\s*×/);
  s.t = m ? `${m[1]} ${kmLab(L)} × ${n}` : s.t.replace(/×\s*\d+/,'× '+n);
}

/* ══════════════════════════════════════════════════════════════════════
   목표 고르기 → 되는지 보기 → 일정 만들기
   ══════════════════════════════════════════════════════════════════════ */
const aeroX=a=>!!a&&(a.mode==='cad'||a.mode==='breath');
/* 케이던스 박자(메트로놈) 비율 — Willy 외 2016의 '점점 줄이는 피드백(faded feedback)': 처음엔 계속 들려주고, 점점 끄고, 마지막엔 스스로 유지 */
function aeroWeekIx(a,ds){ const s=(a&&a.since)||ds; return Math.max(0,Math.round((Date.parse(weekMonday(ds))-Date.parse(weekMonday(s)))/6048e5)); }
function mergeCustom(list){
  const ks=Object.keys(CUSTOM||{});
  if(!ks.length)return list;
  ks.forEach(d=>termSess(CUSTOM[d]));
  const out=list.map(s=>CUSTOM[s.d]?Object.assign({},CUSTOM[s.d],{d:s.d,wk:s.wk}):s);
  ks.forEach(d=>{ if(out.some(s=>s.d===d))return;
    const near=list.filter(s=>s.d<=d).pop()||list[0];
    out.push(Object.assign({},CUSTOM[d],{d,wk:near?near.wk:1})); });
  out.sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:0);
  return out;
}
const isoOf=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
function addDays(ds,n){ const[y,m,d]=ds.slice(0,10).split('-').map(Number);
  const t=new Date(y,m-1,d); t.setDate(t.getDate()+n); return isoOf(t); }
const isRun=r=>(r.act||'run')==='run';
planRestoreBlock();
planRecoverPast();   /* RUNS·DIST·isRun 선언 뒤 — 사라진 지난 4주 되살리기(한 번) */
/* 확정 일정이 끝나면 다음 일정을 저절로 확정한다 — 화면에 '확정 일정이 끝나면 뛴 기록으로 이어서 확정'이라 써 놓고
   실제로는 월요일 결산에서 '예정대로 계속'을 눌러야만 이어졌다. 결산을 건너뛰거나 '일정 유지'를 고르면 앞으로 일정이 텅 비었다(2026-11-10 시즌 시뮬레이션).
   이제 앞으로 7일 안에 훈련이 하나도 없고 목표가 아직 끝나지 않았으면, 지난 기록으로 다음 일정을 확정한다(지난 기록은 그대로 남는다) */
function longest30(){ const since=addDays(todayStr(),-30); const L=RUNS.filter(r=>isRun(r)&&ldate(r.date).slice(0,10)>since).reduce((a,r)=>Math.max(a,+r.km||0),0)||null;
  /* 처음 설정의 '최장 거리'(30일 안에 답한 것)도 30일 기록으로 본다 — 앱에 첫 기록(8km)이 생기는 순간 답한 21km가 버려져
     이미 짠 일정이 한도를 넘는 것처럼 되던 것(2026-11-10 시험). 기록이 없을 때 '거의 안 뛰는' 사람에게 LSD 8km가 나오던 것도 막는다 (+10% 규칙, Frandsen 2025 · B) */
  let S=null; try{ const sv=SURVEY; if(sv&&sv.long&&sv.at&&sv.at>since)S=+sv.long; }catch(e){}
  return (L||S)?Math.max(L||0,S||0):null; }
function sessionCap(){ const L=longest30(); return L?Math.round(L*1.1*2)/2:null; }
let RLOG=DEV.store.get('races',[]);
/* 설문·설정에서 입력한 값이 대회 기록처럼 쌓이던 것(src 'prof') — 목록·최고 기록에서 뺀다. 지우지는 않고 따로 보관 */
const RLOG_HID=RLOG.filter(x=>x.src==='prof'); RLOG=RLOG.filter(x=>x.src!=='prof');
function RLOG_ALL(){ return RLOG.concat(RLOG_HID); }
/* 1회 복구 — 예전 '직접 목표 설정'가 편한 페이스에서 거꾸로 낸 값을 'TT'로 저장해 대회 기록 기반 실력을 덮었다.
   그런 값(같은 날 TT 러닝도, 같은 대회 기록도 없는 5km 'tt')이고 최근 6개월 안의 대회 기록이 있으면 그 대회 기록으로 되돌린다 */
try{ if(!DEV.store.get('raceFix1',false)){ const r=PROF&&PROF.race, runs=DEV.store.get('runs',[])||[];
  const fake=r&&r.m===5000&&r.kind==='tt'&&!runs.some(x=>x.type==='tt'&&String(x.date).slice(0,10)===r.at)&&!RLOG.some(x=>x.m===r.m&&x.sec===r.sec);
  const since=new Date(Date.now()-183*864e5).toISOString().slice(0,10);
  const real=RLOG.filter(x=>x.kind!=='solo'&&x.date>=since).sort((a,b)=>a.date<b.date?1:-1)[0];
  if(fake&&real){ PROF=Object.assign({},PROF,{vhist:(PROF.vhist||[]).filter(x=>!(x.d===r.at&&x.src==='tt'))}); PROF=Object.assign({},PROF,{race:{m:real.m,sec:real.sec,kind:real.kind||'race',asc:real.asc||null,at:real.date}}); DEV.store.set('prof',PROF); DEV.store.set('raceFixed',real.date); try{ recalcProfile(); recalcTypes(); BLOCK=loadPlan(); }catch(e){} }
  DEV.store.set('raceFix1',true); } }catch(e){}
function weekly(fn,weeks){ const mon=weekMonday(todayStr()), out=[]; for(let i=weeks;i>=1;i--){ const m=addDays(mon,-7*i); const v=fn(RUNS.filter(r=>isRun(r)&&weekMonday(ldate(r.date).slice(0,10))===m)); if(v!=null)out.push(v); } return out; }
const PT=(o,a,l)=>[o[0]+l*Math.sin(a*Math.PI/180),o[1]+l*Math.cos(a*Math.PI/180)];
const LIMB=(o,a1,l1,a2,l2)=>{ const j=PT(o,a1,l1); return [j,PT(j,a2,l2)]; };
function IK(o,t,l1,l2,bend){ const dx=t[0]-o[0],dy=t[1]-o[1]; let d=Math.hypot(dx,dy)||0.01; const L=l1+l2-0.2; if(d>L){ const k=L/d; t=[o[0]+dx*k,o[1]+dy*k]; d=L; }
  const c=Math.max(-1,Math.min(1,(l1*l1+d*d-l2*l2)/(2*l1*d))), a=Math.acos(c)*(bend||1); const ux=(t[0]-o[0])/d, uy=(t[1]-o[1])/d;
  const ex=o[0]+l1*(ux*Math.cos(a)-uy*Math.sin(a)), ey=o[1]+l1*(ux*Math.sin(a)+uy*Math.cos(a)); return [[ex,ey],t]; }
const TH=20,SH_=20,UA=13,FA=12;
/* 앞모습 기본: 목(50,24) 골반(50,52) 어깨 ±9.5 엉덩이 ±6 */
const SS=(o)=>{ const n=o.n||[50,24], p=o.p||[50,52], h=o.h||[n[0]+2,n[1]-11], S=[n[0],n[1]+2.5];
  const leg=d=>d?(d.pts?d.pts:d.ik?IK(p,d.ik,TH,SH_,d.bend):LIMB(p,d[0],TH,d[1],SH_)):LIMB(p,0,TH,0,SH_);
  const arm=d=>d?(d.pts?d.pts:d.ik?IK(S,d.ik,UA,FA,d.bend):LIMB(S,d[0],UA,d[1],FA)):LIMB(S,0,UA,0,FA);
  return Object.assign({front:0,face:o.face||1,h,n,p,la:leg(o.L),lb:leg(o.R),aa:arm(o.A),ab:arm(o.B)},o.x||{}); };
function fmtHM(sec){ const m=Math.round(sec/60), h=Math.floor(m/60); return h?`${h}시간 ${m%60?pad(m%60)+'분':''}`.trim():`${m}분`; }
function fmtKm1(v){ return (Math.round(v*10)/10).toFixed(1).replace(/\.0$/,''); }
function planFacts(list){
  const L=list.filter(x=>x.type!=='off'), mons=[...new Set(L.map(x=>weekMonday(x.d)))].sort(), wk=mons.map(m=>wkKmOf(L,m));
  const longs=L.filter(x=>x.type==='long').map(sKm);
  return {mons,wk,w1:wk[0]||0,peakW:Math.max(0,...wk),maxLong:Math.max(0,...longs),n28:longs.filter(k=>k>=28).length,total:wk.reduce((a,b)=>a+b,0)};
}
var FUT_C=null;
function planFutureOf(P,blk){
  /* 미리 보기는 화면에 보이는 그 일정(직접 고친 거리 포함)에서 이어 짠다 — 화면과 미리 보기의 출발점이 같아야 한다 */
  if(!P||!P.sessions||!P.sessions.length||P.starter||P.imported)return [];
  const g=P.goal||GOAL; if(!g||g.kind==='custom'||g.kind==='start')return [];
  const last=P.sessions[P.sessions.length-1].d.slice(0,10);
  const key=[P.made,P.sessions.length,JSON.stringify(SS0(blk)),last,todayStr(),JSON.stringify(g),JSON.stringify((SURVEY&&SURVEY.dayPref)||{}),SURVEY&&SURVEY.twe,SURVEY&&SURVEY.twd,VDOT.toFixed(2),JSON.stringify(PACE.easy),JSON.stringify(PACE.long),HRMAX,JSON.stringify((PROF&&PROF.ov)||{}),(P.days||[]).join('')].join('|'); if(FUT_C&&FUT_C.key===key)return FUT_C.list;
  const SS=(blk||P.sessions).filter(x=>x.type!=='off').map(x=>Object.assign({},x,{dist:sKm(x)}));
  const end=g.date?g.date.slice(0,10):P.seaDate?P.seaDate:addDays(weekMonday(last),34);   /* 목표일이 없으면 다음 4주 하나만 */
  let mon=addDays(weekMonday(last),7), prev=SS, out=[], n=0, peakLong=0, longs=[];
  try{
    while(mon<=end&&n<6){
      const wk=w=>prev.filter(x=>x.wk===w).reduce((a,x)=>a+(x.dist||0),0);
      const pw=[1,2,3,4].filter(w=>!prev.some(x=>x.wk===w&&x.role)).map(wk), prevPeak=Math.max(0,...pw)||null;   /* 앞 덩어리의 가장 많이 뛴 주(줄이는 주 제외) */
      const base=Math.max(6,prevPeak||wk(3)||wk(2)||wk(1)||P.base||12);   /* 거기서 이어 간다 — 덩어리 경계에서 주간 거리가 한 단계 뒤로 물러나던 버그 */
      const capFrom=Math.max(0,...prev.map(x=>x.dist||0))||null;
      const lw=Math.max(...prev.map(x=>x.wk||0)), prevLong=(prev.filter(x=>x.wk===lw&&x.type==='long')[0]||{}).dist||null;
      peakLong=Math.max(peakLong,...prev.filter(x=>x.type==='long'&&x.role!=='대회 전 줄이기').map(x=>x.dist||0));
      longs=longs.concat(prev.filter(x=>x.type==='long').sort((a,b)=>a.d<b.d?-1:1).map(x=>x.dist||0)).slice(-4);
      const p=n===0?makePlan({goal:JSON.parse(JSON.stringify(g)),fromReview:true,start:mon}):makePlan({goal:JSON.parse(JSON.stringify(g)),start:mon,prevLongD:(prev.filter(x=>x.type==='long').map(x=>String(x.d).slice(0,10)).sort().pop()||null),noTest:SS.concat(out).some(x=>x.type==='tt'),baseOverride:base,days:(P.days||[]).slice(),capFrom,prevLong,peakLong,prevPeak,prevHard:(prev.filter(x=>['threshold','interval','goalpace','rep','tt','mpace'].includes(x.type)||x.mpFinish).map(x=>x.d.slice(0,10)).sort().pop()||null),longHist:[Math.max(longest30()||0,0)].concat(longs).slice(-4),seasonBase:P.seasonBase||P.base,seaDate:P.seaDate});
      const ss=(p&&p.sessions||[]).filter(x=>x.d.slice(0,10)>=mon&&x.d.slice(0,10)<=end); if(!ss.length)break;
      ss.forEach(termSess); out=out.concat(ss); prev=p.sessions; mon=addDays(weekMonday(ss[ss.length-1].d),7); n++;
    }
  }catch(e){ console.warn('future',e); }
  FUT_C={key,list:out}; return out;
}
function planFuture(){ return planFutureOf(PLAN,BLOCK); }
function SS0(b){ return (b||[]).map(x=>x.d+':'+sKm(x)+':'+x.type); }
/* 일정 한 칸의 거리 — 모든 화면이 이 하나로 센다(직접 고친 거리 우선) */
function sKm(x){ const o=(!x._nodist&&typeof DIST!=='undefined'&&DIST)?DIST[x.d]:null; return (o!=null&&+o>0)?+o:(+x.dist||0); }
function wkKmOf(list,mon){ return list.filter(x=>weekMonday(x.d)===mon&&x.type!=='off').reduce((a,x)=>a+sKm(x),0); }

/* 주별 목록 접기 — 이번 주만 펼침, 나머지는 머리만. 연 것은 세션 동안 기억 */
return {setPlan(p){ PLAN=p; DEV.store.set('plan',p); BLOCK=loadPlan(); return BLOCK.concat(planFuture()); }, planFacts:(typeof planFacts==='function'?planFacts:null), sKm:(typeof sKm==='function'?sKm:null), get PACE(){return PACE}, get ZONES(){return ZONES}, get VDOT(){return VDOT}, makePlan, feasible, recalcProfile:(typeof recalcProfile==='function'?recalcProfile:null), get PROF(){return PROF}, get GOAL(){return GOAL}, get SURVEY(){return SURVEY}, TYPES, zonesOf:(typeof zonesOf==='function'?zonesOf:null)};
};
root.planRun=function(store,opts){ const mem={}; Object.entries(store||{}).forEach(([k,v])=>mem['rc_'+k]=JSON.stringify(v));
  const ls={getItem:k=>k in mem?mem[k]:null,setItem:(k,v)=>{mem[k]=String(v)},removeItem:k=>{delete mem[k]}};
  const nop=()=>{}, win={addEventListener:nop,removeEventListener:nop}, doc={addEventListener:nop,createElement:()=>({style:{},appendChild:nop,setAttribute:nop}),querySelector:()=>null,querySelectorAll:()=>[],body:{appendChild:nop,classList:{add:nop,remove:nop}}}, nav={};
  const E=SRC(ls,win,doc,nav);
  const g=E.GOAL; const plan=E.makePlan(Object.assign({goal:g,days:(store.survey&&store.survey.days)||undefined,fresh:true},opts||{}));
  let fz=null; try{ fz=E.feasible(g); }catch(e){}
  const all=E.setPlan(plan);
  return {plan,all,fz,prof:E.PROF,goal:E.GOAL,survey:E.SURVEY,E}; };
})(typeof GJ!=='undefined'?GJ:(globalThis.GJ=globalThis.GJ||{}));
