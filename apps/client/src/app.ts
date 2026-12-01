import { createNewSave, parseSave, type SaveData } from '@tmvd/shared';
import type Phaser from 'phaser';
import { SaveService } from './modules/save/SaveService';
import { GameSession } from './session/GameSession';
import { UIManager } from './ui/UIManager';
import type { WorldInit } from './world/WorldScene';

/**
 * Application controller: title ↔ world transitions. Scenes reach it through this module
 * instead of globals on window.
 */
class App {
  game!: Phaser.Game;
  readonly saves = new SaveService();
  ui!: UIManager;

  init(game: Phaser.Game, ui: UIManager): void {
    this.game = game;
    this.ui = ui;
  }

  showTitle(): void {
    this.ui.showTitle(this.saves, {
      onNew: (name, gender, hair, slot) => {
        const save = createNewSave(name, gender, hair);
        this.saves.deleteLocal(slot);
        this.saves.saveLocal(slot, save);
        this.start(save, slot);
      },
      onLoadLocal: (slot) => {
        const save = this.saves.loadLocal(slot);
        if (save) this.start(save, slot);
      },
      onLoadCloud: async (id) => {
        const r = await this.saves.api.getCharacter(id);
        const parsed = parseSave(r.data);
        if (!parsed.ok) throw new Error(parsed.error);
        const linked = this.saves.listLocal().find((s) => s.cloudId === id)?.slot;
        const slot = linked ?? this.saves.freeSlot() ?? 'slot3';
        this.saves.saveLocal(slot, parsed.save);
        this.saves.setCloudLink(slot, id);
        const session = this.start(parsed.save, slot);
        session.cloud = { id, version: r.version };
      },
    });
  }

  private start(save: SaveData, slot: string): GameSession {
    const session = new GameSession(save, this.saves, slot);
    this.ui.hideTitle();
    const init: WorldInit = {
      session,
      onReady: (api) => this.ui.attach(api),
      onExit: () => {
        this.ui.detach();
        this.game.scene.stop('World');
        this.game.scene.start('Title');
      },
    };
    this.game.scene.stop('Title');
    this.game.scene.start('World', init);
    return session;
  }
}

export const app = new App();
