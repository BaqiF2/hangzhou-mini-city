/* 基础数据：板块、坐标簇、近景场景配置 */
window.APP = window.APP || {};

APP.DISTRICTS = [
  { id: 'xihu', name: '西湖与湖滨', short: '西湖', theme: '湖山', color: '#2f7f8f' },
  { id: 'sishi', name: '寺院·山林·茶园', short: '灵隐龙井', theme: '山野', color: '#3f7a4e' },
  { id: 'song', name: '宋韵老城与街巷', short: '老城', theme: '老城', color: '#8a5b3d' },
  { id: 'yunhe', name: '大运河与桥西', short: '运河', theme: '运河', color: '#3b6f8c' },
  { id: 'xixi', name: '西溪湿地', short: '西溪', theme: '湿地', color: '#4a7f6a' },
  { id: 'qiantang', name: '钱塘江与现代城区', short: '钱塘江', theme: '江岸', color: '#3d6a92' },
  { id: 'wenbo', name: '文博艺术与亲子', short: '文博亲子', theme: '博物馆', color: '#7a5b86' },
  { id: 'liangzhu', name: '良渚与余杭山水', short: '良渚', theme: '遗址', color: '#6f7c46' },
  { id: 'xiaoshan', name: '湘湖·萧山·临平', short: '湘湖临平', theme: '湖山', color: '#3c7d77' },
  { id: 'fuyang', name: '富阳', short: '富阳', theme: '江村', color: '#59754f' },
  { id: 'linan', name: '临安', short: '临安', theme: '山野', color: '#4d6b4a' },
  { id: 'tonglu', name: '桐庐', short: '桐庐', theme: '江村', color: '#506f68' },
  { id: 'jiande', name: '建德', short: '建德', theme: '江村', color: '#4b6a7a' },
  { id: 'chunan', name: '淳安与千岛湖', short: '千岛湖', theme: '湖岛', color: '#2f7d86' }
];

