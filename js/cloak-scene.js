/* 《苍绿之眼》全章极简情境交互引擎
 *
 * 复用 window.kuthorxArticleState(article)，与 site.js 共用同一 localStorage 键，
 * 点击页底「重玩本页」自动重置所有门控与交互状态。
 */
(function () {
  'use strict';

  var article = document.querySelector('article[data-cloak-chapter]');
  if (!article) return;

  var reduceMotion = Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var store = typeof window.kuthorxArticleState === 'function'
    ? window.kuthorxArticleState(article, {})
    : { value: {}, save: function () {} };
  var state = store.value;

  function easeOutBounce(x) {
    var n1 = 7.5625;
    var d1 = 2.75;
    if (x < 1 / d1) return n1 * x * x;
    if (x < 2 / d1) return n1 * (x -= 1.5 / d1) * x + 0.75;
    if (x < 2.5 / d1) return n1 * (x -= 2.25 / d1) * x + 0.9375;
    return n1 * (x -= 2.625 / d1) * x + 0.984375;
  }

  function easeInOutBounce(x) {
    return x < 0.5
      ? (1 - easeOutBounce(1 - 2 * x)) / 2
      : (1 + easeOutBounce(2 * x - 1)) / 2;
  }

  function revealElement(el, animate) {
    if (!el || !el.hidden) return;
    if (!animate || reduceMotion) {
      el.hidden = false;
      el.classList.remove('is-entering');
      return;
    }
    el.classList.add('is-entering');
    el.hidden = false;
    window.requestAnimationFrame(function () {
      window.requestAnimationFrame(function () {
        el.classList.remove('is-entering');
      });
    });
  }

  function revealGate(name, animate) {
    if (!name) return;
    var gates = article.querySelectorAll('[data-cloak-gate="' + name + '"]');
    Array.prototype.forEach.call(gates, function (gate) {
      revealElement(gate, animate);
    });
  }

  function sizeCanvas(canvas, defaultH) {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var rect = canvas.getBoundingClientRect();
    var w = Math.max(260, Math.round(rect.width || 620));
    var h = Math.round(rect.height || defaultH || 156);
    if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
      canvas.width = w * dpr;
      canvas.height = h * dpr;
    }
    var ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx: ctx, w: w, h: h };
  }

  function observeVisible(el, callback) {
    if (typeof window.ResizeObserver === 'function') {
      new window.ResizeObserver(function (entries) {
        for (var i = 0; i < entries.length; i += 1) {
          if (entries[i].contentRect && entries[i].contentRect.width > 0) {
            callback();
            return;
          }
        }
      }).observe(el);
    }
    if (typeof MutationObserver === 'function') {
      var node = el.parentElement;
      while (node && node !== article) {
        if (node.hasAttribute(':show-if') || node.hasAttribute('data-cloak-gate')) {
          (function (target) {
            new MutationObserver(function () {
              if (!target.hidden) window.requestAnimationFrame(callback);
            }).observe(target, { attributes: true, attributeFilter: ['hidden'] });
          })(node);
        }
        node = node.parentElement;
      }
    }
  }

  function createLoop(el, canvas, drawFn) {
    var rafId = null;
    var inView = true;

    function tick(now) {
      if (!inView || document.hidden) {
        rafId = null;
        return;
      }
      var rect = canvas.getBoundingClientRect();
      if (rect.width === 0) {
        rafId = null;
        return;
      }
      var keep = drawFn(now);
      if (keep !== false && !reduceMotion) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    }

    function ensure() {
      if (!rafId && inView && !document.hidden) {
        rafId = window.requestAnimationFrame(tick);
      }
    }

    if (typeof window.IntersectionObserver === 'function') {
      new window.IntersectionObserver(function (entries) {
        inView = Boolean(entries[0] && entries[0].isIntersecting);
        if (inView) ensure();
      }, { threshold: 0.05 }).observe(el);
    }
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden) ensure();
    });
    window.addEventListener('resize', ensure);
    observeVisible(el, ensure);
    ensure();
    return { wake: ensure };
  }

  /* ---------- 1. 单按钮动作门控（data-cloak-action） ---------- */
  function initActions() {
    var nodes = article.querySelectorAll('[data-cloak-action]');
    Array.prototype.forEach.call(nodes, function (el) {
      var id = el.getAttribute('data-cloak-action');
      var key = 'cloak_act_' + id;
      var gate = el.getAttribute('data-gate') || id;
      var doneLabel = el.getAttribute('data-done-label') || '已完成';
      var effect = el.getAttribute('data-effect') || '';
      var btn = el.querySelector('[data-cloak-btn]');
      if (!btn) return;

      var applyDone = function (animate) {
        btn.disabled = true;
        btn.textContent = doneLabel;
        if (animate && effect === 'tremor' && !reduceMotion) {
          article.classList.remove('is-cloak-tremor');
          void article.offsetWidth;
          article.classList.add('is-cloak-tremor');
          window.setTimeout(function () {
            article.classList.remove('is-cloak-tremor');
          }, 560);
        }
        revealGate(gate, animate);
      };

      if (state[key]) applyDone(false);

      btn.addEventListener('click', function () {
        if (state[key]) return;
        state[key] = true;
        store.save();
        applyDone(true);
      });
    });
  }

  /* ---------- 2. 进度锁门控（data-cloak-progress） ---------- */
  function initProgress() {
    var nodes = article.querySelectorAll('[data-cloak-progress]');
    Array.prototype.forEach.call(nodes, function (el) {
      var id = el.getAttribute('data-cloak-progress');
      var key = 'cloak_prog_' + id;
      var gate = el.getAttribute('data-gate') || id;
      var doneLabel = el.getAttribute('data-done-label') || '已存入';
      var btn = el.querySelector('[data-cloak-btn]');
      var fill = el.querySelector('[data-cloak-fill]');
      var pct = el.querySelector('[data-cloak-pct]');
      if (!btn) return;

      var applyDone = function (animate) {
        if (fill) fill.style.width = '100%';
        if (pct) pct.textContent = '100%';
        btn.disabled = true;
        btn.textContent = doneLabel;
        revealGate(gate, animate);
      };

      if (state[key]) applyDone(false);

      btn.addEventListener('click', function () {
        if (state[key]) return;
        state[key] = true;
        store.save();
        applyDone(true);
      });
    });
  }

  /* ---------- 3. 阶梯计数动作（data-cloak-steps：0x01 呼吸 / 0x02 听见） ---------- */
  function initSteps() {
    var nodes = article.querySelectorAll('[data-cloak-steps]');
    Array.prototype.forEach.call(nodes, function (el) {
      var id = el.getAttribute('data-cloak-steps');
      var key = 'cloak_step_' + id;
      var gate = el.getAttribute('data-gate') || id;
      var labels = (el.getAttribute('data-labels') || '').split('|').filter(Boolean);
      var total = Math.max(1, labels.length - 1);
      var doneLabel = el.getAttribute('data-done-label') || '已完成';
      var btn = el.querySelector('[data-cloak-btn]');
      var readout = el.querySelector('[data-cloak-readout]');
      var canvas = el.querySelector('[data-cloak-canvas]');
      var kind = canvas ? canvas.getAttribute('data-cloak-canvas') : '';
      if (!btn) return;

      var cur = Math.min(total, Math.max(0, Number(state[key]) || 0));
      var lastTapTs = performance.now();

      function syncUi(animate) {
        if (readout && labels[cur]) readout.textContent = labels[cur];
        if (cur >= total) {
          btn.disabled = true;
          btn.textContent = doneLabel;
          revealGate(gate, animate);
        }
      }

      syncUi(false);

      var loop = null;
      if (canvas) {
        loop = createLoop(el, canvas, function (now) {
          var s = sizeCanvas(canvas, 132);
          var ctx = s.ctx;
          var w = s.w;
          var h = s.h;
          ctx.fillStyle = '#040705';
          ctx.fillRect(0, 0, w, h);

          if (kind === 'pulse') {
            var t = now * 0.0016;
            var cx = w * 0.5;
            var cy = h * 0.5;
            var pulse = 0.5 + 0.5 * Math.sin(t * (1.2 + cur * 0.45));
            var rings = Math.max(1, cur + 1);
            for (var r = 0; r < rings; r += 1) {
              var rad = 14 + r * 18 + pulse * 10;
              ctx.strokeStyle = 'rgba(159, 240, 192, ' + (0.55 - r * 0.12).toFixed(3) + ')';
              ctx.lineWidth = 1.2;
              ctx.beginPath();
              ctx.arc(cx, cy, rad, 0, Math.PI * 2);
              ctx.stroke();
            }
            var dotCount = cur === 0 ? 1 : (cur === 1 ? 18 : (cur === 2 ? 72 : 160));
            for (var d = 0; d < dotCount; d += 1) {
              var ang = d * 2.39996;
              var dist = 8 + Math.sqrt(d) * 7.5;
              var px = cx + Math.cos(ang + t * 0.06) * Math.min(dist, w * 0.44);
              var py = cy + Math.sin(ang + t * 0.06) * Math.min(dist * 0.45, h * 0.42);
              ctx.fillStyle = d === 0 ? '#9ff0c0' : 'rgba(159, 240, 192, 0.45)';
              ctx.fillRect(px, py, d === 0 ? 3 : 1.5, d === 0 ? 3 : 1.5);
            }
          } else if (kind === 'waves') {
            var wt = now * 0.0024;
            var mid = h * 0.5;
            var waveSpecs = [
              { freq: 0.022, amp: 18, speed: 1.0, color: '#9ff0c0' },
              { freq: 0.036, amp: 14, speed: -1.4, color: '#6fd8a0' },
              { freq: 0.052, amp: 11, speed: 1.9, color: '#d9b97e' },
              { freq: 0.071, amp: 16, speed: -2.2, color: '#9ff0c0' }
            ];
            var activeCount = cur + 1;
            var slip = cur >= 3 ? Math.min(1, (now - lastTapTs) / 900) : 0;
            for (var wi = 0; wi < activeCount && wi < waveSpecs.length; wi += 1) {
              var spec = waveSpecs[wi];
              var alpha = (wi === 0 && cur >= 3) ? Math.max(0.08, 0.85 * (1 - slip)) : 0.82;
              var xShift = (wi === 0 && cur >= 3) ? slip * w * 0.55 : 0;
              ctx.save();
              ctx.globalAlpha = alpha;
              ctx.strokeStyle = spec.color;
              ctx.lineWidth = 1.4;
              ctx.beginPath();
              for (var x = 0; x < w; x += 2) {
                var y = mid + Math.sin((x + xShift) * spec.freq + wt * spec.speed) * spec.amp;
                if (x === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
              }
              ctx.stroke();
              ctx.restore();
            }
          }
          return true;
        });
      }

      btn.addEventListener('click', function () {
        if (cur >= total) return;
        cur += 1;
        lastTapTs = performance.now();
        state[key] = cur;
        store.save();
        syncUi(true);
        if (loop) loop.wake();
      });
    });
  }

  /* ---------- 4. 情境画布动作（data-cloak-scene） ---------- */
  function initScenes() {
    var nodes = article.querySelectorAll('[data-cloak-scene]');
    Array.prototype.forEach.call(nodes, function (el) {
      var kind = el.getAttribute('data-cloak-scene');
      var id = el.getAttribute('data-scene-id') || kind;
      var key = 'cloak_scene_' + id;
      var gate = el.getAttribute('data-gate') || id;
      var doneLabel = el.getAttribute('data-done-label') || '已完成';
      var btn = el.querySelector('[data-cloak-btn]');
      var canvas = el.querySelector('canvas');
      if (!canvas) return;

      var done = Boolean(state[key]);
      var animStart = done ? -10000 : null;
      var triggeredAt = done ? -10000 : null;

      function applyDone(animate) {
        done = true;
        if (btn) {
          btn.disabled = true;
          btn.textContent = doneLabel;
        }
        revealGate(gate, animate);
      }

      if (done) applyDone(false);

      // 预生成固定随机数表，避免每帧闪烁错位
      var drops = [];
      for (var i = 0; i < 42; i += 1) {
        drops.push({
          x: (Math.sin(i * 19.31) * 0.5 + 0.5),
          y: (Math.cos(i * 41.73) * 0.5 + 0.5),
          speed: 0.25 + (i % 7) * 0.07,
          len: 10 + (i % 5) * 4
        });
      }
      var bubbles = [];
      for (var b = 0; b < 56; b += 1) {
        bubbles.push({
          angle: -Math.PI * 0.5 + (Math.sin(b * 13.7) * 0.72),
          speed: 90 + (b % 9) * 28,
          r: 1.8 + (b % 4) * 1.1,
          delay: (b % 10) * 0.03
        });
      }

      var loop = createLoop(el, canvas, function (now) {
        var s = sizeCanvas(canvas, 160);
        var ctx = s.ctx;
        var w = s.w;
        var h = s.h;

        if (kind === 'ripple') {
          var clearProg = triggeredAt === null ? 0 : (triggeredAt < 0 ? 1 : Math.min(1, (now - triggeredAt) / 900));
          ctx.fillStyle = '#040705';
          ctx.fillRect(0, 0, w, h);

          // 涟漪
          var t = now * 0.001;
          for (var ri = 0; ri < 6; ri += 1) {
            var phase = (t * 0.45 + ri * 0.17) % 1;
            var rx = ((Math.sin(ri * 37.1) * 0.38) + 0.5) * w;
            var ry = ((Math.cos(ri * 23.9) * 0.35) + 0.5) * h;
            ctx.strokeStyle = 'rgba(111, 158, 131, ' + ((1 - phase) * 0.32).toFixed(3) + ')';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.ellipse(rx, ry, phase * 42, phase * 16, 0, 0, Math.PI * 2);
            ctx.stroke();
          }

          // 水面下的 \x1e
          ctx.save();
          ctx.font = '700 34px monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          var blurAlpha = 0.22 + clearProg * 0.78;
          ctx.fillStyle = 'rgba(159, 240, 192, ' + blurAlpha.toFixed(3) + ')';
          if (clearProg < 1) {
            var jitter = (1 - clearProg) * 3.5;
            ctx.fillText('\\x1e', w * 0.5 + Math.sin(now * 0.012) * jitter, h * 0.5);
          } else {
            ctx.fillText('\\x1e', w * 0.5, h * 0.5);
          }
          ctx.restore();

          if (clearProg < 1) {
            ctx.fillStyle = 'rgba(4, 7, 5, ' + ((1 - clearProg) * 0.58).toFixed(3) + ')';
            ctx.fillRect(0, 0, w, h);
          }
          return true;
        }

        if (kind === 'boomerang') {
          ctx.fillStyle = '#070405';
          ctx.fillRect(0, 0, w, h);
          var seaY = h - 34;

          // 暗红雨
          var rt = now * 0.001;
          ctx.strokeStyle = 'rgba(196, 74, 62, 0.32)';
          ctx.lineWidth = 1;
          for (var di = 0; di < drops.length; di += 1) {
            var dr = drops[di];
            var dx = dr.x * w;
            var dy = ((dr.y + rt * dr.speed) % 1) * seaY;
            ctx.beginPath();
            ctx.moveTo(dx, dy);
            ctx.lineTo(dx - 2, dy + dr.len);
            ctx.stroke();
          }

          // 红海
          ctx.fillStyle = 'rgba(116, 26, 24, 0.55)';
          ctx.fillRect(0, seaY, w, h - seaY);
          ctx.strokeStyle = 'rgba(214, 86, 74, 0.65)';
          ctx.beginPath();
          ctx.moveTo(0, seaY + 0.5);
          ctx.lineTo(w, seaY + 0.5);
          ctx.stroke();

          var startX = 34;
          var farX = w - 42;
          var prog = 0;
          if (triggeredAt !== null) {
            prog = triggeredAt < 0 ? 1 : Math.min(1, (now - triggeredAt) / 1600);
          }
          if (prog > 0) {
            var outT = Math.min(1, prog / 0.45);
            var backT = prog > 0.55 ? Math.min(1, (prog - 0.55) / 0.45) : 0;
            var curX = prog <= 0.45
              ? startX + (farX - startX) * (1 - Math.pow(1 - outT, 2))
              : (prog < 0.55 ? farX : farX - (farX - startX) * easeInOutBounce(backT));
            var curY = prog <= 0.45
              ? seaY - 10 - Math.sin(outT * Math.PI) * (seaY - 36)
              : (prog < 0.55 ? seaY - 8 : seaY - 10 - Math.sin(backT * Math.PI) * (seaY - 52));

            ctx.strokeStyle = 'rgba(214, 108, 96, 0.45)';
            ctx.setLineDash([4, 4]);
            ctx.beginPath();
            ctx.moveTo(startX, seaY - 10);
            ctx.quadraticCurveTo(w * 0.5, 22, farX, seaY - 8);
            ctx.stroke();
            ctx.setLineDash([]);

            ctx.fillStyle = '#e8c4be';
            ctx.fillRect(curX - 7, curY - 2, 14, 4);
          } else {
            ctx.fillStyle = '#e8c4be';
            ctx.fillRect(startX - 7, seaY - 12, 14, 4);
          }
          return true;
        }

        if (kind === 'noise') {
          ctx.fillStyle = '#040705';
          ctx.fillRect(0, 0, w, h);
          var midY = h * 0.5;
          if (!done) {
            ctx.strokeStyle = '#9ff0c0';
            ctx.lineWidth = 1.1;
            ctx.beginPath();
            for (var nx = 0; nx < w; nx += 2) {
              var nVal = (Math.sin(nx * 1.7 + now * 0.09) + Math.cos(nx * 3.1 - now * 0.13) + (Math.random() - 0.5) * 2.2) * 24;
              if (nx === 0) ctx.moveTo(nx, midY + nVal);
              else ctx.lineTo(nx, midY + nVal);
            }
            ctx.stroke();
            return true;
          }
          ctx.strokeStyle = 'rgba(159, 240, 192, 0.55)';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(0, midY + 0.5);
          ctx.lineTo(w, midY + 0.5);
          ctx.stroke();
          return false;
        }

        if (kind === 'cola') {
          ctx.fillStyle = '#040705';
          ctx.fillRect(0, 0, w, h);
          var canX = w * 0.5;
          var canY = h - 18;
          ctx.strokeStyle = '#6fbf93';
          ctx.lineWidth = 1.2;
          ctx.strokeRect(canX - 18, canY - 34, 36, 34);
          if (triggeredAt !== null) {
            var elapsed = triggeredAt < 0 ? 1.1 : (now - triggeredAt) / 1000;
            for (var bi = 0; bi < bubbles.length; bi += 1) {
              var bub = bubbles[bi];
              var bt = Math.max(0, elapsed - bub.delay);
              var bx = canX + Math.cos(bub.angle) * bub.speed * bt;
              var by = (canY - 34) + Math.sin(bub.angle) * bub.speed * bt + 68 * bt * bt;
              var ba = Math.max(0, 1 - bt * 0.65);
              if (ba > 0.02 && by < h) {
                ctx.fillStyle = 'rgba(159, 240, 192, ' + ba.toFixed(3) + ')';
                ctx.beginPath();
                ctx.arc(bx, by, bub.r, 0, Math.PI * 2);
                ctx.fill();
              }
            }
            return elapsed < 2.2;
          }
          return false;
        }

        if (kind === 'hum') {
          ctx.fillStyle = '#040705';
          ctx.fillRect(0, 0, w, h);
          var ht = now * 0.0022;
          var hMid = h * 0.5;
          // 无论音量是否归零，低频声波纹丝不动继续脉动
          ctx.strokeStyle = '#9ff0c0';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          for (var hx = 0; hx < w; hx += 2) {
            var hy = hMid + Math.sin(hx * 0.018 + ht) * 20 + Math.sin(hx * 0.007 - ht * 0.5) * 8;
            if (hx === 0) ctx.moveTo(hx, hy);
            else ctx.lineTo(hx, hy);
          }
          ctx.stroke();

          // 极简音量刻度条（点后归 0）
          var volRatio = done ? 0 : 0.72;
          ctx.fillStyle = '#14221b';
          ctx.fillRect(14, h - 18, 84, 5);
          if (volRatio > 0) {
            ctx.fillStyle = '#6fbf93';
            ctx.fillRect(14, h - 18, 84 * volRatio, 5);
          }
          return true;
        }

        if (kind === 'rainstop') {
          var stopProg = triggeredAt === null ? 0 : (triggeredAt < 0 ? 1 : Math.min(1, (now - triggeredAt) / 1400));
          ctx.fillStyle = '#060706';
          ctx.fillRect(0, 0, w, h);

          if (stopProg > 0) {
            var glow = ctx.createLinearGradient(0, 0, 0, h);
            glow.addColorStop(0, 'rgba(159, 240, 192, ' + (0.14 * stopProg).toFixed(3) + ')');
            glow.addColorStop(1, 'rgba(4, 7, 5, 0)');
            ctx.fillStyle = glow;
            ctx.fillRect(0, 0, w, h);
          }

          var rainAlpha = Math.max(0, 0.52 * (1 - stopProg));
          if (rainAlpha > 0.01) {
            var rTime = now * 0.001 * (1 - stopProg * 0.85);
            ctx.strokeStyle = 'rgba(208, 76, 66, ' + rainAlpha.toFixed(3) + ')';
            ctx.lineWidth = 1.1;
            for (var rj = 0; rj < drops.length; rj += 1) {
              var dp = drops[rj];
              var rx2 = dp.x * w;
              var ry2 = ((dp.y + rTime * dp.speed * 1.4) % 1) * h;
              ctx.beginPath();
              ctx.moveTo(rx2, ry2);
              ctx.lineTo(rx2 - 2, ry2 + dp.len);
              ctx.stroke();
            }
          }

          // 极简窗框线
          ctx.strokeStyle = 'rgba(111, 158, 131, 0.35)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(w * 0.5, 0);
          ctx.lineTo(w * 0.5, h);
          ctx.moveTo(0, h * 0.5);
          ctx.lineTo(w, h * 0.5);
          ctx.stroke();
          return stopProg < 1;
        }

        return false;
      });

      if (btn) {
        btn.addEventListener('click', function () {
          if (done) return;
          state[key] = true;
          store.save();
          triggeredAt = performance.now();
          animStart = triggeredAt;
          if (kind === 'boomerang' && !reduceMotion) {
            btn.disabled = true;
            loop.wake();
            window.setTimeout(function () {
              applyDone(true);
            }, 1550);
            return;
          }
          if (kind === 'ripple' && !reduceMotion) {
            btn.disabled = true;
            loop.wake();
            window.setTimeout(function () {
              applyDone(true);
            }, 820);
            return;
          }
          if (kind === 'rainstop' && !reduceMotion) {
            btn.disabled = true;
            loop.wake();
            window.setTimeout(function () {
              applyDone(true);
            }, 1100);
            return;
          }
          applyDone(true);
          loop.wake();
        });
      }
    });
  }

  /* ---------- 5. 纯自动演出画布（data-cloak-auto：0xA1_2 打印机 / 0xA1_5 世界线表盘） ---------- */
  function initAutoVisuals() {
    var nodes = article.querySelectorAll('[data-cloak-auto]');
    Array.prototype.forEach.call(nodes, function (el) {
      var kind = el.getAttribute('data-cloak-auto');
      var watchKey = el.getAttribute('data-watch-state') || '';
      var canvas = el.querySelector('canvas');
      if (!canvas) return;

      var startTs = null;
      var solvedAt = null;

      function isWatchedSolved() {
        if (!watchKey) return false;
        var feedback = article.querySelector('[\\:show-if="' + watchKey + '"]');
        return Boolean((feedback && !feedback.hidden) || state[watchKey]);
      }

      var loop = createLoop(el, canvas, function (now) {
        var s = sizeCanvas(canvas, 148);
        var ctx = s.ctx;
        var w = s.w;
        var h = s.h;
        ctx.fillStyle = '#040705';
        ctx.fillRect(0, 0, w, h);

        if (kind === 'printer') {
          if (startTs === null) startTs = now;
          var cycle = 5200;
          var p = reduceMotion ? 0.85 : ((now - startTs) % cycle) / cycle;
          var build = p < 0.72 ? easeInOutBounce(p / 0.72) : (p < 0.9 ? 1 : 1 - (p - 0.9) / 0.1);
          var baseY = h - 22;
          var boxH = 74;
          var boxW = Math.min(116, w * 0.24);
          var gap = Math.min(46, w * 0.08);
          var leftX = w * 0.5 - gap * 0.5 - boxW;
          var rightX = w * 0.5 + gap * 0.5;
          var curH = boxH * build;

          // 打印平台
          ctx.strokeStyle = '#2c4637';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(leftX - 24, baseY + 0.5);
          ctx.lineTo(rightX + boxW + 24, baseY + 0.5);
          ctx.stroke();

          // 橙色 FDR + 灰色 CVR 逐层堆叠
          ctx.fillStyle = 'rgba(217, 139, 92, 0.22)';
          ctx.fillRect(leftX, baseY - curH, boxW, curH);
          ctx.strokeStyle = '#d98b5c';
          ctx.strokeRect(leftX, baseY - boxH, boxW, boxH);

          ctx.fillStyle = 'rgba(159, 240, 192, 0.16)';
          ctx.fillRect(rightX, baseY - curH, boxW, curH);
          ctx.strokeStyle = '#8aa396';
          ctx.strokeRect(rightX, baseY - boxH, boxW, boxH);

          // 扫描喷头横梁
          var scanY = baseY - curH;
          ctx.strokeStyle = 'rgba(159, 240, 192, 0.65)';
          ctx.beginPath();
          ctx.moveTo(leftX - 18, scanY);
          ctx.lineTo(rightX + boxW + 18, scanY);
          ctx.stroke();
          var nozzleX = leftX + (rightX + boxW - leftX) * (0.5 + 0.5 * Math.sin(now * 0.008));
          ctx.fillStyle = '#9ff0c0';
          ctx.fillRect(nozzleX - 4, scanY - 5, 8, 5);
          return !reduceMotion;
        }

        if (kind === 'gauge') {
          var solved = isWatchedSolved();
          if (solved && solvedAt === null) solvedAt = now;
          if (!solved) solvedAt = null;

          var cx = w * 0.5;
          var cy = h - 18;
          var r = Math.min(w * 0.36, h - 34);

          // 绿区（左半弧）与红区（右半弧）
          ctx.lineWidth = 6;
          ctx.strokeStyle = 'rgba(159, 240, 192, 0.55)';
          ctx.beginPath();
          ctx.arc(cx, cy, r, Math.PI, Math.PI * 1.48);
          ctx.stroke();

          ctx.strokeStyle = 'rgba(224, 91, 76, 0.65)';
          ctx.beginPath();
          ctx.arc(cx, cy, r, Math.PI * 1.52, Math.PI * 2);
          ctx.stroke();

          var angle;
          if (solved) {
            var sp = reduceMotion ? 1 : Math.min(1, (now - solvedAt) / 1100);
            var targetA = Math.PI * 1.24;
            var fromA = Math.PI * 1.82;
            angle = fromA + (targetA - fromA) * easeInOutBounce(sp);
          } else {
            var jitter = Math.sin(now * 0.009) * 0.11 + Math.sin(now * 0.023) * 0.04;
            angle = Math.PI * 1.78 + jitter;
          }

          ctx.strokeStyle = solved ? '#9ff0c0' : '#e05b4c';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(cx + Math.cos(angle) * (r - 10), cy + Math.sin(angle) * (r - 10));
          ctx.stroke();

          ctx.fillStyle = solved ? '#9ff0c0' : '#e05b4c';
          ctx.beginPath();
          ctx.arc(cx, cy, 4, 0, Math.PI * 2);
          ctx.fill();
          return !reduceMotion;
        }

        return false;
      });

      if (watchKey && typeof MutationObserver === 'function') {
        var target = article.querySelector('[\\:show-if="' + watchKey + '"]');
        if (target) {
          new MutationObserver(function () {
            loop.wake();
          }).observe(target, { attributes: true, attributeFilter: ['hidden'] });
        }
      }
    });
  }

  /* ---------- 6. 极简标签页卷宗（data-cloak-tabs：0xA4 / 0xA9） ---------- */
  function initTabs() {
    var nodes = article.querySelectorAll('[data-cloak-tabs]');
    Array.prototype.forEach.call(nodes, function (el) {
      var tabs = el.querySelectorAll('[role="tab"]');
      var panels = el.querySelectorAll('[role="tabpanel"]');
      function select(id) {
        Array.prototype.forEach.call(tabs, function (t) {
          var active = t.getAttribute('aria-controls') === id;
          t.setAttribute('aria-selected', String(active));
          t.classList.toggle('is-active', active);
        });
        Array.prototype.forEach.call(panels, function (p) {
          p.hidden = p.id !== id;
        });
      }
      Array.prototype.forEach.call(tabs, function (tab) {
        tab.addEventListener('click', function () {
          select(tab.getAttribute('aria-controls'));
        });
      });
    });
  }

  initActions();
  initProgress();
  initSteps();
  initScenes();
  initAutoVisuals();
  initTabs();
})();
