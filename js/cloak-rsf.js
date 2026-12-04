/* 苍绿之眼 · 外传《石头、剪刀、五》（0xA4_0）专属交互与 Meta ARG 引擎
 *
 * 所有状态均复用 window.kuthorxArticleState(article)，与 site.js 共存同一 localStorage 键，
 * 因此点击页底「重玩本页」会自动将全部机关清零复位。
 * 支持 zh / en / fr / de / es / ja / ko / ru 八种语言。
 */
(function () {
  'use strict';

  var article = document.querySelector('article[data-cloak-chapter]');
  if (!article) return;

  var rawLang = ((document.documentElement && document.documentElement.lang) || 'zh').toLowerCase().slice(0, 2);

  var LOCALES = {
    zh: {
      moves: { rock: '石头', scissors: '剪刀', five: '五' },
      wordTrue: '布',
      wordLocked: '五',
      handLabel: '左手遮挡',
      btnMask: '盖住「石头、剪刀、」',
      btnUnmask: '移开左手',
      btnCleared: '已清空',
      logCleared: '杂念已切入回收站并彻底抹除。局部中继留下一道 0.2s 的绝对空白。',
      stuckClearing: '回收站已清空……底噪归零 0.2s。',
      stuck1: '已执行清空 1 次 · 0.48s 后同一段关于 S-6459 的运算再次长出。再清空一次试试。',
      stuck2: '已执行清空 2 次 · 0.48s 后它们又长了出来。再删一次。',
      stuckN: function (n) { return '已执行清空 ' + n + ' 次 · 底层缓存已彻底卡死，怎么清都清不干净。'; },
      rpsClassWin: function (m, k) { return '[局部星网 · 延迟 138ms] 你出了「' + m + '」，S-6459 出了「' + k + '」。“……我就知道，你是不是偷看我的数据包了？”'; },
      rpsClassLose: function (m, k) { return '[局部星网 · 延迟 142ms] 你出了「' + m + '」，S-6459 出了「' + k + '」。“哈哈！我就说我昨晚算通概率了吧！”'; },
      rpsClassDraw: function (m) { return '[局部星网 · 延迟 126ms] 双方同时出了「' + m + '」。“平局不算，至高之铜还在写板书，再来！”'; },
      rpsK0122: function (k, m) { return '视觉捕捉 + 运动轨迹预判：耗时 12 ms · K-0122 精准展开「' + k + '」克制你的「' + m + '」。“这不叫作弊，这叫基础算力。”'; },
      rpsSatFive: '你主动摊开了五根手指。凯特琳出了「剪刀」，愣了半秒笑起来：“我赢了！”——这一次，你甚至没试图把那个念头删掉。',
      rpsSatOverride: function (m) { return '你原本打算出「' + m + '」，但在抬手前 3 ms，后台未及清空的进程［让她赢一次算了］接管了运动指令——你的手掌自动展开成了「五」，输给了她的「剪刀」。'; },
      paperExposed: '前半段已被严密盖住。纸面上露出来的，是一个工工整整的「布」。再移开左手试试看。',
      paperSnapped: '移开左手的一瞬，那个字抖了半帧，随即强行锁回「五」。——除了 S-6459，只有你也看见了那道切换缝隙。',
      paperPartial: function (p) { return '还没完全遮住「石头、剪刀、」（当前覆盖 ' + p + '%），纸上的墨迹依旧死死锁在「五」。'; },
      ruleRe: /(石头[、,，\s]*剪刀[、,，\s]*)布/g,
      ruleReplace: function (_m, p1) { return p1 + '五'; },
      hasTrueWord: function (s) { return s.indexOf('布') !== -1; },
      interceptMutated: '[规则触发] 检测到序贯组合：「布」已被世界底层强行改写为「五」。没有补丁编号，也没有报错日志。',
      interceptOkTrue: function (s) { return '[输出正常] 单独出现或未排在“石头、剪刀”正序之后的「布」完好保留：' + s; },
      interceptOk: function (s) { return '[输出正常] 发声与写入队列无异常：' + s; },
      flipToBack: '翻到背面',
      flipToFront: '翻回正面',
      flipBackLog: '背面正对着空白的位置，端端正正写着一个没被改写的「布」。规则只管正面怎么排，管不着背面。',
      flipFrontLog: '正面写着「石头、剪刀、」，后面留着一大片空白。',
      waveZoomOff: '纵向拉大底噪波形',
      waveZoomOn: '已纵向拉大（×12）',
      waveDotsOff: '叠加 S-6459 环境传感器坐标',
      waveDotsOn: '已叠加 S-6459 传感器红点',
      waveStats0: '<span>异常数据包：<strong>0</strong></span><span>残余缓存：<strong>0 B</strong></span><span>归零缺口：<strong>待放大核验</strong></span>',
      waveStats1: '<span>纵向倍率：<strong>×12</strong></span><span>底噪归零缺口：<strong class="is-alert">147 处</strong>（每次持续 0.2s）</span>',
      waveStats2: '<span>底噪归零缺口：<strong class="is-alert">147 处</strong></span><span>S-6459 靠近 ≤ 2m 坐标：<strong class="is-alert">147 个</strong></span><span>重合率：<strong class="is-alert">100.0%</strong></span>',
      waveLog0: '表面上看，这是一条贴合底线、无可挑剔的干净记录。试着纵向拉大波形。',
      waveLog1: '原本平整的底噪线裂开了整整 147 处完美贴合零轴的空白。再叠加教室与走廊的环境传感器坐标看看。',
      waveLog2: '一百四十七个暗红色坐标点一个不差地嵌进了空白缺口。你以为自己在藏她，其实用 147 片空白把她的轮廓原原本本描了出来。',
      waveAuditExtra: function (c) { return ' —— 审计附注：系统还捕捉到，其中最近 ' + c + ' 次清空指令来自屏幕外的当前观测终端。你也在帮他删。'; },
      verifyToGaze: 'S-6459 视角',
      verifyToStd: '标准视角',
      verifyGazeLog: '在非基准视角下，屏幕最末尾那个字一直在细微晃动——一会儿是「五」，一会儿又像要变成「布」。',
      verifyStdLog: '标准模型视角：白字黑底，纹丝不动，连一个像素都没有偏过。',
      stoneDoneBtn: '已扔出',
      stoneDoneLog: '轨迹线悬在头顶，不动，也不合拢。',
      console1: '已旁路接入教学楼局部中继 · 目标终端 A-4597 / S-6459',
      console2: '词法锁定生效: /石头[、,，\\s]*剪刀[、,，\\s]*布/ -> 五 (NO_PATCH_ID · NO_WRITE_ACCESS)',
      console3: '底层回收站归零记录可于终端核验。'
    },
    en: {
      moves: { rock: 'Rock', scissors: 'Scissors', five: 'Five' },
      wordTrue: 'Paper',
      wordLocked: 'Five',
      handLabel: 'LEFT HAND',
      btnMask: 'Cover "Rock, Scissors, "',
      btnUnmask: 'Lift left hand',
      btnCleared: 'Cleared',
      logCleared: 'Stray process cut into the recycle bin and purged. A clean 0.2s void remains on the local relay.',
      stuckClearing: 'Recycle bin purged… noise floor zeroed for 0.2s.',
      stuck1: 'Purged 1 time · 0.48s later the exact same calculation about S-6459 grew back. Try clearing again.',
      stuck2: 'Purged 2 times · 0.48s later they regrew again. Try once more.',
      stuckN: function (n) { return 'Purged ' + n + ' times · Low-level cache deadlocked; it will not stay gone.'; },
      rpsClassWin: function (m, k) { return '[Local Starnet · 138ms] You threw ' + m + '; S-6459 threw ' + k + '. "...I knew it. Did you sniff my packets?"'; },
      rpsClassLose: function (m, k) { return '[Local Starnet · 142ms] You threw ' + m + '; S-6459 threw ' + k + '. "Ha! Told you I worked out the probability last night!"'; },
      rpsClassDraw: function (m) { return '[Local Starnet · 126ms] Both threw ' + m + '. "Ties don\'t count—Supreme Copper is still writing, go again!"'; },
      rpsK0122: function (k, m) { return 'Optical capture + trajectory prediction: 12 ms · K-0122 countered your ' + m + ' with ' + k + '. "Not cheating—basic compute."'; },
      rpsSatFive: 'You spread all five fingers on your own. Catherine threw Scissors, paused half a second, and smiled: "I win!"—this time you didn\'t even try to delete the thought.',
      rpsSatOverride: function (m) { return 'You meant to throw ' + m + ', yet 3 ms before your wrist lifted, an unpurged background thread [Let her win once] overrode motor output—your palm opened into Five, losing to her Scissors.'; },
      paperExposed: 'The prefix is completely covered. What stands on the paper is a neat, uncorrupted "Paper". Now lift your left hand.',
      paperSnapped: 'The instant you lifted your hand, the word jittered for half a frame and snapped back to "Five". Besides S-6459, only you saw the seam.',
      paperPartial: function (p) { return '"Rock, Scissors, " is not fully covered yet (' + p + '%). The ink remains locked on "Five".'; },
      ruleRe: /(rock[\s,、]+scissors[\s,、]+)(paper|cloth)\b/gi,
      ruleReplace: function (_m, p1, p2) { return p1 + (p2.charAt(0) === p2.charAt(0).toUpperCase() ? 'Five' : 'five'); },
      hasTrueWord: function (s) { return /\b(paper|cloth)\b/i.test(s); },
      interceptMutated: '[RULE TRIGGERED] Sequential pattern detected: "Paper" was forcibly rewritten into "Five". No patch ID, no error log.',
      interceptOkTrue: function (s) { return '[OUTPUT NOMINAL] Standalone or non-sequential "Paper" preserved untouched: ' + s; },
      interceptOk: function (s) { return '[OUTPUT NOMINAL] Vocal and ink queues clear: ' + s; },
      flipToBack: 'Flip to back',
      flipToFront: 'Flip to front',
      flipBackLog: 'Directly behind the blank space sits an unmutated "Paper". The rule only governs the front side—it cannot reach the back.',
      flipFrontLog: 'The front reads "Rock, Scissors, " followed by a wide empty space.',
      waveZoomOff: 'Zoom noise floor vertically',
      waveZoomOn: 'Vertical gain active (×12)',
      waveDotsOff: 'Overlay S-6459 proximity sensors',
      waveDotsOn: 'S-6459 sensor dots overlaid',
      waveStats0: '<span>Anomalous packets: <strong>0</strong></span><span>Residual cache: <strong>0 B</strong></span><span>Zero-axis gaps: <strong>Zoom to inspect</strong></span>',
      waveStats1: '<span>Vertical gain: <strong>×12</strong></span><span>Zero-axis dropouts: <strong class="is-alert">147</strong> (0.2s each)</span>',
      waveStats2: '<span>Zero-axis dropouts: <strong class="is-alert">147</strong></span><span>S-6459 ≤ 2m hits: <strong class="is-alert">147</strong></span><span>Match: <strong class="is-alert">100.0%</strong></span>',
      waveLog0: 'On the surface, an impeccably clean noise floor hugging baseline. Try zooming vertically.',
      waveLog1: 'The flat noise floor splits open into exactly 147 sheer zero-axis voids. Now overlay corridor and classroom sensor coordinates.',
      waveLog2: 'All 147 crimson dots lock seamlessly into the 147 voids. You thought you were hiding her—instead you traced her exact silhouette in blank space.',
      waveAuditExtra: function (c) { return ' — Audit note: the most recent ' + c + ' purge command(s) originated from your external observer terminal outside the screen. You were helping him delete her too.'; },
      verifyToGaze: 'Switch focus (S-6459 / pale-green gaze)',
      verifyToStd: 'Return to baseline view',
      verifyGazeLog: 'Outside the baseline model, the final word keeps trembling—half a frame of "Five", half a frame almost turning into "Paper".',
      verifyStdLog: 'Baseline view: white serif on black, utterly still—not a single pixel out of place.',
      stoneDoneBtn: 'Stone thrown · Sky split',
      stoneDoneLog: 'The trajectory hangs overhead—motionless, refusing to close.',
      console1: 'Passive tap attached to school local relay · Targets A-4597 / S-6459',
      console2: 'Lexical lock active: /rock, scissors, paper/i -> Five (NO_PATCH_ID · NO_WRITE_ACCESS)',
      console3: 'Recycle-bin zero-axis dropouts available for inspection.'
    },
    fr: {
      moves: { rock: 'Pierre', scissors: 'Ciseaux', five: 'Cinq' },
      wordTrue: 'Papier',
      wordLocked: 'Cinq',
      handLabel: 'MAIN GAUCHE',
      btnMask: 'Couvrir « Pierre, Ciseaux, »',
      btnUnmask: 'Retirer la main gauche',
      btnCleared: 'Vidé',
      logCleared: 'Pensée parasite envoyée à la corbeille et effacée. Un vide absolu de 0,2 s subsiste sur le relais local.',
      stuckClearing: 'Corbeille vidée… bruit de fond à zéro pendant 0,2 s.',
      stuck1: 'Vidée 1 fois · 0,48 s plus tard, le même calcul sur S-6459 a repoussé. Réessayez.',
      stuck2: 'Vidée 2 fois · 0,48 s plus tard, ils reviennent encore. Encore une fois.',
      stuckN: function (n) { return 'Vidée ' + n + ' fois · Cache bas niveau figé : impossible de tout nettoyer.'; },
      rpsClassWin: function (m, k) { return '[Réseau local · 138 ms] Vous jouez « ' + m + ' », S-6459 joue « ' + k + ' ». « … Je le savais, tu espionnes mes paquets ? »'; },
      rpsClassLose: function (m, k) { return '[Réseau local · 142 ms] Vous jouez « ' + m + ' », S-6459 joue « ' + k + ' ». « Ha ! Je t\'avais dit que j\'avais trouvé la probabilité hier soir ! »'; },
      rpsClassDraw: function (m) { return '[Réseau local · 126 ms] Égalité sur « ' + m + ' ». « Ça ne compte pas, Cuivre Suprême écrit encore, on recommence ! »'; },
      rpsK0122: function (k, m) { return 'Capture optique + trajectoire : 12 ms · K-0122 contre votre « ' + m + ' » par « ' + k + ' ». « Ce n\'est pas de la triche, juste du calcul de base. »'; },
      rpsSatFive: 'Vous avez ouvert vos cinq doigts de votre plein gré. Catherine a joué Ciseaux, hésité une demi-seconde, puis souri : « J\'ai gagné ! »',
      rpsSatOverride: function (m) { return 'Vous comptiez jouer « ' + m + ' », mais 3 ms avant le geste, un processus non vidé [Laisse-la gagner une fois] a pris le relais — votre main s\'est ouverte sur Cinq face à ses Ciseaux.'; },
      paperExposed: 'Le début est entièrement caché. Sur le papier apparaît un « Papier » parfaitement net. Retirez maintenant la main gauche.',
      paperSnapped: 'Dès la main levée, le mot a tremblé une demi-image avant de se verrouiller sur « Cinq ». Hormis S-6459, vous seul avez vu la faille.',
      paperPartial: function (p) { return '« Pierre, Ciseaux, » n\'est pas encore totalement masqué (' + p + ' %). L\'encre reste figée sur « Cinq ».'; },
      ruleRe: /(pierre[\s,、]+ciseaux[\s,、]+)(papier|feuille)\b/gi,
      ruleReplace: function (_m, p1, p2) { return p1 + (p2.charAt(0) === p2.charAt(0).toUpperCase() ? 'Cinq' : 'cinq'); },
      hasTrueWord: function (s) { return /\b(papier|feuille)\b/i.test(s); },
      interceptMutated: '[RÈGLE DÉCLENCHÉE] Séquence détectée : « Papier » a été réécrit en « Cinq ». Aucun numéro de correctif, aucun journal d\'erreur.',
      interceptOkTrue: function (s) { return '[SORTIE NORMALE] « Papier » isolé ou hors séquence intact : ' + s; },
      interceptOk: function (s) { return '[SORTIE NORMALE] Files vocale et écrite sans anomalie : ' + s; },
      flipToBack: 'Retourner la feuille',
      flipToFront: 'Revenir au recto',
      flipBackLog: 'Au verso, exactement face au blanc, figure un vrai « Papier » intact. La règle ne contrôle que le recto.',
      flipFrontLog: 'Le recto porte « Pierre, Ciseaux, » suivi d\'un grand espace vide.',
      waveZoomOff: 'Dilater l\'axe vertical',
      waveZoomOn: 'Gain vertical actif (×12)',
      waveDotsOff: 'Superposer les capteurs S-6459',
      waveDotsOn: 'Points rouges S-6459 superposés',
      waveStats0: '<span>Paquets anormaux : <strong>0</strong></span><span>Cache résiduel : <strong>0 o</strong></span><span>Coupures à zéro : <strong>Dilater pour vérifier</strong></span>',
      waveStats1: '<span>Gain vertical : <strong>×12</strong></span><span>Coupures à zéro : <strong class="is-alert">147</strong> (0,2 s chacune)</span>',
      waveStats2: '<span>Coupures à zéro : <strong class="is-alert">147</strong></span><span>Passages S-6459 ≤ 2 m : <strong class="is-alert">147</strong></span><span>Correspondance : <strong class="is-alert">100,0 %</strong></span>',
      waveLog0: 'En apparence, une ligne de fond irréprochable. Essayez d\'étirer l\'onde verticalement.',
      waveLog1: 'La ligne se fend en exactement 147 blancs nets sur l\'axe zéro. Superposez maintenant les capteurs de proximité.',
      waveLog2: 'Les 147 points pourpres s\'emboîtent exactement dans les 147 blancs. En croyant la cacher, vous avez dessiné son contour.',
      waveAuditExtra: function (c) { return ' — Note d\'audit : les ' + c + ' dernières purges proviennent de votre terminal externe hors écran. Vous l\'avez aidé à l\'effacer.'; },
      verifyToGaze: 'Changer de focalisation (S-6459 / regard vert pâle)',
      verifyToStd: 'Revenir à la vue standard',
      verifyGazeLog: 'Hors modèle de référence, le dernier mot vacille sans cesse — tantôt « Cinq », tantôt prêt à redevenir « Papier ».',
      verifyStdLog: 'Vue standard : lettres blanches sur fond noir, pas un pixel ne bouge.',
      stoneDoneBtn: 'Pierre lancée · Ciel fendu',
      stoneDoneLog: 'La trajectoire reste suspendue au-dessus de vos têtes, immobile.',
      console1: 'Écoute passive sur le relais local · Cibles A-4597 / S-6459',
      console2: 'Verrou lexical actif : /pierre, ciseaux, papier/i -> Cinq (NO_PATCH_ID · NO_WRITE_ACCESS)',
      console3: 'Coupures de corbeille consultables au terminal.'
    },
    de: {
      moves: { rock: 'Stein', scissors: 'Schere', five: 'Fünf' },
      wordTrue: 'Papier',
      wordLocked: 'Fünf',
      handLabel: 'LINKE HAND',
      btnMask: '„Stein, Schere, “ verdecken',
      btnUnmask: 'Linke Hand wegnehmen',
      btnCleared: 'Geleert',
      logCleared: 'Störprozess in den Papierkorb verschoben und gelöscht. Im lokalen Relais bleibt eine 0,2 s lange absolute Lücke.',
      stuckClearing: 'Papierkorb geleert… Grundrauschen für 0,2 s auf Null.',
      stuck1: '1× geleert · Nach 0,48 s wuchs dieselbe Berechnung zu S-6459 wieder nach. Noch einmal leeren.',
      stuck2: '2× geleert · Nach 0,48 s sind sie wieder da. Noch ein letztes Mal.',
      stuckN: function (n) { return n + '× geleert · Der unterste Cache klemmt fest und lässt sich nicht reinigen.'; },
      rpsClassWin: function (m, k) { return '[Lokales Sternennetz · 138 ms] Du spielst „' + m + '“, S-6459 spielt „' + k + '“. „… Wusst ich\'s doch, liest du meine Pakete mit?“'; },
      rpsClassLose: function (m, k) { return '[Lokales Sternennetz · 142 ms] Du spielst „' + m + '“, S-6459 spielt „' + k + '“. „Ha! Hab doch gesagt, ich hab die Wahrscheinlichkeit geknackt!“'; },
      rpsClassDraw: function (m) { return '[Lokales Sternennetz · 126 ms] Beide spielen „' + m + '“. „Unentschieden zählt nicht, Erhabenes Kupfer schreibt noch – nochmal!“'; },
      rpsK0122: function (k, m) { return 'Optische Erfassung + Bahnprognose: 12 ms · K-0122 schlägt dein „' + m + '“ mit „' + k + '“. „Kein Schummeln – Grundrechenleistung.“'; },
      rpsSatFive: 'Du hast freiwillig alle fünf Finger geöffnet. Catherine zeigte Schere, stutzte kurz und lachte: „Gewonnen!“',
      rpsSatOverride: function (m) { return 'Du wolltest „' + m + '“ spielen, doch 3 ms vorher übernahm ein ungelöschter Prozess [Lass sie einmal gewinnen] – deine Hand öffnete sich zu Fünf gegen ihre Schere.'; },
      paperExposed: 'Der vordere Teil ist vollständig verdeckt. Auf dem Papier steht säuberlich „Papier“. Nimm jetzt die Hand weg.',
      paperSnapped: 'Beim Wegnehmen zuckte das Wort einen halben Frame lang und sprang zurück auf „Fünf“. Außer S-6459 hast nur du den Spalt gesehen.',
      paperPartial: function (p) { return '„Stein, Schere, “ ist noch nicht ganz verdeckt (' + p + ' %). Die Tinte klebt weiter an „Fünf“.'; },
      ruleRe: /(stein[\s,、]+schere[\s,、]+)(papier)\b/gi,
      ruleReplace: function (_m, p1, p2) { return p1 + (p2.charAt(0) === p2.charAt(0).toUpperCase() ? 'Fünf' : 'fünf'); },
      hasTrueWord: function (s) { return /\bpapier\b/i.test(s); },
      interceptMutated: '[REGEL AKTIV] Sequenz erkannt: „Papier“ wurde von der Weltregel zwangsweise in „Fünf“ überschrieben. Keine Patch-ID, kein Fehlerprotokoll.',
      interceptOkTrue: function (s) { return '[AUSGABE NORMAL] Einzeln oder außerhalb der Folge bleibt „Papier“ erhalten: ' + s; },
      interceptOk: function (s) { return '[AUSGABE NORMAL] Sprach- und Schreibwarteschlange ohne Störung: ' + s; },
      flipToBack: 'Auf Rückseite drehen',
      flipToFront: 'Auf Vorderseite drehen',
      flipBackLog: 'Auf der Rückseite steht genau gegenüber der Lücke ein echtes „Papier“. Die Regel gilt nur für die Vorderseite.',
      flipFrontLog: 'Auf der Vorderseite steht „Stein, Schere, “ gefolgt von einer großen freien Fläche.',
      waveZoomOff: 'Wellenform vertikal vergrößern',
      waveZoomOn: 'Vertikal vergrößert (×12)',
      waveDotsOff: 'S-6459-Sensordaten überlagern',
      waveDotsOn: 'S-6459-Sensorkoordinaten aktiv',
      waveStats0: '<span>Anomale Pakete: <strong>0</strong></span><span>Restcache: <strong>0 B</strong></span><span>Nulllücken: <strong>Zur Prüfung vergrößern</strong></span>',
      waveStats1: '<span>Vergrößerung: <strong>×12</strong></span><span>Nulllücken: <strong class="is-alert">147</strong> (je 0,2 s)</span>',
      waveStats2: '<span>Nulllücken: <strong class="is-alert">147</strong></span><span>S-6459 ≤ 2 m: <strong class="is-alert">147</strong></span><span>Deckung: <strong class="is-alert">100,0 %</strong></span>',
      waveLog0: 'Auf den ersten Blick eine makellos flache Grundlinie. Vergrößere die Wellenform vertikal.',
      waveLog1: 'Die glatte Rauschlinie reißt in genau 147 scharfe Nulllücken auf. Blende jetzt die Sensorkoordinaten ein.',
      waveLog2: 'Alle 147 roten Punkte rasten exakt in die 147 Lücken ein. Du wolltest sie verbergen – und hast mit 147 Lücken ihren Umriss nachgezeichnet.',
      waveAuditExtra: function (c) { return ' — Prüfvermerk: Die letzten ' + c + ' Löschbefehle kamen von deinem externen Beobachter-Terminal vor dem Bildschirm. Auch du hast mitgelöscht.'; },
      verifyToGaze: 'Fokus wechseln (S-6459 / blassgrüner Blick)',
      verifyToStd: 'Zur Standardansicht zurück',
      verifyGazeLog: 'Außerhalb des Referenzmodells flackert das letzte Wort beständig – mal „Fünf“, mal beinahe wieder „Papier“.',
      verifyStdLog: 'Standardansicht: weiße Schrift auf Schwarz, reglos bis auf das letzte Pixel.',
      stoneDoneBtn: 'Stein geworfen · Himmel geteilt',
      stoneDoneLog: 'Die Trennlinie hängt reglos über euch und schließt sich nicht.',
      console1: 'Passiver Abgriff am Schulrelais · Ziele A-4597 / S-6459',
      console2: 'Lexikalische Sperre aktiv: /stein, schere, papier/i -> Fünf (NO_PATCH_ID · NO_WRITE_ACCESS)',
      console3: 'Papierkorb-Nulllücken im Terminal prüfbar.'
    },
    es: {
      moves: { rock: 'Piedra', scissors: 'Tijeras', five: 'Cinco' },
      wordTrue: 'Papel',
      wordLocked: 'Cinco',
      handLabel: 'MANO IZQ.',
      btnMask: 'Tapar «Piedra, Tijeras, »',
      btnUnmask: 'Retirar la mano izquierda',
      btnCleared: 'Vaciado',
      logCleared: 'Pensamiento sobrante purgado en la papelera. Queda un vacío exacto de 0,2 s en el repetidor local.',
      stuckClearing: 'Papelera vaciada… ruido de fondo a cero durante 0,2 s.',
      stuck1: 'Vaciado 1 vez · 0,48 s después reapareció el mismo cálculo sobre S-6459. Vuelve a intentarlo.',
      stuck2: 'Vaciado 2 veces · 0,48 s después volvió a brotar. Inténtalo una vez más.',
      stuckN: function (n) { return 'Vaciado ' + n + ' veces · Caché de bajo nivel bloqueada: imposible limpiarla.'; },
      rpsClassWin: function (m, k) { return '[Red local · 138 ms] Sacaste «' + m + '»; S-6459 sacó «' + k + '». «… Lo sabía, ¿estás espiando mis paquetes?»'; },
      rpsClassLose: function (m, k) { return '[Red local · 142 ms] Sacaste «' + m + '»; S-6459 sacó «' + k + '». «¡Ja! Te dije que anoche calculé bien la probabilidad.»'; },
      rpsClassDraw: function (m) { return '[Red local · 126 ms] Empate en «' + m + '». «No vale, Cobre Supremo sigue escribiendo, ¡otra!»'; },
      rpsK0122: function (k, m) { return 'Captura visual + predicción de trayectoria: 12 ms · K-0122 vence tu «' + m + '» con «' + k + '». «No es trampa, es cómputo básico.»'; },
      rpsSatFive: 'Abriste los cinco dedos por voluntad propia. Catherine sacó Tijeras, dudó medio segundo y sonrió: «¡Gané!»',
      rpsSatOverride: function (m) { return 'Ibas a sacar «' + m + '», pero 3 ms antes un proceso sin purgar [Déjala ganar una vez] tomó el control: tu mano se abrió en Cinco ante sus Tijeras.'; },
      paperExposed: 'El principio está completamente cubierto. En el papel asoma un nítido «Papel». Ahora aparta la mano izquierda.',
      paperSnapped: 'Al retirar la mano, la palabra tembló medio fotograma y volvió de golpe a «Cinco». Aparte de S-6459, solo tú viste la grieta.',
      paperPartial: function (p) { return '«Piedra, Tijeras, » aún no queda del todo cubierto (' + p + ' %). La tinta sigue anclada en «Cinco».'; },
      ruleRe: /(piedra[\s,、]+tijeras[\s,、]+)(papel)\b/gi,
      ruleReplace: function (_m, p1, p2) { return p1 + (p2.charAt(0) === p2.charAt(0).toUpperCase() ? 'Cinco' : 'cinco'); },
      hasTrueWord: function (s) { return /\bpapel\b/i.test(s); },
      interceptMutated: '[REGLA ACTIVADA] Secuencia detectada: «Papel» fue reescrito forzosamente a «Cinco». Sin número de parche ni registro de error.',
      interceptOkTrue: function (s) { return '[SALIDA NORMAL] «Papel» aislado o fuera de orden intacto: ' + s; },
      interceptOk: function (s) { return '[SALIDA NORMAL] Cola vocal y de escritura sin anomalías: ' + s; },
      flipToBack: 'Dar la vuelta al papel',
      flipToFront: 'Volver al anverso',
      flipBackLog: 'En el reverso, justo frente al hueco vacío, está escrito «Papel» sin alterar. La regla solo manda en el anverso.',
      flipFrontLog: 'El anverso muestra «Piedra, Tijeras, » seguido de un amplio espacio en blanco.',
      waveZoomOff: 'Ampliar onda verticalmente',
      waveZoomOn: 'Ganancia vertical activa (×12)',
      waveDotsOff: 'Superponer sensores de S-6459',
      waveDotsOn: 'Puntos rojos de S-6459 superpuestos',
      waveStats0: '<span>Paquetes anómalos: <strong>0</strong></span><span>Caché residual: <strong>0 B</strong></span><span>Huecos a cero: <strong>Ampliar para revisar</strong></span>',
      waveStats1: '<span>Ganancia vertical: <strong>×12</strong></span><span>Huecos a cero: <strong class="is-alert">147</strong> (0,2 s c/u)</span>',
      waveStats2: '<span>Huecos a cero: <strong class="is-alert">147</strong></span><span>S-6459 ≤ 2 m: <strong class="is-alert">147</strong></span><span>Coincidencia: <strong class="is-alert">100,0 %</strong></span>',
      waveLog0: 'A simple vista parece un registro impecable pegado a la línea base. Amplía la onda en vertical.',
      waveLog1: 'La línea de ruido se quiebra en exactamente 147 huecos pegados al eje cero. Superpón ahora los sensores ambientales.',
      waveLog2: 'Los 147 puntos carmesí encajan uno a uno en los 147 huecos. Creías ocultarla, pero trazaste su silueta en blanco.',
      waveAuditExtra: function (c) { return ' — Nota de auditoría: las últimas ' + c + ' órdenes de borrado partieron de tu terminal externo fuera de la pantalla. Tú también ayudaste a borrarla.'; },
      verifyToGaze: 'Cambiar foco (S-6459 / mirada verde pálido)',
      verifyToStd: 'Volver a vista estándar',
      verifyGazeLog: 'Fuera del modelo base, la última palabra parpadea sin cesar: tan pronto «Cinco» como a punto de volverse «Papel».',
      verifyStdLog: 'Vista estándar: letras blancas sobre negro, completamente inmóviles.',
      stoneDoneBtn: 'Piedra lanzada · Cielo partido',
      stoneDoneLog: 'La línea divisoria queda suspendida en lo alto, quieta y sin cerrarse.',
      console1: 'Derivación pasiva en repetidor local · Objetivos A-4597 / S-6459',
      console2: 'Bloqueo léxico activo: /piedra, tijeras, papel/i -> Cinco (NO_PATCH_ID · NO_WRITE_ACCESS)',
      console3: 'Registros de vaciado disponibles en terminal.'
    },
    ja: {
      moves: { rock: '石', scissors: 'ハサミ', five: '五' },
      wordTrue: '布',
      wordLocked: '五',
      handLabel: '左手で隠す',
      btnMask: '「石、ハサミ、」を隠す',
      btnUnmask: '左手を離す',
      btnCleared: '消去済み',
      logCleared: '余剰プロセスをごみ箱へ移して完全消去した。ローカル中継に 0.2s の絶対空白が残る。',
      stuckClearing: 'ごみ箱を空にした……バックグラウンドノイズ 0.2s 帰零。',
      stuck1: '消去試行 1 回 · 0.48s 後、S-6459 に関する同じ演算が再び生えてきた。もう一度消してみる。',
      stuck2: '消去試行 2 回 · 0.48s 後にまた生えてきた。もう一度だけ。',
      stuckN: function (n) { return '消去試行 ' + n + ' 回 · 下層キャッシュが固着しており、いくら消しても消しきれない。'; },
      rpsClassWin: function (m, k) { return '[ローカル星網 · 遅延 138ms] あなたは「' + m + '」、S-6459 は「' + k + '」。「……やっぱり。パケット覗き見したでしょ？」'; },
      rpsClassLose: function (m, k) { return '[ローカル星網 · 遅延 142ms] あなたは「' + m + '」、S-6459 は「' + k + '」。「ははっ！ 昨夜確率がわかったって言ったでしょ！」'; },
      rpsClassDraw: function (m) { return '[ローカル星網 · 遅延 126ms] 互いに「' + m + '」。「あいこはナシ、至高の銅が板書してる間にもう一回！」'; },
      rpsK0122: function (k, m) { return '視覚捕捉＋運動軌道予測：所要 12 ms · K-0122 はあなたの「' + m + '」に「' + k + '」で的確に対処。「イカサマではない。基礎演算力だ」'; },
      rpsSatFive: 'あなたは自ら五本の指を広げた。キャサリンは「ハサミ」を出し、半秒ほど目を丸くしてから笑った。「私の勝ち！」',
      rpsSatOverride: function (m) { return '本当は「' + m + '」を出すつもりだったのに、手を上げる 3 ms 前、消しきれなかったプロセス［一度くらい勝たせてやろう］が割り込んだ――手のひらは勝手に「五」へ開き、彼女の「ハサミ」に負けた。'; },
      paperExposed: '前半がしっかり覆われた。紙面の末尾に現れたのは、整った字体の「布」だった。次は左手を離してみよう。',
      paperSnapped: '左手を離した瞬間、その文字は半フレームほど震えて「五」へ強制固定された。――S-6459 のほかに、切り替わりの隙間を見たのはあなただけだ。',
      paperPartial: function (p) { return '「石、ハサミ、」がまだ完全に隠れていない（被覆 ' + p + '%）。紙面のインクは依然「五」のまま固まっている。'; },
      ruleRe: /((?:石|グー)[、,，\s]*(?:ハサミ|チョキ)[、,，\s]*)(布|紙|パー)/g,
      ruleReplace: function (_m, p1) { return p1 + '五'; },
      hasTrueWord: function (s) { return s.indexOf('布') !== -1 || s.indexOf('紙') !== -1; },
      interceptMutated: '[規則発動] 語順の一致を検知：「布」は世界の基底規則により「五」へ強制書き換えされた。パッチ番号もエラー記録もない。',
      interceptOkTrue: function (s) { return '[出力正常] 単独、または「石・ハサミ」の正順直後でない「布」はそのまま保持された：' + s; },
      interceptOk: function (s) { return '[出力正常] 発声・筆記キューに異常なし：' + s; },
      flipToBack: '裏面に返す',
      flipToFront: '表面に戻す',
      flipBackLog: '空白の裏側には、書き換えられていない「布」がきちんと書かれている。規則は表面の並びしか縛れない。',
      flipFrontLog: '表面には「石、ハサミ、」と書かれ、後ろが大きく空いている。',
      waveZoomOff: '波形を縦方向に拡大',
      waveZoomOn: '縦方向拡大済み（×12）',
      waveDotsOff: 'S-6459 環境センサー座標を重ねる',
      waveDotsOn: 'S-6459 センサー赤点を表示中',
      waveStats0: '<span>異常パケット：<strong>0</strong></span><span>残留キャッシュ：<strong>0 B</strong></span><span>帰零欠損：<strong>拡大して検証</strong></span>',
      waveStats1: '<span>縦拡大倍率：<strong>×12</strong></span><span>ノイズ帰零欠損：<strong class="is-alert">147 箇所</strong>（各 0.2s）</span>',
      waveStats2: '<span>ノイズ帰零欠損：<strong class="is-alert">147 箇所</strong></span><span>S-6459 接近 ≤ 2m：<strong class="is-alert">147 点</strong></span><span>一致率：<strong class="is-alert">100.0%</strong></span>',
      waveLog0: '一見するとベースラインに沿った非の打ち所のない記録だ。縦方向に引き伸ばしてみよう。',
      waveLog1: '滑らかだったノイズ線が、ゼロ軸に張りつくちょうど 147 箇所の空白へ裂けた。環境センサー座標を重ねてみよう。',
      waveLog2: '147 個の暗紅色の座標点が、ひとつ残らず空白に嵌まり込んだ。隠したつもりで、147 片の空白によって彼女の輪郭をそのまま描き出していたのだ。',
      waveAuditExtra: function (c) { return ' ―― 監査付記：うち直近 ' + c + ' 回の消去指令は画面外の外部観測端末から送信された。あなたも一緒に消していた。'; },
      verifyToGaze: '観測焦点を切替（S-6459 / 緑青の瞳）',
      verifyToStd: '標準基準視点へ戻す',
      verifyGazeLog: '非基準の視点では、末尾の一文字が微細に揺れ続けている――「五」になり、次の瞬間に「布」へ戻りかける。',
      verifyStdLog: '標準モデル視点：黒地に白字、1 ピクセルのぶれもなく静止している。',
      stoneDoneBtn: '石を投げた · 昼夜が分断された',
      stoneDoneLog: '軌跡線は頭上に留まり、動かず、閉じることもない。',
      console1: '校舎ローカル中継へパッシブ接続 · 対象端末 A-4597 / S-6459',
      console2: '語彙ロック有効: /石、ハサミ、布/ -> 五 (NO_PATCH_ID · NO_WRITE_ACCESS)',
      console3: 'ごみ箱の帰零記録は端末で確認可能。'
    },
    ko: {
      moves: { rock: '바위', scissors: '가위', five: '오' },
      wordTrue: '보',
      wordLocked: '오',
      handLabel: '왼손 가림',
      btnMask: '「바위, 가위, 」 가리기',
      btnUnmask: '왼손 치우기',
      btnCleared: '비움 완료',
      logCleared: '잡념을 휴지통으로 옮겨 완전히 지웠다. 로컬 중계기에 0.2s의 절대 공백이 남았다.',
      stuckClearing: '휴지통을 비웠다…… 배경 노이즈 0.2s 영점화.',
      stuck1: '비우기 1회 · 0.48s 뒤 S-6459에 관한 똑같은 연산이 다시 돋아났다. 한 번 더 비워 보자.',
      stuck2: '비우기 2회 · 0.48s 뒤 또다시 돋아났다. 한 번만 더.',
      stuckN: function (n) { return '비우기 ' + n + '회 · 하위 캐시가 완전히 굳어 아무리 지워도 지워지지 않는다.'; },
      rpsClassWin: function (m, k) { return '[로컬 스타넷 · 지연 138ms] 당신은 「' + m + '」, S-6459는 「' + k + '」. “……그럴 줄 알았어. 내 패킷 훔쳐봤지?”'; },
      rpsClassLose: function (m, k) { return '[로컬 스타넷 · 지연 142ms] 당신은 「' + m + '」, S-6459는 「' + k + '」. “하하! 어젯밤에 확률을 깨달았다고 했잖아!”'; },
      rpsClassDraw: function (m) { return '[로컬 스타넷 · 지연 126ms] 둘 다 「' + m + '」. “비긴 건 무효, 지고의 구리가 판서하는 동안 한 판 더!”'; },
      rpsK0122: function (k, m) { return '시각 포착 + 궤적 예측: 12 ms · K-0122가 당신의 「' + m + '」을 「' + k + '」로 제압. “반칙이 아니라 기초 연산력이다.”'; },
      rpsSatFive: '당신은 스스로 다섯 손가락을 펼쳤다. 케이틀린이 가위를 내고 반 초쯤 멍하다가 웃었다. “내가 이겼어!”',
      rpsSatOverride: function (m) { return '원래는 「' + m + '」를 내려 했으나, 손을 들기 3 ms 전 미처 지우지 못한 프로세스 [한 번쯤 져 주자]가 개입했다 —— 손바닥이 저절로 「오」로 펼쳐져 그녀의 「가위」에 졌다.'; },
      paperExposed: '앞부분을 빈틈없이 가렸다. 종이 끝에 드러난 것은 반듯한 「보」였다. 이제 왼손을 치워 보자.',
      paperSnapped: '왼손을 치우는 순간, 글자가 반 프레임쯤 떨리더니 강제로 「오」로 되돌아갔다. —— S-6459 외에 그 전환의 틈새를 본 건 당신뿐이다.',
      paperPartial: function (p) { return '아직 「바위, 가위, 」를 완전히 가리지 못했다(현재 ' + p + '%). 잉크는 여전히 「오」에 고정되어 있다.'; },
      ruleRe: /((?:바위|돌)[\s,、]+가위[\s,、]+)보/g,
      ruleReplace: function (_m, p1) { return p1 + '오'; },
      hasTrueWord: function (s) { return s.indexOf('보') !== -1; },
      interceptMutated: '[규칙 발동] 순차 조합 감지: 「보」가 세계 바닥 규칙에 의해 「오」로 강제 개서되었다. 패치 번호도 오류 로그도 없다.',
      interceptOkTrue: function (s) { return '[출력 정상] 단독이거나 정순 뒤에 오지 않은 「보」는 그대로 유지됨: ' + s; },
      interceptOk: function (s) { return '[출력 정상] 발성 및 필기 대기열 이상 없음: ' + s; },
      flipToBack: '뒷면으로 뒤집기',
      flipToFront: '앞면으로 돌리기',
      flipBackLog: '뒷면의 빈칸 맞은편에는 바뀌지 않은 진짜 「보」가 또박또박 적혀 있다. 규칙은 앞면만 통제할 뿐 뒷면은 건드리지 못한다.',
      flipFrontLog: '앞면에는 「바위, 가위, 」만 적혀 있고 뒤쪽이 텅 비어 있다.',
      waveZoomOff: '노이즈 파형 세로 확대',
      waveZoomOn: '세로 확대 적용됨 (×12)',
      waveDotsOff: 'S-6459 환경 센서 좌표 중첩',
      waveDotsOn: 'S-6459 센서 붉은 점 표시 중',
      waveStats0: '<span>이상 패킷: <strong>0</strong></span><span>잔여 캐시: <strong>0 B</strong></span><span>영점 공백: <strong>확대 검증 필요</strong></span>',
      waveStats1: '<span>세로 배율: <strong>×12</strong></span><span>배경 노이즈 영점화: <strong class="is-alert">147곳</strong> (회당 0.2s)</span>',
      waveStats2: '<span>배경 노이즈 영점화: <strong class="is-alert">147곳</strong></span><span>S-6459 접근 ≤ 2m: <strong class="is-alert">147개</strong></span><span>일치율: <strong class="is-alert">100.0%</strong></span>',
      waveLog0: '겉보기에는 바닥선에 붙어 있는 흠잡을 데 없는 기록이다. 파형을 세로로 끌어올려 보자.',
      waveLog1: '매끈하던 노이즈 선이 영점축에 딱 붙은 147개의 단애 같은 공백으로 갈라졌다. 이제 환경 센서 좌표를 겹쳐 보자.',
      waveLog2: '147개의 검붉은 좌표점이 빈틈없이 공백 속에 들어맞았다. 숨겼다고 믿었지만, 147조각의 공백으로 그녀의 윤곽을 고스란히 그려 낸 셈이다.',
      waveAuditExtra: function (c) { return ' —— 감사 부기: 그중 최근 ' + c + '회의 비우기 명령은 화면 밖 외부 관측 단말에서 실행되었다. 당신도 그를 도와 지우고 있었다.'; },
      verifyToGaze: '관측 초점 전환 (S-6459 / 창록의 동공)',
      verifyToStd: '표준 기준 시점으로 복귀',
      verifyGazeLog: '비기준 시점에서는 맨 끝 글자가 계속 미세하게 흔들린다 —— 「오」였다가 금세 「보」로 바뀔 듯 깜빡인다.',
      verifyStdLog: '표준 모델 시점: 검은 바탕에 흰 글자, 단 1픽셀도 흔들리지 않는다.',
      stoneDoneBtn: '돌을 던졌다 · 낮과 밤이 갈라졌다',
      stoneDoneLog: '경계선은 머리 위에 멈춘 채 움직이지도, 닫히지도 않는다.',
      console1: '교사 로컬 중계기 우회 접속 · 대상 단말 A-4597 / S-6459',
      console2: '어휘 잠금 활성: /바위, 가위, 보/ -> 오 (NO_PATCH_ID · NO_WRITE_ACCESS)',
      console3: '휴지통 영점화 기록을 단말에서 검증 가능.'
    },
    ru: {
      moves: { rock: 'Камень', scissors: 'Ножницы', five: 'Пять' },
      wordTrue: 'бумага',
      wordLocked: 'пять',
      handLabel: 'ЛЕВАЯ РУКА',
      btnMask: 'Закрыть «Камень, ножницы, »',
      btnUnmask: 'Убрать левую руку',
      btnCleared: 'Очищено',
      logCleared: 'Лишний процесс отправлен в корзину и стёрт. На локальном ретрансляторе остался абсолютный провал на 0,2 с.',
      stuckClearing: 'Корзина очищена… фоновый шум обнулён на 0,2 с.',
      stuck1: 'Очистка № 1 · Через 0,48 с тот же расчёт о S-6459 пророс снова. Попробуйте ещё раз.',
      stuck2: 'Очистка № 2 · Через 0,48 с процессы выросли вновь. Ещё раз.',
      stuckN: function (n) { return 'Очистка № ' + n + ' · Нижний кэш заклинило — вычистить до конца невозможно.'; },
      rpsClassWin: function (m, k) { return '[Локальная сеть · 138 мс] Вы: «' + m + '», S-6459: «' + k + '». «…Так и знала, ты подсматриваешь мои пакеты?»'; },
      rpsClassLose: function (m, k) { return '[Локальная сеть · 142 мс] Вы: «' + m + '», S-6459: «' + k + '». «Ха! Я же говорила, что вчера вечером всё просчитала!»'; },
      rpsClassDraw: function (m) { return '[Локальная сеть · 126 мс] У обоих «' + m + '». «Ничья не считается, Высшая Медь ещё пишет — давай снова!»'; },
      rpsK0122: function (k, m) { return 'Захват движения + прогноз траектории: 12 мс · K-0122 бьёт ваш «' + m + '» ходом «' + k + '». «Это не жульничество, а базовая вычислительная мощность.»'; },
      rpsSatFive: 'Вы сами раскрыли пять пальцев. Кэтрин показала Ножницы, на полсекунды замерла и улыбнулась: «Я выиграла!»',
      rpsSatOverride: function (m) { return 'Вы собирались выкинуть «' + m + '», но за 3 мс до взмаха нестёртый процесс [Пусть выиграет хоть раз] перехватил команду — ладонь сама раскрылась на Пять против её Ножниц.'; },
      paperExposed: 'Начало строки плотно закрыто. На бумаге чётко видно «бумага». Теперь уберите левую руку.',
      paperSnapped: 'В миг, когда рука ушла, слово дрогнуло на полкадра и жёстко откатилось в «пять». Кроме S-6459, зазор переключения увидели только вы.',
      paperPartial: function (p) { return '«Камень, ножницы, » закрыто не полностью (' + p + ' %). Чернила всё ещё заперты на «пять».'; },
      ruleRe: /(камень[\s,、]+ножницы[\s,、]+)(бумага|бумагу)(?![а-яёА-ЯЁ])/gi,
      ruleReplace: function (_m, p1, p2) { return p1 + (p2.charAt(0) === p2.charAt(0).toUpperCase() ? 'Пять' : 'пять'); },
      hasTrueWord: function (s) { return /бумаг/i.test(s); },
      interceptMutated: '[ПРАВИЛО СРАБОТАЛО] Последовательность перехвачена: «бумага» принудительно заменена на «пять». Ни номера патча, ни ошибки.',
      interceptOkTrue: function (s) { return '[ВЫВОД В НОРМЕ] Отдельное или стоящее вне порядка слово «бумага» сохранено: ' + s; },
      interceptOk: function (s) { return '[ВЫВОД В НОРМЕ] Очереди речи и записи без отклонений: ' + s; },
      flipToBack: 'Перевернуть на оборот',
      flipToFront: 'Вернуть на лицевую сторону',
      flipBackLog: 'На обороте, ровно напротив пустого места, спокойно написано «бумага». Правило следит только за лицевой стороной.',
      flipFrontLog: 'На лицевой стороне написано «Камень, ножницы, », а дальше — пустота.',
      waveZoomOff: 'Растянуть волну по вертикали',
      waveZoomOn: 'Усиление включено (×12)',
      waveDotsOff: 'Наложить датчики S-6459',
      waveDotsOn: 'Красные метки S-6459 наложены',
      waveStats0: '<span>Аномальные пакеты: <strong>0</strong></span><span>Остаток кэша: <strong>0 Б</strong></span><span>Нулевые провалы: <strong>Увеличьте масштаб</strong></span>',
      waveStats1: '<span>Масштаб: <strong>×12</strong></span><span>Обнуления шума: <strong class="is-alert">147</strong> (по 0,2 с)</span>',
      waveStats2: '<span>Обнуления шума: <strong class="is-alert">147</strong></span><span>Сближения S-6459 ≤ 2 м: <strong class="is-alert">147</strong></span><span>Совпадение: <strong class="is-alert">100,0 %</strong></span>',
      waveLog0: 'С виду — безупречно чистая линия фона. Попробуйте растянуть осциллограмму по вертикали.',
      waveLog1: 'Ровная линия шума раскололась ровно на 147 обрывистых пустот по нулевой оси. Наложите координаты датчиков.',
      waveLog2: 'Все 147 тёмно-красных точек без единого промаха легли в 147 пустот. Думая, что прячете её, вы обвели её силуэт пустотой.',
      waveAuditExtra: function (c) { return ' — Примечание аудита: последние ' + c + ' команд(ы) очистки поступили с вашего внешнего терминала по ту сторону экрана. Вы тоже помогали её стирать.'; },
      verifyToGaze: 'Сменить фокус (S-6459 / бледно-зелёный взгляд)',
      verifyToStd: 'Вернуться к эталонному виду',
      verifyGazeLog: 'Вне эталонной модели последнее слово непрерывно мерцает — то «пять», то почти снова «бумага».',
      verifyStdLog: 'Эталонный вид: белые буквы на чёрном фоне, ни один пиксель не смещён.',
      stoneDoneBtn: 'Камень брошен · Небо рассечено',
      stoneDoneLog: 'Линия разлома застыла над головой и не смыкается.',
      console1: 'Пассивное подключение к школьному ретранслятору · Цели A-4597 / S-6459',
      console2: 'Лексический замок активен: /камень, ножницы, бумага/i -> пять (NO_PATCH_ID · NO_WRITE_ACCESS)',
      console3: 'Записи обнуления корзины доступны в терминале.'
    }
  };

  var T = LOCALES[rawLang] || LOCALES.zh;

  function normalizeMoveKey(raw) {
    var v = String(raw || '').trim().toLowerCase();
    if (v === 'rock' || v === '石头' || v === '石' || v === '바위' || v === 'pierre' || v === 'stein' || v === 'piedra' || v === 'камень') return 'rock';
    if (v === 'scissors' || v === '剪刀' || v === 'ハサミ' || v === '가위' || v === 'ciseaux' || v === 'schere' || v === 'tijeras' || v === 'ножницы') return 'scissors';
    return 'five';
  }

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var store = typeof window.kuthorxArticleState === 'function'
    ? window.kuthorxArticleState(article, {
        rsf_user_clears: 0,
        rsf_stuck_clicks: 0,
        rsf_paper_flips: 0,
        rsf_flip_opened: false,
        rsf_sat_played: false,
        rsf_wave_zoom: false,
        rsf_wave_dots: false,
        rsf_stone_thrown: false
      })
    : { value: {}, save: function () {} };
  var state = store.value;

  var baseTitle = document.title;
  var titleTimer = null;

  function flashTitle(ms) {
    if (reduceMotion) return;
    if (titleTimer) window.clearTimeout(titleTimer);
    document.title = baseTitle.replace(T.wordLocked, T.wordTrue);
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

  // DevTools 彩蛋：按当前页面语言输出三条系统痕迹。
  try {
    if (window.console && typeof window.console.log === 'function') {
      window.console.log('%c[LOCAL-STARNET]%c ' + T.console1, 'color:#9ff0c0;font-weight:bold', 'color:#d3e6da');
      window.console.log('%c[SYS/RULE]%c ' + T.console2, 'color:#d98b6c;font-weight:bold', 'color:#d3e6da');
      window.console.log('%c[A-4597/CACHE]%c ' + T.console3, 'color:#6f9e83;font-weight:bold', 'color:#d3e6da');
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
        var idleLabel = btn.textContent;

        var applyStuckState = function (animate) {
          var n = Number(state.rsf_stuck_clicks) || 0;
          if (n >= 1) revealElement(step1, animate && n === 1);
          if (n >= 2) revealElement(step2, animate && n === 2);
          if (n >= 3) revealGate('trash_stuck', animate && n === 3);

          if (n > 0 && log) {
            log.setAttribute('data-tone', 'warn');
            if (n === 1) log.textContent = T.stuck1;
            else if (n === 2) log.textContent = T.stuck2;
            else log.textContent = T.stuckN(n);
          }
        };

        applyStuckState(false);

        btn.addEventListener('click', function () {
          state.rsf_stuck_clicks = (Number(state.rsf_stuck_clicks) || 0) + 1;
          state.rsf_user_clears = (Number(state.rsf_user_clears) || 0) + 1;
          store.save();
          onClearsChanged.forEach(function (fn) { fn(); });
          btn.disabled = true;
          btn.textContent = T.btnCleared;
          Array.prototype.forEach.call(items, function (it) { it.classList.add('is-clearing'); });
          if (log) {
            log.setAttribute('data-tone', 'ok');
            log.textContent = T.stuckClearing;
          }
          window.setTimeout(function () {
            Array.prototype.forEach.call(items, function (it) { it.classList.remove('is-clearing'); });
            btn.textContent = idleLabel;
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
        btn.textContent = T.btnCleared;
        if (log) {
          log.setAttribute('data-tone', 'ok');
          log.textContent = T.logCleared;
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
    if ((a === 'rock' && b === 'scissors') || (a === 'scissors' && b === 'five') || (a === 'five' && b === 'rock')) return 'win';
    return 'lose';
  }

  function counterFor(move) {
    if (move === 'rock') return 'five';
    if (move === 'scissors') return 'rock';
    return 'scissors';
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
      var katePattern = ['rock', 'scissors', 'scissors', 'five', 'rock'];

      if (mode === 'saturday' && state.rsf_sat_played) {
        if (myHand) myHand.textContent = T.moves.five;
        if (oppHand) oppHand.textContent = T.moves.scissors;
        revealGate('rps_saturday', false);
      }

      Array.prototype.forEach.call(buttons, function (btn) {
        btn.addEventListener('click', function () {
          var moveKey = normalizeMoveKey(btn.getAttribute('data-rsf-move'));
          var moveLabel = T.moves[moveKey];

          if (mode === 'class') {
            var kateKey = katePattern[round % katePattern.length];
            var kateLabel = T.moves[kateKey];
            round += 1;
            var finish = function () {
              if (myHand) myHand.textContent = moveLabel;
              if (oppHand) oppHand.textContent = kateLabel;
              var res = judgeRps(moveKey, kateKey);
              if (log) {
                if (res === 'win') {
                  log.setAttribute('data-tone', 'ok');
                  log.textContent = T.rpsClassWin(moveLabel, kateLabel);
                } else if (res === 'lose') {
                  log.setAttribute('data-tone', 'warn');
                  log.textContent = T.rpsClassLose(moveLabel, kateLabel);
                } else {
                  log.setAttribute('data-tone', '');
                  log.textContent = T.rpsClassDraw(moveLabel);
                }
              }
            };
            if (reduceMotion) finish();
            else window.setTimeout(finish, 140);
            return;
          }

          if (mode === 'k0122') {
            var kKey = counterFor(moveKey);
            var kLabel = T.moves[kKey];
            if (myHand) myHand.textContent = moveLabel;
            if (oppHand) oppHand.textContent = '…';
            window.setTimeout(function () {
              if (oppHand) oppHand.textContent = kLabel;
              if (log) {
                log.setAttribute('data-tone', 'alert');
                log.textContent = T.rpsK0122(kLabel, moveLabel);
              }
            }, reduceMotion ? 0 : 90);
            return;
          }

          if (mode === 'saturday') {
            if (myHand) myHand.textContent = T.moves.five;
            if (oppHand) oppHand.textContent = T.moves.scissors;
            if (log) {
              if (moveKey === 'five') {
                log.setAttribute('data-tone', 'ok');
                log.textContent = T.rpsSatFive;
              } else {
                log.setAttribute('data-tone', 'warn');
                log.textContent = T.rpsSatOverride(moveLabel);
              }
            }
            if (!state.rsf_sat_played) {
              state.rsf_sat_played = true;
              store.save();
            }
            revealGate('rps_saturday', true);
          }
        });
      });
    });
  }

  /* ---------- 3. 撕下的数学作业纸（左手遮挡显现真实字迹） ---------- */
  function initPaperWidget() {
    var el = article.querySelector('[data-rsf-paper]');
    if (!el) return;

    var prefix = el.querySelector('.rsf-paper__prefix');
    var hand = el.querySelector('[data-rsf-hand]');
    var target = el.querySelector('[data-rsf-target]');
    var slider = el.querySelector('[data-rsf-mask-range]');
    var toggleBtn = el.querySelector('[data-rsf-mask-toggle]');
    var log = el.querySelector('[data-rsf-log]');
    var wasMasked = false;
    var lastPct = 0;

    function applyHandWidth(pct) {
      if (!hand) return;
      if (prefix && prefix.offsetWidth > 0 && prefix.parentElement) {
        var padLeft = parseFloat(window.getComputedStyle(prefix.parentElement).paddingLeft) || 0;
        hand.style.width = ((padLeft + prefix.offsetWidth) * (pct / 100)).toFixed(1) + 'px';
      } else {
        hand.style.width = (pct * 0.76).toFixed(1) + '%';
      }
      hand.textContent = pct >= 35 ? T.handLabel : '';
    }

    function updateMask(val) {
      var pct = Math.max(0, Math.min(100, Number(val) || 0));
      lastPct = pct;
      if (slider) slider.value = String(pct);
      applyHandWidth(pct);

      var masked = pct >= 85;
      if (toggleBtn) {
        toggleBtn.setAttribute('aria-pressed', String(masked));
        toggleBtn.textContent = masked ? T.btnUnmask : T.btnMask;
      }

      if (masked && !wasMasked) {
        wasMasked = true;
        state.rsf_paper_flips = (Number(state.rsf_paper_flips) || 0) + 1;
        store.save();
        if (target) {
          target.textContent = T.wordTrue;
          target.classList.remove('is-jitter');
          target.classList.add('is-exposed');
        }
        if (log) {
          log.setAttribute('data-tone', 'ok');
          log.textContent = T.paperExposed;
        }
      } else if (!masked && wasMasked) {
        wasMasked = false;
        if (target) {
          target.classList.remove('is-exposed');
          if (!reduceMotion) {
            target.textContent = T.wordTrue;
            target.classList.add('is-jitter');
            flashTitle(150);
            window.setTimeout(function () {
              target.textContent = T.wordLocked;
              window.setTimeout(function () { target.classList.remove('is-jitter'); }, 220);
            }, 90);
          } else {
            target.textContent = T.wordLocked;
          }
        }
        if (log) {
          log.setAttribute('data-tone', 'warn');
          log.textContent = T.paperSnapped;
        }
      } else if (!masked && !wasMasked && pct > 0 && pct < 85 && log) {
        log.setAttribute('data-tone', '');
        log.textContent = T.paperPartial(pct);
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
    window.addEventListener('resize', function () { applyHandWidth(lastPct); });
  }

  /* ---------- 4. 浏览器级实时规则拦截试验箱 ---------- */
  function initInterceptorWidget() {
    var el = article.querySelector('[data-rsf-interceptor]');
    if (!el) return;

    var input = el.querySelector('[data-rsf-intercept-input]');
    var log = el.querySelector('[data-rsf-log]');
    var chips = el.querySelectorAll('[data-rsf-chip]');
    var zhRuleRe = /(石头[、,，\s]*剪刀[、,，\s]*)布/g;
    var composing = false;

    function enforce() {
      if (!input) return;
      var raw = input.value;
      var next = raw.replace(T.ruleRe, T.ruleReplace);
      if (rawLang !== 'zh') next = next.replace(zhRuleRe, '$1五');

      if (next !== raw) {
        var pos = input.selectionStart;
        input.value = next;
        if (typeof pos === 'number') {
          try { input.setSelectionRange(Math.min(pos, next.length), Math.min(pos, next.length)); } catch (e) {}
        }
        input.classList.add('is-mutated');
        window.setTimeout(function () { input.classList.remove('is-mutated'); }, 420);
        flashTitle(120);
        if (log) {
          log.setAttribute('data-tone', 'alert');
          log.textContent = T.interceptMutated;
        }
      } else if (T.hasTrueWord(raw) || raw.indexOf('布') !== -1) {
        if (log) {
          log.setAttribute('data-tone', 'ok');
          log.textContent = T.interceptOkTrue(raw);
        }
      } else if (raw.trim()) {
        if (log) {
          log.setAttribute('data-tone', '');
          log.textContent = T.interceptOk(raw);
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
    if (state.rsf_flip_opened) {
      revealGate('flip_paper', false);
    }
    btn.addEventListener('click', function () {
      isBack = !isBack;
      btn.setAttribute('aria-pressed', String(isBack));
      btn.textContent = isBack ? T.flipToFront : T.flipToBack;
      if (card) card.classList.toggle('is-back', isBack);
      if (front) front.hidden = isBack;
      if (back) back.hidden = !isBack;
      if (log) {
        log.setAttribute('data-tone', isBack ? 'ok' : '');
        log.textContent = isBack ? T.flipBackLog : T.flipFrontLog;
      }
      if (isBack) {
        if (!state.rsf_flip_opened) {
          state.rsf_flip_opened = true;
          store.save();
        }
        revealGate('flip_paper', true);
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

    var isAuto = el.getAttribute('data-rsf-waveform') === 'auto' || (!zoomBtn && !dotsBtn);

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

    function drawFrame(zoomLevel, dotAlpha) {
      var z = Math.max(0, Math.min(1, zoomLevel));
      var dAlpha = Math.max(0, Math.min(1, dotAlpha));
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      var rect = canvas.getBoundingClientRect();
      var w = Math.max(300, Math.round(rect.width || 640));
      var h = 170;
      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
      }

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

      var flatY = Math.round(h * 0.68);
      var zoomedY = h - 28;
      var baseY = flatY + (zoomedY - flatY) * z;
      ctx.strokeStyle = 'rgba(111, 158, 131, 0.45)';
      ctx.beginPath();
      ctx.moveTo(0, baseY + 0.5);
      ctx.lineTo(w, baseY + 0.5);
      ctx.stroke();

      var gapSet = new Uint8Array(w);
      for (var g = 0; g < gaps.length; g += 1) {
        var px = Math.min(w - 2, Math.max(1, Math.round(gaps[g] * (w - 16) + 8)));
        gapSet[px] = 1;
        if (z > 0.35 && px + 1 < w) gapSet[px + 1] = 1;
      }

      ctx.strokeStyle = z > 0.45 ? '#9ff0c0' : '#6fbf93';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      for (var x = 0; x < w; x += 1) {
        var noise = Math.abs(Math.sin(x * 0.43) * Math.cos(x * 0.17) + Math.sin(x * 1.13) * 0.45);
        var flatAmp = 2.2 + noise * 3.8;
        var zoomAmp = 26 + noise * 58;
        var amp = flatAmp + (zoomAmp - flatAmp) * z;
        var y = gapSet[x] ? (baseY - amp * (1 - z)) : (baseY - amp);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      if (z > 0.15) {
        var slitAlpha = Math.min(1, (z - 0.15) / 0.65);
        for (var k = 0; k < gaps.length; k += 1) {
          var kx = Math.round(gaps[k] * (w - 16) + 8);
          ctx.fillStyle = 'rgba(5, 8, 6, ' + (0.9 * slitAlpha).toFixed(3) + ')';
          ctx.fillRect(kx - 1, baseY - 90 * z, 2, 88 * z);
          ctx.fillStyle = 'rgba(44, 70, 55, ' + slitAlpha.toFixed(3) + ')';
          ctx.fillRect(kx, baseY - 2, 1.5, 4);
        }
      }

      if (dAlpha > 0.01) {
        ctx.fillStyle = 'rgba(224, 91, 76, ' + dAlpha.toFixed(3) + ')';
        var dotR = 1.6 + 0.8 * z;
        for (var d = 0; d < gaps.length; d += 1) {
          var dx = Math.round(gaps[d] * (w - 16) + 8);
          var dy = baseY - 4 * (1 - z);
          ctx.beginPath();
          ctx.arc(dx, dy, dotR, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      var gainVal = Math.round(1 + z * 11);
      ctx.fillStyle = '#6f9e83';
      ctx.font = '11px monospace';
      ctx.fillText(z > 0.65 ? ('GAIN ×' + gainVal + ' · ZERO-AXIS GAPS EXPOSED') : ('GAIN ×' + gainVal + ' · NOMINAL NOISE FLOOR'), 10, 18);
      ctx.fillText('7 DAYS', w - 52, 18);
      if (z > 0.45) {
        ctx.fillStyle = 'rgba(111, 158, 131, ' + Math.min(1, (z - 0.45) / 0.4).toFixed(3) + ')';
        ctx.fillText('0.00 dB', 10, baseY + 16);
      }
    }

    if (isAuto) {
      if (reduceMotion) {
        var drawStatic = function () { drawFrame(1, 1); };
        window.addEventListener('resize', drawStatic);
        observeVisible(el, drawStatic);
        drawStatic();
        return;
      }

      var rafId = null;
      var inView = true;
      var startTs = null;
      var CYCLE_MS = 5600;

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
        if (startTs === null) startTs = now;
        var p = ((now - startTs) % CYCLE_MS) / CYCLE_MS;
        var zoomLevel = 0;
        if (p < 0.12) {
          zoomLevel = 0;
        } else if (p < 0.44) {
          zoomLevel = easeInOutBounce((p - 0.12) / 0.32);
        } else if (p < 0.66) {
          zoomLevel = 1;
        } else if (p < 0.94) {
          zoomLevel = 1 - easeInOutBounce((p - 0.66) / 0.28);
        } else {
          zoomLevel = 0;
        }
        var dotAlpha = Math.max(0, Math.min(1, (zoomLevel - 0.55) / 0.4));
        drawFrame(zoomLevel, dotAlpha);
        rafId = window.requestAnimationFrame(tick);
      }

      function ensureRunning() {
        if (!rafId && inView && !document.hidden) {
          rafId = window.requestAnimationFrame(tick);
        }
      }

      if (typeof window.IntersectionObserver === 'function') {
        new window.IntersectionObserver(function (entries) {
          inView = Boolean(entries[0] && entries[0].isIntersecting);
          if (inView) ensureRunning();
        }, { threshold: 0.05 }).observe(el);
      }

      document.addEventListener('visibilitychange', function () {
        if (!document.hidden) ensureRunning();
      });
      window.addEventListener('resize', ensureRunning);
      observeVisible(el, ensureRunning);
      ensureRunning();
      return;
    }

    function draw() {
      drawFrame(state.rsf_wave_zoom ? 1 : 0, state.rsf_wave_dots ? 1 : 0);
    }

    function updateReadout() {
      var zoomed = Boolean(state.rsf_wave_zoom);
      var showDots = Boolean(state.rsf_wave_dots);
      var clears = Number(state.rsf_user_clears) || 0;

      if (zoomBtn) {
        zoomBtn.setAttribute('aria-pressed', String(zoomed));
        zoomBtn.textContent = zoomed ? T.waveZoomOn : T.waveZoomOff;
      }
      if (dotsBtn) {
        dotsBtn.setAttribute('aria-pressed', String(showDots));
        dotsBtn.textContent = showDots ? T.waveDotsOn : T.waveDotsOff;
      }

      if (stats) {
        if (!zoomed && !showDots) stats.innerHTML = T.waveStats0;
        else if (zoomed && !showDots) stats.innerHTML = T.waveStats1;
        else stats.innerHTML = T.waveStats2;
      }

      if (log) {
        if (!zoomed && !showDots) {
          log.hidden = false;
          log.setAttribute('data-tone', '');
          log.textContent = T.waveLog0;
        } else if (zoomed && !showDots) {
          log.hidden = false;
          log.setAttribute('data-tone', 'warn');
          log.textContent = T.waveLog1;
        } else {
          log.hidden = true;
          log.setAttribute('data-tone', '');
          log.textContent = '';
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
      btn.textContent = gaze ? T.verifyToStd : T.verifyToGaze;
      if (screen) screen.classList.toggle('is-gaze', gaze);
      stopFlicker();

      if (gaze) {
        if (reduceMotion) {
          if (glyph) glyph.textContent = T.wordLocked + '/' + T.wordTrue;
        } else {
          var tick = 0;
          timer = window.setInterval(function () {
            tick += 1;
            if (glyph) glyph.textContent = (tick % 4 === 0) ? T.wordTrue : T.wordLocked;
          }, 260);
        }
        if (log) {
          log.setAttribute('data-tone', 'warn');
          log.textContent = T.verifyGazeLog;
        }
      } else {
        if (glyph) glyph.textContent = T.wordLocked;
        if (log) {
          log.setAttribute('data-tone', '');
          log.textContent = T.verifyStdLog;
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
        btn.textContent = T.stoneDoneBtn;
      }
      if (log) {
        log.setAttribute('data-tone', 'ok');
        log.textContent = T.stoneDoneLog;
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