/* 坐标簇：[x, y, 板块] —— 坐标基于 2048×1152 的全域全景 */
APP.CLUSTERS = {
  duanqiao:   [806, 452, 'xihu'],
  baidi:      [836, 468, 'xihu'],
  gushan:     [798, 438, 'xihu'],
  pinghu:     [776, 434, 'xihu'],
  sudi:       [850, 632, 'xihu'],
  yanggongdi: [762, 598, 'xihu'],
  santan:     [898, 578, 'xihu'],
  quyuan:     [772, 518, 'xihu'],
  huagang:    [826, 700, 'xihu'],
  liulang:    [1052, 648, 'xihu'],
  leifeng:    [566, 694, 'xihu'],
  jingci:     [598, 726, 'xihu'],
  yuewang:    [726, 474, 'xihu'],
  guozhuang:  [752, 552, 'xihu'],
  maojiabu:   [702, 652, 'xihu'],
  wuguitan:   [688, 690, 'xihu'],
  yuhuwan:    [700, 720, 'xihu'],
  taiziwan:   [764, 742, 'xihu'],
  beishanjie: [758, 486, 'xihu'],
  nanshanlu:  [824, 706, 'xihu'],
  hubin:      [1088, 596, 'xihu'],
  xiling:     [772, 446, 'xihu'],

  lingyin:    [248, 486, 'sishi'],
  feilaifeng: [218, 464, 'sishi'],
  yongfu:     [268, 452, 'sishi'],
  taoguang:   [256, 430, 'sishi'],
  faxi:       [330, 470, 'sishi'],
  fajing:     [314, 486, 'sishi'],
  fajing2:    [300, 500, 'sishi'],
  beigaofeng: [290, 400, 'sishi'],
  baoshishan: [806, 400, 'sishi'],
  baochu:     [790, 388, 'sishi'],
  zhiwuyuan:  [700, 408, 'sishi'],
  longjing:   [330, 520, 'sishi'],
  meijiawu:   [356, 566, 'sishi'],
  manjuelong: [392, 626, 'sishi'],
  yangmeiling:[376, 596, 'sishi'],
  jiuxi:      [432, 668, 'sishi'],
  jiuxi18:    [452, 690, 'sishi'],
  shililang:  [408, 520, 'sishi'],
  yunqi:      [474, 716, 'sishi'],
  hupao:      [666, 748, 'sishi'],
  yuhuangshan:[714, 780, 'sishi'],
  baguatai:   [806, 838, 'sishi'],

  hefang:     [1178, 470, 'song'],
  yujie:      [1206, 500, 'song'],
  wushan:     [1092, 580, 'song'],
  chenghuang: [1076, 600, 'song'],
  huxueyan:   [1134, 540, 'song'],
  huqingyutang:[1150, 522, 'song'],
  gulou:      [1206, 446, 'song'],
  shiwukui:   [1220, 480, 'song'],
  dajing:     [1192, 456, 'song'],
  wuliu:      [1090, 646, 'song'],
  deshougong:[1160, 512, 'song'],
  damanong:   [1176, 494, 'song'],

  gongchen:   [1528, 116, 'yunhe'],
  qiaoxi:     [1490, 168, 'yunhe'],
  xiaohe:     [1336, 232, 'yunhe'],
  xiaohepark: [1310, 262, 'yunhe'],
  dadoulu:    [1400, 300, 'yunhe'],
  xiangjisi:  [1374, 322, 'yunhe'],
  fuyicang:   [1420, 258, 'yunhe'],
  yunhebowu:  [1462, 196, 'yunhe'],
  gongyimeishu:[1478, 216, 'yunhe'],
  daojian:    [1442, 230, 'yunhe'],
  san:        [1426, 244, 'yunhe'],
  shan:       [1410, 258, 'yunhe'],
  wulinmen:   [1258, 372, 'yunhe'],

  xixipark:   [648, 352, 'xixi'],
  lvdi:       [700, 322, 'xixi'],
  shentankou: [678, 372, 'xixi'],
  hezhu:      [616, 318, 'xixi'],
  qiuxue:     [604, 372, 'xixi'],
  hongyuan:   [720, 392, 'xixi'],

  liuheta:    [1246, 770, 'qiantang'],
  qiantangbridge: [1300, 806, 'qiantang'],
  baita:      [1336, 838, 'qiantang'],
  jiangyangfan:[1132, 806, 'qiantang'],
  chengshiyangtai: [1704, 762, 'qiantang'],
  qianjiang:  [1742, 668, 'qiantang'],
  dajuyuan:   [1810, 724, 'qiantang'],
  aoti:       [1946, 872, 'qiantang'],
  binjiang:   [1524, 906, 'qiantang'],
  xixing:     [1566, 862, 'qiantang'],
  changhe:    [1498, 836, 'qiantang'],

  zhebozhijiang:[1196, 856, 'wenbo'],
  zheboxishan: [812, 520, 'wenbo'],
  ziranbowu:  [1104, 486, 'wenbo'],
  sichou:     [980, 764, 'wenbo'],
  chabo:      [706, 622, 'wenbo'],
  chabolongjing:[336, 556, 'wenbo'],
  hangzhoubowu:[1146, 526, 'wenbo'],
  meishuguan: [916, 726, 'wenbo'],
  dongman:    [1522, 984, 'wenbo'],
  dongwuyuan: [856, 780, 'wenbo'],
  shaoe:      [878, 800, 'wenbo'],
  songcheng:  [1048, 882, 'wenbo'],
  leyuan:     [1196, 930, 'wenbo'],
  jidi:       [1306, 976, 'wenbo'],

  liangzhugucheng:[338, 200, 'liangzhu'],
  liangzhubowu:[404, 214, 'liangzhu'],
  yaoshan:    [300, 152, 'liangzhu'],
  laohuling:  [358, 164, 'liangzhu'],
  banbenguan:[438, 252, 'liangzhu'],
  wenhuaun:   [428, 286, 'liangzhu'],
  pingyao:    [304, 262, 'liangzhu'],
  jingshan:   [262, 330, 'liangzhu'],
  jingshangu: [276, 310, 'liangzhu'],
  shuangxi:   [326, 306, 'liangzhu'],
  shangougu:  [208, 274, 'liangzhu'],

  xianghu:    [1618, 1042, 'xiaoshan'],
  kuahugiao:  [1534, 1082, 'xiaoshan'],
  tangqi:     [1786, 118, 'xiaoshan'],
  guangji:    [1768, 150, 'xiaoshan'],
  chaoshan:   [1934, 54, 'xiaoshan'],
  dingshanhu: [1842, 202, 'xiaoshan'],
  linping:    [1876, 286, 'xiaoshan'],

  longmen:    [306, 806, 'fuyang'],
  huanggongwang:[424, 782, 'fuyang'],
  fuchunguan: [362, 842, 'fuyang'],
  dongziguan: [282, 902, 'fuyang'],
  xinshadao:  [384, 902, 'fuyang'],
  geshan:     [426, 862, 'fuyang'],
  fuchuntaoyuan:[248, 950, 'fuyang'],
  yesheng:    [462, 930, 'fuyang'],

  qingshanhu: [72, 122, 'linan'],
  shuishanglin:[44, 100, 'linan'],
  tianmushan: [62, 222, 'linan'],
  damingshan:[134, 302, 'linan'],
  taihuyuan:  [92, 252, 'linan'],
  zhexidaxiagu:[162, 252, 'linan'],
  zhinan:     [98, 156, 'linan'],
  heqiao:     [112, 332, 'linan'],
  liuxijiang: [142, 352, 'linan'],
  linanbowu:  [172, 382, 'linan'],
  qianwangling:[182, 404, 'linan'],

  yaolin:     [332, 1002, 'tonglu'],
  yanziling:  [300, 1062, 'tonglu'],
  daqishan:   [382, 1022, 'tonglu'],
  tongjunshan:[362, 1064, 'tonglu'],
  chuiyun:    [322, 1042, 'tonglu'],
  luci:       [282, 1022, 'tonglu'],
  sheshe:     [250, 982, 'tonglu'],
  maoping:    [262, 1004, 'tonglu'],
  shenao:     [352, 1084, 'tonglu'],
  baiyunyuan:[302, 1104, 'tonglu'],

  meicheng:   [152, 782, 'jiande'],
  xinye:      [202, 852, 'jiande'],
  daciyan:    [222, 822, 'jiande'],
  lingqidong: [182, 832, 'jiande'],
  qiliyangfan:[122, 852, 'jiande'],
  xinanjiang: [142, 802, 'jiande'],
  dam:        [102, 742, 'jiande'],

  zhongxinhu: [142, 1002, 'chunan'],
  dongnanhu:  [202, 1022, 'chunan'],
  tianyushan: [172, 978, 'chunan'],
  shilin:     [212, 1052, 'chunan'],
  qinchuan:   [122, 1062, 'chunan'],
  xiajiang:   [162, 1082, 'chunan'],
  qilongxiang:[192, 1000, 'chunan'],
  wenyuan:    [132, 1022, 'chunan']
};

