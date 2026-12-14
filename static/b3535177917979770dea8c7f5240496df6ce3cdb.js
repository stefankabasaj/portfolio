
/* ============ ANIMACIJE (sopstvene kljucne poze): forhend i servis, desnoruki igrac ============
   Prostor figure: lice ka +z, desna strana je -x, y gore, metri. Stopala: clanak na y=.083 kad stoji. */
var ANIM = (function(){
  var T = window.THREE;
  function F(p, yaw, pitch){ return {p: p, yaw: yaw || 0, pitch: pitch || 0}; }
  function K(o){ // podrazumevane vrednosti
    var d = {pelvis:[0,.97,-.07], yaw:0, pitch:0, roll:0, cyaw:0, cpitch:0, croll:0, hyaw:0, hpitch:0, shrugL:0, shrugR:0,
      handR:[-.2,1.05,.35], handL:[.1,1.1,.35], elbowR:[-1,-.6,-.3], elbowL:[1,-.6,-.3], rdir:[0,.8,.6],
      footL:F([.3,.083,0], .15), footR:F([-.3,.083,0], -.15)};
    for (var k in o) d[k] = o[k]; return d;
  }
  var FOREHAND = [   // otvoren stav, duboko na nogama (kao na njegovim fotografijama)
    {t:0,   v:K({pelvis:[0,.93,-.07], pitch:.14, cpitch:.14, hpitch:-.05, handR:[-.18,1.04,.42], handL:[.04,1.08,.46], rdir:[-.1,.75,.65],
               footL:F([.38,.083,.02], .2), footR:F([-.38,.083,.02], -.2)})},
    {t:.08, v:K({pelvis:[-.02,.92,-.06], pitch:.14, cpitch:.12, hpitch:-.05, handR:[-.22,1.08,.4], handL:[.03,1.12,.44], rdir:[-.1,.8,.6],
               footL:F([.39,.083,.03], .15), footR:F([-.4,.083,.02], -.3)})},
    {t:.2,  v:K({pelvis:[-.08,.88,-.08], yaw:-.8, pitch:.14, cyaw:-.6, cpitch:.12, hyaw:1.15, handR:[-.62,1.42,-.06], rdir:[-.1,.97,-.18], elbowR:[-.6,-.4,-.7],
               handL:[-.26,1.34,.58], elbowL:[.2,-.9,-.1], footL:F([.36,.083,.1], -.1), footR:F([-.56,.083,-.06], -.95)})},
    {t:.38, v:K({pelvis:[-.16,.8,-.1], yaw:-.95, pitch:.2, cyaw:-.8, cpitch:.12, hyaw:1.45, handR:[-.82,1.24,-.4], rdir:[-.1,.72,-.68], elbowR:[-.35,-.65,-.6],
               handL:[-.2,1.3,.52], elbowL:[.3,-.8,-.2], footL:F([.36,.083,.1], -.15), footR:F([-.58,.083,-.06], -1.0)})},
    {t:.52, v:K({pelvis:[-.12,.8,-.08], yaw:-.55, pitch:.18, cyaw:-.55, cpitch:.1, hyaw:.95, hpitch:.15, handR:[-.74,.96,-.24], rdir:[-.3,-.55,-.78], elbowR:[-.2,-.95,.1],
               handL:[.02,1.2,.32], footL:F([.36,.083,.1], -.1), footR:F([-.58,.083,-.06], -.9)})},
    {t:.62, v:K({pelvis:[-.03,.86,-.04], yaw:-.05, pitch:.14, cyaw:-.08, cpitch:.08, hyaw:-.2, hpitch:.4, handR:[-.58,.96,.54], rdir:[-.95,.18,.24], elbowR:[-.2,-.9,-.3],
               handL:[.28,1.14,.22], footL:F([.36,.083,.1], 0), footR:F([-.56,.1,-.06], -.6, .3)})},
    {t:.71, v:K({pelvis:[.05,.96,.02], yaw:.4, pitch:.1, cyaw:.35, cpitch:.06, hyaw:-.55, hpitch:.3, handR:[-.12,1.2,.86], rdir:[-.35,.45,.82], elbowR:[-.4,-.8,0],
               handL:[.38,1.12,.12], footL:F([.36,.083,.12], .05, .05), footR:F([-.46,.15,-.12], -.3, .45)})},
    {t:.82, v:K({pelvis:[.12,1.0,.06], yaw:.75, pitch:.06, cyaw:.6, hyaw:-1.0, hpitch:.15, handR:[.4,1.6,.1], rdir:[.25,.55,-.8], elbowR:[-.1,-.2,1],
               handL:[.42,1.42,.08], elbowL:[.7,-.6,.3], footL:F([.36,.083,.14], .2), footR:F([-.3,.16,.02], .3, .6)})},
    {t:1,   v:K({pelvis:[.06,.95,0], yaw:.3, pitch:.12, cyaw:.2, hyaw:-.45, handR:[.16,1.08,.42], rdir:[.05,.55,.83], handL:[.2,1.1,.46],
               footL:F([.36,.083,.06], .15), footR:F([-.38,.083,.02], -.1)})}
  ];
  var SERVE = [
    {t:0,   v:K({pelvis:[0,1.0,-.07], yaw:-1.1, cyaw:-.2, hyaw:1.1, handL:[-.06,1.05,.45], handR:[-.13,1.02,.42], rdir:[0,.3,1],
               footL:F([.1,.083,.25], -.9), footR:F([-.35,.083,-.15], -1.5)})},
    {t:.25, v:K({pelvis:[-.03,.95,-.07], yaw:-1.25, cyaw:-.35, croll:.15, hyaw:1.4, hpitch:-.3, handL:[.04,1.75,.4], elbowL:[0,-.5,-1],
               handR:[-.42,1.05,-.2], rdir:[-.3,-.6,-.7], elbowR:[-1,-.2,.2], footL:F([.1,.083,.25], -.9), footR:F([-.35,.083,-.15], -1.5)})},
    {t:.42, v:K({pelvis:[-.05,.86,-.1], yaw:-1.3, pitch:-.15, cyaw:-.45, croll:.35, hyaw:1.5, hpitch:-.6, handL:[.08,2.15,.38], elbowL:[0,-.3,-1],
               handR:[-.42,1.6,-.25], rdir:[-.1,.8,-.55], elbowR:[-.9,.2,-.4], footL:F([.1,.083,.25], -.9), footR:F([-.3,.083,-.1], -1.4)})},
    {t:.53, v:K({pelvis:[-.02,1.0,-.05], yaw:-1.0, pitch:-.25, cyaw:-.3, croll:.3, hyaw:1.1, hpitch:-.7, handL:[.12,1.7,.3], elbowL:[.4,-.6,-.6],
               handR:[-.32,1.75,-.15], rdir:[.05,-.9,-.4], elbowR:[-.5,.9,.1], footL:F([.1,.1,.25], -.8, .2), footR:F([-.25,.12,-.08], -1.2, .4)})},
    {t:.62, v:K({pelvis:[0,1.25,.1], yaw:-.4, pitch:.05, cyaw:-.05, croll:.1, hyaw:.4, hpitch:-.75, handL:[.2,1.25,.25], elbowL:[.8,-.6,-.2],
               handR:[-.12,2.33,.25], rdir:[.05,.97,.25], elbowR:[-1,0,-.2], footL:F([.05,.3,.35], -.4, .5), footR:F([-.2,.36,-.05], -.8, .9)})},
    {t:.72, v:K({pelvis:[.05,1.05,.45], yaw:.2, pitch:.35, cyaw:.25, hyaw:-.1, hpitch:-.2, handL:[.3,1.1,.3], elbowL:[.8,-.6,-.2],
               handR:[0,1.3,.85], rdir:[-.3,-.4,.85], elbowR:[-.8,.3,.2], footL:F([.1,.1,.75], -.2), footR:F([-.25,.45,-.1], -.5, 1.2)})},
    {t:.85, v:K({pelvis:[.1,.95,.6], yaw:.45, pitch:.4, cyaw:.4, hyaw:-.3, hpitch:.1, handL:[.4,1.0,.35],
               handR:[.45,.85,.55], rdir:[.4,-.75,.4], elbowR:[-.5,-.2,.9], footL:F([.1,.083,.8], .1), footR:F([-.15,.15,.25], .3, .6)})},
    {t:1,   v:K({pelvis:[.05,.96,.75], yaw:0, pitch:.12, cyaw:0, hyaw:0, handL:[.06,1.12,1.15], handR:[-.2,1.08,1.15], rdir:[-.1,.75,.65],
               footL:F([.3,.083,.85], .1), footR:F([-.3,.083,.8], -.1)})}
  ];
  var SETS = {forehand: FOREHAND, serve: SERVE};
  // kljucne poze izvucene iz fotografija (YOLO pose + fit kostura), stopala oslonca zakljucana
  var FITK = {"forehand":{"2":{"pelvis":[-0.09,0.915,0.108],"yaw":-0.817,"pitch":-0.126,"roll":0.12,"cyaw":-0.608,"cpitch":-0.097,"croll":0.106,"hyaw":1.175,"hpitch":0.123,"handR":[-0.708,1.285,-0.175],"handL":[-0.28,1.419,0.763],"elbowR":[-0.616,-0.117,0.063],"elbowL":[0.322,-0.86,-0.056],"rdir":[-0.1,0.97,-0.18],"footL":{"p":[0.392,0.083,0.107],"yaw":-0.06,"pitch":0},"footR":{"p":[-0.647,0.083,0.105],"yaw":-0.717,"pitch":0}},"3":{"pelvis":[-0.076,0.96,-0.229],"yaw":-0.699,"pitch":-0.002,"roll":0.105,"cyaw":-0.502,"cpitch":-0.012,"croll":0.076,"hyaw":1.45,"hpitch":0,"handR":[-0.66,1.291,-0.778],"handL":[-0.006,1.347,-0.089],"elbowR":[-0.47,-0.661,-0.451],"elbowL":[0.276,-0.704,-0.262],"rdir":[-0.1,0.72,-0.68],"footL":{"p":[0.392,0.083,0.107],"yaw":-0.128,"pitch":0},"footR":{"p":[-0.647,0.083,0.105],"yaw":-1.003,"pitch":0}},"4":{"pelvis":[-0.176,0.901,0.231],"yaw":-0.767,"pitch":0.115,"roll":0.12,"cyaw":-0.445,"cpitch":0.063,"croll":0.04,"hyaw":0.95,"hpitch":0.15,"handR":[-0.698,1.114,-0.377],"handL":[-0.261,1.144,0.484],"elbowR":[-0.193,-0.95,0.094],"elbowL":[0.958,-0.6,0.091],"rdir":[-0.3,-0.55,-0.78],"footL":{"p":[0.392,0.083,0.107],"yaw":-0.094,"pitch":0},"footR":{"p":[-0.647,0.083,0.105],"yaw":-0.925,"pitch":0}},"5":{"pelvis":[0.025,0.877,0.028],"yaw":0.203,"pitch":-0.026,"roll":0.218,"cyaw":0.149,"cpitch":-0.02,"croll":0.059,"hyaw":-0.28,"hpitch":0.401,"handR":[-0.632,1.032,0.412],"handL":[0.279,1.212,0.203],"elbowR":[-0.009,-0.896,0.014],"elbowL":[0.73,-0.824,-0.338],"rdir":[-0.95,0.18,0.24],"footL":{"p":[0.392,0.083,0.107],"yaw":-0.133,"pitch":0},"footR":{"p":[-0.647,0.083,0.105],"yaw":-0.275,"pitch":0.3}},"6":{"pelvis":[0.108,0.924,0.175],"yaw":0.152,"pitch":0.124,"roll":-0.012,"cyaw":0.298,"cpitch":0.069,"croll":0.056,"hyaw":-0.663,"hpitch":0.268,"handR":[0.034,1.085,0.898],"handL":[0.502,1.256,0.386],"elbowR":[-0.369,-0.812,-0.019],"elbowL":[0.909,-0.708,-0.325],"rdir":[-0.35,0.45,0.82],"footL":{"p":[0.392,0.083,0.107],"yaw":-0.232,"pitch":0.1},"footR":{"p":[-0.202,0.316,0.436],"yaw":-0.516,"pitch":0.6}},"7":{"pelvis":[0.085,0.958,-0.007],"yaw":0.652,"pitch":-0.167,"roll":0.126,"cyaw":0.485,"cpitch":-0.253,"croll":0.112,"hyaw":-1.127,"hpitch":0.185,"handR":[0.118,1.513,0.21],"handL":[0.219,1.316,0.088],"elbowR":[-0.12,-0.151,1.003],"elbowL":[0.736,-0.561,0.304],"rdir":[0.25,0.55,-0.8],"footL":{"p":[0.392,0.083,0.107],"yaw":0.296,"pitch":0},"footR":{"p":[-0.57,0.183,0.031],"yaw":0.299,"pitch":0.6}}},"serve":{"3":{"pelvis":[0.176,0.857,-0.029],"yaw":-0.964,"pitch":-0.108,"roll":-0.04,"cyaw":-0.343,"cpitch":-0.015,"croll":0.22,"hyaw":1.012,"hpitch":-0.435,"handR":[-0.216,1.628,0],"handL":[-0.12,1.851,0.28],"elbowR":[-0.5,0.539,0.5],"elbowL":[0.41,-0.597,-0.6],"rdir":[0.05,-0.9,-0.4],"footL":{"p":[0.098,0.098,0.245],"yaw":-0.8,"pitch":0.2},"footR":{"p":[-0.245,0.118,-0.078],"yaw":-1.2,"pitch":0.4}},"4":{"pelvis":[-0.018,1.185,0.042],"yaw":-0.498,"pitch":-0.07,"roll":0.04,"cyaw":-0.149,"cpitch":-0.136,"croll":0.009,"hyaw":0.422,"hpitch":-0.696,"handR":[-0.357,1.942,0.294],"handL":[0.293,1.665,0.19],"elbowR":[-0.864,-0.315,0.062],"elbowL":[0.82,-0.52,-0.243],"rdir":[0.05,0.97,0.25],"footL":{"p":[0.105,0.363,0.36],"yaw":-0.411,"pitch":0.5},"footR":{"p":[-0.12,0.208,-0.015],"yaw":-0.791,"pitch":0.9}}}};
  FITK.forehand['4'].rdir = [-.35, .15, -.92]; FITK.forehand['3'].rdir = [-.2, .62, -.76];
  Object.keys(FITK).forEach(function(m){ Object.keys(FITK[m]).forEach(function(i){ var v = FITK[m][i], d = SETS[m][+i].v; for (var q in v) d[q] = v[q]; }); });
  /* v115: kukovi idu glatko nazad -> napred (prenos tezine), zadnja noga se posle udarca samo okrene na prste */
  (function(){
    var Fk = FOREHAND, PV = {2:[-.09,.9,0], 3:[-.13,.865,-.06], 4:[-.1,.87,.02], 5:[-.02,.88,.08], 6:[.06,.91,.12], 7:[.08,.94,.1]};
    for (var q in PV) Fk[q].v.pelvis = PV[q];
    Fk[5].v.footR = F([-.62,.1,.09], -.45, .45);
    Fk[6].v.footR = F([-.52,.13,.06], -.15, .75);
    Fk[7].v.footR = F([-.44,.12,.07], .2, .8);
    Fk[8].v.pelvis = [.05,.95,.04];
    /* servis: dublje savijena kolena pred odraz (trofej pozicija) */
    var Sv = SERVE; Sv[2].v.pelvis = [Sv[2].v.pelvis[0], .83, Sv[2].v.pelvis[2]]; Sv[3].v.pelvis = [Sv[3].v.pelvis[0], .78, Sv[3].v.pelvis[2]];
    /* v218: prirodniji servis -- ruka za bacanje ostaje ispruzena gore, dublji luk ledja pri spustanju reketa, kontakt ispred tela na punoj ispruzenosti,
       pronacija posle udarca, glava ostaje gore, doskok na levu nogu u teren dok desna ide unazad, zavrsetak preko leve strane tela */
    Sv[2].v.elbowL = [0, -.15, -1]; Sv[2].v.handL = [.06, 2.2, .4];
    Sv[3].v.pitch = -.36; Sv[3].v.croll = .38; Sv[3].v.handL = [.12, 1.82, .34];
    Sv[4].v.handR = [-.08, 2.38, .42]; Sv[4].v.rdir = [.05, .95, .32]; Sv[4].v.pelvis = [Sv[4].v.pelvis[0], 1.27, .2]; Sv[4].v.handL = [.24, 1.28, .3];
    Sv[5].v.hpitch = -.42; Sv[5].v.rdir = [-.55, -.35, .76]; Sv[5].v.footL = F([.12, .1, .82], -.15); Sv[5].v.footR = F([-.28, .52, -.14], -.5, 1.3);
    /* v219: pinpoint -- zadnja noga se tokom bacanja prikuci prednjoj, pa odraz iz obe noge; mekse ruke kroz bacanje */
    Sv[1].v.footR = F([-.22, .083, .02], -1.35);
    Sv[2].v.footR = F([-.05, .083, .17], -1.15); Sv[3].v.footR = F([-.03, .1, .18], -1.05, .35);
    Sv[1].v.handL = [.02, 1.55, .42]; Sv[1].v.elbowL = [0, -.4, -1];
    Sv[3].v.pelvis = [Sv[3].v.pelvis[0], .76, Sv[3].v.pelvis[2] + .03];
    Sv[6].v.handR = [.52, .9, .45]; Sv[6].v.rdir = [.5, -.7, .3]; Sv[6].v.hpitch = -.05;
    /* leva ruka: ispruzena napred ka loptici kroz zamah, povlaci se tek posle udarca */
    var HL = {2:[-.3,1.4,.66], 3:[-.24,1.38,.62], 4:[-.12,1.32,.62], 5:[.02,1.3,.6], 6:[.3,1.22,.42]};
    var EL = {2:[.25,-.9,-.1], 3:[.25,-.9,-.1], 4:[.35,-.85,-.1], 5:[.6,-.8,-.2], 6:[.85,-.7,-.3]};
    for (var q2 in HL){ Fk[q2].v.handL = HL[q2]; Fk[q2].v.elbowL = EL[q2]; }
    /* v142: posle split stepa korak levom nogom napred i tezina ide napred (ne unazad) */
    var PZ = {2:.0, 3:.05, 4:.12, 5:.2, 6:.25, 7:.23};
    for (var q3 in PZ) Fk[q3].v.pelvis = [Fk[q3].v.pelvis[0], Fk[q3].v.pelvis[1], PZ[q3]];
    Fk[8].v.pelvis = [Fk[8].v.pelvis[0], Fk[8].v.pelvis[1], .2];
    var FZ = {3:.17, 4:.34, 5:.37, 6:.37, 7:.37, 8:.33};
    for (var q4 in FZ){ var fL = Fk[q4].v.footL; Fk[q4].v.footL = F([fL.p[0], fL.p[1], FZ[q4]], fL.yaw, fL.pitch); }
    /* v143: trup stalno blago napred (ne unazad), reket prolazi kroz loptu duze */
    var PT = {2:[.1,.05], 3:[.12,.06], 4:[.15,.08], 5:[.18,.1], 6:[.2,.12], 7:[.14,.06]};
    for (var q5 in PT){ Fk[q5].v.pitch = PT[q5][0]; Fk[q5].v.cpitch = PT[q5][1]; }
    Fk[8].v.pitch = .12; Fk[8].v.cpitch = .06;
    /* v129: kontakt vise ispred tela (oko 60 cm ispred), reket ide kroz loptu ka napred */
    Fk[5].v.handR = [-.52, 1.05, .88]; Fk[5].v.rdir = [-.78, .2, .6];   /* v214: kontakt jos malo ispred tela */
    Fk[4].v.handR = [-.7, 1.1, -.24];
    Fk[6].v.handR = [.02, 1.2, 1.16]; Fk[6].v.rdir = [-.2, .55, .8];
    /* v213: pri kontaktu desna (zadnja) noga gura tezinu napred -- peta se dize, koleno ide ka mrezi, kukovi malo napred */
    Fk[5].v.footR = F([-.6,.11,.15], -.4, .62);
    Fk[6].v.footR = F([-.48,.15,.2], -.1, .85);
    Fk[7].v.footR = F([-.42,.13,.18], .2, .85);
    Fk[5].v.pelvis = [Fk[5].v.pelvis[0] + .02, Fk[5].v.pelvis[1] - .005, .27];
    Fk[6].v.pelvis = [Fk[6].v.pelvis[0] + .02, Fk[6].v.pelvis[1], .33];
    Fk[7].v.pelvis = [Fk[7].v.pelvis[0], Fk[7].v.pelvis[1], .29];
  })();
  function sample0(mode, t){ return KabRig.crP(SETS[mode], Math.max(0, Math.min(1, t))); }
  /* v147: fluidniji pokret -- poza se meka usrednjava kroz vreme (binomni filter), pa nema lomova na kljucevima */
  var SMD = {forehand: .022, serve: .021}, SMW = [1, 4, 6, 4, 1];
  function mix(list){ var B = list[0][0];
    if (typeof B === 'number'){ var v = 0; list.forEach(function(e){ v += e[0] * e[1]; }); return v; }
    if (Array.isArray(B)) return B.map(function(_, j){ return mix(list.map(function(e){ return [e[0][j], e[1]]; })); });
    var o = {}; for (var k in B) o[k] = mix(list.map(function(e){ return [e[0][k], e[1]]; })); return o; }
  function sample(mode, t){ var d = SMD[mode] || 0; if (!d) return sample0(mode, t);
    return mix(SMW.map(function(w, i){ return [sample0(mode, t + (i - 2) * d), w / 16]; })); }
  function head(P){ var r = new T.Vector3().fromArray(P.rdir).normalize(); return new T.Vector3().fromArray(P.handR).add(r.multiplyScalar(.45)); }
  function scaleP(P, k){ if (k === 1) return P; P.pelvis = P.pelvis.map(function(v){ return v * k; }); P.handR = P.handR.map(function(v){ return v * k; }); P.handL = P.handL.map(function(v){ return v * k; });
    P.footL = {p: P.footL.p.map(function(v){ return v * k; }), yaw: P.footL.yaw, pitch: P.footL.pitch}; P.footR = {p: P.footR.p.map(function(v){ return v * k; }), yaw: P.footR.yaw, pitch: P.footR.pitch}; return P; }
  // kineticki lanac: kukovi vode, ramena kasne malo, ruka i reket najvise (prirodan "bic")
  var LEAD = {forehand: [.038, .016, -.022], serve: [.022, .01, -.014]};   // v161: jasniji kineticki lanac -- kukovi vode, ruka kasni pa ubrza
  function ez3(x){ return x * x * (3 - 2 * x); }
  function kk0(fig){ return fig.k || 1; }
  function win(t, a, b, c, d){ if (t <= a || t >= d) return 0; if (t < b) return ez3((t - a) / (b - a)); if (t > c) return 1 - ez3((t - c) / (d - c)); return 1; }
  function chain(mode, t){
    var L = LEAD[mode] || [0, 0, 0], P = sample(mode, t), Ph = sample(mode, t + L[0]), Pc = sample(mode, t + L[1]), Pa = sample(mode, t + L[2]);
    P.pelvis = Ph.pelvis; P.yaw = Ph.yaw; P.pitch = Ph.pitch; P.roll = Ph.roll;
    P.cyaw = Pc.cyaw; P.cpitch = Pc.cpitch; P.croll = Pc.croll;
    P.handR = Pa.handR; P.elbowR = Pa.elbowR; P.rdir = Pa.rdir;
    return P;
  }
  // pogled prati lopticu (glava se okrece ka njoj, kao kod pravog igraca)
  function lookAt(P, fig){
    if (!fig.look) return;
    var g = fig.group; g.updateMatrixWorld(true);
    var L = g.worldToLocal(new T.Vector3(fig.look[0], fig.look[1], fig.look[2]));
    var k = fig.k || 1, hx = P.pelvis[0], hy = P.pelvis[1] + .78 * k, hz = P.pelvis[2];
    var dx = L.x - hx, dy = L.y - hy, dz = L.z - hz, hd = Math.sqrt(dx * dx + dz * dz) || 1e-3;
    var want = Math.atan2(dx, dz) - (P.yaw + P.cyaw), pit = Math.atan2(-dy, hd);
    while (want > Math.PI) want -= 2 * Math.PI; while (want < -Math.PI) want += 2 * Math.PI;
    want = Math.max(-1.5, Math.min(1.5, want)); pit = Math.max(-.9, Math.min(.6, pit));
    var w = fig.lookW == null ? .75 : fig.lookW;
    P.hyaw = P.hyaw * (1 - w) + want * w; P.hpitch = P.hpitch * (1 - w) + pit * w;
  }
  function recFeet(r, D){ r = Math.max(0, Math.min(1, r)); var n = 2, L = 0, R = 0, hL = 0, hR = 0, bob = 0;
    for (var i = 0; i < n; i++){ var a = i / n, b = a + .5 / n, c = b + .5 / n, uL = Math.max(0, Math.min(1, (r - a) / (b - a))), uR = Math.max(0, Math.min(1, (r - b) / (c - b)));
      L += ez3(uL) * D / n; R += ez3(uR) * D / n; if (uL > 0 && uL < 1){ hL = .06 * Math.sin(uL * Math.PI); bob = Math.sin(uL * Math.PI); } if (uR > 0 && uR < 1){ hR = .045 * Math.sin(uR * Math.PI); bob = Math.sin(uR * Math.PI); } }
    return {L: L, R: R, g: (L + R) / 2, hL: hL, hR: hR, bob: bob, on: Math.sin(Math.PI * r)}; }
  function apply(mode, fig, rk, t, sp){
    var P = scaleP(chain(mode, t), fig.k || 1);
    /* sitni zivi pokreti dok ceka: disanje, prenos tezine, blago njihanje glave (nestaju tokom udarca) */
    var iw = 1 - ez3(Math.max(0, Math.min(1, (t - .06) / .12))) * (1 - ez3(Math.max(0, Math.min(1, (t - .86) / .1)))), ph = t * 150;
    if (iw > .001){ var k0 = fig.k || 1;
      P.pelvis[1] += iw * .007 * k0 * Math.sin(ph * 1.9); P.pelvis[0] += iw * .012 * k0 * Math.sin(ph * .8); P.roll = (P.roll || 0) + iw * .025 * Math.sin(ph * .8);
      P.cpitch += iw * .012 * Math.sin(ph * 1.9 + .6); P.hyaw += iw * .05 * Math.sin(ph * .55); P.hpitch += iw * .02 * Math.sin(ph * 1.1);
      P.handR[1] += iw * .008 * k0 * Math.sin(ph * 1.9 + 1); P.handL[1] += iw * .008 * k0 * Math.sin(ph * 1.9 + 2); }
    /* v142: leva noga se podigne dok korakne napred (nema klizanja po podu) */
    if (mode === 'forehand' && t > .26 && t < .5){ var st2 = Math.sin((t - .26) / .24 * Math.PI), fk = fig.k || 1; P.footL = {p: [P.footL.p[0], P.footL.p[1] + .055 * st2 * kk0(fig), P.footL.p[2]], yaw: P.footL.yaw, pitch: (P.footL.pitch || 0) - .25 * st2}; }
    /* v121: split step pred return -- spusti se, kratko odskoci na prste dok protivnik udara, doceka se mekano u malo siri stav */
    if (sp > 0 && sp < 1){ var kk = fig.k || 1;
      var dip = sp < .28 ? Math.sin(sp / .28 * Math.PI / 2) * (1 - 0) : (sp < .4 ? 1 - (sp - .28) / .12 : 0);
      var air = sp > .32 && sp < .62 ? Math.sin((sp - .32) / .3 * Math.PI) : 0;
      var land = sp > .56 ? Math.sin(Math.min(1, (sp - .56) / .44) * Math.PI) : 0;
      P.pelvis = [P.pelvis[0], P.pelvis[1] + (-.1 * dip + .12 * air - .12 * land) * kk, P.pelvis[2]];
      P.pitch += .08 * dip + .11 * land; P.cpitch += .06 * land;
      ['L', 'R'].forEach(function(s2){ var f = P['foot' + s2];
        P['foot' + s2] = {p: [f.p[0] * (1 - .12 * air + .22 * land), f.p[1] + .12 * air * kk, f.p[2] + .025 * air], yaw: f.yaw, pitch: (f.pitch || 0) + .6 * air + .2 * land}; });
      P.handR = [P.handR[0], P.handR[1] + .04 * air - .03 * land, P.handR[2] + .02 * air]; P.handL = [P.handL[0], P.handL[1] + .04 * air - .03 * land, P.handL[2] + .02 * air];
    }
    /* v144: oporavak posle riterna -- dva bocna dokoraka ka sredini (leva vodi, desna prati), bez klizanja stopala */
    if (mode === 'forehand' && fig.rec > 0){ var RC = recFeet(fig.rec, fig.recD || .9), kr = kk0(fig);
      P.footL = {p: [P.footL.p[0] + RC.L - RC.g, P.footL.p[1] + RC.hL * kr, P.footL.p[2]], yaw: P.footL.yaw, pitch: (P.footL.pitch || 0) + .3 * RC.hL / .06};
      P.footR = {p: [P.footR.p[0] + RC.R - RC.g, P.footR.p[1] + RC.hR * kr, P.footR.p[2]], yaw: P.footR.yaw, pitch: (P.footR.pitch || 0) + .3 * RC.hR / .06};
      P.pelvis = [P.pelvis[0], P.pelvis[1] - .025 * RC.bob * kr, P.pelvis[2]]; P.pitch += .04 * RC.on; P.roll = (P.roll || 0) + .04 * (RC.hL - RC.hR) / .06;
      P.handR = [P.handR[0], P.handR[1] - .03 * RC.on, P.handR[2]]; P.handL = [P.handL[0], P.handL[1] - .03 * RC.on, P.handL[2]]; }
    lookAt(P, fig);
    ['L', 'R'].forEach(function(s){ var f = P['foot' + s], y = f.yaw; P['knee' + s] = [Math.sin(y) + (s === 'L' ? .25 : -.25), .1, Math.cos(y)]; });
    /* v118: leva ruka ispruzena: cilj sake se produzi do skoro pune duzine ruke (lakat skoro prav) */
    var ext = mode === 'forehand' ? win(t, .05, .13, .64, .76) : win(t, .26, .34, .5, .57);
    var extR = mode === 'serve' ? win(t, .555, .6, .64, .69) : win(t, .5, .585, .655, .76);   // v151: forhend -- desna ruka skoro ispruzena pri kontaktu
    if (ext > .001 && fig.Pw && fig.H){
      fig.pose(P);
      var Sh = fig.Pw['upperarm01.L'];
      if (Sh){
        var H0 = fig.H, armL = H0['upperarm01.L'].distanceTo(H0['lowerarm01.L']) + H0['lowerarm01.L'].distanceTo(H0['wrist.L']);
        var hv = new T.Vector3().fromArray(P.handL), dv = hv.clone().sub(Sh), cur = dv.length() || 1;
        // v138: leva ruka pokazuje na loptu dok dolazi (do kontakta), smer se mesa sa pozom
        if (mode === 'forehand' && fig.look && fig.group){ var bl = new T.Vector3().fromArray(fig.look); fig.group.updateMatrixWorld(true); fig.group.worldToLocal(bl);
          var bd = bl.sub(Sh); bd.y = Math.max(bd.y, -.25 * bd.length()); bd.normalize(); var dn = dv.clone().normalize(), wb = .75 * win(t, .1, .2, .6, .7);
          dv = dn.lerp(bd, wb).normalize().multiplyScalar(cur); }
        var want = cur + (armL * .975 - cur) * ext;
        if (want > cur){ P.handL = Sh.clone().add(dv.multiplyScalar(want / cur)).toArray(); }
        if (mode === 'forehand') P.elbowL = [P.elbowL[0] * (1 - ext) + .2 * ext, P.elbowL[1] * (1 - ext) - .95 * ext, P.elbowL[2] * (1 - ext)];
      }
    }
    if (extR > .001 && fig.Pw && fig.H){
      fig.pose(P);
      var ShR = fig.Pw['upperarm01.R'];
      if (ShR){
        var H1 = fig.H, armR = H1['upperarm01.R'].distanceTo(H1['lowerarm01.R']) + H1['lowerarm01.R'].distanceTo(H1['wrist.R']);
        var hr = new T.Vector3().fromArray(P.handR), dr = hr.clone().sub(ShR); var cr = dr.length() || 1;
        dr.normalize(); if (mode === 'serve'){ dr.y += .6 * extR; } else { dr.z += .25 * extR; dr.y -= .08 * extR; } dr.normalize();   // servis: gore; forhend: ispred tela
        var wr = cr + (armR * (mode === 'serve' ? .995 : .97) - cr) * extR; if (mode === 'serve' || wr > cr) P.handR = ShR.clone().add(dr.multiplyScalar(Math.max(wr, mode === 'serve' ? 0 : cr))).toArray();
        if (mode === 'forehand' && P.elbowR) P.elbowR = [P.elbowR[0] * (1 - extR) - .25 * extR, P.elbowR[1] * (1 - extR) - .9 * extR, P.elbowR[2] * (1 - extR) + .1 * extR];
        if (mode === 'serve' && P.rdir){ var rd = new T.Vector3().fromArray(P.rdir).normalize(), up = dr.clone().normalize(); rd.lerp(up, .6 * extR).normalize(); P.rdir = rd.toArray(); }
      }
    }
    var out = fig.pose(P);
    if (rk){
      var rd = new T.Vector3().fromArray(P.rdir).normalize();
      var v = head(sample(mode, t + .012)).sub(head(sample(mode, t - .012)));
      var n = v.sub(rd.clone().multiplyScalar(v.dot(rd)));
      if (n.lengthSq() < 1e-6) n = new T.Vector3(0, 0, 1);
      if (mode === 'forehand'){ var cw = win(t, .42, .54, .7, .82); if (cw > 0){ n.normalize(); n.y -= .72 * cw; n.sub(rd.clone().multiplyScalar(n.dot(rd))); } }   // v160: zatvorenije lice reketa pri kontaktu (topspin)
      var grip = out.wristR.clone().add(rd.clone().multiplyScalar(.07));
      fig.group.updateMatrixWorld(true);
      var gW = grip.clone().applyMatrix4(fig.group.matrixWorld), q = fig.group.getWorldQuaternion(new T.Quaternion());
      KabRig.placeRacket(rk, gW.add(rd.clone().applyQuaternion(q).multiplyScalar(.1)), rd.clone().applyQuaternion(q), n.normalize().applyQuaternion(q));
    }
    return out;
  }
  function racketHead(rk){ rk.updateMatrixWorld(true); return new T.Vector3(0, (rk.userData && rk.userData.hc) || .37, 0).applyMatrix4(rk.matrixWorld); }
  /* v157: sudija sedi u stolici (stopala na osloncu, ruke na butinama) i glavom prati lopticu */
  function sit(fig, tm){ var br = Math.sin(tm * 1.7) * .006;
    var P = {pelvis:[0, 1.47 + br, -.04], yaw:0, pitch:.06, roll:0, cyaw:0, cpitch:.08 + br, croll:0, hyaw:0, hpitch:.1, shrugL:0, shrugR:0,
      handR:[-.13, 1.66, .34], handL:[.13, 1.66, .34], elbowR:[-1, -.35, -.4], elbowL:[1, -.35, -.4], rdir:[0, 0, 1],   // v158: drzi tablet za bodovanje
      footL:F([.13, 1.07, .4], .12, .1), footR:F([-.13, 1.07, .4], -.12, .1)};
    P = scaleP(P, 1); P.kneeL = [.25, .6, 1]; P.kneeR = [-.25, .6, 1];
    lookAt(P, fig); P.cyaw = P.hyaw * .3; P.hyaw *= .75; fig.pose(P); }
  /* v168: skupljac loptica cuci na jednom kolenu uz stub mreze i prati lopticu */
  function crouch(fig, tm){ var br = Math.sin(tm * 2.1) * .005;
    var P = {pelvis:[0, .56 + br, -.04], yaw:0, pitch:.32, roll:0, cyaw:0, cpitch:.12 + br, croll:0, hyaw:0, hpitch:-.12, shrugL:0, shrugR:0,
      handR:[-.17, .58, .26], handL:[.16, .62, .3], elbowR:[-1, -.3, -.4], elbowL:[1, -.3, -.4], rdir:[0, 0, 1],
      footL:F([.15, .083, .3], .12, 0), footR:F([-.15, .09, -.36], -.1, -.9)};
    P = scaleP(P, 1); P.kneeL = [.2, .5, 1]; P.kneeR = [-.15, -.6, 1];
    lookAt(P, fig); P.cyaw = P.hyaw * .25; fig.pose(P); }
  return {apply: apply, sample: sample, racketHead: racketHead, keys: SETS, recFeet: recFeet, sit: sit, crouch: crouch};
})();

