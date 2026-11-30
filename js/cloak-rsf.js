/* 苍绿之眼 · 外传《石头、剪刀、五》（0xA4_0）专属交互与 Meta ARG 引擎
 *
 * 所有状态均复用 window.kuthorxArticleState(article)，与 site.js 共存同一 localStorage 键，
 * 因此点击页底「重玩本页」会自动将全部机关清零复位。
 */
(function () {
  'use strict';

  var article = document.querySelector('article[data-cloak-chapter]');
  if (!article) return;

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var store = typeof window.kuthorxArticleState === 'function'
    ? window.kuthorxArticleState(article, {
        rsf_user_clears: 0,
        rsf_stuck_clicks: 0,
        rsf_paper_flips: 0,
        rsf_wave_zoom: false,
        rsf_wave_dots: false,
        rsf_stone_thrown: false
      })
    : { value: {}, save: function () {} };
  var state = store.value;

  var baseTitle = document.title;
  var titleTimer = null;

  function flashTitle(nextTitle, ms) {
    if (reduceMotion) return;
    if (titleTimer) window.clearTimeout(titleTimer);
    document.title = nextTitle;
    titleTimer = window.setTimeout(function () {
      document.title = baseTitle;
      titleTimer = null;
    }, ms || 220);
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
    var gates = article.querySelectorAll('[data-rsf-gate="' + name + '"]');
    Array.prototype.forEach.call(gates, function (gate) {
      revealElement(gate, animate);
    });
  }

  function observeVisible(el, callback) {
    if (typeof window.ResizeObserver === 'function') {
      var ro = new window.ResizeObserver(function (entries) {
        for (var i = 0; i < entries.length; i += 1) {
          if (entries[i].contentRect && entries[i].contentRect.width > 0) {
            callback();
            return;
          }
        }
      });
      ro.observe(el);
    }
    if (typeof MutationObserver === 'function') {
      var node = el.parentElement;
      while (node && node !== article) {
        if (node.hasAttribute(':show-if') || node.hasAttribute('data-rsf-gate')) {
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

  // DevTools 彩蛋：给习惯开控制台的 ARG 玩家留三条系统痕迹。
  try {
    if (window.console && typeof window.console.log === 'function') {
      window.console.log('%c[LOCAL-STARNET]%c 已旁路接入教学楼局部中继 · 目标终端 A-4597 / S-6459', 'color:#9ff0c0;font-weight:bold', 'color:#d3e6da');
      window.console.log('%c[SYS/RULE]%c 词法锁定生效: /石头[、,，\\s]*剪刀[、,，\\s]*布/ -> 五 (NO_PATCH_ID · NO_WRITE_ACCESS)', 'color:#d98b6c;font-weight:bold', 'color:#d3e6da');
      window.console.log('%c[A-4597/CACHE]%c 底层回收站归零记录可于终端核验。', 'color:#6f9e83;font-weight:bold', 'color:#d3e6da');
    }
  } catch (e) {
    // Ignore console restrictions.
  }

  /* ---------- 1. 后台回收站（与剧情推进及 K-0122 波形仪联动） ---------- */
  var onClearsChanged = [];

  function initTrashWidgets() {
    var widgets = article.querySelectorAll('[data-rsf-trash]');
    Array.prototype.forEach.call(widgets, function (el) {
      var mode = el.getAttribute('data-rsf-trash');
      var btn = el.querySelector('[data-rsf-trash-btn]');
      var log = el.querySelector('[data-rsf-log]');
      var items = el.querySelectorAll('.rsf-trash__item');
      if (!btn) return;

      if (mode === 'stuck') {
        var step1 = article.querySelector('[data-rsf-stuck-step="1"]');
        var step2 = article.querySelector('[data-rsf-stuck-step="2"]');

        var applyStuckState = function (animate) {
          var n = Number(state.rsf_stuck_clicks) || 0;
          if (n >= 1) revealElement(step1, animate && n === 1);
          if (n >= 2) revealElement(step2, animate && n === 2);
          if (n >= 3) revealGate('trash_stuck', animate && n === 3);

          if (n > 0 && log) {
            log.setAttribute('data-tone', 'warn');
            if (n === 1) {
              log.textContent = '已执行清空 1 次 · 0.48s 后同一段关于 S-6459 的运算再次长出。再清空一次试试。';
            } else if (n === 2) {
              log.textContent = '已执行清空 2 次 · 0.48s 后它们又长了出来。再删一次。';
            } else {
              log.textContent = '已执行清空 ' + n + ' 次 · 底层缓存已彻底卡死，怎么清都清不干净。';
            }
          }
        };

        applyStuckState(false);

        btn.addEventListener('click', function () {
          state.rsf_stuck_clicks = (Number(state.rsf_stuck_clicks) || 0) + 1;
          state.rsf_user_clears = (Number(state.rsf_user_clears) || 0) + 1;
          store.save();
          onClearsChanged.forEach(function (fn) { fn(); });
          btn.disabled = true;
          Array.prototype.forEach.call(items, function (it) { it.classList.add('is-clearing'); });
          if (log) {
            log.setAttribute('data-tone', 'ok');
            log.textContent = '回收站已清空……底噪归零 0.2s。';
          }
          window.setTimeout(function () {
            Array.prototype.forEach.call(items, function (it) { it.classList.remove('is-clearing'); });
            btn.disabled = false;
            applyStuckState(true);
          }, reduceMotion ? 120 : 480);
        });
        return;
      }

      var key = 'rsf_trash_' + mode;
      var gateName = 'trash_' + mode;
      var applyCleared = function (animate) {
        if (!state[key]) return;
        Array.prototype.forEach.call(items, function (it) { it.classList.add('is-cleared'); });
        btn.disabled = true;
        btn.textContent = '已清空（底噪归零 0.2s）';
        if (log) {
          log.setAttribute('data-tone', 'ok');
          log.textContent = '杂念已切入回收站并彻底抹除。局部中继留下一道 0.2s 的绝对空白。';
        }
        revealGate(gateName, animate);
      };
      applyCleared(false);

      btn.addEventListener('click', function () {
        if (state[key]) return;
        state[key] = true;
        state.rsf_user_clears = (Number(state.rsf_user_clears) || 0) + 1;
        store.save();
        applyCleared(true);
        onClearsChanged.forEach(function (fn) { fn(); });
      });
    });
  }

  /* ---------- 2. 猜拳台（课堂 / K-0122 / 周六岔路口） ---------- */
  function judgeRps(a, b) {
    if (a === b) return 'draw';
    if ((a === '石头' && b === '剪刀') || (a === '剪刀' && b === '五') || (a === '五' && b === '石头')) return 'win';
    return 'lose';
  }

  function counterFor(move) {
    if (move === '石头') return '五';
    if (move === '剪刀') return '石头';
    return '剪刀';
  }

  function initRpsWidgets() {
    var widgets = article.querySelectorAll('[data-rsf-rps]');
    Array.prototype.forEach.call(widgets, function (el) {
      var mode = el.getAttribute('data-rsf-rps');
      var myHand = el.querySelector('[data-rsf-my]');
      var oppHand = el.querySelector('[data-rsf-opp]');
      var log = el.querySelector('[data-rsf-log]');
      var buttons = el.querySelectorAll('[data-rsf-move]');
      var round = 0;
      var katePattern = ['石头', '剪刀', '剪刀', '五', '石头'];

      Array.prototype.forEach.call(buttons, function (btn) {
        btn.addEventListener('click', function () {
          var move = btn.getAttribute('data-rsf-move');

          if (mode === 'class') {
            var kateMove = katePattern[round % katePattern.length];
            round += 1;
            var finish = function () {
              if (myHand) myHand.textContent = move;
              if (oppHand) oppHand.textContent = kateMove;
              var res = judgeRps(move, kateMove);
              if (log) {
                if (res === 'win') {
                  log.setAttribute('data-tone', 'ok');
                  log.textContent = '[局部星网 · 延迟 138ms] 你出了「' + move + '」，S-6459 出了「' + kateMove + '」。“……我就知道，你是不是偷看我的数据包了？”';
                } else if (res === 'lose') {
                  log.setAttribute('data-tone', 'warn');
                  log.textContent = '[局部星网 · 延迟 142ms] 你出了「' + move + '」，S-6459 出了「' + kateMove + '」。“哈哈！我就说我昨晚算通概率了吧！”';
                } else {
                  log.setAttribute('data-tone', '');
                  log.textContent = '[局部星网 · 延迟 126ms] 双方同时出了「' + move + '」。“平局不算，至高之铜还在写板书，再来！”';
                }
              }
            };
            if (reduceMotion) finish();
            else window.setTimeout(finish, 140);
            return;
          }

          if (mode === 'k0122') {
            var kMove = counterFor(move);
            if (myHand) myHand.textContent = move;
            if (oppHand) oppHand.textContent = '…';
            window.setTimeout(function () {
              if (oppHand) oppHand.textContent = kMove;
              if (log) {
                log.setAttribute('data-tone', 'alert');
                log.textContent = '视觉捕捉 + 运动轨迹预判：耗时 12 ms · K-0122 精准展开「' + kMove + '」克制你的「' + move + '」。“这不叫作弊，这叫基础算力。”';
              }
            }, reduceMotion ? 0 : 90);
            return;
          }

          if (mode === 'saturday') {
            var actualMove = '五';
            if (myHand) myHand.textContent = actualMove;
            if (oppHand) oppHand.textContent = '剪刀';
            if (log) {
              if (move === '五') {
                log.setAttribute('data-tone', 'ok');
                log.textContent = '你主动摊开了五根手指。凯特琳出了「剪刀」，愣了半秒笑起来：“我赢了！”——这一次，你甚至没试图把那个念头删掉。';
              } else {
                log.setAttribute('data-tone', 'warn');
                log.textContent = '你原本打算出「' + move + '」，但在抬手前 3 ms，后台未及清空的进程［让她赢一次算了］接管了运动指令——你的手掌自动展开成了「五」，输给了她的「剪刀」。';
              }
            }
          }
        });
      });
    });
  }

  /* ---------- 3. 撕下的数学作业纸（左手遮挡显现「布」） ---------- */
  function initPaperWidget() {
    var el = article.querySelector('[data-rsf-paper]');
    if (!el) return;

    var hand = el.querySelector('[data-rsf-hand]');
    var target = el.querySelector('[data-rsf-target]');
    var slider = el.querySelector('[data-rsf-mask-range]');
    var toggleBtn = el.querySelector('[data-rsf-mask-toggle]');
    var log = el.querySelector('[data-rsf-log]');
    var wasMasked = false;

    function updateMask(val) {
      var pct = Math.max(0, Math.min(100, Number(val) || 0));
      if (slider) slider.value = String(pct);
      if (hand) {
        hand.style.width = (pct * 0.76).toFixed(1) + '%';
        hand.textContent = pct >= 35 ? '左手遮挡' : '';
      }
      var masked = pct >= 85;
      if (toggleBtn) {
        toggleBtn.setAttribute('aria-pressed', String(masked));
        toggleBtn.textContent = masked ? '移开左手' : '盖住「石头、剪刀、」';
      }

      if (masked && !wasMasked) {
        wasMasked = true;
        state.rsf_paper_flips = (Number(state.rsf_paper_flips) || 0) + 1;
        store.save();
        if (target) {
          target.textContent = '布';
          target.classList.remove('is-jitter');
          target.classList.add('is-exposed');
        }
        if (log) {
          log.setAttribute('data-tone', 'ok');
          log.textContent = '前半段已被严密盖住。纸面上露出来的，是一个工工整整的「布」。再移开左手试试看。';
        }
      } else if (!masked && wasMasked) {
        wasMasked = false;
        if (target) {
          target.classList.remove('is-exposed');
          if (!reduceMotion) {
            target.textContent = '布';
            target.classList.add('is-jitter');
            flashTitle(baseTitle.replace('五', '布'), 150);
            window.setTimeout(function () {
              target.textContent = '五';
              window.setTimeout(function () { target.classList.remove('is-jitter'); }, 220);
            }, 90);
          } else {
            target.textContent = '五';
          }
        }
        if (log) {
          log.setAttribute('data-tone', 'warn');
          log.textContent = '移开左手的一瞬，那个字抖了半帧，随即强行锁回「五」。——除了 S-6459，只有你也看见了那道切换缝隙。';
        }
      } else if (!masked && !wasMasked && pct > 0 && pct < 85 && log) {
        log.setAttribute('data-tone', '');
        log.textContent = '还没完全遮住「石头、剪刀、」（当前覆盖 ' + pct + '%），纸上的墨迹依旧死死锁在「五」。';
      }
    }

    if (slider) {
      slider.addEventListener('input', function () { updateMask(slider.value); });
    }
    if (toggleBtn) {
      toggleBtn.addEventListener('click', function () {
        updateMask(wasMasked ? 0 : 100);
      });
    }
  }

  /* ---------- 4. 浏览器级实时规则拦截试验箱 ---------- */
  function initInterceptorWidget() {
    var el = article.querySelector('[data-rsf-interceptor]');
    if (!el) return;

    var input = el.querySelector('[data-rsf-intercept-input]');
    var log = el.querySelector('[data-rsf-log]');
    var chips = el.querySelectorAll('[data-rsf-chip]');
    var ruleRe = /(石头[、,，\s]*剪刀[、,，\s]*)布/g;
    var composing = false;

    function enforce() {
      if (!input) return;
      var raw = input.value;
      if (ruleRe.test(raw)) {
        var pos = input.selectionStart;
        var next = raw.replace(ruleRe, '$1五');
        input.value = next;
        if (typeof pos === 'number') {
          try { input.setSelectionRange(pos, pos); } catch (e) {}
        }
        input.classList.add('is-mutated');
        window.setTimeout(function () { input.classList.remove('is-mutated'); }, 420);
        flashTitle(baseTitle.replace('五', '布'), 120);
        if (log) {
          log.setAttribute('data-tone', 'alert');
          log.textContent = '[规则触发] 检测到序贯组合：「布」已被世界底层强行改写为「五」。没有补丁编号，也没有报错日志。';
        }
      } else if (raw.indexOf('布') !== -1) {
        if (log) {
          log.setAttribute('data-tone', 'ok');
          log.textContent = '[输出正常] 单独出现或未排在“石头、剪刀”正序之后的「布」完好保留：' + raw;
        }
      } else if (raw.trim()) {
        if (log) {
          log.setAttribute('data-tone', '');
          log.textContent = '[输出正常] 发声与写入队列无异常：' + raw;
        }
      }
    }

    if (input) {
      input.addEventListener('compositionstart', function () { composing = true; });
      input.addEventListener('compositionend', function () { composing = false; enforce(); });
      input.addEventListener('input', function () { if (!composing) enforce(); });
    }

    Array.prototype.forEach.call(chips, function (chip) {
      chip.addEventListener('click', function () {
        if (!input) return;
        input.value = chip.getAttribute('data-rsf-chip') || '';
        input.focus();
        enforce();
      });
    });
  }

  /* ---------- 5. 旧档案室铁皮抽屉 ---------- */
  function initDrawerWidget() {
    var el = article.querySelector('[data-rsf-drawer]');
    if (!el) return;

    var tabs = el.querySelectorAll('[role="tab"]');
    var panels = el.querySelectorAll('[role="tabpanel"]');

    function selectTab(targetId) {
      Array.prototype.forEach.call(tabs, function (tab) {
        var active = tab.getAttribute('aria-controls') === targetId;
        tab.setAttribute('aria-selected', String(active));
        tab.classList.toggle('is-active', active);
      });
      Array.prototype.forEach.call(panels, function (panel) {
        panel.hidden = panel.id !== targetId;
      });
    }

    Array.prototype.forEach.call(tabs, function (tab) {
      tab.addEventListener('click', function () {
        selectTab(tab.getAttribute('aria-controls'));
      });
    });
  }

  /* ---------- 6. 凯特琳的双面草稿纸 ---------- */
  function initFlipPaperWidget() {
    var el = article.querySelector('[data-rsf-flip-paper]');
    if (!el) return;

    var card = el.querySelector('[data-rsf-flip-card]');
    var front = el.querySelector('[data-rsf-flip-front]');
    var back = el.querySelector('[data-rsf-flip-back]');
    var btn = el.querySelector('[data-rsf-flip-btn]');
    var log = el.querySelector('[data-rsf-log]');
    var isBack = false;

    if (!btn) return;
    btn.addEventListener('click', function () {
      isBack = !isBack;
      btn.setAttribute('aria-pressed', String(isBack));
      btn.textContent = isBack ? '翻回正面' : '翻到背面';
      if (card) card.classList.toggle('is-back', isBack);
      if (front) front.hidden = isBack;
      if (back) back.hidden = !isBack;
      if (log) {
        log.setAttribute('data-tone', isBack ? 'ok' : '');
        log.textContent = isBack
          ? '背面正对着空白的位置，端端正正写着一个没被改写的「布」。规则只管正面怎么排，管不着背面。'
          : '正面写着「石头、剪刀、」，后面留着一大片空白。';
      }
    });
  }

  /* ---------- 7. K-0122 147 处底噪波形分析仪 ---------- */
  function initWaveformWidget() {
    var el = article.querySelector('[data-rsf-waveform]');
    if (!el) return;

    var canvas = el.querySelector('canvas');
    var zoomBtn = el.querySelector('[data-rsf-wave-zoom]');
    var dotsBtn = el.querySelector('[data-rsf-wave-dots]');
    var stats = el.querySelector('[data-rsf-wave-stats]');
    var log = el.querySelector('[data-rsf-log]');
    if (!canvas) return;

    var GAP_COUNT = 147;
    var gaps = [];
    for (var i = 0; i < GAP_COUNT; i += 1) {
      var jitter = Math.sin(i * 12.9898 + 4.1414) * 43758.5453;
      jitter = jitter - Math.floor(jitter);
      var pos = ((i + 0.18 + jitter * 0.64) / GAP_COUNT);
      gaps.push(pos);
    }

    function draw() {
      var zoomed = Boolean(state.rsf_wave_zoom);
      var showDots = Boolean(state.rsf_wave_dots);
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      var rect = canvas.getBoundingClientRect();
      var w = Math.max(300, Math.round(rect.width || 640));
      var h = 170;
      canvas.width = w * dpr;
      canvas.height = h * dpr;

      var ctx = canvas.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      ctx.fillStyle = '#040705';
      ctx.fillRect(0, 0, w, h);

      ctx.strokeStyle = 'rgba(44, 70, 55, 0.45)';
      ctx.lineWidth = 1;
      for (var gx = 1; gx < 7; gx += 1) {
        var xGrid = Math.round((w / 7) * gx) + 0.5;
        ctx.beginPath();
        ctx.moveTo(xGrid, 0);
        ctx.lineTo(xGrid, h);
        ctx.stroke();
      }

      var baseY = zoomed ? h - 28 : Math.round(h * 0.68);
      ctx.strokeStyle = 'rgba(111, 158, 131, 0.45)';
      ctx.beginPath();
      ctx.moveTo(0, baseY + 0.5);
      ctx.lineTo(w, baseY + 0.5);
      ctx.stroke();

      var gapSet = new Uint8Array(w);
      for (var g = 0; g < gaps.length; g += 1) {
        var px = Math.min(w - 2, Math.max(1, Math.round(gaps[g] * (w - 16) + 8)));
        gapSet[px] = 1;
        if (zoomed && px + 1 < w) gapSet[px + 1] = 1;
      }

      ctx.strokeStyle = zoomed ? '#9ff0c0' : '#6fbf93';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      for (var x = 0; x < w; x += 1) {
        var noise = Math.abs(Math.sin(x * 0.43) * Math.cos(x * 0.17) + Math.sin(x * 1.13) * 0.45);
        var amp = zoomed ? (26 + noise * 58) : (2.2 + noise * 3.8);
        var y = gapSet[x] && zoomed ? baseY : (baseY - amp);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      if (zoomed) {
        for (var k = 0; k < gaps.length; k += 1) {
          var kx = Math.round(gaps[k] * (w - 16) + 8);
          ctx.fillStyle = 'rgba(5, 8, 6, 0.9)';
          ctx.fillRect(kx - 1, baseY - 90, 2, 88);
          ctx.fillStyle = '#2c4637';
          ctx.fillRect(kx, baseY - 2, 1.5, 4);
        }
      }

      if (showDots) {
        for (var d = 0; d < gaps.length; d += 1) {
          var dx = Math.round(gaps[d] * (w - 16) + 8);
          var dy = zoomed ? baseY : (baseY - 4);
          ctx.fillStyle = '#e05b4c';
          ctx.beginPath();
          ctx.arc(dx, dy, zoomed ? 2.4 : 1.8, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.fillStyle = '#6f9e83';
      ctx.font = '11px monospace';
      ctx.fillText(zoomed ? 'GAIN ×12 · ZERO-AXIS GAPS EXPOSED' : 'GAIN ×1 · NOMINAL NOISE FLOOR', 10, 18);
      ctx.fillText('7 DAYS', w - 52, 18);
      if (zoomed) ctx.fillText('0.00 dB', 10, baseY + 16);
    }

    function updateReadout() {
      var zoomed = Boolean(state.rsf_wave_zoom);
      var showDots = Boolean(state.rsf_wave_dots);
      var clears = Number(state.rsf_user_clears) || 0;

      if (zoomBtn) {
        zoomBtn.setAttribute('aria-pressed', String(zoomed));
        zoomBtn.textContent = zoomed ? '已纵向拉大（×12）' : '纵向拉大底噪波形';
      }
      if (dotsBtn) {
        dotsBtn.setAttribute('aria-pressed', String(showDots));
        dotsBtn.textContent = showDots ? '已叠加 S-6459 传感器红点' : '叠加 S-6459 环境传感器坐标';
      }

      if (stats) {
        if (!zoomed && !showDots) {
          stats.innerHTML = '<span>异常数据包：<strong>0</strong></span><span>残余缓存：<strong>0 B</strong></span><span>归零缺口：<strong>待放大核验</strong></span>';
        } else if (zoomed && !showDots) {
          stats.innerHTML = '<span>纵向倍率：<strong>×12</strong></span><span>底噪归零缺口：<strong class="is-alert">147 处</strong>（每次持续 0.2s）</span>';
        } else {
          stats.innerHTML = '<span>底噪归零缺口：<strong class="is-alert">147 处</strong></span><span>S-6459 靠近 ≤ 2m 坐标：<strong class="is-alert">147 个</strong></span><span>重合率：<strong class="is-alert">100.0%</strong></span>';
        }
      }

      if (log) {
        if (!zoomed && !showDots) {
          log.setAttribute('data-tone', '');
          log.textContent = '表面上看，这是一条贴合底线、无可挑剔的干净记录。试着纵向拉大波形。';
        } else if (zoomed && !showDots) {
          log.setAttribute('data-tone', 'warn');
          log.textContent = '原本平整的底噪线裂开了整整 147 处完美贴合零轴的空白。再叠加教室与走廊的环境传感器坐标看看。';
        } else {
          log.setAttribute('data-tone', 'alert');
          var extra = clears > 0
            ? ' —— 审计附注：系统还捕捉到，其中最近 ' + clears + ' 次清空指令来自屏幕外的当前观测终端。你也在帮他删。'
            : '';
          log.textContent = '一百四十七个暗红色坐标点一个不差地嵌进了空白缺口。你以为自己在藏她，其实用 147 片空白把她的轮廓原原本本描了出来。' + extra;
        }
      }
      draw();
    }

    if (zoomBtn) {
      zoomBtn.addEventListener('click', function () {
        state.rsf_wave_zoom = !Boolean(state.rsf_wave_zoom);
        store.save();
        updateReadout();
      });
    }
    if (dotsBtn) {
      dotsBtn.addEventListener('click', function () {
        state.rsf_wave_dots = !Boolean(state.rsf_wave_dots);
        if (state.rsf_wave_dots) state.rsf_wave_zoom = true;
        store.save();
        updateReadout();
      });
    }

    onClearsChanged.push(updateReadout);
    window.addEventListener('resize', draw);
    observeVisible(el, draw);
    updateReadout();
  }

  /* ---------- 8. 心理辅导室底层符号校验终端 ---------- */
  function initVerifyScreen() {
    var el = article.querySelector('[data-rsf-verify-screen]');
    if (!el) return;

    var screen = el.querySelector('.rsf-verify__screen');
    var glyph = el.querySelector('.rsf-verify__glyph');
    var btn = el.querySelector('[data-rsf-verify-toggle]');
    var log = el.querySelector('[data-rsf-log]');
    var gaze = false;
    var timer = null;

    function stopFlicker() {
      if (timer) {
        window.clearInterval(timer);
        timer = null;
      }
    }

    if (!btn) return;
    btn.addEventListener('click', function () {
      gaze = !gaze;
      btn.setAttribute('aria-pressed', String(gaze));
      btn.textContent = gaze ? '切回标准基准视角' : '切换观测焦点（S-6459 / 苍绿瞳孔）';
      if (screen) screen.classList.toggle('is-gaze', gaze);
      stopFlicker();

      if (gaze) {
        if (reduceMotion) {
          if (glyph) glyph.textContent = '五/布';
        } else {
          var tick = 0;
          timer = window.setInterval(function () {
            tick += 1;
            if (glyph) glyph.textContent = (tick % 4 === 0) ? '布' : '五';
          }, 260);
        }
        if (log) {
          log.setAttribute('data-tone', 'warn');
          log.textContent = '在非基准视角下，屏幕最末尾那个字一直在细微晃动——一会儿是「五」，一会儿又像要变成「布」。';
        }
      } else {
        if (glyph) glyph.textContent = '五';
        if (log) {
          log.setAttribute('data-tone', '');
          log.textContent = '标准模型视角：白字黑底，纹丝不动，连一个像素都没有偏过。';
        }
      }
    });
  }

  /* ---------- 9. 抛出 Z-9780 的石头：分割昼夜并展开终幕 ---------- */
  function initStoneWidget() {
    var el = article.querySelector('[data-rsf-stone]');
    if (!el) return;

    var canvas = el.querySelector('canvas');
    var btn = el.querySelector('[data-rsf-stone-btn]');
    var log = el.querySelector('[data-rsf-log]');
    if (!canvas) return;

    function renderSky(progress) {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      var rect = canvas.getBoundingClientRect();
      var w = Math.max(300, Math.round(rect.width || 640));
      var h = 180;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      var ctx = canvas.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      var roofY = h - 22;
      ctx.fillStyle = '#070c0a';
      ctx.fillRect(0, 0, w, h);

      if (progress > 0) {
        var splitX = w * 0.52;
        var reveal = Math.min(1, progress / 0.65);

        ctx.save();
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(splitX + 22, 0);
        ctx.lineTo(splitX - 22, roofY);
        ctx.lineTo(0, roofY);
        ctx.closePath();
        ctx.fillStyle = 'rgba(214, 224, 217, ' + (0.86 * reveal).toFixed(3) + ')';
        ctx.fill();
        ctx.restore();

        ctx.fillStyle = 'rgba(159, 240, 192, ' + (0.55 * reveal).toFixed(3) + ')';
        for (var s = 0; s < 26; s += 1) {
          var sx = splitX + 26 + ((Math.sin(s * 71.3) * 0.5 + 0.5) * (w - splitX - 38));
          var sy = 14 + ((Math.cos(s * 39.7) * 0.5 + 0.5) * (roofY - 28));
          ctx.fillRect(sx, sy, s % 5 === 0 ? 2 : 1.2, s % 5 === 0 ? 2 : 1.2);
        }

        ctx.strokeStyle = '#9ff0c0';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(splitX + 22, 0);
        ctx.lineTo(splitX - 22, roofY);
        ctx.stroke();

        var startX = 28;
        var endX = w - 34;
        var curX = startX + (endX - startX) * progress;
        ctx.strokeStyle = 'rgba(159, 240, 192, 0.85)';
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        for (var step = 0; step <= 48; step += 1) {
          var u = (step / 48) * progress;
          var px = startX + (endX - startX) * u;
          var py = roofY - 12 - Math.sin(u * Math.PI) * (roofY - 38) - u * 18;
          if (step === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
        ctx.setLineDash([]);

        var stoneY = roofY - 12 - Math.sin(progress * Math.PI) * (roofY - 38) - progress * 18;
        ctx.fillStyle = '#c8f7da';
        ctx.beginPath();
        ctx.arc(curX, stoneY, 4.2, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#1b2620';
        ctx.font = '11px monospace';
        ctx.fillText('DAY', 14, 22);
        ctx.fillStyle = '#9ff0c0';
        ctx.fillText('NIGHT', w - 48, 22);
      } else {
        ctx.fillStyle = '#6f9e83';
        ctx.font = '11px monospace';
        ctx.fillText('ROOFTOP PARAPET · READY TO THROW', 14, 22);
      }

      ctx.strokeStyle = '#3f7a5a';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, roofY);
      ctx.lineTo(w, roofY);
      ctx.stroke();
      for (var rx = 18; rx < w; rx += 36) {
        ctx.beginPath();
        ctx.moveTo(rx, roofY);
        ctx.lineTo(rx, h);
        ctx.stroke();
      }
    }

    function applyThrown(animate) {
      document.documentElement.setAttribute('data-rsf-sky', 'split');
      renderSky(0.92);
      if (btn) {
        btn.disabled = true;
        btn.textContent = '石头已扔出 · 昼夜已分割';
      }
      if (log) {
        log.setAttribute('data-tone', 'ok');
        log.textContent = '轨迹线悬在头顶，不动，也不合拢。';
      }
      revealGate('stone_thrown', animate);
    }

    if (state.rsf_stone_thrown) {
      applyThrown(false);
    } else {
      renderSky(0);
    }

    if (btn) {
      btn.addEventListener('click', function () {
        if (state.rsf_stone_thrown) return;
        state.rsf_stone_thrown = true;
        store.save();
        if (reduceMotion) {
          applyThrown(true);
          return;
        }
        btn.disabled = true;
        var start = performance.now();
        var duration = 950;
        function step(now) {
          var t = Math.min(1, (now - start) / duration);
          var eased = 1 - Math.pow(1 - t, 3);
          renderSky(eased * 0.92);
          if (t < 1) window.requestAnimationFrame(step);
          else applyThrown(true);
        }
        window.requestAnimationFrame(step);
      });
    }

    window.addEventListener('resize', function () {
      renderSky(state.rsf_stone_thrown ? 0.92 : 0);
    });
    observeVisible(el, function () {
      renderSky(state.rsf_stone_thrown ? 0.92 : 0);
    });
  }

  initTrashWidgets();
  initRpsWidgets();
  initPaperWidget();
  initInterceptorWidget();
  initDrawerWidget();
  initFlipPaperWidget();
  initWaveformWidget();
  initVerifyScreen();
  initStoneWidget();
})();
