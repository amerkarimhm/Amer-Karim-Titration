// Amer Karim Titration - the equivalence volume, the pH through a strong acid / strong base titration (no DOM)
(function (root) {
  'use strict';

  function pos(v, name) {
    var n = Number(v);
    if (!isFinite(n)) throw new Error('القيمة ' + name + ' مش رقم');
    if (n <= 0) throw new Error('القيمة ' + name + ' لازم تكون أكبر من صفر');
    return n;
  }
  function nonNeg(v, name) {
    var n = Number(v);
    if (!isFinite(n)) throw new Error('القيمة ' + name + ' مش رقم');
    if (n < 0) throw new Error('القيمة ' + name + ' مش ممكن تكون سالبة');
    return n;
  }

  // cA VA = cB VB for a monoprotic acid and a one-hydroxide base
  function equivalenceVolume(acidConc, acidVolume, baseConc) {
    return pos(acidConc, 'تركيز الحمض') * pos(acidVolume, 'حجم الحمض') / pos(baseConc, 'تركيز القاعدة');
  }

  // The pH after adding some base, all in millilitres and mol/L
  function pH(acidConc, acidVolume, baseConc, baseAdded) {
    var ca = pos(acidConc, 'تركيز الحمض');
    var va = pos(acidVolume, 'حجم الحمض');
    var cb = pos(baseConc, 'تركيز القاعدة');
    var vb = nonNeg(baseAdded, 'حجم القاعدة المضاف');
    var acidMoles = ca * va / 1000;       // moles of H+
    var baseMoles = cb * vb / 1000;       // moles of OH-
    var totalLitres = (va + vb) / 1000;
    var diff = acidMoles - baseMoles;
    if (Math.abs(diff) < 1e-12) return { pH: 7, region: 'equivalence' };
    if (diff > 0) {
      var h = diff / totalLitres;
      return { pH: -Math.log10(h), region: 'acid' };
    }
    var oh = -diff / totalLitres;
    return { pH: 14 + Math.log10(oh), region: 'base' };
  }

  // The whole curve, with the equivalence point marked
  function curve(acidConc, acidVolume, baseConc, steps) {
    var howMany = Number(steps === undefined ? 25 : steps);
    if (!isFinite(howMany) || howMany < 2) throw new Error('عدد النقاط لازم يكون 2 على الأقل');
    var eq = equivalenceVolume(acidConc, acidVolume, baseConc);
    var points = [];
    for (var i = 0; i <= howMany; i++) {
      var added = eq * 2 * i / howMany;
      var r = pH(acidConc, acidVolume, baseConc, added);
      points.push({ added: added, pH: r.pH, region: r.region });
    }
    return { equivalenceVolume: eq, points: points };
  }

  // The pH jumps sharply near the equivalence point, which is why an indicator works there
  function jumpSize(acidConc, acidVolume, baseConc, fraction) {
    var eq = equivalenceVolume(acidConc, acidVolume, baseConc);
    var f = Number(fraction === undefined ? 0.01 : fraction);
    if (!isFinite(f) || f <= 0 || f >= 0.5) throw new Error('النسبة لازم تكون بين صفر و0.5');
    var before = pH(acidConc, acidVolume, baseConc, eq * (1 - f)).pH;
    var after = pH(acidConc, acidVolume, baseConc, eq * (1 + f)).pH;
    return { before: before, after: after, jump: after - before };
  }

  // Which of the three indicators suits this titration
  function suitableIndicator(acidConc, acidVolume, baseConc) {
    var j = jumpSize(acidConc, acidVolume, baseConc, 0.01);
    var out = [];
    if (j.before <= 4.4 && j.after >= 3.1) out.push('ميثيل أورانج');
    if (j.before <= 7.6 && j.after >= 6.0) out.push('برومو ثيمول أزرق');
    if (j.before <= 10.0 && j.after >= 8.3) out.push('فينول فثالين');
    if (!out.length) throw new Error('مفيش مؤشر من الجدول بيغطي القفزة دي');
    return out;
  }

  var api = {
    equivalenceVolume: equivalenceVolume,
    pH: pH,
    curve: curve,
    jumpSize: jumpSize,
    suitableIndicator: suitableIndicator
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Titration = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);