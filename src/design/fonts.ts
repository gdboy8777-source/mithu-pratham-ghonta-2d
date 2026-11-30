import {continueRender, delayRender, staticFile} from 'remotion';

let loaded = false;
export const ensureFonts = () => {
  if (loaded || typeof document === 'undefined') return;
  loaded = true;
  const handle = delayRender('Loading Hind Siliguri');
  const weights: [string, string][] = [
    ['400', 'HindSiliguri-Regular.ttf'],
    ['500', 'HindSiliguri-Medium.ttf'],
    ['600', 'HindSiliguri-SemiBold.ttf'],
    ['700', 'HindSiliguri-Bold.ttf'],
  ];
  Promise.all(
    weights.map(([w, f]) => {
      const face = new FontFace('Hind Siliguri', `url(${staticFile(`fonts/${f}`)})`, {weight: w});
      return face.load().then((ff) => {
        (document.fonts as unknown as {add: (f: FontFace) => void}).add(ff);
      });
    }),
  )
    .then(() => continueRender(handle))
    .catch((e) => {
      console.error(e);
      continueRender(handle);
    });
};
