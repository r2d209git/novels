// 배경 목록
import { wash, glow, vignette } from './paint.js';
import { inn, innhill, ruins, snowroad, reeds, manor, banquet, hill } from './scenes-a.js';
import { manornight, emei, goldpeak, desert, firehall, crescent, daidu } from './scenes-b.js';
import { steppe, archive, wudang, hanriver, underwater, guiyun, tomb } from './scenes-c.js';
import { cliff, yangzhou, bloodmoon, bridge, huashan, huashandawn } from './scenes-d.js';
import { steppenight, ger } from './scenes-e.js';

const black = () => ({
  layers: [{ paint(c, S) { wash(c, S, [[0, '#020308'], [0.55, '#070a16'], [1, '#020308']]); glow(c, S.cx, 430, 420, '#26304f', 0.35); vignette(c, S, 0.7); } }],
});

export const SCENES = {
  inn, innhill, ruins, snowroad, reeds, manor, banquet, manornight, emei, goldpeak, desert, firehall, crescent, daidu,
  steppe, archive, wudang, hanriver, underwater, guiyun, tomb, cliff, yangzhou, bloodmoon, bridge, huashan, huashandawn, black,
  hill, steppenight, ger,
};
