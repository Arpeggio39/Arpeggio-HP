const IMAGE_ROOT = "/images/maita/anniversary";

function illustration(
  id: string,
  fileName: string,
  alt: string,
  width: number,
  height: number,
  artist?: string,
) {
  const month = Number(id.split("-")[0]);
  return {
    id,
    month,
    alt,
    artist,
    width,
    height,
    src: `${IMAGE_ROOT}/gallery/${id}.webp`,
    thumbnail: `${IMAGE_ROOT}/gallery/${id}-thumb.webp`,
    original: `${IMAGE_ROOT}/${encodeURIComponent(`${month}月`)}/${encodeURIComponent(fileName)}`,
  };
}

export type AnniversaryIllustration = ReturnType<typeof illustration>;

export const illustrationMonths = [
  {
    month: 12,
    illustrations: [
      illustration(
        "12-1",
        "maita 5thAniv.png",
        "斜めに傾くマイタとカラフルな5周年ロゴ",
        899,
        1440,
      ),
      illustration(
        "12-2",
        "maita5th-dekaiinu.png",
        "手を額にかざすマイタとパステルカラーの背景",
        1440,
        1080,
        "dekaiinu",
      ),
      illustration(
        "12-3",
        "ういろうマイタお祝い1枚目.png",
        "木陰でこちらを振り返るマイタ",
        1440,
        1080,
        "ういろう",
      ),
      illustration(
        "12-4",
        "マイタ5周年イラスト_とりけちゅん.png",
        "宇宙空間に浮かぶマイタと太陽光パネル",
        1090,
        1440,
        "とりけちゅん",
      ),
    ],
  },
  {
    month: 1,
    illustrations: [
      illustration(
        "1-1",
        "あざらmaita5thAniv.png",
        "淡い緑の背景に描かれたマイタの記念ポスター",
        1440,
        1080,
        "あざら",
      ),
      illustration(
        "1-2",
        "ういろうマイタお祝い2枚目.PNG",
        "星の髪飾りをつけ、手をかざすマイタ",
        1440,
        1080,
        "ういろう",
      ),
      illustration(
        "1-3",
        "すい_マイタ5th.png",
        "星空を背景に光を手に載せるマイタ",
        1440,
        1080,
        "すい",
      ),
      illustration(
        "1-4",
        "ぱくちーMaita5th.png",
        "青い泡に囲まれ、手を伸ばすマイタ",
        1080,
        1440,
        "ぱくちー",
      ),
      illustration(
        "1-5",
        "ぽんマイタ5th.png",
        "淡い光が差す中に立つマイタ",
        1440,
        1080,
        "ぽん",
      ),
    ],
  },
  {
    month: 2,
    illustrations: [
      illustration(
        "2-1",
        "YK_bionmaita5thaniv.png",
        "青空を背にしたマイタと青い5周年の文字",
        1080,
        1440,
        "YK",
      ),
      illustration(
        "2-2",
        "maita.5th anniverssary.end.png",
        "色鮮やかなパーティー風のマイタ",
        1080,
        1440,
      ),
      illustration(
        "2-3",
        "みた_マイタ5周年イラスト.png",
        "上から光が差す中で手を差し伸べるマイタ",
        1080,
        1440,
        "みた",
      ),
      illustration(
        "2-4",
        "マイタ5周年記念イラスト_円周率.png",
        "色とりどりのライトを背に両手を広げるマイタ",
        1440,
        1080,
        "円周率",
      ),
    ],
  },
  {
    month: 3,
    illustrations: [
      illustration(
        "3-1",
        "Nekono__Maita 5th aniv.jpg",
        "カラフルな光に包まれたマイタの横顔",
        1080,
        1440,
        "Nekono",
      ),
      illustration(
        "3-2",
        "aru_マイタ5周年.png",
        "草花のそばで飲み物を手にするマイタ",
        1080,
        1440,
        "aru",
      ),
      illustration(
        "3-3",
        "たとたと_マイタ5周年.png",
        "料理を前にして微笑むマイタ",
        1080,
        1440,
        "たとたと",
      ),
      illustration(
        "3-4",
        "れんれん_マイタ5周年.png",
        "星空に寝そべり、手を伸ばすマイタ",
        1440,
        1080,
        "れんれん",
      ),
      illustration(
        "3-5",
        "魚林＿マイタ5周年.png",
        "お祝いの飾りと食べ物に囲まれたマイタ",
        1080,
        1440,
        "魚林",
      ),
    ],
  },
  {
    month: 6,
    illustrations: [
      illustration(
        "6-1",
        "とりけちゅん.png",
        "青と赤を基調にした雑誌の表紙風イラスト",
        1080,
        1440,
        "とりけちゅん",
      ),
      illustration(
        "6-2",
        "はるぅ_修正版.png",
        "青空の下で笑顔でピースするマイタ",
        1440,
        1080,
        "みぞれん",
      ),
    ],
  },
  {
    month: 7,
    illustrations: [
      illustration(
        "7-1",
        "GA-CHAN_マイタ5周年.png",
        "ケーキと一緒に描かれた賑やかな5周年のお祝い",
        1440,
        1080,
        "GA-CHAN",
      ),
      illustration(
        "7-2",
        "あま＊_マイタ５周年.png",
        "青空の下、さまざまな衣装で並ぶマイタ",
        1440,
        1018,
        "あま＊",
      ),
      illustration(
        "7-3",
        "おねむ_マイタ5周年.png",
        "暗い青の背景で指を口元に当てるマイタ",
        1080,
        1440,
        "おねむ",
      ),
      illustration(
        "7-4",
        "くろ_マイタ5周年.png",
        "夕焼けの中、手を振るマイタ",
        1440,
        1080,
        "くろ",
      ),
      illustration(
        "7-5",
        "円周率_マイタ5周年.png",
        "光の帯と星の中に浮かぶマイタ",
        1440,
        1080,
        "円周率",
      ),
    ],
  },
  {
    month: 8,
    illustrations: [
      illustration(
        "8-1",
        "ささみ_マイタ5周年.png",
        "夕焼けを背にこちらへ手を伸ばすマイタ",
        1018,
        1440,
        "ささみ",
      ),
      illustration(
        "8-2",
        "はるさめ_マイタ周年絵.png",
        "惑星やお菓子が浮かぶ宇宙を旅するマイタ",
        1440,
        1080,
        "はるさめ",
      ),
      illustration(
        "8-3",
        "半片_マイタ5周年.png",
        "赤い5周年の文字を背負うマイタと小さなマイタたち",
        1440,
        1080,
        "半片",
      ),
      illustration(
        "8-4",
        "社浦_マイタ5周年.png",
        "青い水中の光に包まれたマイタ",
        1440,
        1080,
        "社浦",
      ),
    ],
  },
];

export const allIllustrations = illustrationMonths.flatMap(
  ({ illustrations }) => illustrations,
);

const coverId = "6-2";

export const heroIllustrations = allIllustrations.toSorted(
  (first, second) =>
    Number(second.id === coverId) - Number(first.id === coverId),
);
