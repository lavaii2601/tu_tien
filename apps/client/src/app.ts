import { newCharacter, parseSave, type NewCharacterOptions, type SaveData } from '@tmvd/shared';
import type Phaser from 'phaser';
import { loadDoll, playerDoll } from './art/maTuDoll';
import { SaveService } from './modules/save/SaveService';
import { GameSession } from './session/GameSession';
import { UIManager } from './ui/UIManager';
import type { WorldInit } from './world/WorldScene';

/**
 * Application controller: title ↔ world transitions. Scenes reach it through this module
 * instead of globals on window.
 *
 * Login is mandatory: every character lives on the server. A local copy per character
 * (SaveService.cacheSlot) is only a backup for saves that could not reach the server.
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
      onPlay: (id) => this.play(id),
      onCreate: (o) => this.create(o),
    });
  }

  private async play(id: string): Promise<void> {
    const api = this.saves.api;
    const r = await api.getCharacter(id);
    const parsed = parseSave(r.data);
    if (!parsed.ok) throw new Error(parsed.error);
    const slot = this.saves.cacheSlot(id);
    // A newer local backup means the last cloud save failed: continue from it and push it up.
    const backup = this.saves.loadLocal(slot);
    const useBackup = !!backup && backup.meta.updatedAt > parsed.save.meta.updatedAt;
    const save = useBackup ? backup : parsed.save;
    this.saves.saveLocal(slot, save);
    this.saves.setCloudLink(slot, id);
    if (playerDoll(save)) await loadDoll().catch(() => undefined); // else the drawn look stands in
    const session = this.start(save, slot, { id, version: r.version });
    if (useBackup) void session.saveNow(true);
  }

  private async create(o: NewCharacterOptions): Promise<void> {
    const save = newCharacter(o);
    const r = await this.saves.api.createCharacter(save);
    const slot = this.saves.cacheSlot(r.id);
    this.saves.saveLocal(slot, save);
    this.saves.setCloudLink(slot, r.id);
    if (playerDoll(save)) await loadDoll().catch(() => undefined);
    this.start(save, slot, { id: r.id, version: r.version });
  }

  private start(save: SaveData, slot: string, cloud: { id: string; version: number }): GameSession {
    const session = new GameSession(save, this.saves, slot);
    session.cloud = cloud;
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
