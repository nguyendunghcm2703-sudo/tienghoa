/* Pinyin - học đánh vần theo 5 cấp, module độc lập cho Lịch Việt.
   Dùng: Pinyin.mount(container); Pinyin.stop() khi rời tab. Cần kèm pinyin.css. */
(function (global) {
  'use strict';

  var KEY = 'lv_pinyin_v1';
  var PASS = 6, QN = 8;

  /* ---------- Dấu thanh ---------- */
  var TM = { a: 'āáǎà', e: 'ēéěè', i: 'īíǐì', o: 'ōóǒò', u: 'ūúǔù', 'ü': 'ǖǘǚǜ' };
  var MARKED = {};
  Object.keys(TM).forEach(function (b) { TM[b].split('').forEach(function (c, i) { MARKED[c] = i + 1; }); });

  function toneOf(s) {
    for (var i = 0; i < s.length; i++) if (MARKED[s[i]]) return MARKED[s[i]];
    return 5;
  }
  function markIndex(s) {
    var k;
    if ((k = s.indexOf('a')) >= 0) return k;
    if ((k = s.indexOf('e')) >= 0) return k;
    if ((k = s.indexOf('o')) >= 0) return k;
    if ((k = s.indexOf('iu')) >= 0) return k + 1;
    if ((k = s.indexOf('ui')) >= 0) return k + 1;
    for (var i = s.length - 1; i >= 0; i--) if ('iuü'.indexOf(s[i]) >= 0) return i;
    return -1;
  }
  function addTone(s, t) {
    if (t >= 5) return s;
    var k = markIndex(s);
    if (k < 0) return s;
    return s.slice(0, k) + TM[s[k]][t - 1] + s.slice(k + 1);
  }
  function wrongMark(s, t) {
    var k = markIndex(s), i;
    for (i = 0; i < s.length; i++) {
      if (i !== k && TM[s[i]]) return s.slice(0, i) + TM[s[i]][t - 1] + s.slice(i + 1);
    }
    return null;
  }

  /* ---------- Bảng vần theo thanh mẫu (dạng viết) ---------- */
  var JQX = 'i ia ian iao ie iu in iang ing iong u uan ue un';
  var SYL = {
    b: 'a o ai ei ao an en ang eng i ian iao ie in ing u',
    p: 'a o ai ei ao ou an en ang eng i ian iao ie in ing u',
    m: 'a o e ai ei ao ou an en ang eng i ian iao ie iu in ing u',
    f: 'a o ei ou an en ang eng u',
    d: 'a e ai ei ao ou an en ang eng ong i ian iao ie iu ing u uo ui uan un',
    t: 'a e ai ao ou an ang eng ong i ian iao ie ing u uo ui uan un',
    n: 'a e ai ei ao ou an en ang eng ong i ian iao ie iu in iang ing u uo uan ü üe',
    l: 'a e ai ei ao ou an ang eng ong i ia ian iao ie iu in iang ing u uo uan un ü üe',
    g: 'a e ai ei ao ou an en ang eng ong u ua uo uai ui uan un uang',
    k: 'a e ai ao ou an en ang eng ong u ua uo uai ui uan un uang',
    h: 'a e ai ei ao ou an en ang eng ong u ua uo uai ui uan un uang',
    j: JQX, q: JQX, x: JQX,
    zh: 'a e i ai ei ao ou an en ang eng ong u ua uo uai ui uan un uang',
    ch: 'a e i ai ao ou an en ang eng ong u uo uai ui uan un uang',
    sh: 'a e i ai ei ao ou an en ang eng u ua uo uai ui uan un uang',
    r: 'e i ao ou an en ang eng ong u uo ui uan un',
    z: 'a e i ai ei ao ou an en ang eng ong u uo ui uan un',
    c: 'a e i ai ao ou an en ang eng ong u uo ui uan un',
    s: 'a e i ai ao ou an en ang eng ong u uo ui uan un'
  };
  var INITS = ['b', 'p', 'm', 'f', 'd', 't', 'n', 'l', 'g', 'k', 'h', 'j', 'q', 'x', 'zh', 'ch', 'sh', 'r', 'z', 'c', 's'];
  var SET = {};
  INITS.forEach(function (i) { SYL[i].split(' ').forEach(function (f) { SET[i + f] = 1; }); });

  var VALID = {};
  Object.keys(SET).forEach(function (k) { VALID[k] = 1; });
  ('a ai an ang ao e ei en eng er o ou yi ya yao ye you yan yin yang ying yong wu wa wo wai wei wan wen wang weng yu yue yuan yun').split(' ').forEach(function (k) { VALID[k] = 1; });
  var UNMARK = {};
  Object.keys(TM).forEach(function (b) { TM[b].split('').forEach(function (c) { UNMARK[c] = b; }); });

  function dispFinal(ini, fin) {
    return ('jqx'.indexOf(ini) >= 0 && fin.charAt(0) === 'u') ? 'ü' + fin.slice(1) : fin;
  }

  /* ---------- Âm thanh mẫu: âm tiết có dấu -> một chữ Hán ẩn để máy đọc ---------- */
  var AUD = {};
  ('bā:八 bá:拔 bǎ:把 bà:爸 pā:趴 pá:爬 pà:怕 mā:妈 má:麻 mǎ:马 mà:骂 fā:发 fá:罚 fǎ:法 dā:搭 dá:达 dǎ:打 dà:大 tā:他 tǎ:塔 tà:踏 ' +
    'ná:拿 nǎ:哪 nà:那 lā:拉 là:辣 gē:哥 gé:格 gè:个 kē:科 kě:可 kè:课 hē:喝 hé:河 hè:贺 jī:鸡 jí:急 jǐ:几 jì:记 qī:七 qí:骑 qǐ:起 qì:气 ' +
    'xī:西 xí:习 xǐ:洗 xì:细 zhī:知 zhí:直 zhǐ:纸 zhì:志 chī:吃 chí:迟 chǐ:尺 chì:翅 shī:诗 shí:十 shǐ:史 shì:是 rì:日 zī:资 zǐ:子 zì:字 ' +
    'cí:词 cǐ:此 cì:次 sī:丝 sǐ:死 sì:四 yī:一 yí:姨 yǐ:椅 yì:意 wū:屋 wú:无 wǔ:五 wù:物 yú:鱼 yǔ:雨 yù:玉 nǚ:女 lǚ:旅 lǜ:绿 ' +
    'bō:波 bǐ:比 bì:必 pí:皮 mǐ:米 lǐ:里 tí:题 tǐ:体 nǐ:你 bù:不 kù:裤 hú:湖 gǔ:古 lù:路 tǔ:土 mù:木 fú:福 fù:父 zhù:住 chū:出 shū:书 ' +
    'shǔ:鼠 shù:树 rù:入 zú:足 cù:醋 sù:速 ài:爱 āi:哀 ǎi:矮 méi:没 měi:美 mèi:妹 bēi:杯 běi:北 bèi:被 hǎo:好 bāo:包 bǎo:宝 bào:报 māo:猫 ' +
    'mào:帽 ōu:欧 ǒu:偶 yǒu:有 yòu:又 dōu:兜 tóu:头 lóu:楼 kǒu:口 gǒu:狗 hòu:后 zǒu:走 shān:山 shǎn:闪 shàn:扇 dān:单 tān:摊 lán:蓝 ' +
    'hán:寒 hǎn:喊 hàn:汉 màn:慢 fān:翻 fǎn:反 fàn:饭 cān:餐 sān:三 rén:人 shén:神 mén:门 fēn:分 fěn:粉 běn:本 hěn:很 gēn:跟 zhēn:真 ' +
    'chén:沉 nèn:嫩 rèn:认 shàng:上 fāng:方 máng:忙 wàng:望 tāng:汤 zhāng:张 chǎng:场 láng:狼 fēng:风 dēng:灯 péng:朋 lěng:冷 néng:能 ' +
    'zhēng:争 chéng:成 shēng:生 shéng:绳 zhōng:中 dōng:东 tōng:通 lóng:龙 gōng:工 hóng:红 kōng:空 sòng:送 sōng:松 cōng:聪 nóng:农 róng:容 ' +
    'zǒng:总 jiā:家 jiǎ:假 jià:价 xià:下 xiā:虾 xiè:谢 jiě:姐 bié:别 miè:灭 tiě:铁 diē:爹 liè:列 xiě:写 qiē:切 jié:节 huā:花 huá:华 ' +
    'huà:话 guā:瓜 guǎ:寡 guà:挂 kuā:夸 kuà:跨 shuā:刷 shuǎ:耍 wǒ:我 duō:多 guó:国 huó:活 shuō:说 tuō:拖 luò:落 cuò:错 zuò:做 suǒ:所 ' +
    'zhuō:桌 ruò:弱 nín:您 xīng:星 liù:六 guì:贵 kùn:困 mō:摸 mó:磨 mò:末 bó:伯 bǒ:跛 bò:擘 pō:坡 pó:婆 pò:破 fó:佛').split(' ').forEach(function (p) {
    var a = p.split(':'); AUD[a[0]] = a[1];
  });

  /* ---------- Dữ liệu bài học ---------- */
  var TONE_NAME = ['Thanh 1', 'Thanh 2', 'Thanh 3', 'Thanh 4', 'Thanh nhẹ'];
  var TONE_DESC = ['cao và đều', 'đi lên', 'xuống thấp rồi nhích lên', 'rơi nhanh từ cao xuống'];
  var TONE_TIP = [
    'Giữ một nốt cao, gần giống dấu ngang.',
    'Đi lên như hỏi lại, gần giống dấu sắc.',
    'Xuống thấp rồi nhích lên, gần giống dấu hỏi nhưng thấp và dài hơn.',
    'Rơi nhanh từ cao xuống thấp, ngắn và mạnh.'
  ];
  var CONTOUR = ['M4 8 L56 8', 'M4 24 L56 8', 'M4 20 L22 34 L56 14', 'M4 6 L56 34'];
  var TCOL = ['#E24B4A', '#BA7517', '#639922', '#378ADD'];
  var TONE_SETS = [
    ['mā', 'má', 'mǎ', 'mà'], ['bā', 'bá', 'bǎ', 'bà'], ['shī', 'shí', 'shǐ', 'shì'], ['yī', 'yí', 'yǐ', 'yì'],
    ['jī', 'jí', 'jǐ', 'jì'], ['qī', 'qí', 'qǐ', 'qì'], ['zhī', 'zhí', 'zhǐ', 'zhì'], ['xī', 'xí', 'xǐ', 'xì'],
    ['wū', 'wú', 'wǔ', 'wù']
  ];

  var F2 = [
    { k: 'a', vn: 'a', tip: 'Mở miệng rộng, giống “a” tiếng Việt.', py: 'mā', zh: '妈' },
    { k: 'o', vn: 'ô', tip: 'Tròn môi, gần “ô” kéo nhẹ thành “uô” (bo gần như “buô”), không phải “o” mở của tiếng Việt.', py: 'bō', zh: '波' },
    { k: 'e', vn: 'ơ', tip: 'Không đọc như “e” tiếng Việt. Mở miệng vừa, lưỡi kéo về sau, gần “ơ” hoặc “ưa” nhẹ.', py: 'gē', zh: '哥' },
    { k: 'i', vn: 'i', tip: 'Giống “i” tiếng Việt, môi dẹt.', py: 'bǐ', zh: '比' },
    { k: 'u', vn: 'u', tip: 'Tròn môi, giống “u” tiếng Việt.', py: 'bù', zh: '不' },
    { k: 'ü', vn: 'chu môi, lưỡi như “i”', tip: 'Lưỡi ở vị trí đọc “i”, môi chu tròn như đọc “u”. Tiếng Việt không có âm này, nhiều người đọc thành “uy” nhưng chưa chuẩn.', py: 'nǚ', zh: '女' }
  ];
  var SPECIAL_I = [['zhī', '知'], ['chī', '吃'], ['shī', '诗'], ['rì', '日'], ['zī', '资'], ['cì', '次'], ['sì', '四']];

  var I3 = [
    { g: 'Âm môi', k: 'b', tip: 'Gần “p” tiếng Việt (như trong “pin”), không bật hơi.', py: 'bā', zh: '八' },
    { g: 'Âm môi', k: 'p', tip: 'Như b nhưng bật hơi mạnh. Đặt tờ giấy trước miệng, giấy phải bay.', py: 'pā', zh: '趴' },
    { g: 'Âm môi', k: 'm', tip: 'Như “m” tiếng Việt.', py: 'mā', zh: '妈' },
    { g: 'Âm môi', k: 'f', tip: 'Như “ph” tiếng Việt.', py: 'fā', zh: '发' },
    { g: 'Âm đầu lưỡi', k: 'd', tip: 'Gần “t” tiếng Việt (như “ta”), không bật hơi.', py: 'dā', zh: '搭' },
    { g: 'Âm đầu lưỡi', k: 't', tip: 'Gần “th” tiếng Việt, bật hơi mạnh.', py: 'tā', zh: '他' },
    { g: 'Âm đầu lưỡi', k: 'n', tip: 'Như “n” tiếng Việt.', py: 'ná', zh: '拿' },
    { g: 'Âm đầu lưỡi', k: 'l', tip: 'Như “l” tiếng Việt.', py: 'lā', zh: '拉' },
    { g: 'Âm gốc lưỡi', k: 'g', tip: 'Gần “c” hoặc “k” tiếng Việt (như “ca”), không bật hơi.', py: 'gē', zh: '哥' },
    { g: 'Âm gốc lưỡi', k: 'k', tip: 'Như g nhưng bật hơi mạnh từ họng.', py: 'kē', zh: '科' },
    { g: 'Âm gốc lưỡi', k: 'h', tip: 'Gần “kh” nhẹ, hơi xát ở họng.', py: 'hē', zh: '喝' },
    { g: 'Âm mặt lưỡi', k: 'j', tip: 'Gần “chi” tiếng Việt, lưỡi dẹt, không bật hơi.', py: 'jī', zh: '鸡' },
    { g: 'Âm mặt lưỡi', k: 'q', tip: 'Như j nhưng bật hơi mạnh.', py: 'qī', zh: '七' },
    { g: 'Âm mặt lưỡi', k: 'x', tip: 'Gần “xi” tiếng Việt, lưỡi dẹt và đưa ra trước.', py: 'xī', zh: '西' },
    { g: 'Âm uốn lưỡi', k: 'zh', tip: 'Gần “tr” tiếng Việt, cong đầu lưỡi lên, không bật hơi.', py: 'zhī', zh: '知' },
    { g: 'Âm uốn lưỡi', k: 'ch', tip: 'Như zh nhưng bật hơi mạnh.', py: 'chī', zh: '吃' },
    { g: 'Âm uốn lưỡi', k: 'sh', tip: 'Gần “s” miền Nam: cong đầu lưỡi, hơi xát.', py: 'shī', zh: '诗' },
    { g: 'Âm uốn lưỡi', k: 'r', tip: 'Cong lưỡi như sh nhưng có rung thanh quản, gần “r” miền Nam. Lưỡi không rung.', py: 'rì', zh: '日' },
    { g: 'Âm đầu lưỡi răng', k: 'z', tip: 'Gần “tơ” (ts), đầu lưỡi chạm răng, không bật hơi.', py: 'zī', zh: '资' },
    { g: 'Âm đầu lưỡi răng', k: 'c', tip: 'Như z nhưng bật hơi mạnh.', py: 'cì', zh: '次' },
    { g: 'Âm đầu lưỡi răng', k: 's', tip: 'Như “x” tiếng Việt (trong “xa”).', py: 'sì', zh: '四' }
  ];
  var PAIRS = [['b', 'p'], ['d', 't'], ['g', 'k'], ['j', 'q'], ['zh', 'ch'], ['z', 'c']];

  var F4 = [
    { g: 'Vận mẫu kép', k: 'ai', tip: 'Gần “ai” tiếng Việt.', py: 'ài', zh: '爱' },
    { g: 'Vận mẫu kép', k: 'ei', tip: 'Gần “ây” tiếng Việt (mei gần “mây”).', py: 'méi', zh: '没' },
    { g: 'Vận mẫu kép', k: 'ao', tip: 'Gần “ao” tiếng Việt.', py: 'hǎo', zh: '好' },
    { g: 'Vận mẫu kép', k: 'ou', tip: 'Gần “âu” tiếng Việt.', py: 'ōu', zh: '欧' },
    { g: 'Vận mẫu kép', k: 'ia', tip: 'Gần “ia” tiếng Việt (jia gần “chia”).', py: 'jiā', zh: '家' },
    { g: 'Vận mẫu kép', k: 'ie', tip: 'Gần “iê” tiếng Việt.', py: 'xiè', zh: '谢' },
    { g: 'Vận mẫu kép', k: 'ua', tip: 'Gần “oa” tiếng Việt.', py: 'huā', zh: '花' },
    { g: 'Vận mẫu kép', k: 'uo', tip: 'Gần “ua” hoặc “uô” tiếng Việt.', py: 'wǒ', zh: '我' },
    { g: 'Vận mẫu mũi', k: 'an', tip: 'Kết thúc bằng n, như “an” tiếng Việt.', py: 'shān', zh: '山' },
    { g: 'Vận mẫu mũi', k: 'ang', tip: 'Kết thúc bằng ng, như “ang” tiếng Việt.', py: 'shàng', zh: '上' },
    { g: 'Vận mẫu mũi', k: 'en', tip: 'Gần “ân” tiếng Việt.', py: 'rén', zh: '人' },
    { g: 'Vận mẫu mũi', k: 'eng', tip: 'Gần “âng” hoặc “ơng” tiếng Việt.', py: 'fēng', zh: '风' },
    { g: 'Vận mẫu mũi', k: 'in', tip: 'Gần “in” tiếng Việt.', py: 'nín', zh: '您' },
    { g: 'Vận mẫu mũi', k: 'ing', tip: 'Gần “inh” hoặc “ing” tiếng Việt.', py: 'xīng', zh: '星' },
    { g: 'Vận mẫu mũi', k: 'ong', tip: 'Gần “ung” tiếng Việt (ong gần “ung”).', py: 'zhōng', zh: '中' }
  ];
  var NASAL_PAIRS = [['an', 'ang'], ['en', 'eng'], ['in', 'ing']];

  var WORDS = [
    { py: 'nǐ hǎo', zh: '你好', vi: 'Xin chào', n: 'Hai thanh 3 liền nhau: chữ đầu đọc như thanh 2 (đọc là ní hǎo).' },
    { py: 'xiè xie', zh: '谢谢', vi: 'Cảm ơn', n: 'Chữ thứ hai đọc thanh nhẹ.' },
    { py: 'zài jiàn', zh: '再见', vi: 'Tạm biệt' },
    { py: 'duì bu qǐ', zh: '对不起', vi: 'Xin lỗi', n: 'Chữ bu đọc nhẹ.' },
    { py: 'méi guān xi', zh: '没关系', vi: 'Không sao đâu', n: 'Chữ xi đọc nhẹ.' },
    { py: 'wǒ shì Yuè nán rén', zh: '我是越南人', vi: 'Tôi là người Việt Nam' },
    { py: 'bù shì', zh: '不是', vi: 'Không phải', n: '不 đứng trước thanh 4 đọc là bú (từ điển vẫn ghi bù).' },
    { py: 'yī gè', zh: '一个', vi: 'Một cái', n: '一 đứng trước thanh 4 đọc là yí (từ điển vẫn ghi yī).' },
    { py: 'lǎo shī', zh: '老师', vi: 'Thầy hoặc cô giáo' },
    { py: 'péng you', zh: '朋友', vi: 'Bạn bè', n: 'Chữ you đọc nhẹ.' },
    { py: 'chī fàn', zh: '吃饭', vi: 'Ăn cơm' },
    { py: 'hǎo chī', zh: '好吃', vi: 'Ngon' }
  ];

  var RULES = [
    { q: 'Viết đúng của j + ü + e là?', a: 'jue', o: ['jüe', 'jyue', 'jwe'], w: 'Sau j, q, x thì ü viết thành u thường.' },
    { q: 'Viết đúng của q + ü + an là?', a: 'quan', o: ['qüan', 'qyan', 'qwan'], w: 'Sau j, q, x thì ü viết thành u thường.' },
    { q: 'Viết đúng của x + ü + n là?', a: 'xun', o: ['xün', 'xyn', 'xuen'], w: 'Sau j, q, x thì ü viết thành u thường.' },
    { q: 'Viết đúng của n + ü là?', a: 'nü', o: ['nu', 'nyu', 'nwu'], w: 'Sau n và l thì ü giữ nguyên để khác với u.' },
    { q: 'Viết đúng của l + iou là?', a: 'liu', o: ['liou', 'liw', 'lio'], w: 'iou viết tắt thành iu khi có thanh mẫu.' },
    { q: 'Viết đúng của g + uei là?', a: 'gui', o: ['guei', 'guy', 'gue'], w: 'uei viết tắt thành ui khi có thanh mẫu.' },
    { q: 'Viết đúng của k + uen là?', a: 'kun', o: ['kuen', 'kuin', 'kon'], w: 'uen viết tắt thành un khi có thanh mẫu.' },
    { q: 'Vận mẫu ü đứng một mình (không có thanh mẫu) viết là?', a: 'yu', o: ['wu', 'ü', 'yü'], w: 'Không có thanh mẫu thì ü viết thành yu.' },
    { q: 'Vận mẫu u đứng một mình viết là?', a: 'wu', o: ['yu', 'u', 'vu'], w: 'Không có thanh mẫu thì u viết thành wu.' },
    { q: 'Vận mẫu i đứng một mình viết là?', a: 'yi', o: ['wi', 'i', 'yei'], w: 'Không có thanh mẫu thì i viết thành yi.' }
  ];

  /* ---------- Tiện ích ---------- */
  function rnd(n) { return Math.floor(Math.random() * n); }
  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = rnd(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function sample(a, n) { return shuffle(a).slice(0, n); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function lsGet(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }

  function col(s) { return '<span class="py-t' + toneOf(s) + '">' + esc(s) + '</span>'; }
  function colAll(phrase) { return phrase.split(' ').map(col).join(' '); }
  function contour(t, w) {
    return '<svg class="py-svg" viewBox="0 0 60 40" width="' + w + '" height="' + Math.round(w * 2 / 3) + '" role="img" aria-label="Đường cao độ ' + TONE_NAME[t - 1].toLowerCase() + '">' +
      '<line x1="4" y1="36" x2="56" y2="36" stroke="currentColor" stroke-width=".5" opacity=".3"/><line x1="4" y1="6" x2="56" y2="6" stroke="currentColor" stroke-width=".5" opacity=".3"/>' +
      '<path d="' + CONTOUR[t - 1] + '" fill="none" stroke="' + TCOL[t - 1] + '" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  }

  /* ---------- Giọng đọc của máy ---------- */
  var synth = (global.speechSynthesis && global.SpeechSynthesisUtterance) ? global.speechSynthesis : null;
  function zhVoice() {
    if (!synth) return null;
    var vs = synth.getVoices() || [];
    var zh = vs.filter(function (v) { return /^zh[-_]CN/i.test(v.lang); });
    if (!zh.length) zh = vs.filter(function (v) { return /^zh/i.test(v.lang); });
    return zh[0] || null;
  }
  function audioOn() { return !!synth && P.audio !== 'off'; }
  function audioQuiz() { return audioOn() && (P.audio === 'on' || !!zhVoice()); }
  var warned = false;
  function speak(h) {
    if (!synth || !h) return;
    try {
      synth.cancel();
      var u = new global.SpeechSynthesisUtterance(h);
      u.lang = 'zh-CN';
      u.rate = 0.6;
      var v = zhVoice();
      if (v) u.voice = v;
      synth.speak(u);
      if (!v && !warned) {
        warned = true;
        global.alert('Máy này chưa có giọng đọc tiếng Hoa nên có thể không nghe được hoặc nghe sai. Hãy thử trên điện thoại có giọng tiếng Hoa.');
      }
    } catch (e) { /* bỏ qua */ }
  }
  function hearBtn(label, h) {
    return (audioOn() && h) ? '<button class="py-hear" data-py="hear" data-h="' + esc(h) + '" aria-label="Nghe ' + esc(label) + '">🔊</button>' : '';
  }

  /* ---------- Tiến độ ---------- */
  var P = null, V = null, Q = null, SP = null, el = null;
  function load() {
    var o = lsGet(KEY, {});
    return { passed: o.passed || {}, best: o.best || {}, unlockAll: !!o.unlockAll, audio: o.audio === 'on' || o.audio === 'off' ? o.audio : null };
  }
  function save() { lsSet(KEY, P); }
  function unlocked(l) { return l === 1 || P.unlockAll || !!P.passed[l - 1]; }

  var LEVELS = [
    { id: 1, name: 'Thanh điệu', sub: '4 thanh và thanh nhẹ' },
    { id: 2, name: 'Vận mẫu đơn', sub: 'a, o, e, i, u, ü' },
    { id: 3, name: 'Thanh mẫu', sub: '21 phụ âm đầu' },
    { id: 4, name: 'Vận mẫu kép và mũi', sub: 'ai, ei, an, ang, ong...' },
    { id: 5, name: 'Ghép vần', sub: 'Đánh vần, quy tắc viết, từ ngắn' }
  ];

  /* ---------- Bài kiểm tra ---------- */
  function mkq(prompt, ans, others, o) {
    o = o || {};
    var pool = others.filter(function (x, i) { return x !== ans && others.indexOf(x) === i; });
    var ids = shuffle([ans].concat(sample(pool, 3)));
    return {
      html: prompt, ans: ans, hear: o.hear || null, why: o.why || '',
      opts: ids.map(function (id) { return { id: id, html: o.fmt ? o.fmt(id) : esc(id) }; })
    };
  }

  function genTone(audio) {
    var qs = [], i, set, t, n = audio ? 3 : 4;
    for (i = 0; i < n; i++) {
      set = TONE_SETS[rnd(TONE_SETS.length)]; t = rnd(4) + 1;
      qs.push(mkq('Âm tiết ' + col(set[t - 1]) + ' có đường cao độ nào?', String(t), ['1', '2', '3', '4'],
        { fmt: function (id) { return contour(+id, 88); }, why: set[t - 1] + ' là ' + TONE_NAME[t - 1].toLowerCase() + ': ' + TONE_DESC[t - 1] + '.' }));
    }
    for (i = 0; i < 2; i++) {
      t = rnd(4) + 1;
      qs.push(mkq('Thanh nào có đặc điểm: <b>' + TONE_DESC[t - 1] + '</b>?', String(t), ['1', '2', '3', '4'],
        { fmt: function (id) { return TONE_NAME[+id - 1]; }, why: TONE_TIP[t - 1] }));
    }
    while (qs.length < QN) {
      if (audio) {
        set = TONE_SETS[rnd(TONE_SETS.length)]; t = rnd(4) + 1;
        qs.push(mkq('Nghe và chọn thanh điệu.', String(t), ['1', '2', '3', '4'],
          { hear: AUD[set[t - 1]], fmt: function (id) { return TONE_NAME[+id - 1]; }, why: 'Âm tiết này là ' + set[t - 1] + ' (' + TONE_NAME[t - 1].toLowerCase() + ').' }));
      } else {
        t = rnd(4) + 1;
        qs.push(mkq('Thanh nào có đặc điểm: <b>' + TONE_DESC[t - 1] + '</b>?', String(t), ['1', '2', '3', '4'],
          { fmt: function (id) { return TONE_NAME[+id - 1]; }, why: TONE_TIP[t - 1] }));
      }
    }
    return shuffle(qs);
  }

  function genFinals2() {
    var qs = [], i, f, keys = F2.map(function (x) { return x.k; });
    sample(F2, 4).forEach(function (x) {
      qs.push(mkq('Vận mẫu nào: “' + esc(x.tip) + '”', x.k, keys, { why: 'Đáp án: ' + x.k + '.' }));
    });
    sample(F2, 3).forEach(function (x) {
      qs.push(mkq('Vận mẫu <b>' + x.k + '</b> đọc gần với âm nào?', x.vn, F2.map(function (y) { return y.vn; }), { why: x.tip }));
    });
    f = SPECIAL_I[rnd(SPECIAL_I.length)];
    qs.push(mkq('Chữ i trong ' + col(f[0]) + ' đọc gần với âm nào?', 'ư', ['i', 'ê', 'u', 'ư'], { why: 'Sau zh, ch, sh, r, z, c, s thì i đọc gần “ư”.' }));
    return shuffle(qs);
  }

  function genInit3(audio) {
    var qs = [], keys = I3.map(function (x) { return x.k; }), i, pr, a;
    sample(I3, 4).forEach(function (x) {
      qs.push(mkq('Thanh mẫu nào: “' + esc(x.tip) + '”', x.k, keys, { why: 'Đáp án: ' + x.k + '.' }));
    });
    for (i = 0; i < 2; i++) {
      pr = PAIRS[rnd(PAIRS.length)];
      qs.push(mkq('Trong cặp <b>' + pr[0] + ' và ' + pr[1] + '</b>, âm nào bật hơi?', pr[1], keys, { why: pr[1] + ' bật hơi mạnh, ' + pr[0] + ' thì không.' }));
    }
    for (i = 0; i < 2; i++) {
      pr = PAIRS[rnd(PAIRS.length)]; a = pr[rnd(2)];
      var d = I3.filter(function (x) { return x.k === a; })[0];
      if (audio) qs.push(mkq('Nghe và chọn thanh mẫu.', a, [pr[0], pr[1], 'm', 'n'], { hear: d.zh, why: 'Âm này là ' + d.py + '.' }));
      else qs.push(mkq('Thanh mẫu nào: “' + esc(d.tip) + '”', a, keys, { why: 'Đáp án: ' + a + '.' }));
    }
    return shuffle(qs);
  }

  function genFinals4(audio) {
    var qs = [], keys = F4.map(function (x) { return x.k; }), i, pr, a, d;
    sample(F4, 3).forEach(function (x) {
      qs.push(mkq('Vận mẫu nào: “' + esc(x.tip) + '”', x.k, keys, { why: 'Đáp án: ' + x.k + '.' }));
    });
    var ng = ['ang', 'eng', 'ing', 'ong'], nn = ['an', 'en', 'in'], ot = ['ai', 'ei', 'ao', 'ou', 'ia', 'ie', 'ua', 'uo'];
    qs.push(mkq('Vận mẫu nào kết thúc bằng <b>-ng</b>?', ng[rnd(ng.length)], ot.concat(nn), { why: 'Vận mẫu mũi sau kết thúc bằng -ng: ang, eng, ing, ong.' }));
    qs.push(mkq('Vận mẫu nào kết thúc bằng <b>-n</b>?', nn[rnd(nn.length)], ot.concat(ng), { why: 'Vận mẫu mũi trước kết thúc bằng -n: an, en, in.' }));
    for (i = 0; i < 3; i++) {
      pr = NASAL_PAIRS[rnd(NASAL_PAIRS.length)]; a = pr[rnd(2)];
      d = F4.filter(function (x) { return x.k === a; })[0];
      if (audio) qs.push(mkq('Nghe và chọn vận mẫu.', a, [pr[0], pr[1], 'ai', 'ao'], { hear: d.zh, why: 'Âm này là ' + d.py + '.' }));
      else qs.push(mkq('Vận mẫu nào: “' + esc(d.tip) + '”', a, keys, { why: 'Đáp án: ' + a + '.' }));
    }
    return shuffle(qs);
  }

  function pickSyl() {
    var ini = INITS[rnd(INITS.length)], fs = SYL[ini].split(' ');
    return { ini: ini, fin: fs[rnd(fs.length)] };
  }
  function genSpell() {
    var qs = [], i, s, t, w, ans, wrong, d, r, vs, f;
    for (i = 0; i < 3; i++) {
      s = pickSyl(); t = rnd(4) + 1; w = s.ini + s.fin; ans = addTone(w, t);
      wrong = [1, 2, 3, 4].filter(function (x) { return x !== t; }).map(function (x) { return addTone(w, x); });
      d = wrongMark(w, t); if (d) wrong.unshift(d);
      qs.push(mkq('Ghép <b>' + s.ini + '</b> + <b>' + esc(dispFinal(s.ini, s.fin)) + '</b> + ' + TONE_NAME[t - 1].toLowerCase() + ' thành?', ans, wrong,
        { why: 'Đáp án: ' + ans + '. Dấu thanh đặt theo thứ tự a, rồi e hoặc o; iu thì đặt trên u; ui thì đặt trên i.' }));
    }
    for (i = 0; i < 2; i++) {
      s = pickSyl();
      vs = [];
      while (vs.length < 3) { var c = pickSyl(); var cw = c.ini + c.fin; if (vs.indexOf(cw) < 0) vs.push(cw); }
      var bad = null, fl = ['a', 'o', 'e', 'i', 'u', 'ai', 'ao', 'ou', 'an', 'ang'], tries = 0;
      while (!bad && tries < 60) {
        tries++;
        var bi = INITS[rnd(INITS.length)], bf = fl[rnd(fl.length)];
        if (!SET[bi + bf]) bad = bi + bf;
      }
      if (bad) qs.push(mkq('Âm tiết nào <b>không có</b> trong tiếng Hoa phổ thông?', bad, vs, { why: bad + ' không có trong bảng âm tiết.' }));
    }
    sample(RULES, 3).forEach(function (r2) {
      qs.push(mkq(esc(r2.q), r2.a, r2.o, { why: r2.w }));
    });
    var extra = [
      mkq('Hai thanh 3 liền nhau (như nǐ hǎo): chữ đầu đọc như thanh nào?', '2', ['1', '3', '4'], { fmt: function (id) { return TONE_NAME[+id - 1]; }, why: 'nǐ hǎo đọc là ní hǎo.' }),
      mkq('不 đứng trước thanh 4 (như bù shì) đọc là?', 'bú', ['bù', 'bǔ', 'bū'], { why: '不 + thanh 4 đọc là bú (từ điển vẫn ghi bù).' }),
      mkq('一 đứng trước thanh 4 (như yī gè) đọc là?', 'yí', ['yī', 'yǐ', 'yì'], { why: '一 + thanh 4 đọc là yí (từ điển vẫn ghi yī).' })
    ];
    while (qs.length < QN) qs.push(extra.splice(rnd(extra.length), 1)[0]);
    return shuffle(qs).slice(0, QN);
  }

  function genQuiz(l) {
    var a = audioQuiz();
    if (l === 1) return genTone(a);
    if (l === 2) return genFinals2();
    if (l === 3) return genInit3(a);
    if (l === 4) return genFinals4(a);
    return genSpell();
  }

  /* ---------- Giao diện ---------- */
  function card(big, py, zh, tip) {
    return '<div class="py-c"><div class="py-big">' + esc(big) + '</div><div class="py-tip">' + esc(tip) + '</div>' +
      '<div class="py-ex">' + (py ? col(py) : '') + hearBtn(py, zh) + '</div></div>';
  }
  function groups(list) {
    var out = '', g = '';
    list.forEach(function (x) {
      if (x.g !== g) { if (g) out += '</div>'; g = x.g; out += '<h3 class="py-h">' + esc(g) + '</h3><div class="py-grid">'; }
      out += card(x.k, x.py, x.zh, x.tip);
    });
    return out + '</div>';
  }

  function lessonHTML(l) {
    var h = '';
    if (l === 1) {
      h += '<p class="py-p">Một âm tiết pinyin gồm ba phần: <b>thanh mẫu</b> (phụ âm đầu), <b>vận mẫu</b> (vần) và <b>thanh điệu</b> (dấu), giống phụ âm đầu, vần và dấu của tiếng Việt. Ta học thanh điệu trước vì nó quyết định nghĩa: ' +
        col('mā') + ' (mẹ), ' + col('má') + ' (gai), ' + col('mǎ') + ' (ngựa), ' + col('mà') + ' (mắng).</p><div class="py-grid">';
      for (var t = 1; t <= 4; t++) {
        var s = TONE_SETS[0][t - 1];
        h += '<div class="py-c"><div class="py-big py-t' + t + '">' + s + '</div><div class="py-nm">' + TONE_NAME[t - 1] + ' · ' + TONE_DESC[t - 1] + '</div>' + contour(t, 92) +
          '<div class="py-tip">' + TONE_TIP[t - 1] + '</div><div class="py-ex">' + hearBtn(s, AUD[s]) + '</div></div>';
      }
      h += '</div><div class="py-c py-wide"><div class="py-nm">Thanh nhẹ (không có dấu)</div><div class="py-tip">Đọc nhẹ và ngắn, cao độ phụ thuộc chữ đứng trước. Ví dụ: māma, xièxie.</div></div>' +
        '<p class="py-note">Thanh điệu tiếng Hoa chỉ là cao độ lên xuống, không có thanh bẻ gãy giọng như ngã hay nặng. Phần so sánh với dấu tiếng Việt chỉ gần đúng.</p>';
    } else if (l === 2) {
      h += '<p class="py-p">Vận mẫu đơn là sáu âm cơ bản. Hai âm hay sai nhất với người Việt là <b>e</b> và <b>ü</b>.</p><div class="py-grid">';
      F2.forEach(function (x) { h += card(x.k, x.py, x.zh, x.tip); });
      h += '</div><h3 class="py-h">Chữ i đặc biệt</h3><p class="py-p">Sau zh, ch, sh, r, z, c, s thì i không đọc là “i” mà đọc gần “ư”. Lưỡi cong (zh, ch, sh, r) hoặc chạm răng (z, c, s).</p><div class="py-chips">';
      SPECIAL_I.forEach(function (x) { h += '<span class="py-chip">' + col(x[0]) + hearBtn(x[0], x[1]) + '</span>'; });
      h += '</div><p class="py-note">Phần “gần đúng” chỉ để định hướng, tai nghe mới là thước đo.</p>';
    } else if (l === 3) {
      h += '<p class="py-p">21 thanh mẫu chia theo vị trí phát âm. Điểm mấu chốt: <b>bật hơi</b> và <b>không bật hơi</b> đi theo cặp (b-p, d-t, g-k, j-q, zh-ch, z-c). Tiếng Việt không phân biệt hai loại này nên cần luyện.</p>' + groups(I3) +
        '<p class="py-note">Phần so sánh với tiếng Việt chỉ gần đúng. Thanh mẫu thường học cùng vận mẫu a hoặc e để đọc được.</p>';
    } else if (l === 4) {
      h += '<p class="py-p">Vận mẫu kép là hai nguyên âm liền nhau. Vận mẫu mũi kết thúc bằng n hoặc ng. Ba cặp hay nhầm: <b>an/ang, en/eng, in/ing</b>. Âm n chạm lợi bằng đầu lưỡi, âm ng thì lưỡi sau chạm vòm mềm.</p>' + groups(F4);
    } else {
      h += '<p class="py-p">Đây là bước đánh vần chính: ghép <b>thanh mẫu + vận mẫu + thanh điệu</b>. Chọn thanh mẫu, chọn vận mẫu có sẵn, chọn thanh, rồi bấm “Ghép”.</p><div id="pySpeller"></div>';
      h += '<h3 class="py-h">Quy tắc viết</h3><div class="py-rules">' +
        '<div class="py-rule"><b>Đặt dấu thanh.</b> Ưu tiên a, rồi e hoặc o. Với iu thì đặt trên u, với ui thì đặt trên i. Ví dụ: ' + col('hǎo') + ' ' + col('měi') + ' ' + col('duō') + ' ' + col('liù') + ' ' + col('guì') + '.</div>' +
        '<div class="py-rule"><b>ü.</b> Sau j, q, x thì ü viết thành u thường: ' + col('jù') + ' ' + col('qù') + ' ' + col('xù') + '. Sau n và l thì giữ ü: ' + col('nǚ') + ' ' + col('lǜ') + '.</div>' +
        '<div class="py-rule"><b>Viết tắt.</b> Khi có thanh mẫu: iou thành iu, uei thành ui, uen thành un. Ví dụ ' + col('liù') + ', ' + col('guì') + ', ' + col('kùn') + '.</div>' +
        '<div class="py-rule"><b>Không có thanh mẫu.</b> i thành yi, u thành wu, ü thành yu. Ví dụ ' + col('yī') + ' ' + col('wǔ') + ' ' + col('yǔ') + '.</div>' +
        '<div class="py-rule"><b>Đổi thanh.</b> Hai thanh 3 liền nhau: chữ đầu đọc như thanh 2 (nǐ hǎo đọc là ní hǎo). 不 hoặc 一 trước thanh 4 đọc là bú và yí.</div></div>';
      h += '<h3 class="py-h">Từ ngắn để luyện đọc</h3><div class="py-words">';
      WORDS.forEach(function (w) {
        h += '<div class="py-word"><div class="py-wp">' + colAll(w.py) + hearBtn(w.py, w.zh) + '</div><div class="py-wv">' + esc(w.vi) + '</div>' + (w.n ? '<div class="py-wn">' + esc(w.n) + '</div>' : '') + '</div>';
      });
      h += '</div>';
    }
    return h;
  }

  function spellerHTML() {
    var fins = SYL[SP.ini].split(' ');
    if (fins.indexOf(SP.fin) < 0) SP.fin = fins[0];
    var w = SP.ini + SP.fin, toned = addTone(w, SP.t), d = dispFinal(SP.ini, SP.fin), h = '';
    h += '<div class="py-lb">Thanh mẫu</div><div class="py-ch">' + INITS.map(function (x) { return '<button data-py="ini" data-v="' + x + '" aria-pressed="' + (x === SP.ini) + '">' + x + '</button>'; }).join('') + '</div>';
    h += '<div class="py-lb">Vận mẫu có thể ghép với ' + SP.ini + '</div><div class="py-ch">' + fins.map(function (x) { return '<button data-py="fin" data-v="' + x + '" aria-pressed="' + (x === SP.fin) + '">' + esc(dispFinal(SP.ini, x)) + '</button>'; }).join('') + '</div>';
    h += '<div class="py-lb">Thanh điệu</div><div class="py-ch">' + [1, 2, 3, 4, 5].map(function (x) { return '<button data-py="tone" data-v="' + x + '" aria-pressed="' + (x === SP.t) + '">' + (x < 5 ? x : 'nhẹ') + '</button>'; }).join('') + '</div>';
    h += '<div class="py-eq"><span>' + SP.ini + '</span><span class="py-op">+</span><span>' + esc(d) + '</span>';
    if (SP.step >= 1) h += '<span class="py-op">→</span><span>' + w + '</span>';
    if (SP.step >= 2) h += '<span class="py-op">+</span><span class="py-t' + SP.t + '">' + TONE_NAME[SP.t - 1].toLowerCase() + '</span><span class="py-op">→</span><span class="py-res py-t' + SP.t + '">' + toned + '</span>' + hearBtn(toned, AUD[toned]);
    h += '</div>';
    var note = '';
    if (d !== SP.fin) note += 'Sau ' + SP.ini + ', vận mẫu ' + esc(d) + ' viết thành ' + esc(SP.fin) + '. ';
    if (SP.fin === 'iu' || SP.fin === 'ui' || SP.fin === 'un') note += SP.fin + ' là cách viết tắt của ' + { iu: 'iou', ui: 'uei', un: 'uen' }[SP.fin] + '. ';
    if (audioOn() && SP.step >= 2 && !AUD[toned]) note += 'Chưa có âm mẫu cho âm tiết này nên không có nút nghe. ';
    h += '<p class="py-fb">' + (SP.step === 0 ? 'Bấm “Ghép” để nối thanh mẫu với vận mẫu.' : (SP.step === 1 ? 'Đã ghép thành “' + w + '”. Bấm “Ghép” để thêm thanh điệu.' : 'Dấu thanh đặt trên vận mẫu. Hãy đọc to rồi nghe lại.')) + (note ? ' ' + note : '') + '</p>';
    h += '<div class="py-row"><button class="py-btn py-pri" data-py="go">Ghép</button><button class="py-btn" data-py="reset">Làm lại</button></div>';
    if (SP.step >= 2) {
      h += '<div class="py-all">' + [1, 2, 3, 4].map(function (x) { var s = addTone(w, x); return '<div class="py-t' + x + '">' + s + hearBtn(s, AUD[s]) + '<small>' + TONE_NAME[x - 1] + '</small></div>'; }).join('') + '</div>';
    }
    return h;
  }
  function renderSpeller() { var b = el.querySelector('#pySpeller'); if (b) b.innerHTML = spellerHTML(); }

  function homeHTML() {
    var h = '<p class="py-p">Học đánh vần pinyin từng bước, như học vần tiếng Việt: thanh mẫu + vận mẫu + thanh điệu. Mỗi cấp có bài học ngắn và bài kiểm tra ' + QN + ' câu, đúng từ ' + PASS + ' câu thì mở cấp tiếp theo.</p>';
    h += '<div class="py-leg"><span class="py-t1">● thanh 1</span><span class="py-t2">● thanh 2</span><span class="py-t3">● thanh 3</span><span class="py-t4">● thanh 4</span></div><div class="py-levels">';
    LEVELS.forEach(function (L) {
      var ok = unlocked(L.id), st = P.passed[L.id] ? '✓ ' + (P.best[L.id] || PASS) + '/' + QN : (ok ? 'Chưa qua' : '🔒');
      h += '<button class="py-lv" data-py="open" data-l="' + L.id + '"' + (ok ? '' : ' aria-disabled="true"') + '><span class="py-n">' + L.id + '</span><span class="py-lt"><b>' + L.name + '</b><small>' + L.sub + '</small></span><span class="py-st' + (P.passed[L.id] ? ' py-ok' : '') + '">' + st + '</span></button>';
    });
    h += '</div><div class="py-levels py-rdent"><button class="py-lv" data-py="reader"><span class="py-n">📖</span><span class="py-lt"><b>Đọc</b><small>Dán đoạn văn, nghe đọc, 8 đoạn có sẵn</small></span><span class="py-st">Mở ›</span></button></div>';
    h += '<div class="py-set"><div class="py-line"><span>Âm thanh</span><span>' + (!synth ? 'Máy không hỗ trợ' : (audioOn() ? 'Đang bật' : 'Đang tắt')) + '</span></div>';
    h += '<div class="py-row">' + (synth ? '<button class="py-btn" data-py="audio">' + (audioOn() ? 'Tắt âm thanh' : 'Bật âm thanh') + '</button>' : '') +
      (P.unlockAll ? '' : '<button class="py-btn" data-py="unlock">Mở tất cả các cấp</button>') + '</div>';
    h += '<div class="py-row"><button class="py-btn" data-py="export">Sao lưu tiến độ</button><button class="py-btn" data-py="import">Nhập tiến độ</button><input type="file" accept="application/json,.json" hidden data-py="file"></div>';
    h += '<p class="py-note">Âm thanh dùng giọng đọc tiếng Hoa có sẵn của máy nên chất lượng tuỳ máy. Tiến độ lưu trên máy này, hãy sao lưu khi cần chuyển máy.</p>' +
      (!synth || !audioOn() || zhVoice() ? '' : '<p class="py-note">Chưa thấy giọng tiếng Hoa trên máy này nên có thể không nghe được. Các câu hỏi nghe sẽ tạm không xuất hiện trong bài kiểm tra.</p>') +
      '<p class="py-note">Nút 🔊 chỉ có ở những âm tiết đã có âm mẫu. Âm nào chưa có thì không hiện nút.</p></div>';
    return h;
  }

  function levelHTML(l) {
    var L = LEVELS[l - 1];
    return '<div class="py-bar"><button class="py-btn" data-py="home">&larr; Các cấp</button></div><h2 class="py-title">Cấp ' + l + ' · ' + L.name + '</h2>' + lessonHTML(l) +
      '<div class="py-row py-end"><button class="py-btn py-pri" data-py="quiz" data-l="' + l + '">Làm bài kiểm tra</button></div>';
  }

  function quizHTML() {
    var q = Q.list[Q.i], h = '<div class="py-bar"><button class="py-btn" data-py="level" data-l="' + Q.level + '">&larr; Bài học</button><span class="py-cnt">Câu ' + (Q.i + 1) + '/' + Q.list.length + '</span></div>';
    h += '<div class="py-prog"><span style="width:' + Math.round(Q.i / Q.list.length * 100) + '%"></span></div>';
    h += '<div class="py-q">' + q.html + '</div>';
    if (q.hear && audioOn()) h += '<button class="py-btn py-pri py-play" data-py="hear" data-h="' + esc(q.hear) + '">🔊 Nghe</button>';
    var two = q.opts.some(function (o) { return o.html.indexOf('<svg') >= 0 || o.html.length > 14; });
    h += '<div class="py-opts' + (two ? ' py-opts1' : '') + '">' + q.opts.map(function (o) { return '<button class="py-opt" data-py="ans" data-i="' + esc(o.id) + '">' + o.html + '</button>'; }).join('') + '</div>';
    h += '<p class="py-fb" id="pyFb"></p><div class="py-row" id="pyNext"></div>';
    return h;
  }

  function resultHTML() {
    var pass = Q.score >= PASS, h = '<div class="py-bar"><button class="py-btn" data-py="home">&larr; Các cấp</button></div>';
    h += '<h2 class="py-title">Kết quả: ' + Q.score + '/' + Q.list.length + '</h2>';
    h += '<p class="py-p">' + (pass ? (Q.level < 5 ? 'Bạn đã qua cấp ' + Q.level + '. Cấp ' + (Q.level + 1) + ' đã mở.' : 'Bạn đã hoàn thành cả năm cấp. Hãy đọc to các từ ngắn ở cấp 5 để luyện thêm.') : 'Cần đúng từ ' + PASS + ' câu để qua cấp. Hãy đọc lại bài học rồi thử lại.') + '</p>';
    h += '<div class="py-row"><button class="py-btn' + (pass ? '' : ' py-pri') + '" data-py="quiz" data-l="' + Q.level + '">Làm lại</button><button class="py-btn" data-py="level" data-l="' + Q.level + '">Xem bài học</button>' +
      (pass && Q.level < 5 ? '<button class="py-btn py-pri" data-py="open" data-l="' + (Q.level + 1) + '">Sang cấp ' + (Q.level + 1) + '</button>' : '') + '</div>';
    return h;
  }

  function render(keepScroll) {
    var y = global.scrollY;
    if (V.view === 'home') el.innerHTML = homeHTML();
    else if (V.view === 'level') el.innerHTML = levelHTML(V.level);
    else if (V.view === 'quiz') el.innerHTML = quizHTML();
    else if (V.view === 'reader') el.innerHTML = global.PinyinReader.html();
    else el.innerHTML = resultHTML();
    if (V.view !== 'reader' && global.PinyinReader) global.PinyinReader.stop();
    if (V.view === 'reader') global.PinyinReader.after();
    if (V.view === 'level' && V.level === 5) renderSpeller();
    global.scrollTo(0, keepScroll ? y : 0);
  }

  function answer(id) {
    var q = Q.list[Q.i];
    if (q.done) return;
    q.done = true;
    var ok = id === q.ans;
    if (ok) Q.score++;
    el.querySelectorAll('.py-opt').forEach(function (b) {
      b.disabled = true;
      if (b.getAttribute('data-i') === q.ans) b.classList.add('py-right');
      else if (b.getAttribute('data-i') === id) b.classList.add('py-wrong');
    });
    var fb = el.querySelector('#pyFb');
    fb.className = 'py-fb ' + (ok ? 'py-good' : 'py-bad');
    fb.textContent = (ok ? 'Đúng. ' : 'Chưa đúng. ') + q.why;
    var last = Q.i === Q.list.length - 1;
    el.querySelector('#pyNext').innerHTML = '<button class="py-btn py-pri" data-py="next">' + (last ? 'Xem kết quả' : 'Câu tiếp') + '</button>';
  }
  function finishQuiz() {
    if (Q.score >= PASS) { P.passed[Q.level] = true; }
    P.best[Q.level] = Math.max(P.best[Q.level] || 0, Q.score);
    save();
    V.view = 'result';
    render();
  }

  function exportProgress() {
    var blob = new Blob([JSON.stringify({ app: 'lich-viet-pinyin', version: 1, exportedAt: new Date().toISOString(), progress: { passed: P.passed, best: P.best, unlockAll: P.unlockAll, audio: P.audio }, reader: global.PinyinReader ? global.PinyinReader.exportData() : null }, null, 2)], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'lich-viet-pinyin.json';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 3000);
  }
  function importProgress(file, done) {
    var rd = new FileReader();
    rd.onload = function () {
      try {
        var o = JSON.parse(rd.result), p = o && o.progress;
        if (!p || typeof p !== 'object') throw new Error('format');
        [1, 2, 3, 4, 5].forEach(function (l) {
          if (p.passed && p.passed[l]) P.passed[l] = true;
          var b = p.best && Number(p.best[l]);
          if (b >= 0 && b <= QN) P.best[l] = Math.max(P.best[l] || 0, b);
        });
        if (p.unlockAll) P.unlockAll = true;
        save();
        if (global.PinyinReader && o.reader) global.PinyinReader.importData(o.reader);
        done(true);
      } catch (e) { done(false); }
    };
    rd.readAsText(file);
  }

  function onClick(e) {
    var t = e.target.closest('[data-py],[data-rd]');
    if (!t || !el.contains(t)) return;
    if (t.hasAttribute('data-rd')) { global.PinyinReader.click(t); return; }
    var a = t.getAttribute('data-py'), l = Number(t.getAttribute('data-l'));
    if (a === 'hear') { speak(t.getAttribute('data-h')); return; }
    if (a === 'home') { V.view = 'home'; render(); return; }
    if (a === 'open') { if (!unlocked(l)) return; V.view = 'level'; V.level = l; if (l === 5 && !SP) SP = { ini: 'b', fin: 'a', t: 1, step: 0 }; render(); return; }
    if (a === 'reader') { V.view = 'reader'; global.PinyinReader.open(); render(); return; }
    if (a === 'level') { V.view = 'level'; V.level = l; render(); return; }
    if (a === 'quiz') {
      Q = { level: l, list: genQuiz(l), i: 0, score: 0 };
      V.view = 'quiz'; V.level = l; render(); return;
    }
    if (a === 'ans') { answer(t.getAttribute('data-i')); return; }
    if (a === 'next') {
      if (Q.i >= Q.list.length - 1) finishQuiz(); else { Q.i++; render(); }
      return;
    }
    if (a === 'audio') { P.audio = audioOn() ? 'off' : 'on'; save(); if (P.audio === 'off' && synth) synth.cancel(); render(true); return; }
    if (a === 'unlock') { P.unlockAll = true; save(); render(true); return; }
    if (a === 'export') { exportProgress(); return; }
    if (a === 'import') { var f = el.querySelector('[data-py="file"]'); if (f) f.click(); return; }
    if (a === 'ini') { SP.ini = t.getAttribute('data-v'); SP.step = 0; renderSpeller(); return; }
    if (a === 'fin') { SP.fin = t.getAttribute('data-v'); SP.step = 0; renderSpeller(); return; }
    if (a === 'tone') { SP.t = Number(t.getAttribute('data-v')); SP.step = 0; renderSpeller(); return; }
    if (a === 'go') { if (SP.step < 2) SP.step++; renderSpeller(); return; }
    if (a === 'reset') { SP.step = 0; renderSpeller(); return; }
  }
  function onChange(e) {
    var t = e.target;
    if (t.getAttribute && t.getAttribute('data-py') === 'file' && t.files && t.files[0]) {
      importProgress(t.files[0], function (ok) { V.view = 'home'; render(); if (global.alert && !ok) global.alert('File không đúng định dạng.'); });
      t.value = '';
    }
  }

  function mount(container) {
    el = container;
    el.classList.add('py-root');
    if (!P) P = load();
    if (!V) V = { view: 'home', level: 1 };
    if (V.view === 'quiz' && !Q) V.view = 'home';
    if (V.view === 'reader' && global.PinyinReader) global.PinyinReader.open();
    el.addEventListener('click', onClick);
    el.addEventListener('change', onChange);
    el.addEventListener('input', function (e) { if (global.PinyinReader) global.PinyinReader.input(e.target); });
    if (global.PinyinReader) global.PinyinReader.init({ api: api, rerender: function () { render(); }, container: function () { return el; } });
    if (synth) { try { synth.getVoices(); } catch (x) { /* bỏ qua */ } synth.onvoiceschanged = function () { if (el && el.isConnected && V.view === 'home') render(true); }; }
    render();
  }

  var api = {
    toneOf: toneOf, addTone: addTone, AUD: AUD, VALID: VALID, MARKED: MARKED, UNMARK: UNMARK, zhVoice: zhVoice, esc: esc, col: col,
    get synth() { return audioOn() ? synth : null; }
  };
  global.Pinyin = {
    mount: mount,
    stop: function () { if (global.PinyinReader) global.PinyinReader.stop(); if (synth) { try { synth.cancel(); } catch (e) { /* bỏ qua */ } } },
    _t: { addTone: addTone, toneOf: toneOf, markIndex: markIndex, SYL: SYL, SET: SET, INITS: INITS, AUD: AUD, dispFinal: dispFinal, wrongMark: wrongMark,
      genQuiz: function (l, a) { return l === 1 ? genTone(a) : l === 2 ? genFinals2() : l === 3 ? genInit3(a) : l === 4 ? genFinals4(a) : genSpell(); },
      lessonHTML: lessonHTML, WORDS: WORDS, F2: F2, I3: I3, F4: F4, TONE_SETS: TONE_SETS, RULES: RULES, pickSyl: pickSyl,
      init: function () { P = load(); V = { view: 'home', level: 1 }; SP = { ini: 'b', fin: 'a', t: 1, step: 0 }; }, spellerHTML: spellerHTML }
  };
})(typeof window !== 'undefined' ? window : globalThis);