/* 近景场景：图片尺寸、遮挡层、船只航线、行人、车辆、动态特效、局部标点 */
APP.SCENES = {
  pano: {
    title: '杭州全域', img: 'assets/img/pano.webp', w: 2048, h: 1152,
    boats: [
      { p: [[820, 600], [900, 540], [980, 590], [950, 660], [860, 665], [820, 600]], t: 'painted', n: 2, s: 0.55 },
      { p: [[1240, 300], [1360, 250], [1480, 200], [1600, 150], [1710, 110]], t: 'bus', n: 1, s: 0.5 },
      { p: [[1240, 1100], [1420, 980], [1600, 860], [1780, 740], [1900, 660]], t: 'ship', n: 1, s: 0.45 },
      { p: [[180, 1040], [260, 980], [340, 1010], [360, 1090], [260, 1120], [180, 1040]], t: 'row', n: 1, s: 0.4 }
    ],
    walkers: [
      { p: [[960, 700], [1010, 660], [1060, 620], [1100, 600], [1140, 630], [1100, 680], [1030, 720], [960, 700]], n: 5 },
      { p: [[1490, 200], [1520, 160], [1540, 120], [1500, 150], [1470, 190], [1490, 200]], n: 3 }
    ],
    cars: [
      { p: [[1080, 1030], [1220, 940], [1360, 850], [1500, 760]], n: 2, s: 0.8 },
      { p: [[1420, 520], [1560, 560], [1700, 600], [1840, 640]], n: 2, s: 0.7 }
    ],
    riders: [
      { p: [[1100, 720], [1150, 690], [1200, 730], [1160, 770], [1100, 720]], n: 2 }
    ],
    fx: ['egrets', 'petals', 'sparkle'],
    lights: [ [[1120, 700], [1260, 760], [1400, 820]], [[1420, 560], [1600, 600], [1760, 640]] ],
    sparkle: [[ [760, 520], [1000, 500], [1040, 660], [780, 690] ]]
  },
  xihu: {
    title: '西湖 · 三潭印月', img: 'assets/img/xihu.webp', w: 1536, h: 1536,
    boats: [
      { p: [[560, 900], [640, 760], [660, 600], [560, 500], [420, 560], [400, 760], [480, 880], [560, 900]], t: 'row', n: 2, s: 0.45 },
      { p: [[960, 950], [1060, 830], [1120, 700], [1060, 600]], t: 'painted', n: 1, s: 0.5 }
    ],
    walkers: [
      { p: [[980, 1080], [900, 1140], [780, 1180], [660, 1200]], n: 3 },
      { p: [[440, 620], [520, 560], [610, 540], [680, 580]], n: 2 }
    ],
    fx: ['egrets', 'petals', 'sparkle'],
    sparkle: [[[380, 520], [700, 480], [720, 900], [400, 940]]],
    pois: [['santan', 560, 600], ['sudi', 700, 1060], ['liulang', 1080, 980]]
  },
  gongchen: {
    title: '拱宸桥 · 桥西', img: 'assets/img/gongchen.webp', w: 1536, h: 1536,
    occl: [{ img: 'assets/img/occl_gongchen.png', x: 300, y: 360, w: 1030, h: 560 }],
    boats: [
      { p: [[430, 240], [600, 420], [760, 610], [900, 830], [1030, 1080], [1180, 1330]], t: 'painted', n: 1, s: 0.32 },
      { p: [[1250, 1380], [1080, 1150], [930, 900], [820, 700]], t: 'row', n: 1, s: 0.4 }
    ],
    walkers: [
      { p: [[560, 700], [640, 660], [720, 620], [800, 590], [880, 560]], n: 3, bridge: true },
      { p: [[1050, 500], [1150, 520], [1250, 560], [1350, 620]], n: 3 },
      { p: [[600, 980], [700, 940], [800, 900], [900, 880]], n: 2 }
    ],
    fx: ['sparkle', 'steam'],
    steam: [[1080, 520]],
    sparkle: [[[350, 500], [700, 480], [1050, 850], [900, 1250], [400, 900]]],
    pois: [['gongchen', 700, 620], ['qiaoxi', 1180, 520], ['yunhebowu', 980, 1000], ['daojian', 800, 1080]]
  },
  duanqiao: {
    title: '断桥 · 白堤', img: 'assets/img/duanqiao.webp', w: 1536, h: 1536,
    occl: [{ img: 'assets/img/occl_duanqiao.png', x: 0, y: 460, w: 900, h: 460 }],
    boats: [
      { p: [[150, 1120], [300, 930], [440, 810], [620, 750], [850, 640], [1040, 470], [1120, 330]], t: 'row', n: 2, s: 0.38 }
    ],
    walkers: [
      { p: [[40, 700], [240, 660], [430, 610], [620, 560], [800, 520], [960, 470]], n: 3, bridge: true },
      { p: [[980, 300], [1060, 380], [1100, 480], [1060, 560]], n: 2 }
    ],
    fx: ['petals', 'sparkle', 'egrets'],
    sparkle: [[[0, 800], [760, 700], [1100, 950], [700, 1350], [0, 1350]]],
    pois: [['duanqiao', 450, 700], ['baidi', 760, 560], ['pinghu', 950, 300], ['beishanjie', 1180, 640]]
  },
  sudi: {
    title: '苏堤 · 花港', img: 'assets/img/sudi.webp', w: 1536, h: 1536,
    occl: [{ img: 'assets/img/occl_sudi.png', x: 420, y: 590, w: 610, h: 420 }],
    boats: [
      { p: [[180, 1180], [400, 980], [560, 890], [760, 840], [900, 700], [980, 500], [1020, 380]], t: 'row', n: 2, s: 0.34 }
    ],
    walkers: [
      { p: [[460, 760], [560, 720], [660, 690], [780, 650], [900, 620], [1000, 600]], n: 3, bridge: true },
      { p: [[300, 1300], [420, 1180], [540, 1060]], n: 2 }
    ],
    fx: ['petals', 'sparkle', 'egrets'],
    sparkle: [[[0, 700], [420, 780], [420, 1350], [0, 1350]]],
    pois: [['sudi', 560, 700], ['huagang', 960, 760], ['santan', 1000, 300]]
  },
  xianghu: {
    title: '湘湖 · 跨湖桥', img: 'assets/img/xianghu.webp', w: 1536, h: 1536,
    occl: [{ img: 'assets/img/occl_xianghu.png', x: 0, y: 180, w: 680, h: 360 }],
    boats: [
      { p: [[250, 1000], [330, 680], [380, 500], [420, 380], [460, 250], [620, 150]], t: 'row', n: 2, s: 0.36 }
    ],
    walkers: [
      { p: [[40, 300], [200, 320], [340, 350], [460, 390], [580, 420]], n: 2, bridge: true },
      { p: [[700, 900], [820, 850], [900, 780]], n: 2 }
    ],
    fx: ['sparkle', 'egrets'],
    sparkle: [[[0, 300], [400, 400], [400, 1200], [0, 1300]]],
    pois: [['xianghu', 450, 760], ['kuahugiao', 730, 650]]
  },
  tangqi: {
    title: '塘栖 · 广济桥', img: 'assets/img/tangqi.webp', w: 1536, h: 1536,
    occl: [{ img: 'assets/img/occl_tangqi.png', x: 180, y: 400, w: 1140, h: 500 }],
    boats: [
      { p: [[420, 1200], [500, 900], [560, 700], [640, 520], [720, 380], [800, 240]], t: 'painted', n: 2, s: 0.32 }
    ],
    walkers: [
      { p: [[260, 720], [420, 680], [600, 640], [780, 610], [960, 590]], n: 4, bridge: true },
      { p: [[1150, 800], [1250, 860], [1330, 930]], n: 2 }
    ],
    fx: ['sparkle', 'petals'],
    sparkle: [[[300, 500], [800, 500], [900, 1100], [400, 1200]]],
    pois: [['guangji', 620, 680], ['tangqi', 1000, 420]]
  },
  xiaohe: {
    title: '小河直街', img: 'assets/img/xiaohe.webp', w: 1536, h: 1536,
    occl: [{ img: 'assets/img/occl_xiaohe.png', x: 360, y: 380, w: 480, h: 340 }],
    boats: [
      { p: [[680, 980], [640, 800], [610, 640], [590, 480], [570, 300]], t: 'row', n: 1, s: 0.3 }
    ],
    walkers: [
      { p: [[380, 620], [460, 590], [560, 560], [660, 540]], n: 3, bridge: true },
      { p: [[900, 900], [1000, 940], [1100, 980]], n: 2 }
    ],
    fx: ['sparkle', 'steam'],
    steam: [[1150, 900]],
    sparkle: [[[420, 500], [800, 500], [800, 1100], [500, 1100]]],
    pois: [['xiaohe', 620, 560], ['xiaohepark', 940, 860]]
  },
  qianjiang: {
    title: '钱江新城 · 城市阳台', img: 'assets/img/qianjiang.webp', w: 1536, h: 1536,
    boats: [
      { p: [[200, 1250], [500, 1120], [800, 1000], [1100, 900], [1400, 820]], t: 'ship', n: 1, s: 0.4 },
      { p: [[160, 1000], [300, 1080], [420, 1130]], t: 'row', n: 1, s: 0.35 }
    ],
    walkers: [
      { p: [[300, 1050], [500, 990], [700, 950], [900, 920], [1100, 900]], n: 4 },
      { p: [[900, 700], [1000, 730], [1100, 760]], n: 2 }
    ],
    cars: [
      { p: [[200, 800], [500, 860], [800, 900], [1100, 930]], n: 3, s: 0.8 },
      { p: [[700, 600], [900, 500], [1100, 420]], n: 2, s: 0.7 }
    ],
    fx: ['sparkle', 'glass'],
    sparkle: [[[0, 700], [1500, 760], [1536, 1400], [0, 1400]]],
    glass: [[700, 100, 800, 450]],
    pois: [['chengshiyangtai', 520, 1020], ['qianjiang', 900, 480], ['dajuyuan', 330, 400]]
  },
  aoti: {
    title: '奥体 · 莲花', img: 'assets/img/aoti.webp', w: 1536, h: 1536,
    boats: [
      { p: [[120, 980], [250, 800], [320, 620], [350, 440], [380, 300]], t: 'row', n: 1, s: 0.35 }
    ],
    walkers: [
      { p: [[600, 1350], [800, 1260], [1000, 1180], [1150, 1100]], n: 4 }
    ],
    cars: [
      { p: [[520, 900], [700, 820], [900, 760], [1100, 700]], n: 3, s: 0.8 }
    ],
    fx: ['sparkle'],
    sparkle: [[[0, 500], [400, 600], [420, 1200], [0, 1300]]],
    pois: [['aoti', 1150, 800], ['binjiang', 250, 700]]
  },
  liangzhu: {
    title: '良渚古城遗址公园', img: 'assets/img/liangzhu.webp', w: 1536, h: 1536,
    boats: [
      { p: [[120, 1150], [300, 1080], [480, 1000], [620, 900]], t: 'row', n: 1, s: 0.3 }
    ],
    walkers: [
      { p: [[500, 700], [600, 650], [700, 600], [800, 560]], n: 3 },
      { p: [[900, 1000], [1000, 950], [1100, 900]], n: 2 }
    ],
    fx: ['petals', 'egrets'],
    pois: [['liangzhugucheng', 620, 360], ['liangzhubowu', 480, 1120], ['laohuling', 1150, 650]]
  },
  xixi: {
    title: '西溪湿地', img: 'assets/img/xixi.webp', w: 1536, h: 1536,
    boats: [
      { p: [[100, 1000], [280, 900], [430, 800], [580, 880], [740, 780], [880, 880], [980, 1040]], t: 'row', n: 2, s: 0.32 },
      { p: [[1200, 300], [1050, 420], [900, 520]], t: 'row', n: 1, s: 0.36 }
    ],
    walkers: [
      { p: [[400, 480], [520, 440], [640, 420], [760, 460]], n: 4 },
      { p: [[820, 1200], [960, 1160], [1080, 1120]], n: 2 }
    ],
    fx: ['egrets', 'sparkle'],
    sparkle: [[[100, 700], [900, 600], [1000, 1200], [100, 1200]]],
    pois: [['xixipark', 600, 600], ['shentankou', 900, 700], ['hezhu', 1000, 1000], ['qiuxue', 400, 850]]
  },
  qiandao: {
    title: '千岛湖', img: 'assets/img/qiandao.webp', w: 1536, h: 1536,
    boats: [
      { p: [[300, 600], [500, 480], [700, 520], [860, 660], [900, 860], [700, 950], [480, 880], [300, 600]], t: 'ship', n: 1, s: 0.35 },
      { p: [[1000, 1100], [1150, 1000], [1300, 1080]], t: 'row', n: 1, s: 0.3 }
    ],
    fx: ['sparkle', 'egrets'],
    sparkle: [[[100, 400], [1200, 300], [1300, 1300], [100, 1300]]],
    pois: [['zhongxinhu', 560, 560], ['dongnanhu', 1050, 850], ['tianyushan', 300, 1050]]
  },
  fuchun: {
    title: '富春江 · 严子陵钓台', img: 'assets/img/fuchun.webp', w: 1536, h: 1536,
    boats: [
      { p: [[100, 900], [400, 760], [700, 620], [1000, 470], [1180, 320]], t: 'row', n: 2, s: 0.34 },
      { p: [[300, 1200], [500, 1100], [700, 1000]], t: 'painted', n: 1, s: 0.3 }
    ],
    walkers: [
      { p: [[900, 500], [1000, 450], [1100, 400]], n: 2 }
    ],
    fx: ['egrets', 'sparkle'],
    sparkle: [[[0, 700], [1100, 300], [1400, 900], [0, 1300]]],
    pois: [['yanziling', 1050, 360], ['luci', 300, 1120]]
  },
  xinanjiang: {
    title: '新安江 · 水电站', img: 'assets/img/xinanjiang.webp', w: 1536, h: 1536,
    boats: [
      { p: [[300, 1350], [500, 1150], [650, 1000]], t: 'row', n: 1, s: 0.3 },
      { p: [[900, 300], [1000, 220], [1100, 180]], t: 'ship', n: 1, s: 0.3 }
    ],
    walkers: [
      { p: [[200, 700], [300, 640], [380, 600]], n: 3 }
    ],
    fx: ['mist', 'egrets'],
    mist: [[760, 900]],
    pois: [['dam', 780, 480], ['meicheng', 260, 600]]
  },
  shuishang: {
    title: '青山湖 · 水上森林', img: 'assets/img/shuishang.webp', w: 1536, h: 1536,
    boats: [
      { p: [[150, 1200], [300, 950], [500, 750], [700, 550], [900, 400]], t: 'kayak', n: 2, s: 0.4 }
    ],
    walkers: [
      { p: [[200, 500], [400, 560], [600, 620], [800, 700]], n: 3 }
    ],
    fx: ['egrets', 'sparkle'],
    sparkle: [[[0, 500], [1536, 300], [1536, 1200], [0, 1300]]],
    pois: [['qingshanhu', 600, 900], ['shuishanglin', 500, 600], ['zhinan', 1050, 220]]
  },
  liuheta: {
    title: '六和塔 · 钱塘江大桥', img: 'assets/img/liuheta.webp', w: 1536, h: 1536,
    boats: [
      { p: [[140, 1300], [280, 1150], [420, 1020], [560, 920]], t: 'ship', n: 1, s: 0.35 }
    ],
    walkers: [
      { p: [[500, 1200], [640, 1140], [780, 1080], [920, 1040]], n: 3 }
    ],
    fx: ['sparkle', 'egrets'],
    sparkle: [[[0, 800], [900, 600], [1100, 1200], [0, 1400]]],
    pois: [['liuheta', 260, 600], ['qiantangbridge', 800, 520], ['baita', 700, 1050]]
  },
  lingyin: {
    title: '灵隐 · 飞来峰', img: 'assets/img/lingyin.webp', w: 1536, h: 1536,
    walkers: [
      { p: [[300, 1150], [420, 1080], [540, 1010], [660, 960]], n: 3 },
      { p: [[900, 700], [800, 760], [700, 820]], n: 2 }
    ],
    fx: ['mist', 'petals'],
    mist: [[720, 780]],
    pois: [['lingyin', 820, 480], ['feilaifeng', 220, 620], ['yongfu', 1120, 240]]
  },
  longjing: {
    title: '龙井 · 茶山', img: 'assets/img/longjing.webp', w: 1536, h: 1536,
    walkers: [
      { p: [[300, 1200], [500, 1080], [700, 980], [900, 900]], n: 3 },
      { p: [[1100, 500], [1000, 560], [900, 620]], n: 2 }
    ],
    fx: ['petals', 'egrets'],
    pois: [['longjing', 700, 900], ['shililang', 1100, 380]]
  },
  hefang: {
    title: '河坊街 · 南宋御街', img: 'assets/img/hefang.webp', w: 1536, h: 1536,
    walkers: [
      { p: [[700, 1400], [720, 1100], [740, 900], [760, 700], [780, 500]], n: 6 },
      { p: [[500, 900], [600, 880], [700, 860]], n: 3 }
    ],
    fx: ['petals'],
    pois: [['hefang', 720, 700], ['yujie', 760, 1000], ['gulou', 780, 420], ['huqingyutang', 420, 760]]
  },
  hubin: {
    title: '湖滨步行街', img: 'assets/img/hubin.webp', w: 1536, h: 1536,
    boats: [
      { p: [[1200, 300], [1150, 550], [1120, 800], [1150, 1050]], t: 'row', n: 1, s: 0.35 }
    ],
    walkers: [
      { p: [[600, 900], [750, 860], [900, 820], [1050, 780]], n: 4 }
    ],
    cars: [
      { p: [[300, 400], [400, 600], [500, 800], [600, 1000]], n: 2, s: 0.7 }
    ],
    fx: ['petals', 'sparkle'],
    sparkle: [[[1000, 300], [1400, 320], [1400, 1100], [1000, 1100]]],
    pois: [['hubin', 400, 700], ['liulang', 1100, 950]]
  },
  leifeng: {
    title: '雷峰塔 · 南山路', img: 'assets/img/leifeng.webp', w: 1536, h: 1536,
    boats: [
      { p: [[200, 500], [300, 660], [400, 800], [350, 950]], t: 'row', n: 2, s: 0.35 }
    ],
    walkers: [
      { p: [[700, 900], [600, 980], [500, 1050]], n: 3 },
      { p: [[1000, 800], [1100, 900], [1200, 1000]], n: 2 }
    ],
    cars: [
      { p: [[1100, 400], [1150, 600], [1200, 800], [1250, 1000]], n: 2, s: 0.75 }
    ],
    fx: ['petals', 'sparkle'],
    sparkle: [[[0, 300], [600, 400], [600, 1200], [0, 1200]]],
    pois: [['leifeng', 650, 360], ['jingci', 420, 640], ['nanshanlu', 1100, 850]]
  },
  chaoshan: {
    title: '超山梅林', img: 'assets/img/chaoshan.webp', w: 1536, h: 1536,
    walkers: [
      { p: [[300, 1300], [500, 1150], [700, 1000], [900, 880]], n: 3 }
    ],
    fx: ['petals', 'egrets'],
    pois: [['chaoshan', 700, 700]]
  }
};
