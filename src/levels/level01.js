export const level01 = {
  id: 1,

  bounds: {
    x: 20,
    y: 20,
    width: 360,
    height: 680,
  },

  spawn: {
    x: 200,
    y: 620,
  },

  hole: {
    x: 200,
    y: 100,
    radius: 13,
  },

  obstacles: [
    {
      type: "rectangle",

      x: 200,
      y: 360,

      width: 65,
      height: 65,

      rotation: Math.PI / 4,
    },
  ],
};
