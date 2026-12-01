import '@fontsource/noto-serif/400.css';
import '@fontsource/noto-serif/400-italic.css';
import '@fontsource/noto-serif/600.css';
import '@fontsource/noto-serif/700.css';
import './ui/styles.css';
import Phaser from 'phaser';
import { app } from './app';
import { DEBUG } from './config';
import { BootScene } from './scenes/BootScene';
import { TitleScene } from './scenes/TitleScene';
import { UIManager } from './ui/UIManager';
import { WorldScene } from './world/WorldScene';

const ui = new UIManager(document.getElementById('ui')!);

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  backgroundColor: '#070605',
  scale: { mode: Phaser.Scale.RESIZE, width: window.innerWidth, height: window.innerHeight },
  render: { antialias: true, pixelArt: false, roundPixels: false, powerPreference: 'high-performance' },
  input: { mouse: { preventDefaultWheel: true } },
  scene: [BootScene, TitleScene, WorldScene],
});

app.init(game, ui);

// Wait for the UI font so canvas text (damage numbers, labels) uses it.
void document.fonts?.load("16px 'Noto Serif'");

// Debug handle (dev builds, or any build opened with ?debug) — used by e2e tests and for tinkering.
if (import.meta.env.DEV || DEBUG) (window as unknown as { __tmvd: unknown }).__tmvd = { app, game };
