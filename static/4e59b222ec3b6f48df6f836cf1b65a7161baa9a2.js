
/* ============ SIVE 3D FIGURE: telo (MakeHuman CC0), kostur, IK, sopstvene animacije forhenda i servisa ============ */
var KabRig = (function(){
  var T = window.THREE;
  var V3 = function(a){ return new T.Vector3(a[0], a[1], a[2]); };

  function frameQ(x, yHint){ // kvaternion iz baze: x = smer kosti, y = osa savijanja
    var X = x.clone().normalize(), Y = yHint.clone().sub(X.clone().multiplyScalar(yHint.dot(X)));
    if (Y.lengthSq() < 1e-8) Y = new T.Vector3(0, 1, 0).sub(X.clone().multiplyScalar(X.y));
    Y.normalize(); var Z = new T.Vector3().crossVectors(X, Y);
    var m = new T.Matrix4().makeBasis(X, Y, Z); return new T.Quaternion().setFromRotationMatrix(m);
  }
  function eulerQ(yaw, pitch, roll){ return new T.Quaternion().setFromEuler(new T.Euler(pitch || 0, yaw || 0, roll || 0, 'YXZ')); }

  /* v117: odeca i patike realnije -- sorc slobodniji (ne lepi se uz zadnjicu), majica duza preko sorca,
     telo ispod odece uvuceno da ne probija, patike zaobljene sa belim donom */
  function prepBody(data){
    if (data._prep) return; data._prep = true;
    function nbrs(d, n){ var ix = d.i, N = []; for (var v = 0; v < n; v++) N.push([]);
      for (var f = 0; f < ix.length; f += 3) for (var e = 0; e < 3; e++){ var a = ix[f+e], b = ix[f+(e+1)%3]; if (N[a].indexOf(b) < 0){ N[a].push(b); N[b].push(a); } } return N; }
    function normals(P, ix, n){ var nr = new Float32Array(n * 3);
      for (var f = 0; f < ix.length; f += 3){ var a = ix[f]*3, b = ix[f+1]*3, c = ix[f+2]*3;
        var ux = P[b]-P[a], uy = P[b+1]-P[a+1], uz = P[b+2]-P[a+2], vx = P[c]-P[a], vy = P[c+1]-P[a+1], vz = P[c+2]-P[a+2];
        var nx = uy*vz-uz*vy, ny = uz*vx-ux*vz, nz = ux*vy-uy*vx;
        [a,b,c].forEach(function(q){ nr[q] += nx; nr[q+1] += ny; nr[q+2] += nz; }); }
      // spoji normale tacaka na istom mestu (sav po sredini) da se odeca ne otvori
      var Wm = {}; for (var v = 0; v < n; v++){ var key = Math.round(P[v*3]*2000) + ',' + Math.round(P[v*3+1]*2000) + ',' + Math.round(P[v*3+2]*2000); var o = Wm[key]; if (!o){ Wm[key] = o = [0,0,0,[]]; } o[0] += nr[v*3]; o[1] += nr[v*3+1]; o[2] += nr[v*3+2]; o[3].push(v); }
      for (var k in Wm){ var o2 = Wm[k]; if (o2[3].length < 2) continue; o2[3].forEach(function(q){ nr[q*3] = o2[0]; nr[q*3+1] = o2[1]; nr[q*3+2] = o2[2]; }); }
      for (v = 0; v < n; v++){ var l = Math.hypot(nr[v*3], nr[v*3+1], nr[v*3+2]) || 1; nr[v*3] /= l; nr[v*3+1] /= l; nr[v*3+2] /= l; } return nr; }
    function taubin(P, N, it, mask){ var n = N.length, tmp = new Float32Array(P.length);
      for (var k = 0; k < it * 2; k++){ var lam = k % 2 ? -.53 : .5;
        for (var v = 0; v < n; v++){ var nb = N[v]; if (!nb.length || (mask && !mask(v))){ tmp[v*3] = P[v*3]; tmp[v*3+1] = P[v*3+1]; tmp[v*3+2] = P[v*3+2]; continue; }
          var sx = 0, sy = 0, sz = 0; for (var j = 0; j < nb.length; j++){ sx += P[nb[j]*3]; sy += P[nb[j]*3+1]; sz += P[nb[j]*3+2]; }
          tmp[v*3] = P[v*3] + lam * (sx/nb.length - P[v*3]); tmp[v*3+1] = P[v*3+1] + lam * (sy/nb.length - P[v*3+1]); tmp[v*3+2] = P[v*3+2] + lam * (sz/nb.length - P[v*3+2]); }
        P.set(tmp); } }
    function F32(d){ if (!(d.p instanceof Float32Array)) d.p = new Float32Array(d.p); return d.p; }
    var H = data.h || 1.92, sc = H / 1.96;
    /* v137: uza ramena -- cela ruka (kosti + koza/majica po tezinama) pomerena ka telu */
    (function(){ var DX = .015, BW = {}, names = data.bones.map(function(b){ return b.n; });
      data.bones.forEach(function(b, i){ var n = b.n, side = /\.L$/.test(n) ? 1 : (/\.R$/.test(n) ? -1 : 0); if (!side) return;
        var w = /^clavicle/.test(n) ? .25 : (/^shoulder/.test(n) ? .6 : (/^(upperarm|lowerarm|wrist|finger|metacarpal|thumb)/.test(n) ? 1 : 0));
        if (!w) return; BW[i] = w * side;
        b.h = [b.h[0] - DX * w * side, b.h[1], b.h[2]]; if (b.t) b.t = [b.t[0] - DX * w * side, b.t[1], b.t[2]]; });
      ['body', 'shirt'].forEach(function(k){ var d = data[k]; if (!d) return; var P = F32(d), SI = d.si, SW = d.sw;
        for (var v = 0; v < P.length / 3; v++){ var m = 0; for (var j = 0; j < 4; j++){ var bw = BW[SI[v*4+j]]; if (bw) m += bw * SW[v*4+j]; } if (m) P[v*3] -= DX * m; } });
    })();
    /* v139: ruke malo krace (3 %) -- ruka skalirana oko ramenog zgloba, kosti i koza zajedno */
    (function(){ var K = .93, AM = {}, Sh = {};   // v147: jos malo krace
      data.bones.forEach(function(b, i){ var n = b.n, sd = /\.L$/.test(n) ? 'L' : (/\.R$/.test(n) ? 'R' : ''); if (!sd) return;
        if (n === 'upperarm01.' + sd) Sh[sd] = b.h.slice();
        if (/^(upperarm|lowerarm|wrist|finger|metacarpal|thumb)/.test(n)) AM[i] = sd; });
      data.bones.forEach(function(b, i){ var sd = AM[i]; if (!sd || !Sh[sd]) return; var S = Sh[sd];
        b.h = [S[0] + (b.h[0] - S[0]) * K, S[1] + (b.h[1] - S[1]) * K, S[2] + (b.h[2] - S[2]) * K];
        if (b.t) b.t = [S[0] + (b.t[0] - S[0]) * K, S[1] + (b.t[1] - S[1]) * K, S[2] + (b.t[2] - S[2]) * K]; });
      ['body', 'shirt'].forEach(function(k){ var d = data[k]; if (!d) return; var P = F32(d), SI = d.si, SW = d.sw;
        for (var v = 0; v < P.length / 3; v++){ var mL = 0, mR = 0; for (var j = 0; j < 4; j++){ var sd = AM[SI[v*4+j]]; if (sd === 'L') mL += SW[v*4+j]; else if (sd === 'R') mR += SW[v*4+j]; }
          var m = Math.max(mL, mR), S = mL >= mR ? Sh.L : Sh.R; if (!m || !S) continue; var f = 1 - (1 - K) * m;
          P[v*3] = S[0] + (P[v*3] - S[0]) * f; P[v*3+1] = S[1] + (P[v*3+1] - S[1]) * f; P[v*3+2] = S[2] + (P[v*3+2] - S[2]) * f; } });
    })();
    /* v144: malo veci biceps (i blago triceps) -- izbocina na prednjoj strani nadlaktice, koza i rukav zajedno */
    (function(){ var UA = {}, Ax = {};
      data.bones.forEach(function(b, i){ var n = b.n, sd = /\.L$/.test(n) ? 'L' : (/\.R$/.test(n) ? 'R' : ''); if (!sd) return;
        if (/^upperarm0[12]\./.test(n)) UA[i] = sd;
        if (n === 'upperarm01.' + sd) (Ax[sd] = Ax[sd] || {}).a = b.h.slice();
        if (n === 'lowerarm01.' + sd) (Ax[sd] = Ax[sd] || {}).b = b.h.slice(); });
      ['body', 'shirt'].forEach(function(k){ var d = data[k]; if (!d) return; var P = F32(d), SI = d.si, SW = d.sw;
        for (var v = 0; v < P.length / 3; v++){ var m = 0, sd = ''; for (var j = 0; j < 4; j++){ var s2 = UA[SI[v*4+j]]; if (s2){ m += SW[v*4+j]; sd = s2; } }
          if (m < .05 || !Ax[sd] || !Ax[sd].a || !Ax[sd].b) continue; var A = Ax[sd].a, B = Ax[sd].b;
          var ax = [B[0]-A[0], B[1]-A[1], B[2]-A[2]], L2 = ax[0]*ax[0]+ax[1]*ax[1]+ax[2]*ax[2], q = [P[v*3]-A[0], P[v*3+1]-A[1], P[v*3+2]-A[2]];
          var t = (q[0]*ax[0]+q[1]*ax[1]+q[2]*ax[2]) / L2; if (t < .12 || t > .97) continue;
          var r = [q[0]-ax[0]*t, q[1]-ax[1]*t, q[2]-ax[2]*t], rl = Math.sqrt(r[0]*r[0]+r[1]*r[1]+r[2]*r[2]) || 1e-4;
          var bell = t < .25 ? 0 : Math.pow(Math.sin(Math.PI * Math.min(1, (t - .25) / .72)), 1.4), fr = r[2] / rl;
          var g = (fr > 0 ? .26 * Math.pow(fr, 1.1) : .08 * Math.pow(-fr, 1.4)) + .04;
          var f = 1 + g * bell * Math.min(1, m);
          P[v*3] = A[0] + ax[0]*t + r[0]*f; P[v*3+1] = A[1] + ax[1]*t + r[1]*f; P[v*3+2] = A[2] + ax[2]*t + r[2]*f; } });
    })();
    /* v144: kosa ispod kacketa stisnuta da ne probija kupolu (iza i ispod oboda ostaje ista) */
    if (data.cap && data.hair){ var cq = data.cap, HP = F32(data.hair);
      for (var hv = 0; hv < HP.length; hv += 3){ var dy0 = HP[hv+1] - (cq.y - .004); if (dy0 <= 0) continue; var wq = Math.min(1, dy0 / .03);
        HP[hv] = cq.cx + (HP[hv] - cq.cx) * (1 - .08 * wq); HP[hv+2] = cq.cz + (HP[hv+2] - cq.cz) * (1 - .08 * wq); HP[hv+1] = cq.y - .004 + dy0 * (1 - .12 * wq); } }
    /* v146: veca leva saka (12 %) -- kosti prstiju i koza skalirani oko zgloba */
    ['L', 'R'].forEach(function(SD){ var KH = SD === 'L' ? 1.42 : 1.12,   /* v161: leva jos veca */ HM = {}, W0 = null;   // v147: obe sake vece
      data.bones.forEach(function(b, i){ if (b.n === 'wrist.' + SD) W0 = b.h.slice(); if (new RegExp('\\.' + SD + '$').test(b.n) && /^(finger|metacarpal|thumb)/.test(b.n)) HM[i] = 1; });
      if (!W0) return; data.bones.forEach(function(b, i){ if (!HM[i] && b.n !== 'wrist.' + SD) return;
        if (HM[i]) b.h = [W0[0] + (b.h[0] - W0[0]) * KH, W0[1] + (b.h[1] - W0[1]) * KH, W0[2] + (b.h[2] - W0[2]) * KH];
        if (b.t) b.t = [W0[0] + (b.t[0] - W0[0]) * KH, W0[1] + (b.t[1] - W0[1]) * KH, W0[2] + (b.t[2] - W0[2]) * KH]; });
      data.bones.forEach(function(b, i){ if (b.n === 'wrist.' + SD) HM[i] = .6; });
      ['body'].forEach(function(k){ var d = data[k]; if (!d) return; var P = F32(d), SI = d.si, SW = d.sw;
        for (var v = 0; v < P.length / 3; v++){ var m = 0; for (var j = 0; j < 4; j++){ var h = HM[SI[v*4+j]]; if (h) m += h * SW[v*4+j]; } if (m < .01) continue;
          var f = 1 + (KH - 1) * Math.min(1, m); P[v*3] = W0[0] + (P[v*3] - W0[0]) * f; P[v*3+1] = W0[1] + (P[v*3+1] - W0[1]) * f; P[v*3+2] = W0[2] + (P[v*3+2] - W0[2]) * f; } });
    });
    // v128: gusca mreza odece (za nabore i poruba)
    if (data.shirt) subdiv(data.shirt);
    if (data.shorts) subdiv(data.shorts);
    // v123: uzi kukovi i zadnjica (telo, sorc i donji deo majice isto, da se odeca ne odvoji)
    [data.body, data.shorts, data.shirt].forEach(function(d){ if (!d) return; var A = F32(d);
      for (var v = 0; v < A.length; v += 3){ var y = A[v+1] / sc; if (y < .62 || y > 1.2) continue;
        var w = y < .95 ? (y - .62) / .33 : (1.2 - y) / .25; w = Math.max(0, Math.min(1, w)); w = w * w * (3 - 2 * w);
        A[v] *= 1 - .085 * w;
        if (A[v+2] < -.02) A[v+2] = -.02 + (A[v+2] + .02) * (1 - .12 * w); } });
    // v124: jos uzi kukovi / sedalo / gornji deo butina (V silueta), zadnjica ravnija
    [data.body, data.shorts, data.shirt].forEach(function(d){ if (!d) return; var A = F32(d);
      for (var v = 0; v < A.length; v += 3){ var y = A[v+1] / sc; if (y < .66 || y > 1.12) continue;
        var w = y < .92 ? (y - .66) / .26 : (1.12 - y) / .2; w = Math.max(0, Math.min(1, w)); w = w * w * (3 - 2 * w);
        A[v] *= 1 - .1 * w;
        if (A[v+2] < -.03) A[v+2] = -.03 + (A[v+2] + .03) * (1 - .16 * w); } });
    // sorc: zagladi nabore uz telo, pa ga malo naduvaj (slobodan kroj)
    var sh = data.shorts;
    if (sh){ var P = F32(sh), n = P.length / 3, N = nbrs(sh, n);
      taubin(P, N, 6);
      var nr = normals(P, sh.i, n);
      for (var v = 0; v < n; v++){ var y = P[v*3+1] / sc, back = P[v*3+2] < -.02 ? 1 : 0;
        var o = .006 + (y > .86 && y < 1.08 ? .002 : 0) + back * .002 * (y > .82 && y < 1.06 ? 1 : 0);
        if (y > .99){ var wb = Math.min(1, (y - .99) / .05); o = o * (1 - wb) - .006 * wb; }   // pojas ide ispod majice
        P[v*3] += nr[v*3] * o; P[v*3+1] += nr[v*3+1] * o; P[v*3+2] += nr[v*3+2] * o; }
      // v124: prednji deo kao ravan panel (bez oblika gaca na preponama)
      var zf = -1e9; for (v = 0; v < n; v++){ var yy0 = P[v*3+1] / sc; if (yy0 > .98 && yy0 < 1.06 && Math.abs(P[v*3]) < .06) zf = Math.max(zf, P[v*3+2]); }
      if (zf > -1e8) for (v = 0; v < n; v++){ var yy1 = P[v*3+1] / sc, ax0 = Math.abs(P[v*3]);
        if (P[v*3+2] > 0 && yy1 > .8 && yy1 < 1.06 && ax0 < .14){ var wy = Math.min(1, (yy1 - .8) / .12), wx = 1 - Math.max(0, (ax0 - .06) / .08);
          var tz = zf - .012 * (1 - wy); if (P[v*3+2] < tz) P[v*3+2] += (tz - P[v*3+2]) * .85 * wy * wx; } }
      taubin(P, N, 3, function(v){ return P[v*3+2] > 0 && Math.abs(P[v*3]) < .16; });
      // zadnji deo: spljosti izrazenu oblinu zadnjice
      var zmin = 1e9; for (v = 0; v < n; v++) zmin = Math.min(zmin, P[v*3+2]);
      for (v = 0; v < n; v++){ var z = P[v*3+2]; if (z < zmin + .05) P[v*3+2] = zmin + .05 - (zmin + .05 - z) * .55; }
    }
    // majica: rub nize preko sorca, i malo sira od tela
    var st = data.shirt;
    if (st){ var Q = F32(st), m = Q.length / 3, ymin = 1e9; for (var u = 0; u < m; u++) ymin = Math.min(ymin, Q[u*3+1]);
      var nq = normals(Q, st.i, m), top = ymin + .1 * sc;
      for (u = 0; u < m; u++){ var yy = Q[u*3+1];
        if (yy < top){ var w = 1 - (yy - ymin) / (top - ymin); var fc = Q[u*3+2] > 0 ? Math.max(0, 1 - Math.abs(Q[u*3]) / .16) : 0; Q[u*3+1] -= w * (.04 + .03 * fc * fc) * sc; }
        var wq = Math.max(0, Math.min(1, (top + .1 * sc - yy) / (.16 * sc))); wq = wq * wq * (3 - 2 * wq);
        var off = .005 + .014 * wq;
        Q[u*3] += nq[u*3] * off; Q[u*3+1] += nq[u*3+1] * off * .3; Q[u*3+2] += nq[u*3+2] * off; }
      taubin(Q, nbrs(st, m), 2);
      // v124: majica spreda ne prati misice i pupak -- jace izgladjivanje + malo odmaknuta od stomaka
      var NQ = nbrs(st, m);
      taubin(Q, NQ, 32, function(v){ return Q[v*3+2] > -.02 && Q[v*3+1] < 1.5 * sc && Math.abs(Q[v*3]) < .2; });
      // v125: majica otpozadi ne prati zadnjicu (bez linije), donji deo malo uzi, slobodno pada; ramena zaobljenija i uza
      taubin(Q, NQ, 36, function(v){ return Q[v*3+2] < .02 && Q[v*3+1] < 1.3 * sc; });
      var zw = 0, cw = 0; for (u = 0; u < m; u++){ var yq = Q[u*3+1] / sc; if (Q[u*3+2] < 0 && yq > 1.16 && yq < 1.22 && Math.abs(Q[u*3]) < .08){ zw += Q[u*3+2]; cw++; } }
      zw = cw ? zw / cw : -.12;
      for (u = 0; u < m; u++){ var y4 = Q[u*3+1] / sc, x4 = Q[u*3];
        if (y4 < 1.3){ var wl = Math.min(1, (1.3 - y4) / .3); wl = wl * wl * (3 - 2 * wl);
          Q[u*3] = x4 * (1 - .06 * wl);
          if (Q[u*3+2] < 0){ var tz2 = zw - .035 * wl; Q[u*3+2] += (tz2 - Q[u*3+2]) * .55 * wl; } }
        if (y4 > 1.44 && Math.abs(x4) > .1){ var ws = Math.min(1, (y4 - 1.44) / .12) * Math.min(1, (Math.abs(x4) - .1) / .1); Q[u*3] = x4 * (1 - .045 * ws); Q[u*3+1] -= .008 * ws * sc; } }
      taubin(Q, NQ, 4, function(v){ return Q[v*3+1] > 1.4 * sc && Math.abs(Q[v*3]) > .12; });
      for (u = 0; u < m; u++){ var yb = Q[u*3+1] / sc; if (Q[u*3+2] > 0 && yb > .98 && yb < 1.42){ var wb2 = Math.sin(Math.min(1, (yb - .98) / .44) * Math.PI); Q[u*3+2] += .012 * wb2 * (1 - Math.min(1, Math.abs(Q[u*3]) / .2)); } }
    }

    // v125: popuni udubljenje izmedju gluteusa na odeci (tkanina ide ravno preko, bez linije)
    function fillCleft(d, y0, y1, xc, xs){ if (!d) return; var A = F32(d), n9 = A.length / 3, bins = {}, v9;
      for (v9 = 0; v9 < n9; v9++){ var yy = A[v9*3+1] / sc, ax = Math.abs(A[v9*3]); if (yy < y0 || yy > y1 || A[v9*3+2] > 0) continue;
        if (ax > xc && ax < xs){ var k9 = Math.round(yy * 100); bins[k9] = Math.min(bins[k9] === undefined ? 0 : bins[k9], A[v9*3+2]); } }
      for (v9 = 0; v9 < n9; v9++){ var y5 = A[v9*3+1] / sc, a5 = Math.abs(A[v9*3]); if (y5 < y0 || y5 > y1 || A[v9*3+2] > 0 || a5 > xc + .02) continue;
        var kb = Math.round(y5 * 100), tz = Math.min(bins[kb] !== undefined ? bins[kb] : 0, bins[kb-1] !== undefined ? bins[kb-1] : 0, bins[kb+1] !== undefined ? bins[kb+1] : 0);
        if (A[v9*3+2] > tz){ var wx5 = 1 - Math.max(0, (a5 - xc) / .02), wy5 = Math.min(1, (y5 - y0) / .05, (y1 - y5) / .05); A[v9*3+2] += (tz + .004 - A[v9*3+2]) * wx5 * Math.max(.2, wy5); } } }
    fillCleft(data.shorts, .8, 1.12, .05, .11);
    if (data.shorts){ var SA = data.shorts.p; for (var q8 = 0; q8 < SA.length; q8 += 3){ var y8 = SA[q8+1] / sc;   // zatvori procep na zadnjem savu
      if (SA[q8+2] < 0 && y8 > .78 && y8 < 1.14 && Math.abs(SA[q8]) < .03){ var t8 = Math.abs(SA[q8]) / .03; SA[q8] *= t8 * t8; } } }
    fillCleft(data.shirt, .95, 1.25, .05, .11);
    if (data.shorts) taubin(data.shorts.p, nbrs(data.shorts, data.shorts.p.length / 3), 4, function(v){ var A = data.shorts.p; return A[v*3+2] < 0 && Math.abs(A[v*3]) < .12; });

    /* v128: prirodni nabori tkanine + porubi (sopstveni, proceduralni) */
    function hash3(x, y, z){ var h = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return h - Math.floor(h); }
    function vnoise(x, y, z){ var xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), xf = x - xi, yf = y - yi, zf = z - zi;
      var u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), w = zf * zf * (3 - 2 * zf), r = 0;
      for (var a = 0; a < 2; a++) for (var b = 0; b < 2; b++) for (var c = 0; c < 2; c++) r += hash3(xi + a, yi + b, zi + c) * (a ? u : 1 - u) * (b ? v : 1 - v) * (c ? w : 1 - w);
      return r; }
    function edgeDist(d, n){ var cnt = {}, ix = d.i, Pp = d.p, pk = function(q){ return Math.round(Pp[q*3]*2000) + ',' + Math.round(Pp[q*3+1]*2000) + ',' + Math.round(Pp[q*3+2]*2000); }, own = {};
      for (var f = 0; f < ix.length; f += 3) for (var e = 0; e < 3; e++){ var a = ix[f+e], b = ix[f+(e+1)%3], ka = pk(a), kb = pk(b), k = ka < kb ? ka + '|' + kb : kb + '|' + ka; cnt[k] = (cnt[k] || 0) + 1; (own[k] = own[k] || []).push(a, b); }
      var cnt2 = {}; for (var kk in cnt) if (cnt[kk] === 1){ cnt2[own[kk][0] + '_' + own[kk][1]] = 1; } cnt = cnt2;
      var D = new Float32Array(n).fill(1e9), Q = [], NB = nbrs(d, n), P = d.p;
      for (var k2 in cnt) if (cnt[k2] === 1){ var ab = k2.split('_'); [+ab[0], +ab[1]].forEach(function(q){ if (D[q]) { D[q] = 0; Q.push(q); } }); }
      for (var h = 0; h < Q.length; h++){ var q = Q[h]; NB[q].forEach(function(r){ var dd = D[q] + Math.hypot(P[q*3]-P[r*3], P[q*3+1]-P[r*3+1], P[q*3+2]-P[r*3+2]); if (dd < D[r] && dd < .06){ D[r] = dd; Q.push(r); } }); }
      return D; }
    function folds(d, kind){ if (!d) return; var P = F32(d), n = P.length / 3, nr = normals(P, d.i, n), D = edgeDist(d, n), T2 = new Float32Array(n);
      for (var v = 0; v < n; v++){ var x = P[v*3], y = P[v*3+1] / sc, z = P[v*3+2], ax = Math.abs(x), amp = 0, ph = 0;
        if (kind === 'shirt'){
          var wl = Math.max(0, Math.min(1, (1.36 - y) / .3));                     // struk: vodoravni nabori
          var arm = ax > .17 && y > 1.38 ? Math.min(1, (ax - .17) / .05) : 0;     // pazuh/rukav: kosi nabori
          amp = .0042 * wl + .003 * arm;
          ph = y * 46 + vnoise(x * 9, y * 5, z * 9) * 5.5 + (arm ? (ax * 40 + y * 20) : 0);
        } else {
          var hip = Math.max(0, Math.min(1, 1 - Math.abs(y - .9) / .2));          // prepone/kukovi: kosi nabori
          amp = .0045 * hip + .002;
          ph = (y + ax * .9) * 52 + vnoise(x * 10, y * 7, z * 10) * 6;
        }
        var dsp = amp * (Math.sin(ph) * .7 + (vnoise(x * 22, y * 22, z * 22) - .5) * .9) * Math.min(1, D[v] / .012);
        P[v*3] += nr[v*3] * dsp; P[v*3+1] += nr[v*3+1] * dsp; P[v*3+2] += nr[v*3+2] * dsp;
        // porub: dvostruki sav uz ivicu (tamnija traka 7-12 mm od ivice, svetlija ivica)
        var dv = D[v], tn = 1;
        if (dv < .004) tn = 1.06; else if (dv < .009) tn = .84; else if (dv < .013) tn = .93;
        if (kind === 'shirt'){   /* v216: bocni i ramni savovi, rebrast okovratnik */
          if (ax > .1 && ax < .2 && y < 1.4 && Math.abs(z) < .0045 && Math.abs(nr[v*3]) > .6) tn *= .86;
          if (y > 1.4 && ax > .05 && ax < .17 && Math.abs(z) < .004 && nr[v*3+1] > .5) tn *= .87;
          if (y > 1.42 && dv < .02 && ax < .1) tn *= .95 + .05 * Math.sin(Math.atan2(z, x) * 90);
        }
        T2[v] = tn * (.97 + vnoise(x * 60, y * 60, z * 60) * .06);           // sitna struktura tkanine
      }
      d._tone = T2; }
    // v136: ravni porubi -- ivice odece se zagladjuju duz ivice (bez nazubljenja)
    function smoothBorder(d, it){ if (!d) return; var P = F32(d), n = P.length / 3, D = edgeDist(d, n), N = nbrs(d, n), B = [], v, k;
      for (v = 0; v < n; v++) if (D[v] < 1e-4) B.push(v);
      var isB = new Uint8Array(n); B.forEach(function(q){ isB[q] = 1; });
      var BN = {}; B.forEach(function(q){ BN[q] = N[q].filter(function(r){ return isB[r]; }); });
      for (k = 0; k < it; k++){ var nw = {};
        B.forEach(function(q){ var nb = BN[q]; if (nb.length < 2) return; var sx = 0, sy = 0, sz = 0; nb.forEach(function(r){ sx += P[r*3]; sy += P[r*3+1]; sz += P[r*3+2]; });
          nw[q] = [P[q*3] * .5 + sx / nb.length * .5, P[q*3+1] * .4 + sy / nb.length * .6, P[q*3+2] * .5 + sz / nb.length * .5]; });
        for (var q in nw){ P[q*3] = nw[q][0]; P[q*3+1] = nw[q][1]; P[q*3+2] = nw[q][2]; } }
      taubin(P, N, 5, function(q){ return D[q] < .024; }); }
    smoothBorder(data.shirt, 26); smoothBorder(data.shorts, 10);
    folds(data.shirt, 'shirt'); folds(data.shorts, 'shorts');
    smoothBorder(data.shirt, 18); smoothBorder(data.shorts, 16);   // v151: porubi posle nabora ponovo izglacani (bez reckavih ivica)
    /* v171: realniji sorts -- nogavice malo sire i lezernije, porub sa sivom linijom, bocni sav */
    (function(){ var d = data.shorts; if (!d) return; var P = F32(d), n = P.length / 3, nr = normals(P, d.i, n), D = edgeDist(d, n), v;
      var yb = 1e9; for (v = 0; v < n; v++) yb = Math.min(yb, P[v*3+1]);
      for (v = 0; v < n; v++){ var y = P[v*3+1] / sc, h = (P[v*3+1] - yb) / sc; if (y > .97) continue;
        var o = 0, loose = Math.max(0, 1 - h / .16); o += .007 * loose * loose;                              // nogavica se blago siri ka dnu
        if (D[v] < .03 && h < .06){ o += D[v] < .016 ? .0014 : (D[v] < .021 ? -.0011 : 0); }              // porub: zadebljanje + linija stepa
        var side = nr[v*3] * (P[v*3] > 0 ? 1 : -1); if (side > .9 && h < .3){ o -= .0012 * Math.min(1, (side - .9) / .06); }   // bocni sav
        P[v*3] += nr[v*3] * o; P[v*3+1] += nr[v*3+1] * o; P[v*3+2] += nr[v*3+2] * o; }
      // zadnji sav i prepone: bez pukotine i reckavih ivica
      var N2 = nbrs(d, n);
      for (v = 0; v < n; v++){ var yy = P[v*3+1] / sc; if (P[v*3+2] < -.01 && Math.abs(P[v*3]) < .025 && yy > .82 && yy < 1.06) P[v*3+2] -= .004 * (1 - Math.abs(P[v*3]) / .025); }
      taubin(P, N2, 8, function(v){ var yy = P[v*3+1] / sc; return Math.abs(P[v*3]) < .07 && yy > .74 && yy < 1.06 && D[v] > .004; }); })();
    /* v161: donji rub majice ne siri se kao suknja -- zona 9 cm iznad poruba blago se priljubi ka telu */
    (function(){ var d = data.shirt; if (!d) return; var P = F32(d), n = P.length / 3, y0 = 1e9, v;
      for (v = 0; v < n; v++) y0 = Math.min(y0, P[v*3+1]); var BIN = {}, b;
      for (v = 0; v < n; v++){ if (P[v*3+1] > y0 + .1) continue; b = Math.round((P[v*3+1] - y0) / .01); var c = BIN[b] || (BIN[b] = [0, 0, 0]); c[0] += P[v*3]; c[1] += P[v*3+2]; c[2]++; }
      for (v = 0; v < n; v++){ var dy = P[v*3+1] - y0; if (dy > .09) continue; var c2 = BIN[Math.round(dy / .01)]; if (!c2 || !c2[2]) continue; var cx = c2[0] / c2[2], cz = c2[1] / c2[2], w = Math.pow(1 - dy / .09, 1.5) * .07;
        P[v*3] = cx + (P[v*3] - cx) * (1 - w); P[v*3+2] = cz + (P[v*3+2] - cz) * (1 - w); } })();

    /* v132: vise carape (do ~23 cm), prate oblik noge da se ne probiju */
    (function(){ var so2 = data.socks, bd2 = data.body; if (!so2 || !bd2) return; subdiv(so2);
      var A = F32(so2), Bp = bd2.p, n = A.length / 3, NA = 24;
      function legStat(sg, y){ var cx = 0, cz = 0, c = 0, R = new Float32Array(NA), k;
        for (k = 0; k < Bp.length; k += 3) if (Bp[k] * sg > .02 && Math.abs(Bp[k+1] - y) < .02){ cx += Bp[k]; cz += Bp[k+2]; c++; }
        if (!c) return null; cx /= c; cz /= c;
        for (k = 0; k < Bp.length; k += 3) if (Bp[k] * sg > .02 && Math.abs(Bp[k+1] - y) < .02){ var dx = Bp[k] - cx, dz = Bp[k+2] - cz, a = Math.floor((Math.atan2(dz, dx) + Math.PI) / (2 * Math.PI) * NA) % NA, r = Math.hypot(dx, dz); if (r > R[a] && r < .09) R[a] = r; }
        for (k = 0; k < NA; k++) if (!R[k]) R[k] = R[(k + 1) % NA] || R[(k + NA - 1) % NA] || .045;
        return {cx: cx, cz: cz, R: R}; }
      var y0 = 1e9, y1 = -1e9, v; for (v = 0; v < n; v++){ y0 = Math.min(y0, A[v*3+1]); y1 = Math.max(y1, A[v*3+1]); }
      var top = .27 * sc, base = y0 + (y1 - y0) * .45, cache = {}, ED = edgeDist(so2, n);
      for (v = 0; v < n; v++){ var y = A[v*3+1]; if (y <= base) continue;
        var ny = ED[v] < .001 ? top : Math.min(top - .004, base + (y - base) * (top - base) / (y1 - base)), sg = A[v*3] > 0 ? 1 : -1, key = sg + ':' + Math.round(ny * 200);
        var L = cache[key] || (cache[key] = legStat(sg, Math.round(ny * 200) / 200)); if (!L) continue;
        var ox = A[v*3] - L.cx, oz = A[v*3+2] - L.cz, a = Math.floor((Math.atan2(oz, ox) + Math.PI) / (2 * Math.PI) * NA) % NA, r = Math.max(L.R[a], L.R[(a + 1) % NA], L.R[(a + NA - 1) % NA]) + .006;
        var ln = Math.hypot(ox, oz) || 1; A[v*3] = L.cx + ox / ln * r; A[v*3+1] = ny; A[v*3+2] = L.cz + oz / ln * r; }
      var NS = nbrs(so2, n); taubin(A, NS, 2, function(q){ return A[q*3+1] > base; });
      // noga ispod carape malo uvucena (bez probijanja kod koscice clanka)
      var BB = F32(bd2), bn = BB.length / 3, Bn = normals(BB, bd2.i, bn);
      for (v = 0; v < bn; v++){ var by = BB[v*3+1]; if (by > y0 + .01 && by < top - .005){ BB[v*3] -= Bn[v*3] * .007; BB[v*3+2] -= Bn[v*3+2] * .007; } }
      // rebrasta manzetna na vrhu + tamnija linija
      var T3 = new Float32Array(n); for (v = 0; v < n; v++){ var hy = top - A[v*3+1]; T3[v] = hy < .018 * sc ? (.9 + .1 * Math.sin(Math.atan2(A[v*3+2], A[v*3]) * 40)) : 1.02; } so2._tone = T3;
    })();
    // telo ispod odece: uvuci ga 9 mm da ne probija kroz majicu i sorc
    if (data.body){ var BB = F32(data.body); for (var q9 = 0; q9 < BB.length; q9 += 3){ var y9 = BB[q9+1] / sc, x9 = BB[q9];
      if (y9 > 1.44 && y9 < 1.72 && Math.abs(x9) > .1 && Math.abs(x9) < .32){ var ws9 = Math.min(1, (y9 - 1.44) / .12) * Math.min(1, (Math.abs(x9) - .1) / .1) * Math.min(1, (.32 - Math.abs(x9)) / .06); BB[q9] = x9 * (1 - .04 * ws9); }
      if (y9 > .98 && y9 < 1.3){ var wl9 = Math.min(1, (1.3 - y9) / .3); BB[q9] = x9 * (1 - .045 * wl9 * wl9); } } }
    var bd = data.body, cl = [data.shirt, data.shorts].filter(Boolean);
    if (bd && cl.length){ var Bp = F32(bd), bn = Bp.length / 3, bnr = normals(Bp, bd.i, bn), G = {}, cs = .04;
      var yLo = 1e9, xHi = 0, yHi = 1.6 * sc;
      if (data.shorts){ var SP = data.shorts.p; for (var q0 = 1; q0 < SP.length; q0 += 3) yLo = Math.min(yLo, SP[q0]); }
      if (data.shirt){ var TP = data.shirt.p; for (var q1 = 0; q1 < TP.length; q1 += 3) xHi = Math.max(xHi, Math.abs(TP[q1])); }
      yLo += .03 * sc; xHi -= .03;
      cl.forEach(function(c){ var C = c.p; for (var q = 0; q < C.length; q += 3){ var key = Math.floor(C[q]/cs) + ',' + Math.floor(C[q+1]/cs) + ',' + Math.floor(C[q+2]/cs); (G[key] = G[key] || []).push(q); } });
      for (var b = 0; b < bn; b++){ var x = Bp[b*3], y2 = Bp[b*3+1], z2 = Bp[b*3+2], gx = Math.floor(x/cs), gy = Math.floor(y2/cs), gz = Math.floor(z2/cs), hit = false, src = null;
        for (var dx = -1; dx <= 1 && !hit; dx++) for (var dy = -1; dy <= 1 && !hit; dy++) for (var dz = -1; dz <= 1 && !hit; dz++){
          var L = G[(gx+dx)+','+(gy+dy)+','+(gz+dz)]; if (!L) continue;
          for (var t = 0; t < L.length; t++){ var C2 = null; } hit = true; }
        if (hit && (y2 < yLo || y2 > yHi || Math.abs(x) > xHi)) hit = false;
        if (hit){ var am = (y2 > .8 * sc && y2 < 1.45 * sc) ? .02 : .009; Bp[b*3] -= bnr[b*3] * am; Bp[b*3+1] -= bnr[b*3+1] * am * .45; Bp[b*3+2] -= bnr[b*3+2] * am; } }
    }
    // v126: patike po profilu prave teniske patike (ravan don sa podignutim vrhom, visa peta, nizak zaobljen vrh)
    // gusca mreza patike (svaki trougao na 4, dvaput) da bi se videle trake: don, linija, pertle
    function subdiv(d){ var P0 = F32(d), I0 = d.i, SI = d.si, SW = d.sw, n0 = P0.length / 3, E = {}, P = Array.from(P0), si = Array.from(SI), sw = Array.from(SW), I = [];
      function mid(a, b){ var key = a < b ? a + '_' + b : b + '_' + a; if (E[key] !== undefined) return E[key];
        var id = P.length / 3; P.push((P[a*3]+P[b*3])/2, (P[a*3+1]+P[b*3+1])/2, (P[a*3+2]+P[b*3+2])/2);
        var W = {}; [a, b].forEach(function(q){ for (var j = 0; j < 4; j++){ var bi = si[q*4+j], ww = sw[q*4+j]; if (ww > 0) W[bi] = (W[bi] || 0) + ww / 2; } });
        var arr = Object.keys(W).map(function(k){ return [+k, W[k]]; }).sort(function(x, y){ return y[1] - x[1]; }).slice(0, 4), tot = arr.reduce(function(t2, e2){ return t2 + e2[1]; }, 0) || 1;
        for (var j = 0; j < 4; j++){ si.push(arr[j] ? arr[j][0] : 0); sw.push(arr[j] ? arr[j][1] / tot : 0); }
        E[key] = id; return id; }
      for (var f = 0; f < I0.length; f += 3){ var a = I0[f], b = I0[f+1], c = I0[f+2], ab = mid(a, b), bc = mid(b, c), ca = mid(c, a);
        I.push(a, ab, ca, ab, b, bc, ca, bc, c, ab, bc, ca); }
      if (P.length / 3 > 65000) return;
      d.p = new Float32Array(P); d.i = new Uint16Array(I); d.si = new Uint16Array(si); d.sw = new Float32Array(sw); }
    if (data.shoes){ subdiv(data.shoes); subdiv(data.shoes); }
    var so = data.shoes;
    if (so){ var S = F32(so), sn = S.length / 3, SN = nbrs(so, sn), sc2 = new Float32Array(sn);
      function pl(T, t){ for (var a = 1; a < T.length; a++) if (t <= T[a][0]){ var u = (t - T[a-1][0]) / (T[a][0] - T[a-1][0]); return T[a-1][1] + (T[a][1] - T[a-1][1]) * u; } return T[T.length-1][1]; }
      var TOP = [[0,.128],[.05,.124],[.12,.112],[.2,.112],[.3,.128],[.36,.122],[.46,.106],[.58,.092],[.7,.082],[.8,.074],[.88,.066],[.95,.054],[1,.038]];
      var BOT = [[0,.016],[.05,.006],[.14,.003],[.68,.003],[.82,.008],[.93,.018],[1,.03]];
      var HW  = [[0,.04],[.07,.053],[.2,.057],[.4,.062],[.58,.07],[.72,.073],[.86,.068],[.95,.057],[1,.033]];
      [1, -1].forEach(function(sg){
        var ids = []; for (var v = 0; v < sn; v++) if (S[v*3] * sg > 0) ids.push(v);
        if (!ids.length) return;
        var z0 = 1e9, z1 = -1e9; ids.forEach(function(v){ z0 = Math.min(z0, S[v*3+2]); z1 = Math.max(z1, S[v*3+2]); });
        var L0 = z1 - z0, NB = 28, b = [];
        for (var k = 0; k < NB; k++) b.push({y0: 1e9, y1: -1e9, x0: 1e9, x1: -1e9});
        ids.forEach(function(v){ var k = Math.min(NB - 1, Math.floor((S[v*3+2] - z0) / L0 * NB)), q = b[k];
          q.y0 = Math.min(q.y0, S[v*3+1]); q.y1 = Math.max(q.y1, S[v*3+1]); q.x0 = Math.min(q.x0, S[v*3]); q.x1 = Math.max(q.x1, S[v*3]); });
        for (k = 0; k < NB; k++) if (b[k].y0 > 1e8) b[k] = b[k-1] || b[k+1];
        var Lnew = Math.min(L0 * 1.06, .318 * sc), zc = z0 + (L0 - Lnew) * .5;
        ids.forEach(function(v){ var t = (S[v*3+2] - z0) / L0, k = Math.min(NB - 1, Math.floor(t * NB)), q = b[k];
          var vy = Math.max(0, Math.min(1, (S[v*3+1] - q.y0) / ((q.y1 - q.y0) || 1)));
          var xc = (q.x0 + q.x1) / 2, ux = Math.max(-1, Math.min(1, (S[v*3] - xc) / (((q.x1 - q.x0) / 2) || 1)));
          var bt = pl(BOT, t) * sc, tp = pl(TOP, t) * sc * (1.06 + .1 * t), hw = pl(HW, t) * sc * 1.18;   // v146: glomaznije
          var tpx = tp;
          if (t < .32) tpx -= (.022 * Math.pow(Math.abs(ux), 1.5)) * sc * Math.sin(Math.min(1, t / .32) * Math.PI);   // okovratnik nize sa strane
          if (t < .07) tpx += .004 * sc * (1 - Math.abs(ux));                                                       // jezicak pete
          if (t > .7) tpx -= .012 * sc * Math.pow(Math.abs(ux), 2);                                                 // zaobljena kapica prstiju
          var y = bt + vy * (tpx - bt);
          var rnd = 1 - .38 * Math.pow(vy, 2.2);                       // gornji deo uzi i zaobljen
          if (y - bt < (.035 - .012 * t) * sc) rnd *= 1.16;                                      // debeo medjudjon, malo siri od gornjeg dela
          if (t < .32 && vy > .8) rnd *= 1.1;                            // podstavljen okovratnik oko clanka
          if (t < .06) rnd *= .92;                                       // zaobljena peta
          S[v*3] = xc + ux * hw * rnd; S[v*3+1] = y; S[v*3+2] = zc + t * Lnew;
          // boje: beli don, tamna linija medjudjona, svetlo siv gornji deo, pertle, ojacana peta i vrh
          var tn = .7;
          var ya = y - bt, ms = (.031 - .011 * t) * sc;                     // debljina djona: 3,1 cm peta -> 2 cm prsti
          if (ya < .004 * sc) tn = .72;                                    // gazni sloj (tamniji)
          else if (ya < ms) tn = 1.2;                                      // debeo beli medjudjon
          else if (ya < ms + .005 * sc) tn = .42;                          // linija spoja
          else {
            if (t < .14 && vy > .3) tn = .62;                                        // peta (ojacanje)
            if (t > .84 && vy < .75) tn = .66;                                       // ojacanje vrha (gumena kapica)
            if (t > .55 && t < .84 && vy > .35 && vy < .55) tn = .78;                // mreza za ventilaciju
            if (t < .32 && vy > .85) tn = 1.02;                                      // podstavljen okovratnik
            if (vy > .38 && vy < .7 && t > .1 && t < .3) tn = .7;                     // ojacanje pete sa strane
            if (t > .38 && t < .8 && vy > .72 && Math.abs(ux) < .5){                 // jezik i pertle
              tn = .9; if (Math.sin(t * 95) > .25 && Math.abs(ux) < .42) tn = .5; }
            if (vy > .45 && vy < .6 && t > .3 && t < .78 && Math.abs(ux) > .7) tn = .62;  // bocna traka (logo zona, bez logoa)
          }
          sc2[v] = tn;
        });
      });
      taubin(S, SN, 2);
      for (var it2 = 0; it2 < 1; it2++){ var tt2 = new Float32Array(sn); for (var v2 = 0; v2 < sn; v2++){ var nb2 = SN[v2], sm = sc2[v2] * 4; for (var j2 = 0; j2 < nb2.length; j2++) sm += sc2[nb2[j2]]; tt2[v2] = sm / (nb2.length + 4); } sc2 = tt2; }
      so._tone = sc2;
    }
  }
  function build(data, opts){
    opts = opts || {};
    prepBody(data);
    var B = data.bones, idx = {}, bones = [];
    B.forEach(function(b, i){ idx[b.n] = i; });
    B.forEach(function(b, i){
      var bone = new T.Bone(); bone.name = b.n;
      var h = V3(b.h);
      if (b.p >= 0){ bone.position.copy(h.clone().sub(V3(B[b.p].h))); bones[b.p].add(bone); }
      else bone.position.copy(h);
      bones.push(bone);
    });
    function H0(b){ return V3(B[idx[b.name]].h); }
    var group = new T.Group();
    group.add(bones[0]);
    var skeleton = new T.Skeleton(bones);
    var meshes = [];
    var COL = {body: opts.color || 0xA9B8D6, shirt: 0xD6DFEF, shirtlow: 0xD6DFEF, socks: 0xDCE3F1, shorts: 0xA3B3D2, hair: opts.hair || 0x8E9FC2, band: 0xD3DCEE, shoes: 0x9EABC6};
    ['body', 'shirt', 'shirtlow', 'shorts', 'hair', 'band', 'socks', 'shoes'].forEach(function(k){
      var d = data[k]; if (!d || (k === 'band' && opts.band === false)) return;
      var vc = k === 'body' && opts.face && d.fc;
      var mt = new T.MeshStandardMaterial({color: COL[k], roughness: k === 'hair' ? 1 : (k === 'body' ? .6 : .94), metalness: 0,   /* v154: koza blago sjajna, platno mat */ skinning: true, vertexColors: true, side: (k === 'shirtlow' || k === 'shorts') ? T.DoubleSide : T.FrontSide});
      var g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(d.p, 3));
      g.setAttribute('skinIndex', new T.Uint16BufferAttribute(d.si instanceof Uint16Array ? d.si : new Uint16Array(d.si), 4));
      g.setAttribute('skinWeight', new T.Float32BufferAttribute(d.sw, 4));
      g.setIndex(new T.BufferAttribute(d.i instanceof Uint16Array ? d.i : new Uint16Array(d.i), 1)); g.computeVertexNormals();
      /* ambijentalna okluzija iz zakrivljenosti: nabori, pazusi, kolena, rubovi odeće postaju tamniji, ispupčenja malo svetlija */
      (function(){
        var pos = g.attributes.position.array, nor = g.attributes.normal.array, ix = g.index.array, n = pos.length / 3, sx = new Float32Array(n * 3), cn = new Float32Array(n);
        for (var f = 0; f < ix.length; f += 3){ for (var e = 0; e < 3; e++){ var a = ix[f + e], b = ix[f + (e + 1) % 3];
          sx[a*3] += pos[b*3]; sx[a*3+1] += pos[b*3+1]; sx[a*3+2] += pos[b*3+2]; cn[a]++;
          sx[b*3] += pos[a*3]; sx[b*3+1] += pos[a*3+1]; sx[b*3+2] += pos[a*3+2]; cn[b]++; } }
        var ao = new Float32Array(n);
        for (var v = 0; v < n; v++){ var c = 0;
          if (cn[v]){ c = (sx[v*3] / cn[v] - pos[v*3]) * nor[v*3] + (sx[v*3+1] / cn[v] - pos[v*3+1]) * nor[v*3+1] + (sx[v*3+2] / cn[v] - pos[v*3+2]) * nor[v*3+2]; }
          ao[v] = Math.max(.62, Math.min(1.08, 1 - c * ((k === 'shorts' || k === 'shirt' || k === 'shirtlow') ? 60 : 65))); }
        /* blago zagladjivanje da ne bude sumova */
        var ao2 = new Float32Array(n), cn2 = new Float32Array(n);
        for (f = 0; f < ix.length; f += 3){ for (e = 0; e < 3; e++){ a = ix[f + e]; b = ix[f + (e + 1) % 3]; ao2[a] += ao[b]; cn2[a]++; ao2[b] += ao[a]; cn2[b]++; } }
        var fc = vc ? d.fc : null, cc = new Float32Array(n * 3);
        for (v = 0; v < n; v++){ var w = cn2[v] ? (ao[v] * .5 + ao2[v] / cn2[v] * .5) : ao[v], base = fc ? fc[v] : 1; if (d._tone) w *= d._tone[v]; cc[v*3] = cc[v*3+1] = cc[v*3+2] = base * w; }
        g.setAttribute('color', new T.BufferAttribute(cc, 3));
      })();
      var m = new T.SkinnedMesh(g, mt);
      m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false;
      group.add(m); meshes.push(m);
    });
    // traka za glavu: cist prsten na kosti glave
    if (data.bandRing && opts.band !== false){
      var br = data.bandRing, ring = new T.Mesh(new T.CylinderGeometry(.965, 1, br.h, 56, 1, true),
        new T.MeshStandardMaterial({color: 0xDCE3F2, roughness: .8, metalness: 0, side: T.DoubleSide}));
      ring.scale.set(br.rx, 1, br.rz); ring.castShadow = true;
      var hb = bones[idx.head]; ring.position.set(br.cx - H0(hb).x, br.y - H0(hb).y, br.cz - H0(hb).z); hb.add(ring);
    }
    // kacket okrenut unazad (Stefan): kupola + streha ka potiljku
    if (data.cap && opts.cap){
      /* v143: sportski kacket unazad -- sest panela sa savovima, dugme, traka, zakrivljen silt sa ivicom, otvor sa kopcom iznad cela */
      var cp = data.cap, hb2 = bones[idx.head], ox = cp.cx - H0(hb2).x, oy = cp.y - .004 - H0(hb2).y, oz = cp.cz - .004 - H0(hb2).z;
      var cm = new T.MeshStandardMaterial({color: opts.capColor || 0x6E81AA, roughness: .82, metalness: 0, side: T.DoubleSide});
      var dk = new T.MeshStandardMaterial({color: 0x3E4E72, roughness: .8, metalness: 0, side: T.DoubleSide});
      var hgt = (cp.top - cp.y + .012) * 1.0, RX = cp.rx + .012, RZ = cp.rz + .012, capG = new T.Group();   // v146: nize, priljubljenije
      var prof = [[1,0],[1,.14],[.99,.32],[.96,.5],[.89,.67],[.76,.81],[.55,.93],[.28,.99],[0,1]].map(function(q){ return new T.Vector2(q[0], q[1]); });
      var crown = new T.Mesh(new T.LatheGeometry(prof, 48), cm); crown.scale.set(RX, hgt, RZ); capG.add(crown);
      function onCrown(a, u){ var k = Math.min(prof.length - 2, Math.floor(u * (prof.length - 1))), f = u * (prof.length - 1) - k, r = prof[k].x + (prof[k+1].x - prof[k].x) * f, y = prof[k].y + (prof[k+1].y - prof[k].y) * f;
        return new T.Vector3(Math.sin(a) * r * RX * 1.012, y * hgt * 1.01, Math.cos(a) * r * RZ * 1.012); }
      for (var sm = 0; sm < 6; sm++){ var a0 = sm / 6 * Math.PI * 2 + Math.PI / 6, pts = []; for (var u = .05; u <= 1.001; u += .05) pts.push(onCrown(a0, u));
        capG.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 24, .0011, 4, false), dk)); }
      var btn = new T.Mesh(new T.SphereGeometry(.0065, 12, 8), cm); btn.scale.y = .5; btn.position.set(0, hgt * 1.005, 0); capG.add(btn);
      var sw = new T.Mesh(new T.TorusGeometry(1, .004, 6, 48), dk); sw.rotation.x = Math.PI / 2; sw.scale.set(RX * 1.005, RZ * 1.005, 1); sw.position.y = .003; capG.add(sw);
      // otvor sa kopcom napred (kacket je okrenut unazad)
      var arch = []; for (var q = 0; q <= 16; q++){ var aa = -.42 + q / 16 * .84, uu = Math.sin(q / 16 * Math.PI) * .2; arch.push(onCrown(aa, uu)); }
      capG.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(arch), 24, .0022, 5, false), dk));
      var strap = new T.Mesh(new T.BoxGeometry(.05, .008, .004), dk); strap.position.copy(onCrown(0, .05)); strap.position.z += .002; capG.add(strap);
      // silt: zakrivljen, ka potiljku
      var bg = new T.BufferGeometry(), bp = [], bi = [], NR = 6, NA = 24, BA = RX * .9, BL = RZ * .5;
      for (var ir = 0; ir <= NR; ir++) for (var ia = 0; ia <= NA; ia++){ var rr = ir / NR, an = ia / NA * Math.PI, xx = Math.cos(an) * BA, zz0 = -Math.sin(an) * RZ;
        var zz = zz0 - Math.pow(Math.sin(an), .7) * BL * rr, xr = xx * (1 + .03 * rr), curl = (xx / BA) * (xx / BA);
        bp.push(xr * (1 - .25 * rr * rr), -.014 * rr - .016 * rr * curl - .016 * rr * rr, zz); }   // v161: puniji, okrugao silt koji se blago spusta (bez siljka)   // v146: zakrivljen sportski silt, blago nadole
      for (ir = 0; ir < NR; ir++) for (ia = 0; ia < NA; ia++){ var a1 = ir * (NA + 1) + ia, b1 = a1 + 1, c1 = a1 + NA + 1, d1 = c1 + 1; bi.push(a1, c1, b1, b1, c1, d1); }
      bg.setAttribute('position', new T.Float32BufferAttribute(bp, 3)); bg.setIndex(bi); bg.computeVertexNormals();
      var brim = new T.Mesh(bg, cm); capG.add(brim);
      var edge = []; for (ia = 0; ia <= NA; ia++){ var k2 = (NR * (NA + 1) + ia) * 3; edge.push(new T.Vector3(bp[k2], bp[k2+1], bp[k2+2])); }
      capG.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(edge), 40, .0026, 5, false), cm));
      capG.rotation.x = -.04; capG.position.set(ox, oy - .004, oz + .002); capG.traverse(function(o){ if (o.isMesh) o.castShadow = true; }); hb2.add(capG);
    }
    group.updateMatrixWorld(true); skeleton.calculateInverses();
    meshes.forEach(function(m){ m.bind(skeleton, new T.Matrix4()); });
    bones[idx.head].scale.setScalar(opts.headScale || 1.06);   // v120: glava u realnijem odnosu prema telu
    /* v127: sopstveni detalji opreme -- 3D pertle sa rupicama na patikama i znojnici na zglobovima */
    if (opts.details !== false){
      group.updateMatrixWorld(true);
      var dm = new T.MeshStandardMaterial({color: 0x3C4A66, roughness: .8, metalness: 0});
      var wm = new T.MeshStandardMaterial({color: 0xDCE3F1, roughness: 1, metalness: 0});
      function attach(boneName, mesh){ var bn = bones[idx[boneName]]; if (!bn) return;
        var inv = new T.Matrix4().copy(bn.matrixWorld).invert(); mesh.applyMatrix4(inv); bn.add(mesh); mesh.castShadow = true; }
      // pertle: gornja povrsina patike u zoni pertli, unakrsno
      var SP = data.shoes && data.shoes.p;
      if (SP){ [1, -1].forEach(function(sg){
        var z0 = 1e9, z1 = -1e9, v; for (v = 0; v < SP.length; v += 3) if (SP[v] * sg > 0){ z0 = Math.min(z0, SP[v+2]); z1 = Math.max(z1, SP[v+2]); }
        var L = z1 - z0, rows = 7, pts = [];
        for (var r = 0; r < rows; r++){ var t = .36 + r / (rows - 1) * .34, zt = z0 + t * L, top = -1e9, xs = 0, cnt = 0;
          for (v = 0; v < SP.length; v += 3) if (SP[v] * sg > 0 && Math.abs(SP[v+2] - zt) < .006){ if (SP[v+1] > top) top = SP[v+1]; xs += SP[v]; cnt++; }
          if (!cnt) continue; var xc = xs / cnt, hw = .017 - r * .0008;
          // visina povrsine na rubovima jezika (malo nize od vrha)
          pts.push({z: zt, y: top + .002, xa: xc - hw, xb: xc + hw}); }
        var grp = new T.Group();
        function seg(A, B, rad, mat){ var d = new T.Vector3().subVectors(B, A), len = d.length(); var c = new T.Mesh(new T.CylinderGeometry(rad, rad, len, 6), mat);
          c.position.copy(A).add(B).multiplyScalar(.5); c.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); grp.add(c); }
        for (var k = 0; k < pts.length; k++){ var P0 = pts[k];
          [P0.xa, P0.xb].forEach(function(x){ var ey = new T.Mesh(new T.TorusGeometry(.0034, .0011, 5, 10), dm); ey.position.set(x, P0.y - .001, P0.z); ey.rotation.x = Math.PI / 2; grp.add(ey); });
          if (k < pts.length - 1){ var P1 = pts[k + 1];
            seg(new T.Vector3(P0.xa, P0.y + .001, P0.z), new T.Vector3(P1.xb, P1.y + .001, P1.z), .0016, dm);
            seg(new T.Vector3(P0.xb, P0.y + .0025, P0.z), new T.Vector3(P1.xa, P1.y + .0025, P1.z), .0016, dm); }
          else seg(new T.Vector3(P0.xa, P0.y + .001, P0.z), new T.Vector3(P0.xb, P0.y + .001, P0.z), .0016, dm); }
        // masna na vrhu
        var Pl = pts[0]; if (Pl){ var mx = (Pl.xa + Pl.xb) / 2;
          seg(new T.Vector3(mx, Pl.y + .003, Pl.z), new T.Vector3(mx - .016, Pl.y + .006, Pl.z - .022), .0015, dm);
          seg(new T.Vector3(mx, Pl.y + .003, Pl.z), new T.Vector3(mx + .014, Pl.y + .002, Pl.z - .026), .0015, dm); }
        attach(sg > 0 ? 'foot.L' : 'foot.R', grp);
      }); }
      // znojnici: kratka frotirska traka iznad zgloba, debljina prema obimu podlaktice
      var BP = data.body && data.body.p;
      if (BP) ['L', 'R'].forEach(function(sd){
        var W = new T.Vector3().fromArray(B[idx['wrist.' + sd]].h), E = new T.Vector3().fromArray(B[idx['lowerarm02.' + sd]].h), dir = W.clone().sub(E).normalize();
        var C = W.clone().addScaledVector(dir, -.045), rs = 0, n = 0;
        for (var v = 0; v < BP.length; v += 3){ var q = new T.Vector3(BP[v], BP[v+1], BP[v+2]), rel = q.clone().sub(C), al = rel.dot(dir); if (Math.abs(al) > .012) continue;
          var rd = rel.addScaledVector(dir, -al).length(); if (rd < .07){ rs += rd; n++; } }
        var R0 = (n ? rs / n : .032) + .005;
        var band = new T.Mesh(new T.CylinderGeometry(R0, R0 * 1.03, .068, 24, 1, true), wm); band.material.side = T.DoubleSide;
        band.position.copy(C); band.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir);
        var gb = new T.Group(); gb.add(band);
        [-1, 1].forEach(function(e2){ var rim = new T.Mesh(new T.TorusGeometry(R0 * 1.01, .0022, 6, 24), wm); rim.position.copy(C).addScaledVector(dir, e2 * .034); rim.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), dir); gb.add(rim); });
        attach('lowerarm02.' + sd, gb);
      });
      /* v218: rebrast vrh carapa (dva tanka prstena) */
      var SK = data.socks && data.socks.p;
      if (SK) [1, -1].forEach(function(sg){ var top = -1e9, v; for (v = 0; v < SK.length; v += 3) if (SK[v] * sg > 0 && SK[v+1] > top) top = SK[v+1];
        var cx = 0, cz = 0, n = 0; for (v = 0; v < SK.length; v += 3) if (SK[v] * sg > 0 && SK[v+1] > top - .006){ cx += SK[v]; cz += SK[v+2]; n++; } if (!n) return; cx /= n; cz /= n;
        var rr = 0; for (v = 0; v < SK.length; v += 3) if (SK[v] * sg > 0 && SK[v+1] > top - .006) rr += Math.hypot(SK[v] - cx, SK[v+2] - cz); rr /= n;
        var gs = new T.Group(); [.004, .011, .018].forEach(function(o){ var t = new T.Mesh(new T.TorusGeometry(rr * 1.02, .0016, 5, 28), wm); t.position.set(cx, top - o, cz); t.rotation.x = Math.PI / 2; gs.add(t); });
        attach(sg > 0 ? 'lowerleg02.L' : 'lowerleg02.R', gs); });
    }

    // mere u mirovanju
    var H = {}; B.forEach(function(b){ H[b.n] = V3(b.h); });
    function len(a, b){ return H[b].distanceTo(H[a]); }
    var L = {
      uaL: len('upperarm01.L', 'lowerarm01.L'), laL: len('lowerarm01.L', 'wrist.L'),
      uaR: len('upperarm01.R', 'lowerarm01.R'), laR: len('lowerarm01.R', 'wrist.R'),
      ulL: len('upperleg01.L', 'lowerleg01.L'), llL: len('lowerleg01.L', 'foot.L'),
      ulR: len('upperleg01.R', 'lowerleg01.R'), llR: len('lowerleg01.R', 'foot.R')
    };
    var REST = {};
    function restFrame(a, b, c, fwd){ var du = H[b].clone().sub(H[a]).normalize(), dl = H[c].clone().sub(H[b]).normalize();
      var bend = new T.Vector3().crossVectors(du, fwd).normalize();
      return {u: frameQ(du, bend), l: frameQ(dl, bend)}; }
    REST.armL = restFrame('upperarm01.L', 'lowerarm01.L', 'wrist.L', new T.Vector3(0, 0, 1));
    REST.armR = restFrame('upperarm01.R', 'lowerarm01.R', 'wrist.R', new T.Vector3(0, 0, 1));
    REST.legL = restFrame('upperleg01.L', 'lowerleg01.L', 'foot.L', new T.Vector3(0, 0, -1));
    REST.legR = restFrame('upperleg01.R', 'lowerleg01.R', 'foot.R', new T.Vector3(0, 0, -1));
    ['L', 'R'].forEach(function(s){
      var dh = V3(B[idx['wrist.' + s]].t).sub(H['wrist.' + s]).normalize();
      REST['hand' + s] = frameQ(dh, new T.Vector3().crossVectors(dh, new T.Vector3(0, 0, 1)));
      var df = V3(B[idx['foot.' + s]].t).sub(H['foot.' + s]).normalize();
      REST['foot' + s] = frameQ(df, new T.Vector3(s === 'L' ? 1 : -1, 0, 0));
    });

    // FK pomocnici: svetske rotacije i pozicije u prostoru figure
    var Qw = {}, Pw = {};
    function setW(n, q){
      Qw[n] = q.clone();
      var b = B[idx[n]], par = b.p >= 0 ? B[b.p].n : null;
      if (par){
        Pw[n] = Pw[par].clone().add(H[n].clone().sub(H[par]).applyQuaternion(Qw[par]));
        bones[idx[n]].quaternion.copy(Qw[par].clone().invert().multiply(q));
      }
    }
    function posOf(n){ var b = B[idx[n]], par = B[b.p].n; return Pw[par].clone().add(H[n].clone().sub(H[par]).applyQuaternion(Qw[par])); }
    function twoBone(root, target, a, c, pole){ // vraca polozaj lakta/kolena
      var d = target.clone().sub(root), dist = Math.min(d.length(), (a + c) * .9995), dir = d.normalize();
      var cosA = (a * a + dist * dist - c * c) / (2 * a * dist), sinA = Math.sqrt(Math.max(0, 1 - cosA * cosA));
      var pp = pole.clone().sub(dir.clone().multiplyScalar(pole.dot(dir)));
      if (pp.lengthSq() < 1e-8) pp = new T.Vector3(0, 1, 0); pp.normalize();
      return {mid: root.clone().add(dir.clone().multiplyScalar(a * cosA)).add(pp.multiplyScalar(a * sinA)), end: root.clone().add(dir.multiplyScalar(dist)), pp: pp};
    }
    function limb(s, kind, target, pole, restKey){
      var u = kind === 'arm' ? ['upperarm01.', 'upperarm02.', 'lowerarm01.', 'lowerarm02.'] : ['upperleg01.', 'upperleg02.', 'lowerleg01.', 'lowerleg02.'];
      var a = kind === 'arm' ? L['ua' + s] : L['ul' + s], c = kind === 'arm' ? L['la' + s] : L['ll' + s];
      var r = posOf(u[0] + s), ik = twoBone(r, target, a, c, pole);
      var du = ik.mid.clone().sub(r).normalize(), dl = ik.end.clone().sub(ik.mid).normalize();
      var bend = new T.Vector3().crossVectors(du, dl);
      if (bend.lengthSq() < 1e-6) bend = new T.Vector3().crossVectors(du, ik.pp.clone().negate());
      bend.normalize();
      var R0 = REST[restKey];
      var qu = frameQ(du, bend).multiply(R0.u.clone().invert()), ql = frameQ(dl, bend).multiply(R0.l.clone().invert());
      setW(u[0] + s, qu); setW(u[1] + s, qu); setW(u[2] + s, ql); setW(u[3] + s, ql);
      return {elbow: ik.mid, end: ik.end, bend: bend, dl: dl};
    }

    // POZA: sve u prostoru figure (lice ka +z, desna ruka na -x, y gore, metri)
    function pose(P){
      var root = bones[0];
      Pw.root = V3(P.pelvis); root.position.copy(Pw.root);
      var qp = eulerQ(P.yaw, P.pitch, P.roll); Qw.root = qp.clone(); root.quaternion.copy(qp);
      var spine = ['spine05', 'spine04', 'spine03', 'spine02', 'spine01'], cw = [.1, .2, .25, .25, .2];
      var acc = qp.clone();
      spine.forEach(function(n, i){ acc = acc.clone().multiply(eulerQ(P.cyaw * cw[i], P.cpitch * cw[i], P.croll * cw[i])); setW(n, acc); });
      var nk = ['neck01', 'neck02', 'neck03', 'head'], nw = [.25, .25, .2, .3];
      nk.forEach(function(n, i){ acc = acc.clone().multiply(eulerQ(P.hyaw * nw[i], P.hpitch * nw[i], 0)); setW(n, acc); });
      ['L', 'R'].forEach(function(s){
        var cl = Qw.spine01.clone().multiply(eulerQ(0, 0, (s === 'L' ? 1 : -1) * (P['shrug' + s] || 0)));
        setW('clavicle.' + s, cl); setW('shoulder01.' + s, cl);
        var arm = limb(s, 'arm', V3(P['hand' + s]), V3(P['elbow' + s]), 'arm' + s);
        // saka: prati podlakticu, malo okrenuta ka reketu
        var hd = arm.dl.clone();
        if (s === 'R' && P.rdir){ hd.lerp(V3(P.rdir).normalize(), .45).normalize(); }
        setW('wrist.' + s, frameQ(hd, arm.bend).multiply(REST['hand' + s].clone().invert()));
        ['pelvis.'].forEach(function(n){ setW(n + s, Qw.root.clone()); });
        var ft = P['foot' + s];
        var leg = limb(s, 'leg', V3(ft.p), V3(P['knee' + s]), 'leg' + s);
        var fq = eulerQ(ft.yaw || 0, ft.pitch || 0, 0);
        var fd = new T.Vector3(0, -.42, 1).normalize().applyQuaternion(fq), fs = new T.Vector3(s === 'L' ? 1 : -1, 0, 0).applyQuaternion(fq);
        setW('foot.' + s, frameQ(fd, fs).multiply(REST['foot' + s].clone().invert()));
      });
      group.updateMatrixWorld(true);
      return {wristR: Pw['wrist.R'].clone(), wristL: Pw['wrist.L'].clone(), head: Pw.head.clone()};
    }
    var byName = {}; bones.forEach(function(b){ byName[b.name] = b; if (b.name === 'wrist.L' || b.name === 'wrist.R') b.scale.setScalar(1.2); });   /* v213: sake malo vece */
    return {group: group, bones: bones, byName: byName, skeleton: skeleton, pose: pose, Pw: Pw, H: H, meshes: meshes};
  }

  /* ---------- reket ---------- */
  function racket(color){
    /* v133: okrugao tanak ram (izduzen oval), vrat od dva zakrivljena kraka koji se ulivaju u ram, svetla drska iste boje */
    var g = new T.Group(), m = new T.MeshStandardMaterial({color: color || 0xC9D4EA, roughness: .45, metalness: .08});
    var HY = .388, ax = .13, ay = .176, tr = .0076; g.userData.hc = HY;
    function E(a){ return new T.Vector3(Math.cos(a) * ax, HY + Math.sin(a) * ay, 0); }
    var rp = []; for (var i = 0; i <= 96; i++) rp.push(E(i / 96 * Math.PI * 2));
    var ring = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(rp, true), 160, tr, 10, true), m); g.add(ring);
    // vrat: kraci izlaze iz vrha drske i tangencijalno ulaze u ram sa strane donjeg dela glave
    var yN = .098, aJ = -Math.PI / 2 - .98;   // tacka spoja na ramu (levo), desno simetricno
    [1, -1].forEach(function(s2){
      var a = s2 > 0 ? -Math.PI / 2 + .98 : aJ, P3 = E(a), tg = new T.Vector3(-Math.sin(a) * ax, Math.cos(a) * ay, 0).normalize();
      if (tg.y < 0) tg.negate();
      var P0 = new T.Vector3(s2 * .006, yN, 0), P1 = P0.clone().lerp(P3, .35).add(new T.Vector3(-s2 * .006, 0, 0)), P2 = P3.clone().addScaledVector(tg, -.035);
      var arm = new T.Mesh(new T.TubeGeometry(new T.CubicBezierCurve3(P0, P1, P2, P3), 40, tr * .9, 8, false), m); g.add(arm);
    });
    // spoj krakova i drske
    var neck = new T.Mesh(new T.CylinderGeometry(.0095, .0165, .04, 12), m); neck.position.y = yN - .012; g.add(neck);
    var hd = new T.Mesh(new T.CylinderGeometry(.0165, .0172, .15, 8), m); hd.position.y = .007; hd.rotation.y = Math.PI / 8; g.add(hd);
    var butt = new T.Mesh(new T.CylinderGeometry(.019, .018, .016, 8), m); butt.position.y = -.074; butt.rotation.y = Math.PI / 8; g.add(butt);
    var col = new T.Mesh(new T.TorusGeometry(.0168, .0018, 6, 16), m); col.position.y = .084; col.rotation.x = Math.PI / 2; g.add(col);
    /* v155: detalji reketa -- omotac drske u spirali, zastitna traka na vrhu rama, rupice (grometi) po ramu */
    var md = new T.MeshStandardMaterial({color: 0x8090B0, roughness: .7, metalness: .05});
    var hx = []; for (i = 0; i <= 160; i++){ var tt = i / 160, an = tt * Math.PI * 2 * 9; hx.push(new T.Vector3(Math.cos(an) * .0176, -.064 + tt * .135, Math.sin(an) * .0176)); }
    g.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(hx), 400, .0011, 4, false), md));
    var bp2 = []; for (i = 0; i <= 30; i++) bp2.push(E(Math.PI / 2 - .75 + i / 30 * 1.5).multiplyScalar(1).add(new T.Vector3(0, 0, 0)));
    var bump = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(bp2.map(function(v){ var d = v.clone().sub(new T.Vector3(0, HY, 0)).normalize().multiplyScalar(.004); return v.add(d); })), 60, tr * 1.25, 8, false), md); g.add(bump);
    var gm = new T.MeshStandardMaterial({color: 0x3A4868, roughness: .8});
    for (i = 0; i < 36; i++){ var ag = i / 36 * Math.PI * 2; if (Math.abs(Math.sin(ag) + 1) < .25) continue; var gp2 = E(ag), dn = new T.Vector3(Math.cos(ag) / ax, Math.sin(ag) / ay, 0).normalize();
      [1, -1].forEach(function(sz){ var dot = new T.Mesh(new T.SphereGeometry(.0017, 6, 4), gm); dot.position.copy(gp2).addScaledVector(dn, -.0035); dot.position.z = sz * tr * .9; g.add(dot); }); }
    /* v218: antivibrator na zicama pri dnu glave */
    var dmp = new T.Mesh(new T.BoxGeometry(.018, .012, .007), md); dmp.position.set(0, HY - ay + .028, 0); g.add(dmp);
    // zice 16 x 19, tamne
    var c = document.createElement('canvas'); c.width = 256; c.height = 352; var x = c.getContext('2d');
    x.strokeStyle = 'rgba(22,30,52,.97)'; x.lineWidth = 2.6;
    for (i = 1; i <= 16; i++){ var px = i / 17 * 256; x.beginPath(); x.moveTo(px, 0); x.lineTo(px, 352); x.stroke(); }
    for (i = 1; i <= 19; i++){ var py = i / 20 * 352; x.beginPath(); x.moveTo(0, py); x.lineTo(256, py); x.stroke(); }
    var tex = new T.CanvasTexture(c); tex.anisotropy = 4;
    var str = new T.Mesh(new T.PlaneGeometry(ax * 2, ay * 2), new T.MeshStandardMaterial({map: tex, transparent: true, alphaTest: .05, side: T.DoubleSide, roughness: .9, depthWrite: false,
      alphaMap: (function(){ var a = document.createElement('canvas'); a.width = 128; a.height = 176; var q = a.getContext('2d'); q.fillStyle = '#000'; q.fillRect(0, 0, 128, 176); q.fillStyle = '#fff'; q.beginPath(); q.ellipse(64, 88, 63, 87, 0, 0, 7); q.fill(); return new T.CanvasTexture(a); })()}));
    str.position.y = HY; g.add(str);
    g.traverse(function(o){ if (o.isMesh) o.castShadow = true; });
    return g;   // os drske = +y, lice reketa u ravni xy (normala = z)
  }
  function placeRacket(rk, grip, dir, normal){
    var Y = dir.clone().normalize(), Z = normal.clone().sub(Y.clone().multiplyScalar(normal.dot(Y))).normalize(), X = new T.Vector3().crossVectors(Y, Z);
    rk.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(X, Y, Z));
    rk.position.copy(grip);
  }

  /* ---------- kljucne poze ---------- */
  function lerpP(A, Bp, t){
    var o = {};
    for (var k in A){
      var a = A[k], b = Bp[k];
      if (typeof a === 'number') o[k] = a + (b - a) * t;
      else if (Array.isArray(a)) o[k] = a.map(function(v, i){ return v + (b[i] - v) * t; });
      else o[k] = lerpP(a, b, t);
    }
    return o;
  }
  function crP(K, t){   // Catmull-Rom kroz kljuceve {t, pose}
    var i = 0; while (i < K.length - 2 && t > K[i + 1].t) i++;
    var ia = Math.max(0, i - 1), id = Math.min(K.length - 1, i + 2);
    var a = K[ia].v, b = K[i].v, c = K[i + 1].v, d = K[id].v;
    var ta = K[ia].t, tb = K[i].t, tc = K[i + 1].t, td = K[id].t, dt = tc - tb;
    var u = Math.max(0, Math.min(1, (t - tb) / dt));
    // tangente po stvarnom vremenu (ne-uniformni kljucevi): brzina se ne lomi na kljucu, nema trzaja
    var sb = ia === i ? 0 : dt / (tc - ta), sc = id === i + 1 ? 0 : dt / (td - tb);
    var u2 = u * u, u3 = u2 * u, h00 = 2 * u3 - 3 * u2 + 1, h10 = u3 - 2 * u2 + u, h01 = -2 * u3 + 3 * u2, h11 = u3 - u2;
    function f(A, B, C, D){
      if (typeof B === 'number'){ return h00 * B + h10 * (C - A) * sb + h01 * C + h11 * (D - B) * sc; }
      if (Array.isArray(B)) return B.map(function(_, j){ return f(A[j], B[j], C[j], D[j]); });
      var o = {}; for (var k in B) o[k] = f(A[k], B[k], C[k], D[k]); return o;
    }
    return f(a, b, c, d);
  }
  return {build: build, prep: prepBody, racket: racket, placeRacket: placeRacket, crP: crP, lerpP: lerpP, eulerQ: eulerQ};
})();

