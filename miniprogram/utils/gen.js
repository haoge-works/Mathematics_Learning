// 参数化出题引擎：按知识点 id + 难度生成题目
// lv = 1 基础篇（小数字、一步运算、直接套公式）
// lv = 2 挑战篇（更大数字、多步运算、逆推、复合单位、应用题）
// lv = 3 竞赛篇（奥数入门：鸡兔同笼、图形拼切、余数问题、连比分配、组合图形等）
// 返回 { q: 题目文本, a: 答案文本, choices: 可选项(可不传), method: 方法说明(可不传) }
function ri(min, max) { // [min,max] 整数
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
function pick(arr) { return arr[ri(0, arr.length - 1)]; }
function gcd(a, b) { while (b) { var t = a % b; a = b; b = t; } return a; }
function frac(n, d) { // 化简为 "n/d"
  if (n === 0) return '0';
  var g = gcd(Math.abs(n), Math.abs(d)); n = n / g; d = d / g;
  if (d < 0) { n = -n; d = -d; }
  return d === 1 ? String(n) : n + '/' + d;
}
function lcm(a, b) { return a / gcd(a, b) * b; }
function round1(x) { return Math.round(x * 10) / 10; }
function round2(x) { return Math.round(x * 100) / 100; }
function coprimeFrac() { // 生成已约分的真分数 [分子, 分母]
  var c = ri(1, 5), d = c + ri(1, 4), tries = 0;
  while (gcd(c, d) > 1 && tries < 8) { d = c + ri(1, 4); tries++; }
  return [c, d];
}

var GENERATORS = {

  // ---------- 一年级 ----------
  add10: function (lv) {
    if (lv === 3) { // 两步连算，结果不超 10
      var a = ri(2, 6), b = ri(1, 4), c = ri(1, a + b - 1);
      if (c === a && a === b) c = 1;
      var s1 = a + b - c;
      var d = ri(1, Math.max(1, 10 - s1));
      return { q: a + ' + ' + b + ' − ' + c + ' + ' + d + ' = ?', a: String(s1 + d) };
    }
    if (lv === 2) { // 一步加减混合：a + b − c（10 以内，c 与 a、b 均不同，避免自我抵消）
      var a2 = ri(3, 7), b2 = ri(1, 10 - a2), c2 = 0;
      for (var i = 0; i < 8; i++) {
        c2 = ri(1, a2 + b2 - 1);
        if (c2 !== a2 && c2 !== b2) break;
      }
      if (c2 === a2 || c2 === b2) c2 = a2 + b2 - 1 === b2 ? a2 - 1 : (b2 === a2 + b2 - 1 ? 1 : b2 + 1 <= a2 + b2 - 1 && b2 + 1 !== a2 ? b2 + 1 : a2 - 1);
      return { q: a2 + ' + ' + b2 + ' − ' + c2 + ' = ?', a: String(a2 + b2 - c2) };
    }
    var x = ri(1, 9), y = ri(1, 10 - x);
    return { q: x + ' + ' + y + ' = ?', a: String(x + y) };
  },
  addsub20: function (lv) {
    if (lv === 3) { // 两步进退位混合
      var a = ri(5, 9), b = ri(11 - a, 9);
      var s = a + b; // 必进位
      var c = ri(2, s - 1); // 结果≥1
      return { q: a + ' + ' + b + ' − ' + c + ' = ?', a: String(s - c) };
    }
    var mode;
    if (lv === 2) {
      // 挑战：凑十/破十步骤题 + 括号题
      mode = pick([1, 2, 3, 4]);
      if (mode === 1) { // 凑十步骤：8+5=8+2+○
        var a2 = ri(6, 9), b2 = ri(11 - a2, 9);
        var sp = 10 - a2;
        return { q: '凑十法：' + a2 + ' + ' + b2 + ' = ' + a2 + ' + ' + sp + ' + ○，○ = ?', a: String(b2 - sp) };
      }
      if (mode === 2) { // 破十步骤：15−8=10−8+○
        var m = ri(11, 18), d2 = ri(m - 9, 9);
        return { q: '破十法：' + m + ' − ' + d2 + ' = 10 − ' + d2 + ' + ○，○ = ?', a: String(m - 10) };
      }
      if (mode === 3) { // 括号加：a + ○ = s（进位）
        var a3 = ri(3, 9), s2 = ri(11, a3 + 9);
        return { q: a3 + ' + ○ = ' + s2 + '，○ = ?', a: String(s2 - a3) };
      }
      // 括号减：○ − d = m
      var d3 = ri(2, 9), m2 = ri(1, 9);
      return { q: '○ − ' + d3 + ' = ' + m2 + '，○ = ?', a: String(d3 + m2) };
    }
    // 基础：直接计算 + 答案附方法
    mode = Math.random() < 0.5 ? 1 : 2;
    if (mode === 1) { // 进位加
      var a4 = ri(2, 9), b3 = ri(11 - a4, 9);
      var s3 = 10 - a4;
      return {
        q: a4 + ' + ' + b3 + ' = ?', a: String(a4 + b3),
        method: '凑十法：把 ' + b3 + ' 拆成 ' + s3 + ' 和 ' + (b3 - s3) + ' → 先算 ' + a4 + ' + ' + s3 + ' = 10，再算 10 + ' + (b3 - s3) + ' = ' + (a4 + b3)
      };
    }
    var m3 = ri(11, 18), d4 = ri(m3 - 9, 9);
    return {
      q: m3 + ' − ' + d4 + ' = ?', a: String(m3 - d4),
      method: '破十法：' + m3 + ' = 10 + ' + (m3 - 10) + ' → 先算 10 − ' + d4 + ' = ' + (10 - d4) + '，再算 ' + (10 - d4) + ' + ' + (m3 - 10) + ' = ' + (m3 - d4)
    };
  },
  compare: function (lv) {
    if (lv === 3) { // 两道算式比大小
      var a = ri(11, 49), b = ri(11, 49), c = ri(11, 49), d = ri(11, 49);
      var l = a + b, r = c + d;
      var ans = l > r ? '>' : (l < r ? '<' : '=');
      return { q: '在 ○ 里填上 >、< 或 =：' + a + ' + ' + b + ' ○ ' + c + ' + ' + d, a: ans, choices: ['>', '<', '='] };
    }
    if (lv === 2) { // 算式比较
      var e = ri(11, 49), f = ri(11, 49), ref = ri(e + f - 25, e + f + 25);
      ref = Math.max(5, Math.min(95, ref));
      var sum = e + f;
      var an2 = sum > ref ? '>' : (sum < ref ? '<' : '=');
      return { q: '在 ○ 里填上 >、< 或 =：' + e + ' + ' + f + ' ○ ' + ref, a: an2, choices: ['>', '<', '='] };
    }
    var x = ri(1, 100), y = ri(1, 100);
    var an3 = x > y ? '>' : (x < y ? '<' : '=');
    return { q: '在 ○ 里填上 >、< 或 =：' + x + ' ○ ' + y, a: an3, choices: ['>', '<', '='] };
  },
  money: function (lv) {
    if (lv === 3) {
      var t = pick([1, 2, 3]);
      if (t === 1) { // 单价逆推（整元）
        var n = ri(3, 6), price = ri(2, 8);
        return { q: '买 ' + n + ' 支同样的笔一共用了 ' + (n * price) + ' 元，1 支笔多少元？', a: String(price) };
      }
      if (t === 2) { // 几元几角相加（角相加必进位成整元）
        var y1 = ri(1, 3), j1 = pick([5, 6, 7]), y2 = ri(1, 3), j2 = pick([6, 7, 8]);
        var yy = y1 + y2, jj = j1 + j2, yadd = 0;
        if (jj >= 10) { jj -= 10; yadd = 1; }
        return { q: y1 + ' 元 ' + j1 + ' 角 + ' + y2 + ' 元 ' + j2 + ' 角 = ?（输入如 6元3角）', a: (yy + yadd) + '元' + jj + '角' };
      }
      // 复合换算
      var y3 = ri(1, 5), j3 = pick([1, 2, 5, 8]);
      return { q: y3 + ' 元 ' + j3 + ' 角 = ? 角', a: String(y3 * 10 + j3) };
    }
    if (lv === 2) {
      var t2 = pick([1, 2]);
      if (t2 === 1) { // 整元找零
        var pay = pick([10, 20]), price = ri(1, pay - 2);
        return { q: '买文具用了 ' + price + ' 元，付了 ' + pay + ' 元，找回多少元？', a: String(pay - price) };
      }
      // 几元几角相加（角相加不进位，结果写法用元角）
      var y4 = ri(1, 3), j4 = ri(1, 4), y5 = ri(1, 3), j5 = ri(1, 4);
      return { q: y4 + ' 元 ' + j4 + ' 角 + ' + y5 + ' 元 ' + j5 + ' 角 = ?（输入如 6元3角）', a: (y4 + y5) + '元' + (j4 + j5) + '角' };
    }
    // 基础：整元加法 或 元角互化
    var t3 = pick([1, 2]);
    if (t3 === 1) {
      var y6 = ri(1, 5), y7 = ri(1, 10 - y6);
      return { q: '买一个文具盒用 ' + y6 + ' 元，一本本子用 ' + y7 + ' 元，一共用了多少元？', a: String(y6 + y7) };
    }
    var k = pick([1, 2, 3]);
    if (k === 1) return { q: '1 元 = ? 角', a: '10' };
    if (k === 3) { var yf = ri(2, 9); return { q: yf + ' 元 = ? 分', a: String(yf * 100) }; }
    var jg = ri(2, 9);
    return { q: (jg * 10) + ' 角 = ? 元', a: String(jg) };
  },
  clock: function (lv) {
    if (lv === 3) { // 跨小时经过时间
      var h = ri(1, 9), m1 = ri(15, 55), add = 60 - m1 + ri(1, 5) * 5;
      return { q: '从 ' + h + ' 时 ' + m1 + ' 分到 ' + (h + 1) + ' 时 ' + (m1 + add - 60) + ' 分，经过了多少分钟？', a: String(add) };
    }
    if (lv === 2) {
      var t = pick([1, 2]);
      if (t === 1) { // 经过多少分钟
        var h2 = ri(1, 9), m2 = ri(0, 5) * 5, add2 = ri(2, 11) * 5;
        return { q: '从 ' + h2 + ' 时 ' + (m2 === 0 ? '' : m2 + ' 分') + '到 ' + (m2 + add2 >= 60 ? (h2 + 1) + ' 时 ' + (m2 + add2 - 60) + ' 分' : h2 + ' 时 ' + (m2 + add2) + ' 分') + '，经过了多少分钟？', a: String(add2) };
      }
      var h3 = ri(1, 3), m3 = pick([15, 30, 45]);
      return { q: h3 + ' 时 ' + m3 + ' 分 = ? 分', a: String(h3 * 60 + m3) };
    }
    var k = pick([1, 2, 3]);
    if (k === 1) { var hh = ri(1, 9); return { q: hh + ' 时 = ? 分', a: String(hh * 60) }; }
    if (k === 2) { var mm = ri(2, 9) * 60; return { q: mm + ' 分 = ? 时', a: String(mm / 60) }; }
    var h4 = ri(1, 5), m4 = ri(1, 11) * 5;
    return { q: h4 + ' 时 ' + m4 + ' 分 = ? 分', a: String(h4 * 60 + m4) };
  },

  // ---------- 二年级 ----------
  mulTable: function (lv) {
    if (lv === 3) { // (a+b)×c 分配律雏形 或 连乘
      if (Math.random() < 0.5) {
        var a = ri(2, 9), b = ri(2, 9), c = ri(2, 6);
        return { q: '(' + a + ' + ' + b + ') × ' + c + ' = ?', a: String((a + b) * c) };
      }
      var a2 = ri(2, 4), b2 = ri(2, 4), c2 = ri(2, 4);
      return { q: a2 + ' × ' + b2 + ' × ' + c2 + ' = ?', a: String(a2 * b2 * c2) };
    }
    if (lv === 2) {
      var t = pick([1, 2]);
      if (t === 1) { // 口诀逆推：○ × b = n
        var a3 = ri(2, 9), b3 = ri(2, 9);
        return { q: '○ × ' + b3 + ' = ' + (a3 * b3) + '，○ = ?', a: String(a3) };
      }
      var a4 = ri(2, 6), b4 = ri(2, 9), c3 = ri(2, 9);
      return { q: a4 + ' × ' + b4 + ' + ' + c3 + ' = ?', a: String(a4 * b4 + c3) };
    }
    var x = ri(2, 9), y = ri(2, 9);
    return { q: x + ' × ' + y + ' = ?', a: String(x * y) };
  },
  divTable: function (lv) {
    if (lv === 3) { // 乘除混合 a ÷ b × c
      var b = ri(2, 9), k = ri(2, 9), c = ri(2, 4);
      return { q: (b * k) + ' ÷ ' + b + ' × ' + c + ' = ?', a: String(k * c) };
    }
    if (lv === 2) {
      var t = pick([1, 2]);
      if (t === 1) { var b2 = ri(2, 9), c2 = ri(2, 9); return { q: '○ ÷ ' + b2 + ' = ' + c2 + '，○ = ?', a: String(b2 * c2) }; }
      var b3 = ri(2, 9), c3 = ri(2, 9); return { q: (b3 * c3) + ' ÷ ○ = ' + c3 + '，○ = ?', a: String(b3) };
    }
    var bb = ri(2, 9), cc = ri(2, 9);
    return { q: (bb * cc) + ' ÷ ' + bb + ' = ?', a: String(cc) };
  },
  unitLen: function (lv) {
    if (lv === 3) { // 三单位复合 / 千米
      var t = pick([1, 2, 3]);
      if (t === 1) { var m = ri(1, 3), dm = ri(1, 9), cm = ri(1, 9); return { q: m + ' 米 ' + dm + ' 分米 ' + cm + ' 厘米 = ? 厘米', a: String(m * 100 + dm * 10 + cm) }; }
      if (t === 3) { var km = ri(2, 9); return { q: km + ' 千米 = ? 米', a: String(km * 1000) }; }
      var m2 = ri(1, 4), dm2 = ri(1, 9);
      return { q: m2 + ' 米 ' + dm2 + ' 分米 = ? 分米', a: String(m2 * 10 + dm2) };
    }
    if (lv === 2) { // 复合单位
      var u = pick([
        { f: '米', t: '厘米', k: 100 }, { f: '米', t: '分米', k: 10 }, { f: '分米', t: '厘米', k: 10 }
      ]);
      var big = ri(1, 5), small = ri(1, 9);
      return { q: big + ' ' + u.f + ' ' + small + ' ' + u.t + ' = ? ' + u.t, a: String(big * u.k + small) };
    }
    var uu = pick([
      { f: '米', t: '厘米', k: 100 }, { f: '米', t: '分米', k: 10 },
      { f: '分米', t: '厘米', k: 10 }, { f: '厘米', t: '毫米', k: 10 }
    ]);
    var n = ri(2, 9), dir = Math.random() < 0.5;
    return dir
      ? { q: n + ' ' + uu.f + ' = ? ' + uu.t, a: String(n * uu.k) }
      : { q: (n * uu.k) + ' ' + uu.t + ' = ? ' + uu.f, a: String(n) };
  },
  addsub100: function (lv) {
    if (lv === 3) { // 三步：a + b − c（和超 100）
      var a = ri(31, 69), b = ri(21, 49);
      var c = ri(12, a + b - 11);
      return { q: a + ' + ' + b + ' − ' + c + ' = ?', a: String(a + b - c) };
    }
    if (lv === 2) { // 大数、连续进位/退位
      var a2 = ri(38, 89), b2 = ri(Math.max(38, 101 - a2), 99); // 和必超 100
      if (Math.random() < 0.5) return { q: a2 + ' + ' + b2 + ' = ?', a: String(a2 + b2) };
      var m = ri(55, 99), n = ri(Math.max(28, m - 89), m - 11 > 28 ? m - 11 : 28); // 差在 11~89
      return { q: m + ' − ' + n + ' = ?', a: String(m - n) };
    }
    if (Math.random() < 0.5) {
      var a3 = ri(11, 89), b3 = ri(11, Math.min(99, 99 - a3 + 9));
      return { q: a3 + ' + ' + b3 + ' = ?', a: String(a3 + b3) };
    } else {
      var m2 = ri(30, 99), n2 = ri(11, m2 - 10 > 11 ? m2 - 10 : 20);
      if (m2 - n2 < 11) n2 = m2 - 15;
      return { q: m2 + ' − ' + n2 + ' = ?', a: String(m2 - n2) };
    }
  },
  addsubmix: function (lv) {
    if (lv === 3) { // a − (b + c) 或三步连减
      var b = ri(23, 49), c = ri(12, 39), a = b + c + ri(5, 40);
      if (Math.random() < 0.5) return { q: a + ' − (' + b + ' + ' + c + ') = ?', a: String(a - b - c) };
      return { q: a + ' − ' + b + ' − ' + c + ' = ?', a: String(a - b - c) };
    }
    if (lv === 2) { // 带括号：a − (b − c)
      var b2 = ri(20, 60), c2 = ri(5, 19), a2 = ri(b2 - c2 + 1, 90);
      return { q: a2 + ' − (' + b2 + ' − ' + c2 + ') = ?', a: String(a2 - b2 + c2) };
    }
    var x = ri(20, 60), y = ri(11, 39), z = ri(5, 30);
    var s = x + y; if (s - z < 0) z = s - 1;
    return { q: x + ' + ' + y + ' − ' + z + ' = ?', a: String(x + y - z) };
  },

  // ---------- 三年级 ----------
  mul1: function (lv) {
    if (lv === 3) { // 连乘 a × b × c
      var a = ri(12, 40), b = ri(2, 5), c = ri(2, 5);
      return { q: a + ' × ' + b + ' × ' + c + ' = ?', a: String(a * b * c) };
    }
    if (lv === 2) { // 三位数×一位数（含进位）
      var a2 = ri(108, 999), b2 = ri(4, 9);
      return { q: a2 + ' × ' + b2 + ' = ?', a: String(a2 * b2) };
    }
    var a3 = ri(11, 49), b3 = ri(2, 4);
    return { q: a3 + ' × ' + b3 + ' = ?', a: String(a3 * b3) };
  },
  div1: function (lv) {
    if (lv === 3) { // 乘除混合 a × b ÷ c
      var c = ri(2, 9), k = ri(11, 40), b = ri(2, 6);
      return { q: (c * k) + ' ÷ ' + c + ' × ' + b + ' = ?', a: String(k * b) };
    }
    if (lv === 2) { // 三位数÷一位数
      var b2 = ri(2, 9), c2 = ri(100, 999);
      return { q: (b2 * c2) + ' ÷ ' + b2 + ' = ?', a: String(c2) };
    }
    var b3 = ri(2, 9), c3 = ri(11, 49);
    return { q: (b3 * c3) + ' ÷ ' + b3 + ' = ?', a: String(c3) };
  },
  perim: function (lv) {
    if (lv === 3) { // 图形拼切：正方形拼长方形
      var s = ri(2, 9), n = pick([2, 3]);
      return { q: n + ' 个边长 ' + s + ' 厘米的正方形，拼成一排拼成一个长方形，这个长方形的周长是多少厘米？', a: String(2 * s * (1 + n)), method: '拼成一排后，长 = ' + n + '×' + s + ' = ' + (n * s) + ' 厘米，宽 = ' + s + ' 厘米 → 周长 = (' + (n * s) + ' + ' + s + ') × 2' };
    }
    if (lv === 2) { // 逆推
      var t = pick([1, 2]);
      if (t === 1) { var P = ri(3, 20) * 4; return { q: '正方形的周长是 ' + P + ' 厘米，边长是多少厘米？', a: String(P / 4) }; }
      var w = ri(3, 15), l = ri(2, 20);
      return { q: '长方形周长是 ' + (l + w) * 2 + ' 厘米，长 ' + l + ' 厘米，宽是多少厘米？', a: String(w) };
    }
    if (Math.random() < 0.5) {
      var l2 = ri(3, 20), w2 = ri(2, 15);
      return { q: '长方形长 ' + l2 + ' 厘米、宽 ' + w2 + ' 厘米，周长是多少厘米？', a: String((l2 + w2) * 2) };
    }
    var s2 = ri(2, 15);
    return { q: '正方形边长 ' + s2 + ' 厘米，周长是多少厘米？', a: String(s2 * 4) };
  },
  fracSame: function (lv) {
    if (lv === 3) { // 三分数连算 a/d + b/d − c/d
      var d = ri(5, 9);
      var a = ri(2, d - 2), b = ri(1, d - 1 - a + 1 > d - a ? d - a : d - 1 - a + 1);
      b = ri(1, d - a);
      var c = ri(1, a + b - 1);
      return { q: a + '/' + d + ' + ' + b + '/' + d + ' − ' + c + '/' + d + ' = ?（输入如 3/5）', a: frac(a + b - c, d) };
    }
    var dd = ri(4, 9);
    if (lv === 2) {
      var t = pick([1, 2]);
      if (t === 1) { // 1 − a/d
        var a2 = ri(1, dd - 1);
        return { q: '1 − ' + a2 + '/' + dd + ' = ?（输入如 3/5）', a: frac(dd - a2, dd) };
      }
      var n1 = ri(1, dd - 1), n2 = ri(1, dd - 1);
      if (n1 === n2) n2 = n1 % dd + 1 === dd ? 1 : n1 + 1 > dd - 1 ? 1 : n1 + 1;
      if (n1 === n2) n2 = n1 + 1 <= dd - 1 ? n1 + 1 : n1 - 1;
      var s = n1 + n2;
      if (s <= dd) return { q: n1 + '/' + dd + ' + ' + n2 + '/' + dd + ' = ?（输入如 3/5）', a: frac(s, dd) };
      var hi = Math.max(n1, n2), lo = Math.min(n1, n2);
      return { q: hi + '/' + dd + ' − ' + lo + '/' + dd + ' = ?（输入如 3/5）', a: frac(hi - lo, dd) };
    }
    if (Math.random() < 0.5) {
      var b2 = ri(1, dd - 2), c2 = ri(1, dd - b2);
      return { q: b2 + '/' + dd + ' + ' + c2 + '/' + dd + ' = ?（输入如 3/5）', a: frac(b2 + c2, dd) };
    }
    var e1 = ri(3, dd - 1), e2 = ri(1, e1 - 1);
    return { q: e1 + '/' + dd + ' − ' + e2 + '/' + dd + ' = ?（输入如 3/5）', a: frac(e1 - e2, dd) };
  },
  unitTime: function (lv) {
    if (lv === 3) { // 复合单位 + 秒
      var t = pick([1, 2]);
      if (t === 1) { var h = ri(1, 3), m = pick([15, 30, 45]); return { q: h + ' 时 ' + m + ' 分 = ? 分', a: String(h * 60 + m) }; }
      var mm = ri(1, 5), ss = pick([15, 30, 45]);
      return { q: mm + ' 分 ' + ss + ' 秒 = ? 秒', a: String(mm * 60 + ss) };
    }
    if (lv === 2) {
      var t2 = pick([1, 2]);
      if (t2 === 1) { var h2 = ri(1, 3), m2 = pick([15, 30, 45]); return { q: h2 + ' 时 ' + m2 + ' 分 = ? 分', a: String(h2 * 60 + m2) }; }
      var mm2 = ri(2, 9); return { q: mm2 + ' 分 = ? 秒', a: String(mm2 * 60) };
    }
    var k = ri(1, 4);
    if (k === 1) { var h3 = ri(2, 9); return { q: h3 + ' 时 = ? 分', a: String(h3 * 60) }; }
    if (k === 2) { var m3 = ri(2, 9) * 60; return { q: m3 + ' 分 = ? 时', a: String(m3 / 60) }; }
    if (k === 4) {
      var t4 = pick([1, 2, 3, 4, 5]);
      if (t4 === 1) return { q: '平年有多少天？', a: '365' };
      if (t4 === 2) return { q: '闰年有多少天？', a: '366' };
      if (t4 === 3) return { q: '闰年 2 月有多少天？', a: '29' };
      if (t4 === 4) return { q: '1 时 = ? 秒', a: '3600' };
      return { q: '一年有几个大月（31 天）？', a: '7' };
    }
    var h4 = ri(1, 5), m4 = ri(1, 11) * 5;
    return { q: h4 + ' 时 ' + m4 + ' 分 = ? 分', a: String(h4 * 60 + m4) };
  },
  unitMass: function (lv) {
    if (lv === 3) { // 复合单位减法
      var k1 = ri(2, 5), g1 = pick([100, 200, 500]), k2 = ri(1, k1 - 1), g2 = pick([100, 200, 500]);
      var total = (k1 - k2) * 1000 + g1 - g2; // k1−k2 ≥ 1 → 恒为正
      return { q: (k1 + ' 吨 ' + g1 + ' 千克 − ' + k2 + ' 吨 ' + g2 + ' 千克 = ? 千克'), a: String(total) };
    }
    if (lv === 2) { // 复合单位
      var t = pick([1, 2]);
      if (t === 1) { var kk = ri(1, 5), gg = pick([100, 200, 500]); return { q: kk + ' 千克 ' + gg + ' 克 = ? 克', a: String(kk * 1000 + gg) }; }
      var tt = ri(1, 3), kk2 = pick([100, 200, 500]); return { q: tt + ' 吨 ' + kk2 + ' 千克 = ? 千克', a: String(tt * 1000 + kk2) };
    }
    var u = pick([{ f: '千克', t: '克', k: 1000 }, { f: '吨', t: '千克', k: 1000 }]);
    var n = ri(2, 9), dir = Math.random() < 0.5;
    return dir
      ? { q: n + ' ' + u.f + ' = ? ' + u.t, a: String(n * u.k) }
      : { q: (n * u.k) + ' ' + u.t + ' = ? ' + u.f, a: String(n) };
  },

  // ---------- 四年级 ----------
  addsubBig: function (lv) {
    if (lv === 3) { // 三步：a + b − c（五位数）
      var a = ri(10000, 89999), b = ri(1000, 9999);
      var c = ri(1000, a - 1);
      return { q: a + ' + ' + b + ' − ' + c + ' = ?', a: String(a + b - c) };
    }
    if (lv === 2) { // 五位数
      var a2 = ri(10000, 99999), b2 = ri(1000, 99999);
      if (Math.random() < 0.5) return { q: a2 + ' + ' + b2 + ' = ?', a: String(a2 + b2) };
      if (a2 < b2) { var t = a2; a2 = b2; b2 = t; }
      return { q: a2 + ' − ' + b2 + ' = ?', a: String(a2 - b2) };
    }
    var a3 = ri(1000, 9999), b3 = ri(500, 9999);
    if (Math.random() < 0.5) return { q: a3 + ' + ' + b3 + ' = ?', a: String(a3 + b3) };
    if (a3 < b3) { var t2 = a3; a3 = b3; b3 = t2; }
    return { q: a3 + ' − ' + b3 + ' = ?', a: String(a3 - b3) };
  },
  mulBig: function (lv) {
    if (lv === 3) { // 连乘
      var a = ri(11, 29), b = ri(2, 6), c = ri(2, 6);
      return { q: a + ' × ' + b + ' × ' + c + ' = ?', a: String(a * b * c) };
    }
    if (lv === 2) { // 三位数×两位数
      var a2 = ri(100, 999), b2 = ri(11, 99);
      return { q: a2 + ' × ' + b2 + ' = ?', a: String(a2 * b2) };
    }
    var a3 = ri(11, 29), b3 = ri(11, 29);
    return { q: a3 + ' × ' + b3 + ' = ?', a: String(a3 * b3) };
  },
  divBig: function (lv) {
    if (lv === 3) { // 余数问题
      var b = ri(11, 49), c = ri(5, 99), r = ri(1, b - 1);
      return { q: (b * c + r) + ' ÷ ' + b + ' 的余数是多少？', a: String(r) };
    }
    if (lv === 2) { // 任意两位数除数
      var b2 = ri(11, 99), c2 = ri(2, 99);
      return { q: (b2 * c2) + ' ÷ ' + b2 + ' = ?', a: String(c2) };
    }
    var b3 = ri(1, 9) * 10, c3 = ri(2, 49);
    return { q: (b3 * c3) + ' ÷ ' + b3 + ' = ?', a: String(c3) };
  },
  mixed: function (lv) {
    if (lv === 3) { // 带括号两步：a − b × (c + d)
      var b = ri(2, 5), c = ri(2, 9), d = ri(2, 9);
      var a = b * (c + d) + ri(0, 9);
      return { q: a + ' − ' + b + ' × (' + c + ' + ' + d + ') = ?', a: String(a - b * (c + d)) };
    }
    if (lv === 2) { // 三步：a × b − c × d 或 (a+b) ÷ c
      var t = pick([1, 2]);
      if (t === 1) {
        var a2 = ri(2, 12), b2 = ri(2, 9), c2 = ri(2, 9), d2 = ri(2, 9);
        var left = a2 * b2, right = c2 * d2;
        if (left < right) { var tt = left; left = right; right = tt; }
        return { q: (left === a2 * b2 ? a2 + ' × ' + b2 : c2 + ' × ' + d2) + ' − ' + (left === a2 * b2 ? c2 + ' × ' + d2 : a2 + ' × ' + b2) + ' = ?', a: String(left - right) };
      }
      var cc = ri(3, 9), k = ri(2, 9), s = cc * k, bb = cc * ri(1, k - 1); // 保证整除
      return { q: '(' + s + ' − ' + bb + ') ÷ ' + cc + ' = ?', a: String((s - bb) / cc) };
    }
    var a3 = ri(2, 12), b3 = ri(2, 9), d3 = ri(2, 9), c3 = d3 * ri(1, 9);
    if (Math.random() < 0.5) return { q: a3 + ' × ' + b3 + ' + ' + c3 + ' ÷ ' + d3 + ' = ?', a: String(a3 * b3 + c3 / d3) };
    var k2 = Math.floor(a3 * b3 / d3); if (k2 < 1) k2 = 1;
    c3 = d3 * ri(1, k2);
    return { q: a3 + ' × ' + b3 + ' − ' + c3 + ' ÷ ' + d3 + ' = ?', a: String(a3 * b3 - c3 / d3) };
  },
  decAddSub: function (lv) {
    if (lv === 3) { // 两步：a + b − c
      var a = round1(ri(50, 99) / 10), b = round1(ri(20, 60) / 10);
      var c = round1(ri(11, Math.floor(a * 10) - 1) / 10);
      return { q: a + ' + ' + b + ' − ' + c + ' = ?', a: String(round2(a + b - c)) };
    }
    if (lv === 2) { // 位数不同，需补 0
      var a2 = round2(ri(11, 99) / 10 + ri(0, 9) / 100), b2 = round1(ri(11, 99) / 10);
      if (Math.random() < 0.5) return { q: a2 + ' + ' + b2 + ' = ?', a: String(round2(a2 + b2)) };
      if (a2 < b2) { var t = a2; a2 = b2; b2 = t; }
      return { q: a2 + ' − ' + b2 + ' = ?', a: String(round2(a2 - b2)) };
    }
    var a3 = round2(ri(11, 99) / 10 + ri(0, 9) / 100), b3 = round2(ri(11, 99) / 10 + ri(0, 9) / 100);
    if (Math.random() < 0.5) return { q: a3 + ' + ' + b3 + ' = ?', a: String(round2(a3 + b3)) };
    if (a3 < b3) { var t2 = a3; a3 = b3; b3 = t2; }
    return { q: a3 + ' − ' + b3 + ' = ?', a: String(round2(a3 - b3)) };
  },

  // ---------- 五年级 ----------
  decMul: function (lv) {
    if (lv === 3) { // 小数连乘
      var a = round1(ri(11, 30) / 10), b = round1(ri(11, 30) / 10), c = ri(2, 4);
      return { q: a + ' × ' + b + ' × ' + c + ' = ?', a: String(round2(round2(a * b) * c)) };
    }
    if (lv === 2) { // 两位小数 × 一位小数
      var a2 = round1(ri(11, 99) / 10), b2 = round1(ri(11, 99) / 10);
      return { q: a2 + ' × ' + b2 + ' = ?', a: String(round2(a2 * b2)) };
    }
    var a3 = round1(ri(11, 99) / 10), b3 = round1(ri(11, 20) / 10); // 保证因数都是小数
    return { q: a3 + ' × ' + b3 + ' = ?', a: String(round2(a3 * b3)) };
  },
  decDiv: function (lv) {
    if (lv === 3) { // 连除
      var q = round1(ri(11, 40) / 10), d1 = ri(2, 4), d2 = ri(2, 5);
      var n = round2(q * d1 * d2);
      return { q: n + ' ÷ ' + d1 + ' ÷ ' + d2 + ' = ?', a: String(q) };
    }
    if (lv === 2) { // 除数是小数
      var q2 = round1(ri(11, 99) / 10), d = ri(11, 19) / 10, n2 = round2(d * q2);
      return { q: n2 + ' ÷ ' + d + ' = ?', a: String(q2) };
    }
    var d3 = ri(2, 9), q3 = round1(ri(11, 99) / 10), n3 = round2(d3 * q3);
    return { q: n3 + ' ÷ ' + d3 + ' = ?', a: String(q3) };
  },
  equation: function (lv) {
    if (lv === 3) { // ax + b = x + c
      var x = ri(2, 12), a = ri(2, 5), b = ri(1, 20);
      var c = b + (a - 1) * x;
      return { q: '解方程：' + a + 'x + ' + b + ' = x + ' + c + '，则 x = ?', a: String(x) };
    }
    if (lv === 2) { // ax − b = c 与更大的数（结果保持非负）
      var t = pick([1, 2]);
      var a2 = ri(2, 9), x2 = ri(2, 15), b2 = ri(1, 30);
      if (t === 1) {
        if (a2 * x2 - b2 < 0) b2 = a2 * x2 - 1; // 等式右边不为负
        return { q: '解方程：' + a2 + 'x − ' + b2 + ' = ' + (a2 * x2 - b2) + '，则 x = ?', a: String(x2) };
      }
      return { q: '解方程：' + a2 + 'x + ' + b2 + ' = ' + (a2 * x2 + b2) + '，则 x = ?', a: String(x2) };
    }
    var a3 = ri(2, 9), x3 = ri(1, 12), b3 = ri(1, 20);
    return { q: '解方程：' + a3 + 'x + ' + b3 + ' = ' + (a3 * x3 + b3) + '，则 x = ?', a: String(x3) };
  },
  areaPoly: function (lv) {
    if (lv === 3) { // 组合图形拼切
      var t = pick([1, 2, 3]);
      if (t === 1) { // 长方形剪去最大三角形（= 一半）
        var l = ri(4, 15), w = ri(3, 12); if ((l * w) % 2) l++;
        return { q: '长方形长 ' + l + ' 厘米、宽 ' + w + ' 厘米，剪去一个最大的三角形，剩下的面积是多少平方厘米？', a: String(l * w / 2), method: '最大的三角形 = 长×宽÷2 = ' + (l * w / 2) + '，剩下也是一半' };
      }
      if (t === 2) { // 长方形剪去正方形
        var L = ri(8, 14), W = ri(5, 9), s = ri(2, W - 1);
        return { q: '长方形长 ' + L + ' 厘米、宽 ' + W + ' 厘米，剪去一个边长 ' + s + ' 厘米的正方形，剩下的面积是多少平方厘米？', a: String(L * W - s * s) };
      }
      // 两个完全一样的梯形拼成平行四边形
      var up = ri(2, 8), dn = ri(3, 12), h = ri(2, 9);
      return { q: '两个完全一样的梯形，上底 ' + up + ' 厘米、下底 ' + dn + ' 厘米、高 ' + h + ' 厘米，拼成一个平行四边形，平行四边形的面积是多少平方厘米？', a: String((up + dn) * h), method: '拼成的平行四边形底 = ' + up + ' + ' + dn + ' = ' + (up + dn) + ' 厘米 → S = 底×高' };
    }
    if (lv === 2) {
      var t2 = pick([1, 2, 3]);
      if (t2 === 1) { var b = ri(4, 16), h2 = ri(2, 10); if ((b * h2) % 2) b++; return { q: '三角形底 ' + b + ' 厘米、高 ' + h2 + ' 厘米，面积是多少平方厘米？', a: String(b * h2 / 2) }; }
      if (t2 === 2) { var up2 = ri(2, 10), dn2 = ri(2, 14), h3 = ri(2, 9); if ((up2 + dn2) % 2) dn2++; if ((up2 + dn2) * h3 % 2) h3++; return { q: '梯形上底 ' + up2 + ' 厘米、下底 ' + dn2 + ' 厘米、高 ' + h3 + ' 厘米，面积是多少平方厘米？', a: String((up2 + dn2) * h3 / 2) }; }
      var S = ri(3, 9), hb = ri(2, 9);
      if ((S * hb) % 2) S++;
      return { q: '三角形底 ' + S + ' 厘米、高 ' + hb + ' 厘米。如果底扩大到原来的 2 倍，高不变，面积是多少平方厘米？', a: String(S * hb) };
    }
    var k = ri(1, 3);
    if (k === 1) { var l2 = ri(3, 15), w2 = ri(2, 12); return { q: '长方形长 ' + l2 + ' 厘米、宽 ' + w2 + ' 厘米，面积是多少平方厘米？', a: String(l2 * w2) }; }
    if (k === 2) { var s3 = ri(3, 15); return { q: '正方形边长 ' + s3 + ' 厘米，面积是多少平方厘米？', a: String(s3 * s3) }; }
    var pb = ri(4, 15), ph = ri(2, 12);
    return { q: '平行四边形底 ' + pb + ' 厘米、高 ' + ph + ' 厘米，面积是多少平方厘米？', a: String(pb * ph) };
  },
  fracDiff: function (lv) {
    if (lv === 3) { // 三分数加减（题库固定，已验证）
      var ps = [[1, 2, 1, 3, 1, 6], [1, 2, 1, 4, 1, 4], [1, 2, 1, 5, 3, 10], [1, 2, 3, 10, 1, 5]];
      var p = pick(ps);
      var L = lcm(p[1], lcm(p[3], p[5]));
      var val = p[0] * L / p[1] + p[2] * L / p[3] - p[4] * L / p[5];
      return { q: p[0] + '/' + p[1] + ' + ' + p[2] + '/' + p[3] + ' − ' + p[4] + '/' + p[5] + ' = ?（输入如 3/5，化到最简）', a: frac(val, L) };
    }
    if (lv === 2) { // 分母非互质，需通分+约分
      var qs2 = [[5, 6, 1, 4], [3, 4, 1, 8], [5, 6, 1, 2], [7, 10, 1, 5], [2, 3, 1, 12], [5, 8, 1, 4]];
      var q = pick(qs2), a = q[0], da = q[1], b = q[2], db = q[3];
      var L2 = lcm(da, db), na = a * L2 / da, nb = b * L2 / db;
      if (Math.random() < 0.5 && na > nb) return { q: a + '/' + da + ' − ' + b + '/' + db + ' = ?（输入如 3/5，化到最简）', a: frac(na - nb, L2) };
      return { q: a + '/' + da + ' + ' + b + '/' + db + ' = ?（输入如 3/5，化到最简）', a: frac(na + nb, L2) };
    }
    if (Math.random() < 0.25) { // 带分数化假分数
      var whole = ri(1, 4), fn = ri(1, 5), fd = fn + ri(1, 5);
      return { q: '把带分数 ' + whole + '又' + fn + '/' + fd + ' 化成假分数（输入如 7/3，能约分要约分）', a: frac(whole * fd + fn, fd) };
    }
    if (Math.random() < 0.2) { // 分数的基本性质
      var bn = ri(1, 4), bd = bn + ri(1, 3), mul = ri(2, 4);
      return { q: bn + '/' + bd + ' = ○/' + (bd * mul) + '，○ = ?', a: String(bn * mul) };
    }
    var qs = [[1, 2, 1, 3], [1, 2, 1, 5], [1, 3, 1, 4], [1, 2, 3, 10], [2, 5, 1, 10], [1, 4, 1, 6], [1, 3, 1, 6], [1, 2, 1, 8]];
    var q3 = pick(qs), a2 = q3[0], da2 = q3[1], b2 = q3[2], db2 = q3[3];
    var L3 = lcm(da2, db2), na2 = a2 * L3 / da2, nb2 = b2 * L3 / db2;
    if (Math.random() < 0.4 && na2 > nb2) return { q: a2 + '/' + da2 + ' − ' + b2 + '/' + db2 + ' = ?（输入如 3/5）', a: frac(na2 - nb2, L3) };
    return { q: a2 + '/' + da2 + ' + ' + b2 + '/' + db2 + ' = ?（输入如 3/5）', a: frac(na2 + nb2, L3) };
  },
  cuboid: function (lv) {
    if (lv === 3) { // 切割问题
      var t = pick([1, 2]);
      if (t === 1) { // 正方体切两半，总表面积
        var a = ri(2, 6);
        return { q: '棱长 ' + a + ' 厘米的正方体，切成两个相同的长方体后，两个长方体的表面积之和是多少平方厘米？', a: String(8 * a * a), method: '切一刀增加 2 个面：6a² + 2a² = 8a²' };
      }
      // 长方体横切，表面积增加
      var l = ri(2, 8), w = ri(2, 8), h = ri(2, 8);
      return { q: '长方体长 ' + l + '、宽 ' + w + '、高 ' + h + '（厘米），切成两个相同的小长方体，表面积比原来增加多少平方厘米？', a: String(2 * l * w), method: '切一刀多出 2 个长×宽的面' };
    }
    if (lv === 2) {
      var t2 = pick([1, 2, 3]);
      if (t2 === 1) { var l2 = ri(2, 6), w2 = ri(2, 6), h2 = ri(2, 6); return { q: '长方体长 ' + l2 + '、宽 ' + w2 + '、高 ' + h2 + '（厘米），表面积是多少平方厘米？', a: String(2 * (l2 * w2 + l2 * h2 + w2 * h2)) }; }
      if (t2 === 2) { var a2 = ri(2, 6); return { q: '正方体棱长 ' + a2 + ' 厘米，表面积是多少平方厘米？', a: String(6 * a2 * a2) }; }
      var cube = pick([8, 27, 64, 125, 216]);
      var edge = [2, 3, 4, 5, 6][[8, 27, 64, 125, 216].indexOf(cube)];
      return { q: '正方体的体积是 ' + cube + ' 立方厘米，棱长是多少厘米？', a: String(edge) };
    }
    if (Math.random() < 0.6) {
      var l3 = ri(2, 12), w3 = ri(2, 9), h3 = ri(2, 8);
      return { q: '长方体长 ' + l3 + '、宽 ' + w3 + '、高 ' + h3 + '（厘米），体积是多少立方厘米？', a: String(l3 * w3 * h3) };
    }
    var a3 = ri(2, 9);
    return { q: '正方体棱长 ' + a3 + ' 厘米，表面积是多少平方厘米？', a: String(6 * a3 * a3) };
  },

  // ---------- 六年级 ----------
  fracMul: function (lv) {
    if (lv === 3) { // 分数连乘
      var f1 = coprimeFrac(), f2 = coprimeFrac(), f3 = coprimeFrac();
      return { q: f1[0] + '/' + f1[1] + ' × ' + f2[0] + '/' + f2[1] + ' × ' + f3[0] + '/' + f3[1] + ' = ?（输入如 3/5，化到最简）', a: frac(f1[0] * f2[0] * f3[0], f1[1] * f2[1] * f3[1]) };
    }
    if (lv === 2) {
      var t = pick([1, 2]);
      if (t === 1) { // 求一个数的几分之几（分数先约分）
        var pp = coprimeFrac(), bn = pp[0], bd = pp[1], n = bd * ri(2, 6);
        return { q: n + ' 的 ' + bn + '/' + bd + ' 是多少？（输入如 3/5，结果是分数时要化到最简）', a: frac(n * bn, bd) };
      }
      var g1 = coprimeFrac(), g2 = coprimeFrac();
      return { q: g1[0] + '/' + g1[1] + ' × ' + g2[0] + '/' + g2[1] + ' = ?（输入如 3/5，化到最简）', a: frac(g1[0] * g2[0], g1[1] * g2[1]) };
    }
    if (Math.random() < 0.4) { // 分数乘整数
      var fi = coprimeFrac(), ni = ri(2, 6);
      return { q: fi[0] + '/' + fi[1] + ' × ' + ni + ' = ?（输入如 3/5，能约分要化到最简）', a: frac(fi[0] * ni, fi[1]) };
    }
    var f4 = coprimeFrac(), f5 = coprimeFrac();
    return { q: f4[0] + '/' + f4[1] + ' × ' + f5[0] + '/' + f5[1] + ' = ?（输入如 3/5，可约分要化到最简）', a: frac(f4[0] * f5[0], f4[1] * f5[1]) };
  },
  fracDiv: function (lv) {
    if (lv === 3) { // 连除
      var f1 = coprimeFrac(), f2 = coprimeFrac(), f3 = coprimeFrac();
      return { q: f1[0] + '/' + f1[1] + ' ÷ ' + f2[0] + '/' + f2[1] + ' ÷ ' + f3[0] + '/' + f3[1] + ' = ?（输入如 3/5，化到最简）', a: frac(f1[0] * f2[1] * f3[1], f1[1] * f2[0] * f3[0]) };
    }
    if (lv === 2) { // 分数÷分数
      var g1 = coprimeFrac(), g2 = coprimeFrac();
      return { q: g1[0] + '/' + g1[1] + ' ÷ ' + g2[0] + '/' + g2[1] + ' = ?（输入如 3/5，化到最简）', a: frac(g1[0] * g2[1], g1[1] * g2[0]) };
    }
    var f4 = coprimeFrac(), c2 = ri(2, 6);
    return { q: f4[0] + '/' + f4[1] + ' ÷ ' + c2 + ' = ?（输入如 3/5，化到最简）', a: frac(f4[0], f4[1] * c2) };
  },
  ratio: function (lv) {
    if (lv === 3) { // 连比按比例分配
      var x = ri(1, 4), y = ri(2, 5), z = ri(1, 6);
      if (x === y) y++; if (y === z) z++;
      var g = ri(2, 9);
      var total = (x + y + z) * g;
      return { q: '把 ' + total + ' 按 ' + x + ' : ' + y + ' : ' + z + ' 分成三部分，最大的一份是多少？', a: String(g * Math.max(x, y, z)) };
    }
    if (lv === 2) { // 按比例分配
      var x2 = ri(1, 4), y2 = ri(2, 5); if (x2 === y2) y2++;
      var g2 = ri(2, 9), total2 = (x2 + y2) * g2;
      return { q: '把 ' + total2 + ' 按 ' + x2 + ' : ' + y2 + ' 分成两部分，较大的一份是多少？', a: String(g2 * Math.max(x2, y2)) };
    }
    var pairs = [[1, 2], [1, 3], [1, 4], [1, 5], [1, 6], [1, 7], [2, 3], [2, 5], [2, 7], [3, 4], [3, 5], [3, 7], [4, 5], [4, 7], [5, 6], [5, 7], [6, 7], [2, 9], [3, 8], [4, 9], [5, 8], [7, 9]];
    var pr = pick(pairs), gg = ri(2, 9);
    var x3 = pr[0], y3 = pr[1];
    return { q: '化简比：' + (gg * x3) + ' : ' + (gg * y3) + ' = ?（输入如 2:3）', a: x3 + ':' + y3 };
  },
  circle: function (lv) {
    if (lv === 3) { // 环形面积 / 正方形内最大圆
      if (Math.random() < 0.5) {
        var R0 = ri(3, 8), r0 = ri(1, R0 - 1);
        return { q: '环形外圆半径 R = ' + R0 + ' 厘米，内圆半径 r = ' + r0 + ' 厘米，环形面积是多少平方厘米？（π 取 3.14）', a: String(round2(3.14 * (R0 * R0 - r0 * r0))), method: 'S = π(R²−r²) = 3.14 × (' + (R0 * R0) + ' − ' + (r0 * r0) + ')' };
      }
      var side = ri(2, 7) * 2, r = side / 2;
      return { q: '边长 ' + side + ' 厘米的正方形里画一个最大的圆，这个圆的面积是多少平方厘米？（π 取 3.14）', a: String(round2(3.14 * r * r)), method: '最大的圆直径 = 正方形边长 → r = ' + r + ' 厘米' };
    }
    if (lv === 2) { // 已知直径
      var t = pick([1, 2]), d = ri(2, 10) * 2, r2 = d / 2;
      if (t === 1) return { q: '圆的直径 d = ' + d + ' 厘米，周长是多少厘米？（π 取 3.14）', a: String(round2(3.14 * d)) };
      return { q: '圆的直径 d = ' + d + ' 厘米，面积是多少平方厘米？（π 取 3.14）', a: String(round2(3.14 * r2 * r2)) };
    }
    var r3 = ri(1, 9);
    if (Math.random() < 0.5) return { q: '圆的半径 r = ' + r3 + ' 厘米，周长是多少厘米？（π 取 3.14）', a: String(round2(2 * 3.14 * r3)) };
    return { q: '圆的半径 r = ' + r3 + ' 厘米，面积是多少平方厘米？（π 取 3.14）', a: String(round2(3.14 * r3 * r3)) };
  },
  percent: function (lv) {
    if (lv === 3) { // 增减百分数应用
      var pairs = [[40, 25], [60, 50], [80, 25], [200, 10], [120, 50], [100, 20], [80, 50], [200, 25], [100, 20], [120, 25]];
      var p = pick(pairs), base = p[0], pc = p[1];
      if (Math.random() < 0.5) {
        return { q: '一个数是 ' + base + '，增加它的 ' + pc + '% 后是多少？', a: String(base * (100 + pc) / 100) };
      }
      return { q: '一个数是 ' + base + '，减少它的 ' + pc + '% 后是多少？', a: String(base * (100 - pc) / 100) };
    }
    if (lv === 2) {
      var t = pick([1, 2]);
      if (t === 1) { // 求百分率
        var m = pick([4, 5, 10, 20, 25, 50]), n = ri(1, m - 1);
        return { q: n + ' 是 ' + m + ' 的百分之几？（输入如 35%）', a: (n * 100 / m) + '%' };
      }
      var base2 = pick([40, 60, 80, 100, 120, 200]), p2 = pick([10, 25, 50, 75]);
      return { q: base2 + ' 的 ' + p2 + '% 是多少？', a: String(base2 * p2 / 100) };
    }
    if (Math.random() < 0.5) {
      var pp = ri(1, 99);
      return { q: pp + '% 化成小数是多少？', a: String(round2(pp / 100)) };
    }
    var d2 = round2(ri(1, 99) / 100);
    return { q: d2 + ' 化成百分数是多少？（输入如 35%）', a: round2(d2 * 100) + '%' };
  },
  cylinder: function (lv) {
    if (lv === 3) { // 圆柱表面积
      var r = ri(1, 4), h = ri(2, 8);
      return { q: '圆柱底面半径 ' + r + ' 厘米、高 ' + h + ' 厘米，表面积是多少平方厘米？（π 取 3.14）', a: String(round2(2 * 3.14 * r * (h + r))), method: 'S = 2πrh + 2πr² = 2πr(h + r)' };
    }
    if (lv === 2) {
      var t = pick([1, 2]);
      if (t === 1) { var r2 = ri(1, 6), h2 = ri(2, 10); return { q: '圆锥底面半径 ' + r2 + ' 厘米、高 ' + h2 + ' 厘米，体积是多少立方厘米？（π 取 3.14）', a: String(round2(3.14 * r2 * r2 * h2 / 3)) }; }
      var r3 = pick([2, 3, 5]), h3 = ri(2, 8);
      return { q: '圆柱底面半径 ' + r3 + ' 厘米、高 ' + h3 + ' 厘米，侧面积是多少平方厘米？（π 取 3.14）', a: String(round2(2 * 3.14 * r3 * h3)) };
    }
    var r4 = ri(1, 6), h4 = ri(2, 10);
    return { q: '圆柱底面半径 ' + r4 + ' 厘米、高 ' + h4 + ' 厘米，体积是多少立方厘米？（π 取 3.14）', a: String(round2(3.14 * r4 * r4 * h4)) };
  },
  apps: function (lv) {
    if (lv === 3) { // 鸡兔同笼 / 环形植树
      var t = pick([1, 2]);
      if (t === 1) {
        var chicken = ri(2, 8), rabbit = ri(2, 8);
        var heads = chicken + rabbit, feet = 2 * chicken + 4 * rabbit;
        if (Math.random() < 0.5) {
          return {
            q: '鸡兔同笼：笼子里共有 ' + heads + ' 个头、' + feet + ' 只脚，鸡有多少只？', a: String(chicken),
            method: '假设全是兔：脚应为 ' + heads + '×4=' + (heads * 4) + '，多出 ' + (heads * 4 - feet) + ' 只脚 → 鸡 = ' + (heads * 4 - feet) + '÷2 = ' + chicken
          };
        }
        return {
          q: '鸡兔同笼：笼子里共有 ' + heads + ' 个头、' + feet + ' 只脚，兔有多少只？', a: String(rabbit),
          method: '假设全是鸡：脚应为 ' + heads + '×2=' + (heads * 2) + '，少 ' + (feet - heads * 2) + ' 只脚 → 兔 = ' + (feet - heads * 2) + '÷2 = ' + rabbit
        };
      }
      var len = ri(4, 30), gap = ri(2, 10); if (len % gap) len = gap * ri(3, 15);
      return { q: '在周长 ' + len + ' 米的圆形花坛边栽树，每 ' + gap + ' 米栽一棵，一共栽多少棵？（环形）', a: String(len / gap), method: '环形栽树：棵数 = 间隔数 = 周长 ÷ 间距' };
    }
    if (lv === 2) { // 相遇 / 只栽一端 / 两端都不栽
      var t2 = pick([1, 2, 3]);
      if (t2 === 1) {
        var v1 = ri(3, 8) * 10, v2 = ri(3, 8) * 10, tt = ri(2, 5);
        return { q: '甲、乙两车同时从两地相向而行，甲车每小时行 ' + v1 + ' 千米，乙车每小时行 ' + v2 + ' 千米，' + tt + ' 小时后相遇，两地相距多少千米？', a: String((v1 + v2) * tt) };
      }
      if (t2 === 2) {
        var len = ri(4, 30), gap = ri(2, 10);
        if (len % gap) len = gap * ri(2, 15);
        return { q: '一条路长 ' + len + ' 米，每 ' + gap + ' 米栽一棵树，只在路的一端栽，一共栽多少棵？', a: String(len / gap), method: '只栽一端：棵数 = 间隔数 = 总长 ÷ 间距' };
      }
      var len3 = ri(4, 30), gap3 = ri(2, 10);
      if (len3 % gap3 !== 0 || len3 / gap3 < 3) len3 = gap3 * ri(3, 15);
      return { q: '一条路长 ' + len3 + ' 米，每 ' + gap3 + ' 米栽一棵树，两端都不栽，一共栽多少棵？', a: String(len3 / gap3 - 1), method: '两端都不栽：棵数 = 间隔数 − 1 = 总长 ÷ 间距 − 1' };
    }
    var k = ri(1, 3);
    if (k === 1) {
      var v = ri(3, 12) * 10, s = ri(2, 9);
      return { q: '一辆汽车每小时行 ' + v + ' 千米，行了 ' + s + ' 小时，共行多少千米？', a: String(v * s) };
    }
    if (k === 2) {
      var n = ri(2, 9), avg = ri(11, 99);
      return { q: '小明跳绳 ' + n + ' 次共 ' + (n * avg) + ' 个，平均每次跳多少个？', a: String(avg) };
    }
    var len2 = ri(2, 20), gap2 = ri(2, 10); if (len2 % gap2) len2 = gap2 * ri(2, 20);
    return { q: '一条路长 ' + len2 + ' 米，每 ' + gap2 + ' 米栽一棵树（两端都栽），一共栽多少棵？', a: String(len2 / gap2 + 1) };
  },

  // ---------- 新增：按公式图补充 ----------
  areaUnit: function (lv) {
    var u = pick([
      { f: '平方分米', t: '平方厘米', k: 100 },
      { f: '平方米', t: '平方分米', k: 100 },
      { f: '平方厘米', t: '平方毫米', k: 100 }
    ]);
    if (lv === 3) {
      var t = pick([1, 2, 3]);
      if (t === 1) { var h = ri(2, 9); return { q: h + ' 公顷 = ? 平方米', a: String(h * 10000) }; }
      if (t === 2) { var h2 = ri(2, 9); return { q: (h2 * 10000) + ' 平方米 = ? 公顷', a: String(h2) }; }
      var m = ri(1, 5), dm = ri(1, 99);
      return { q: m + ' 平方米 ' + dm + ' 平方分米 = ? 平方分米', a: String(m * 100 + dm) };
    }
    if (lv === 2) {
      var m2 = ri(1, 5), dm2 = ri(1, 99);
      if (Math.random() < 0.5) return { q: m2 + ' 平方米 ' + dm2 + ' 平方分米 = ? 平方分米', a: String(m2 * 100 + dm2) };
      var dm3 = ri(1, 9), cm3 = ri(1, 99);
      return { q: dm3 + ' 平方分米 ' + cm3 + ' 平方厘米 = ? 平方厘米', a: String(dm3 * 100 + cm3) };
    }
    var n = ri(2, 9), dir = Math.random() < 0.5;
    return dir
      ? { q: n + ' ' + u.f + ' = ? ' + u.t, a: String(n * u.k) }
      : { q: (n * u.k) + ' ' + u.t + ' = ? ' + u.f, a: String(n) };
  },
  angleSum: function (lv) {
    if (lv === 3) {
      if (Math.random() < 0.5) {
        var base = ri(20, 80);
        return { q: '等腰三角形的一个底角是 ' + base + '°，顶角是多少度？', a: String(180 - 2 * base) };
      }
      var c = ri(10, 50) * 2;
      return { q: '三角形中有两个角相等，第三个角是 ' + c + '°，每个相等的角是多少度？', a: String((180 - c) / 2) };
    }
    if (lv === 2) {
      if (Math.random() < 0.5) {
        var a2 = ri(20, 70);
        return { q: '直角三角形的一个锐角是 ' + a2 + '°，另一个锐角是多少度？', a: String(90 - a2) };
      }
      var b2 = ri(30, 80);
      return { q: '三角形中，∠1 = ' + b2 + '°，∠2 = ' + b2 + '°，∠3 是多少度？', a: String(180 - 2 * b2) };
    }
    var a3 = ri(25, 95), b3 = ri(25, 155 - a3);
    return { q: '三角形中，∠1 = ' + a3 + '°，∠2 = ' + b3 + '°，∠3 是多少度？', a: String(180 - a3 - b3) };
  },
  laws: function (lv) {
    if (lv === 3) {
      var t = pick([1, 2, 3]);
      if (t === 1) { var a = ri(11, 49); return { q: '用简便方法计算：99 × ' + a + ' = ?', a: String(99 * a) }; }
      if (t === 2) { var b = ri(11, 49); return { q: '用简便方法计算：102 × ' + b + ' = ?', a: String(102 * b) }; }
      var c = ri(11, 39);
      return { q: '用简便方法计算：' + c + ' × 25 × 4 = ?', a: String(c * 100) };
    }
    if (lv === 2) {
      if (Math.random() < 0.5) {
        var x = ri(2, 9);
        return { q: '125 × 8 × ' + x + ' = ?', a: String(1000 * x) };
      }
      var a2 = ri(2, 9), b2 = ri(2, 9);
      return { q: '(' + a2 + ' + ' + b2 + ') × 25 = ?', a: String((a2 + b2) * 25) };
    }
    var t5 = pick([1, 2, 3]);
    if (t5 === 1) {
      var x3 = ri(11, 89);
      return { q: '根据加法交换律：' + x3 + ' + ' + (100 - x3) + ' = ' + (100 - x3) + ' + ○，○ = ?', a: String(x3) };
    }
    if (t5 === 2) {
      var b4 = ri(3, 9), n4 = ri(2, 4), a4 = b4 * ri(2, 12);
      return { q: '根据商不变性质：' + a4 + ' ÷ ' + b4 + ' = (' + a4 + ' × ' + n4 + ') ÷ ○，○ = ?', a: String(b4 * n4) };
    }
    var y3 = ri(2, 9);
    return { q: '25 × 4 × ' + y3 + ' = ?', a: String(100 * y3) };
  },
  relations: function (lv) {
    if (lv === 3) {
      var t = pick([1, 2, 3]);
      if (t === 1) {
        var price = ri(3, 9), n = ri(3, 9), pay = pick([20, 50, 100]);
        var cost = price * n;
        if (cost >= pay) pay = cost + ri(2, 20);
        return { q: '每支笔 ' + price + ' 元，买 ' + n + ' 支，付了 ' + pay + ' 元，应找回多少元？', a: String(pay - cost) };
      }
      if (t === 2) {
        var v1 = ri(3, 9) * 10, v2 = ri(3, 9) * 10, tt = ri(2, 5);
        return { q: '甲每小时行 ' + v1 + ' 千米，乙每小时行 ' + v2 + ' 千米，两人同时从两地相向而行，' + tt + ' 小时后相遇，两地相距多少千米？', a: String((v1 + v2) * tt) };
      }
      var eff = ri(3, 9) * 10, days = ri(2, 8);
      return { q: '一台机器每小时加工 ' + eff + ' 个零件，工作 ' + days + ' 小时，一共加工多少个零件？', a: String(eff * days) };
    }
    if (lv === 2) {
      var t2 = pick([1, 2, 3]);
      if (t2 === 1) {
        var p2 = ri(2, 9), n2 = ri(3, 9);
        return { q: '买 ' + n2 + ' 本同样的本子一共用了 ' + (p2 * n2) + ' 元，每本多少元？', a: String(p2) };
      }
      if (t2 === 2) {
        var v = ri(4, 9) * 10, t3 = ri(2, 6);
        return { q: '汽车 ' + t3 + ' 小时行了 ' + (v * t3) + ' 千米，平均每小时行多少千米？', a: String(v) };
      }
      var eff2 = ri(2, 9) * 10, h = ri(2, 8);
      return { q: '加工 ' + (eff2 * h) + ' 个零件用了 ' + h + ' 小时，平均每小时加工多少个？', a: String(eff2) };
    }
    var t4 = pick([1, 2, 3, 4]);
    if (t4 === 1) { var p3 = ri(2, 9), n3 = ri(2, 9); return { q: '每盒 ' + p3 + ' 元，买 ' + n3 + ' 盒一共多少元？', a: String(p3 * n3) }; }
    if (t4 === 2) { var v3 = ri(3, 9) * 10, t5b = ri(2, 6); return { q: '每小时行 ' + v3 + ' 千米，' + t5b + ' 小时行多少千米？', a: String(v3 * t5b) }; }
    if (t4 === 3) {
      var one = ri(2, 9), bei = ri(2, 9);
      return { q: '白兔有 ' + one + ' 只，黑兔的只数是白兔的 ' + bei + ' 倍，黑兔有多少只？', a: String(one * bei) };
    }
    var each = ri(2, 9), groups = ri(2, 9);
    return { q: '每份 ' + each + ' 个，' + groups + ' 份一共多少个？', a: String(each * groups) };
  },
  volumeUnit: function (lv) {
    if (lv === 3) {
      var t = pick([1, 2, 3]);
      if (t === 1) { var n = ri(1, 9); return { q: '一个水箱的容积是 ' + n + ' 立方米，合多少升？', a: String(n * 1000) }; }
      if (t === 2) { var m = ri(1, 9); return { q: m + ' 升 = ? 立方分米', a: String(m) }; }
      var l = ri(1, 5), ml = ri(1, 99);
      return { q: l + ' 升 ' + ml + ' 毫升 = ? 毫升', a: String(l * 1000 + ml) };
    }
    if (lv === 2) {
      var t2 = pick([1, 2, 3]);
      if (t2 === 1) { var l2 = ri(2, 9); return { q: l2 + ' 升 = ? 毫升', a: String(l2 * 1000) }; }
      if (t2 === 2) { var d2 = ri(2, 9); return { q: (d2 * 1000) + ' 立方厘米 = ? 立方分米', a: String(d2) }; }
      var m2 = ri(2, 5);
      return { q: m2 + ' 立方米 = ? 立方分米', a: String(m2 * 1000) };
    }
    if (Math.random() < 0.5) {
      var a = ri(2, 9);
      return { q: a + ' 立方分米 = ? 立方厘米', a: String(a * 1000) };
    }
    var b = ri(2, 9);
    return { q: (b * 1000) + ' 毫升 = ? 升', a: String(b) };
  },
  sumDiff: function (lv) {
    if (lv === 3) {
      var k = ri(2, 9), n = ri(2, 5);
      var big = k * n, diff = big - k;
      if (Math.random() < 0.5) return { q: '两个数的差是 ' + diff + '，大数是小数的 ' + n + ' 倍，小数是多少？', a: String(k) };
      return { q: '两个数的差是 ' + diff + '，大数是小数的 ' + n + ' 倍，大数是多少？', a: String(big) };
    }
    if (lv === 2) {
      var k2 = ri(2, 9), n2 = ri(2, 5);
      var big2 = k2 * n2, sum2 = k2 + big2;
      if (Math.random() < 0.5) return { q: '两个数的和是 ' + sum2 + '，大数是小数的 ' + n2 + ' 倍，小数是多少？', a: String(k2) };
      return { q: '两个数的和是 ' + sum2 + '，大数是小数的 ' + n2 + ' 倍，大数是多少？', a: String(big2) };
    }
    var small = ri(3, 20), d = ri(2, 20);
    var big3 = small + d, sum3 = small + big3;
    if (Math.random() < 0.5) return { q: '两个数的和是 ' + sum3 + '，差是 ' + d + '，大数是多少？', a: String(big3) };
    return { q: '两个数的和是 ' + sum3 + '，差是 ' + d + '，小数是多少？', a: String(small) };
  },
  profitLoss: function (lv) {
    var n = ri(3, 12);
    if (lv === 3) {
      var p1 = ri(2, 6), p2 = p1 + ri(1, 3);
      var d1 = ri(2, 6), d2 = d1 + n * (p2 - p1);
      if (Math.random() < 0.5) return { q: '分苹果：每人分 ' + p1 + ' 个，少 ' + d1 + ' 个；每人分 ' + p2 + ' 个，少 ' + d2 + ' 个。一共有多少人？', a: String(n), method: '(大亏−小亏)÷(两次每人分的差) = (' + d2 + '−' + d1 + ')÷(' + p2 + '−' + p1 + ') = ' + n };
      return { q: '分苹果：每人分 ' + p1 + ' 个，少 ' + d1 + ' 个；每人分 ' + p2 + ' 个，少 ' + d2 + ' 个。一共有多少个苹果？', a: String(n * p1 - d1) };
    }
    if (lv === 2) {
      var a1 = ri(2, 5), a2 = a1 + ri(1, 3);
      var s2 = ri(2, 12), s1 = s2 + n * (a2 - a1);
      if (Math.random() < 0.5) return { q: '分铅笔：每人分 ' + a1 + ' 支，多 ' + s1 + ' 支；每人分 ' + a2 + ' 支，多 ' + s2 + ' 支。有多少人？', a: String(n), method: '(大盈−小盈)÷(两次每人分的差) = (' + s1 + '−' + s2 + ')÷(' + a2 + '−' + a1 + ') = ' + n };
      return { q: '分铅笔：每人分 ' + a1 + ' 支，多 ' + s1 + ' 支；每人分 ' + a2 + ' 支，多 ' + s2 + ' 支。一共有多少支铅笔？', a: String(n * a1 + s1) };
    }
    var b1 = ri(2, 6), b2 = b1 + ri(1, 3);
    var extra = n * (b2 - b1);
    var dh = ri(1, extra - 1);
    var surplus = extra - dh;
    if (Math.random() < 0.5) return { q: '分糖果：每人分 ' + b1 + ' 个，多 ' + surplus + ' 个；每人分 ' + b2 + ' 个，少 ' + dh + ' 个。有多少人？', a: String(n), method: '(盈+亏)÷(两次每人分的差) = (' + surplus + '+' + dh + ')÷(' + b2 + '−' + b1 + ') = ' + n };
    return { q: '分糖果：每人分 ' + b1 + ' 个，多 ' + surplus + ' 个；每人分 ' + b2 + ' 个，少 ' + dh + ' 个。一共有多少个糖果？', a: String(n * b1 + surplus) };
  },
  travel: function (lv) {
    if (lv === 3) {
      var still = ri(10, 30), cur = ri(2, 8);
      var down = still + cur, up = still - cur;
      var t = pick([1, 2, 3]);
      if (t === 1) return { q: '船在静水中的速度是每小时 ' + still + ' 千米，水流速度是每小时 ' + cur + ' 千米，顺水速度是多少？', a: String(down) };
      if (t === 2) return { q: '船在静水中的速度是每小时 ' + still + ' 千米，水流速度是每小时 ' + cur + ' 千米，逆水速度是多少？', a: String(up) };
      return { q: '一艘船顺水速度是每小时 ' + down + ' 千米，逆水速度是每小时 ' + up + ' 千米，水流速度是多少？', a: String(cur) };
    }
    if (lv === 2) {
      var v1 = ri(5, 12) * 10, v2 = ri(3, 4) * 10, tt = ri(2, 6);
      var dist = (v1 - v2) * tt;
      if (Math.random() < 0.5) return { q: '甲车每小时行 ' + v1 + ' 千米，乙车每小时行 ' + v2 + ' 千米。甲车在乙车后面 ' + dist + ' 千米处，同时同向出发，几小时后追上？', a: String(tt) };
      return { q: '甲车每小时行 ' + v1 + ' 千米，乙车每小时行 ' + v2 + ' 千米。甲车在乙车后面，同时同向出发，' + tt + ' 小时后追上，原来相距多少千米？', a: String(dist) };
    }
    var s1 = ri(3, 9) * 10, s2 = ri(3, 9) * 10, time = ri(2, 5);
    var road = (s1 + s2) * time;
    if (Math.random() < 0.5) return { q: '甲车每小时行 ' + s1 + ' 千米，乙车每小时行 ' + s2 + ' 千米，两车同时从两地相向而行，' + time + ' 小时后相遇，两地相距多少千米？', a: String(road) };
    return { q: '甲车每小时行 ' + s1 + ' 千米，乙车每小时行 ' + s2 + ' 千米，两车同时从相距 ' + road + ' 千米的两地相向而行，几小时后相遇？', a: String(time) };
  }
};

module.exports = { ri: ri, pick: pick, gcd: gcd, frac: frac, GENERATORS: GENERATORS };
