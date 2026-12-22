// The optional intro only needs its own font. Never preload the rest of the site.
export const preloadTasks = () => [
  () => Promise.race([
    document.fonts?.load('600 1em "Pixelify Sans"') ?? Promise.resolve(),
    new Promise((resolve) => setTimeout(resolve, 1000)),
  ]),
];
