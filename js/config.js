// All tunable numbers live here: no magic numbers elsewhere.
export const WORLD = { width: 800, height: 500 };
export const RENDER_SCALE = 2;
export const BALL = {
  radius: 7,
  maxSpeed: 760,
  dragMax: 140,
  stopSpeed: 10,
  wallBounce: 0.8,
  minPower: 0.05,
};
export const PHYSICS = {
  step: 1 / 240,
  friction: 1.2,
  sandFriction: 6,
  bumperBounce: 1.2,
  holeRadius: 12,
  captureSpeed: 380,
};
export const SINK_ANIM = { spinTime: 0.6, totalTime: 0.95, spinSpeed: 16 };
export const SPLASH_ANIM = { sinkTime: 0.45, totalTime: 1.0 };
export const INTRO = {
  dropStart: 0.55,
  dropTime: 0.5,
  dropHeight: 90,
  total: 1.7,
};
export const BANNER_TIME = 2.4;
export const AMBIENT = {
  butterflies: 3,
  butterflySpeed: [10, 18],
  flapRate: 7,
};
export const GAMEPAD = { deadzone: 0.3, chargeTime: 1.1, fineTurn: 0.9 };
export const FAIRWAY_RECT = { x: 60, y: 60, w: 680, h: 380 };
export const BORDER_WALLS = [
  [40, 40, 720, 20],
  [40, 440, 720, 20],
  [40, 40, 20, 420],
  [740, 40, 20, 420],
];
export const STORAGE_KEY = "fairway.bestRound";

// Audio: drop your files into assets/audio/. Missing files are ignored gracefully.
export const AUDIO = {
  bgmSrc: "assets/audio/bgm.mp3",
  bgmVolume: 0.3,
  useSfxFiles: false, // set true after adding files to assets/audio/sfx/
  sfxDir: "assets/audio/sfx/",
  sfxVolume: 0.6,
  sfxFiles: {
    shot: "putt.mp3",
    wall: "wall.mp3",
    bumper: "bumper.mp3",
    sand: "sand.mp3",
    splash: "splash.mp3",
    cup: "cup.mp3",
    land: "land.mp3",
    whoosh: "whoosh.mp3",
    click: "click.mp3",
    win: "win.mp3",
  },
};
