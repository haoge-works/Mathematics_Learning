// 公式图解组件：根据 spec.type 渲染不同可视化
// 支持：add/sub/tenframe/bar/coins/clock/array/share/slices/columns/balance/area/layers/fracgrid/ratio/circle/grid100/cylcone/meet
function seq(n) { var a = []; for (var i = 0; i < n; i++) a.push(i); return a; }
function gradStyle(n, d) { // 分数圆盘：n 份上色
  var seg = 360 / d, stops = [];
  for (var i = 0; i < d; i++) {
    stops.push((i < n ? '#ffd54f' : '#ffffff') + ' ' + (i * seg) + 'deg ' + ((i + 1) * seg) + 'deg');
  }
  return 'background:conic-gradient(' + stops.join(',') + ');';
}

Component({
  properties: {
    spec: { type: Object, value: null, observer: function () { this.prep(); } }
  },
  data: { d: null },
  lifetimes: {
    attached: function () { this.prep(); }
  },
  methods: {
    prep: function () {
      var s = this.data.spec;
      if (!s || !s.type) return;
      var d = { type: s.type };
      var i, r, c;
      switch (s.type) {
        case 'add':
          d.e = s.emoji; d.label = s.label || '个';
          d.g1 = seq(s.a); d.g2 = seq(s.b); d.a = s.a; d.b = s.b; d.sum = s.a + s.b;
          break;
        case 'sub':
          d.e = s.emoji; d.label = s.label || '个';
          d.items = [];
          for (i = 0; i < s.total; i++) d.items.push({ taken: i >= s.total - s.take });
          d.left = s.total - s.take; d.take = s.take; d.total = s.total;
          break;
        case 'tenframe':
          d.mode = s.mode;
          if (s.mode === 'make') {
            d.a = s.a; d.b = s.b;
            d.fillA = seq(s.a); d.extra = seq(s.b);
            d.moved = 10 - s.a; d.stay = s.b - (10 - s.a);
            d.stayArr = seq(d.stay); d.movedArr = seq(d.moved);
          } else {
            d.m = s.m; d.dd = s.d;
            d.frame = [];
            for (i = 0; i < 10; i++) d.frame.push({ taken: i < s.d });
            d.leftIn = 10 - s.d; d.loose = s.m - 10; d.looseArr = seq(d.loose);
          }
          break;
        case 'bar':
          d.rows = s.rows;
          break;
        case 'coins':
          d.coins = seq(s.jiao || 10);
          break;
        case 'clock': {
          var HH = s.h, MM = s.m || 0, SS = (s.s === undefined ? 30 : s.s);
          // CSS 中指针元素默认指向 3 点方向（水平向右），需减 90° 才能以 12 点为 0°
          d.hDeg = HH * 30 + MM * 0.5 - 90;
          d.mDeg = MM * 6 - 90;
          d.sDeg = SS * 6 - 90;
          d.cap = s.cap || (HH + ' 时 ' + MM + ' 分');
          d.nums = [];
          for (i = 1; i <= 12; i++) {
            var ang = i * 30 * Math.PI / 180;
            d.nums.push({
              n: i,
              x: Math.round(200 + 148 * Math.sin(ang)),
              y: Math.round(200 - 148 * Math.cos(ang))
            });
          }
          d.ticksH = [];
          for (i = 0; i < 12; i++) d.ticksH.push(i * 30);
          d.ticksM = [];
          for (i = 0; i < 60; i++) { if (i % 5 !== 0) d.ticksM.push(i * 6); }
          break;
        }
        case 'array':
          d.e = s.emoji; d.cols = s.cols; d.rows = s.rows; d.total = s.rows * s.cols;
          d.cells = seq(s.rows * s.cols);
          break;
        case 'share':
          d.e = s.emoji; d.groups = s.groups; d.each = Math.floor(s.total / s.groups);
          d.all = seq(s.total); d.buckets = [];
          for (i = 0; i < s.groups; i++) d.buckets.push(seq(d.each));
          break;
        case 'slices': {
          d.op = s.op || '+';
          // 分数条：每条平均分成 d 格，涂 n 格，格间有缝，数得清
          d.bars = [];
          // 分块扇形：半径分隔线 + 每份序号 + 按份涂色
          d.fracs = [];
          var sk, kn, kd, seg, cells, stops;
          for (i = 0; i < s.parts.length; i++) {
            kn = s.parts[i][0]; kd = s.parts[i][1];
            seg = []; stops = [];
            for (sk = 0; sk < kd; sk++) {
              var from = sk * 360 / kd, mid = (sk + 0.5) * 360 / kd, to = (sk + 1) * 360 / kd;
              stops.push((sk < kn ? '#ffd54f' : '#ffffff') + ' ' + Math.round(from) + 'deg ' + Math.round(to) + 'deg');
              seg.push({
                on: sk < kn,
                rot: Math.round(from) - 90, // CSS rotate 以 3 点方向为 0°，conic-gradient 以 12 点为 0°：需 −90（同钟表指针）
                mx: Math.round(120 + 62 * Math.sin(mid * Math.PI / 180)),
                my: Math.round(120 - 62 * Math.cos(mid * Math.PI / 180)),
                idx: sk + 1
              });
            }
            d.fracs.push({ n: kn, dd: kd, seg: seg, gs: 'background:conic-gradient(' + stops.join(',') + ');' });
            cells = [];
            for (sk = 0; sk < kd; sk++) cells.push(sk < kn);
            d.bars.push({ n: kn, dd: kd, cells: cells });
          }
          if (s.result) {
            var rn = Number(s.result.split('/')[0]), rd = Number(s.result.split('/')[1]);
            seg = []; stops = [];
            for (sk = 0; sk < rd; sk++) {
              var rfrom = sk * 360 / rd, rmid = (sk + 0.5) * 360 / rd, rto = (sk + 1) * 360 / rd;
              stops.push((sk < rn ? '#ffd54f' : '#ffffff') + ' ' + Math.round(rfrom) + 'deg ' + Math.round(rto) + 'deg');
              seg.push({
                on: sk < rn,
                rot: Math.round(rfrom) - 90, // −90 对齐 conic-gradient 基准（同钟表指针）
                mx: Math.round(120 + 62 * Math.sin(rmid * Math.PI / 180)),
                my: Math.round(120 - 62 * Math.cos(rmid * Math.PI / 180)),
                idx: sk + 1
              });
            }
            d.result = s.result;
            d.fracs.push({ n: rn, dd: rd, seg: seg, gs: 'background:conic-gradient(' + stops.join(',') + ');' });
            cells = [];
            for (sk = 0; sk < rd; sk++) cells.push(sk < rn);
            d.bars.push({ n: rn, dd: rd, cells: cells });
          }
          break;
        }
        case 'columns':
          d.rows = this.alignCols(s.a, s.b);
          break;
        case 'balance':
          d.left = s.left; d.right = s.right;
          break;
        case 'area': {
          var w = s.w, h = s.h;
          var sc = Math.min(22, Math.floor(220 / Math.max(w, h)));
          if (sc < 8) sc = 8;
          d.shape = s.shape; d.mode = s.mode || 'area';
          d.W = w * sc; d.H = h * sc; d.w = w; d.h = h;
          d.b = s.b || 0; d.up = s.up || 0;
          d.cells = null;
          if ((s.shape === 'rect' || s.shape === 'square') && w * h <= 96) d.cells = seq(w * h);
          break;
        }
        case 'layers':
          d.l = s.l; d.w = s.w; d.h = s.h;
          d.perLayer = s.l * s.w;
          d.layerCells = seq(s.l * s.w > 40 ? 40 : s.l * s.w);
          d.cols = s.l > 8 ? 8 : s.l;
          d.stack = seq(Math.min(s.h, 4));
          break;
        case 'fracgrid': {
          d.dd = s.d; d.b = s.b;
          d.cells = [];
          for (r = 0; r < s.b; r++) for (c = 0; c < s.d; c++) {
            var cls = r < s.a ? (c < s.c ? 'fg-both' : 'fg-r') : (c < s.c ? 'fg-c' : 'fg-n');
            d.cells.push({ cls: cls });
          }
          d.overlap = s.a * s.c; d.tot = s.b * s.d;
          d.lab1 = s.a + '/' + s.b; d.lab2 = s.c + '/' + s.d;
          break;
        }
        case 'ratio':
          d.pairs = [];
          for (i = 0; i < s.parts.length; i++) {
            d.pairs.push({ e: s.emojis[i], n: s.parts[i] });
          }
          d.groups = s.groups || 2;
          d.garr = seq(d.groups);
          break;
        case 'circle':
          d.size = 160; d.r = s.r;
          break;
        case 'grid100': {
          d.cells = [];
          for (i = 0; i < 100; i++) d.cells.push({ on: i < s.p });
          d.p = s.p;
          break;
        }
        case 'compare': {
          var ta = Math.floor(s.a / 10), oa = s.a % 10;
          var tb = Math.floor(s.b / 10), ob = s.b % 10;
          d.a = s.a; d.b = s.b;
          d.rodsA = seq(ta); d.dotsA = seq(oa);
          d.rodsB = seq(tb); d.dotsB = seq(ob);
          d.symbol = s.a > s.b ? '>' : (s.a < s.b ? '<' : '=');
          if (ta !== tb) {
            d.win = ta > tb ? 'a' : 'b';
            d.focus = '十位'; d.fa = ta; d.fb = tb;
          } else if (oa !== ob) {
            d.win = oa > ob ? 'a' : 'b';
            d.focus = '个位'; d.fa = oa; d.fb = ob;
          } else {
            d.win = 'eq'; d.focus = '';
          }
          d.note = d.win === 'eq'
            ? s.a + ' 和 ' + s.b + ' 一样大'
            : '先比' + d.focus + '：' + d.fa + ' ' + d.symbol + ' ' + d.fb + '，所以 ' + d.a + ' ' + d.symbol + ' ' + d.b;
          break;
        }
        case 'ruler': {
          d.cms = [];
          for (i = 0; i <= 100; i++) {
            d.cms.push({ i: i, dm: i % 10 === 0, seg: Math.floor(i / 10) % 2 === 1 });
          }
          break;
        }
        case 'mixstep': {
          // 公交车上下客：从左往右依次算
          d.busStart = s.start;
          d.up = s.up; d.down = s.down;
          d.mid = s.start + s.up;
          d.end = s.start + s.up - s.down;
          d.expr = s.start + ' + ' + s.up + ' − ' + s.down;
          break;
        }
        case 'parenstep': {
          // 括号优先：a − (b − c)
          d.outer = s.a;
          d.pb = s.b; d.pc = s.c;
          d.pin = s.b - s.c;
          d.final = s.a - (s.b - s.c);
          break;
        }
        case 'perim': {
          // 周长：沿边一圈的长度
          var pl = s.l || 8, pw = s.w || 5;
          var psc = Math.min(24, Math.floor(200 / Math.max(pl, pw)));
          if (psc < 8) psc = 8;
          d.shape = s.shape || (pl === pw ? 'square' : 'rect');
          d.W = pl * psc;
          d.H = pw * psc;
          d.l = pl;
          d.w = pw;
          d.P = d.shape === 'square' ? pl * 4 : (pl + pw) * 2;
          d.expr = d.shape === 'square'
            ? pl + ' + ' + pl + ' + ' + pl + ' + ' + pl + ' = ' + d.P
            : pl + ' + ' + pw + ' + ' + pl + ' + ' + pw + ' = ' + (2 * (pl + pw)) + '，也就是 (' + pl + ' + ' + pw + ') × 2 = ' + d.P;
          break;
        }
        case 'divstep': {
          // 长除法竖式分步：a ÷ b（b 为一位数）
          var dividend = s.a, divisor = s.b;
          var ddigs = String(dividend).split('').map(Number);
          var N = ddigs.length;
          var dnames = ['个', '十', '百', '千'];
          d.divisor = divisor;
          d.digits = [];
          for (i = 0; i < N; i++) d.digits.push({ ch: ddigs[i] });
          var qRow = [], drows = [], dsteps = [];
          for (i = 0; i < N; i++) qRow.push({ ch: '' });
          var cur = 0, started = false, finalRem = 0, rem = 0;
          for (i = 0; i < N; i++) {
            if (!started) {
              cur = cur * 10 + ddigs[i];
              if (cur < divisor) {
                dsteps.push('第 ' + (dsteps.length + 1) + ' 步 · ' + dnames[N - 1 - i] + '位的 ' + ddigs[i] + ' 比除数 ' + divisor + ' 小，不够除，和下一位合起来看');
                continue;
              }
              started = true;
            } else {
              cur = rem * 10 + ddigs[i]; // 落下一位：余数×10 + 新数字
            }
            var q = Math.floor(cur / divisor);
            var prod = q * divisor;
            rem = cur - prod;
            finalRem = rem;
            qRow[i] = { ch: String(q) };
            var stepTxt = '第 ' + (dsteps.length + 1) + ' 步 · ' + cur + ' ÷ ' + divisor + ' = ' + q + ' 余 ' + rem + '，商 ' + q + ' 写在' + dnames[N - 1 - i] + '位上';
            var cells = [];
            for (var j = 0; j < N; j++) cells.push({ ch: '' });
            var prodD = String(prod).split('');
            for (j = 0; j < prodD.length; j++) cells[i - prodD.length + 1 + j] = { ch: prodD[j] };
            drows.push({ cells: cells, type: 'prod' });
            var rcells = [];
            for (j = 0; j < N; j++) rcells.push({ ch: '' });
            if (rem > 0) {
              var remD = String(rem).split('');
              for (j = 0; j < remD.length; j++) rcells[i - remD.length + 1 + j] = { ch: remD[j] };
            }
            if (i < N - 1 && (rem > 0 || rem === 0)) {
              rcells[i + 1] = { ch: ddigs[i + 1], mark: 'down' };
              if (rem > 0) stepTxt += '；落下 ' + ddigs[i + 1] + '，与余数 ' + rem + ' 合成 ' + (rem * 10 + ddigs[i + 1]);
              else stepTxt += '；落下 ' + ddigs[i + 1] + ' 继续除';
              drows.push({ cells: rcells, type: 'rem' });
            } else if (i === N - 1) {
              if (rem > 0) {
                rcells[i] = { ch: String(rem) };
                drows.push({ cells: rcells, type: 'rem' });
                stepTxt += '；余数 ' + rem + ' 比除数 ' + divisor + ' 小 ✓';
              } else {
                stepTxt += '；正好除完，没有余数！';
              }
            }
            dsteps.push(stepTxt);
          }
          d.qRow = qRow;
          d.rows = drows;
          d.steps = dsteps;
          d.ans = dividend + ' ÷ ' + divisor + ' = ' + Math.floor(dividend / divisor) + (finalRem > 0 ? ' 余 ' + finalRem : '');
          break;
        }
        case 'vstep': {
          var vop = s.op || '+', VA = s.a, VB = s.b;
          var va10 = Math.floor(VA / 10), va1 = VA % 10, vb10 = Math.floor(VB / 10), vb1 = VB % 10;
          d.op = vop;
          d.steps = [];
          if (vop === '×') {
            // 多位数 × 一位数：逐位相乘 + 进位
            var digs = String(VA).split('').map(Number);
            var single = VB, len = digs.length;
            var names = ['个', '十', '百', '千'];
            d.head = [];
            for (i = 0; i < len; i++) d.head.push({ ch: names[len - 1 - i] });
            d.aRow = [];
            for (i = 0; i < len; i++) d.aRow.push({ ch: digs[i] });
            d.bRow = [];
            for (i = 0; i < len - 1; i++) d.bRow.push({ ch: '' });
            d.bRow.push({ ch: single });
            // 从个位起逐位算
            var carry = 0, resD = [], notes = [], carryInto = [];
            for (i = len - 1; i >= 0; i--) {
              var prod = digs[i] * single + carry;
              resD.unshift(prod % 10);
              carryInto.unshift(carry);
              notes.unshift('第 ' + (len - i) + ' 步 · ' + names[len - 1 - i] + '位：' + digs[i] + ' × ' + single + (carry ? ' + ' + carry + '（进上来的）' : '') + ' = ' + prod + (prod >= 10 ? '，写 ' + (prod % 10) + ' 向前一位进 ' + Math.floor(prod / 10) : '，写 ' + prod));
              carry = Math.floor(prod / 10);
            }
            if (carry > 0) resD.unshift(carry); // 最高位再进位
            d.carryRow = [];
            for (i = 0; i < len; i++) d.carryRow.push({ ch: carryInto[i] > 0 ? String(carryInto[i]) : '' });
            d.resRow = [];
            for (i = 0; i < resD.length; i++) d.resRow.push({ ch: resD[i] });
            while (d.resRow.length < len) d.resRow.unshift({ ch: '' });
            d.steps = notes;
            d.ans = VA + ' × ' + single + ' = ' + (VA * single);
            break;
          }
          d.op = vop;
          d.head = [{ ch: '百' }, { ch: '十' }, { ch: '个' }];
          d.steps = [];
          if (vop === '+') {
            var vu = va1 + vb1, vcarry = vu >= 10, vu1 = vu % 10, vt10 = va10 + vb10 + (vcarry ? 1 : 0);
            d.carry = [{ ch: '' }, { ch: vcarry ? '1' : '' }, { ch: '' }];
            d.aRow = [{ ch: '' }, { ch: va10 }, { ch: va1 }];
            d.bRow = [{ ch: '' }, { ch: vb10 }, { ch: vb1 }];
            d.res = [{ ch: vt10 >= 10 ? '1' : '' }, { ch: vt10 % 10 }, { ch: vu1 }];
            d.steps.push('第 1 步 · 个位：' + va1 + ' + ' + vb1 + ' = ' + vu + (vcarry ? '，满十了！写 ' + vu1 + ' 向十位进 1' : ''));
            d.steps.push('第 2 步 · 十位：' + va10 + ' + ' + vb10 + (vcarry ? ' + 1（进上来的）' : '') + ' = ' + vt10);
            d.ans = VA + ' + ' + VB + ' = ' + (VA + VB);
          } else {
            var vborrow = va1 < vb1, vea1 = vborrow ? va1 + 10 : va1, vea10 = vborrow ? va10 - 1 : va10;
            d.carry = [{ ch: '' }, { ch: vborrow ? String(vea10) : '' }, { ch: vborrow ? String(vea1) : '' }];
            d.aRow = [{ ch: '' }, { ch: va10 }, { ch: va1 }];
            d.bRow = [{ ch: '' }, { ch: vb10 }, { ch: vb1 }];
            d.res = [{ ch: '' }, { ch: vea10 - vb10 }, { ch: vea1 - vb1 }];
            if (vborrow) {
              d.steps.push('第 1 步 · 个位：' + va1 + ' − ' + vb1 + ' 不够减！向十位借 1 当 10 → ' + vea1 + ' − ' + vb1 + ' = ' + (vea1 - vb1));
              d.steps.push('第 2 步 · 十位：' + va10 + ' 被借走 1 剩 ' + vea10 + ' → ' + vea10 + ' − ' + vb10 + ' = ' + (vea10 - vb10));
            } else {
              d.steps.push('第 1 步 · 个位：' + va1 + ' − ' + vb1 + ' = ' + (va1 - vb1));
              d.steps.push('第 2 步 · 十位：' + va10 + ' − ' + vb10 + ' = ' + (va10 - vb10));
            }
            d.ans = VA + ' − ' + VB + ' = ' + (VA - VB);
          }
          break;
        }
        case 'cylcone':
          break;
        case 'meet':
          d.v1 = s.v1; d.v2 = s.v2;
          break;
      }
      this.setData({ d: d });
    },
    alignCols: function (a, b) {
      function split(x) {
        var pp = x.split('.');
        return { ip: pp[0], fp: pp[1] ? pp[1].split('') : [] };
      }
      var A = split(a), B = split(b);
      var maxI = Math.max(A.ip.length, B.ip.length);
      var maxF = Math.max(A.fp.length, B.fp.length);
      function cellsOf(p) {
        var cells = [];
        var pad = maxI - p.ip.length;
        for (var i = 0; i < pad; i++) cells.push({ ch: '', pt: false });
        for (i = 0; i < p.ip.length; i++) cells.push({ ch: p.ip[i], pt: false });
        cells.push({ ch: '.', pt: true });
        for (i = 0; i < maxF; i++) {
          cells.push({ ch: i < p.fp.length ? p.fp[i] : '', pt: false });
        }
        return cells;
      }
      return [cellsOf(A), cellsOf(B)];
    }
  }
});
