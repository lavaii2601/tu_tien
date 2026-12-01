import { monsterBaseStats, tierOfLevel, type MonsterDef, type MonsterVisual, type Stats } from '@tmvd/shared';
import Phaser from 'phaser';
import { isFlying } from '../../art/creatures';
import type { BossController } from '../boss/BossController';
import { MonsterAI } from '../monster/MonsterAI';
import type { WorldScene } from '../WorldScene';
import { Actor, type Team } from './Actor';

export interface MonsterOpts {
  level?: number;
  visual?: MonsterVisual;
  name?: string;
  spawnId?: string;
  summoned?: boolean;
}

/** A hostile creature. Regular monsters use MonsterAI; bosses get a BossController. */
export class Monster extends Actor {
  readonly team: Team = 'enemy';
  readonly poise: number;
  readonly name: string;
  homeX: number;
  homeY: number;
  target: Actor | null = null;
  aggroed = false;
  targetable = true;
  ai: MonsterAI | null = null;
  boss: BossController | null = null;
  readonly spawnId?: string;
  readonly summoned: boolean;
  private readonly base: Stats;
  private readonly hpBar: Phaser.GameObjects.Graphics;
  private label: Phaser.GameObjects.Text | null = null;
  private barTimer = 0;
  readonly visual: MonsterVisual;

  constructor(world: WorldScene, readonly def: MonsterDef, x: number, y: number, o: MonsterOpts = {}) {
    const v = o.visual ?? def.visual;
    super(world, x, y, def.radius, Math.max(0.6, v.scale * (v.body === 'humanoid' ? 0.9 : 1.1)));
    this.visual = v;
    this.name = o.name ?? def.name;
    this.level = o.level ?? def.level;
    this.element = def.element;
    this.tags = def.tags ?? [];
    this.poise = def.poise ?? 0;
    this.homeX = x;
    this.homeY = y;
    this.spawnId = o.spawnId;
    this.summoned = !!o.summoned;
    this.flying = isFlying(v.body);
    const b = monsterBaseStats(this.level, tierOfLevel(this.level), def);
    b.moveSpeed = def.speed;
    this.base = b;
    this.hp = b.maxHp;
    this.setSprite(world.tex.visual(v), v.scale);
    if (v.alpha !== undefined) this.sprite.setAlpha(v.alpha);
    this.hpBar = world.add.graphics();
    this.view.add(this.hpBar);
    const elite = this.tags.includes('elite');
    if (elite || def.boss) {
      this.label = world.add.text(0, 0, this.name, {
        fontFamily: "'Noto Serif', serif", fontSize: '13px', color: def.boss ? '#ffcf7a' : '#e8c8a0', stroke: '#140c08', strokeThickness: 3,
      }).setOrigin(0.5, 1);
      this.view.add(this.label);
    }
    if (def.ai !== 'boss') this.ai = new MonsterAI(this);
    this.face(Math.random() - 0.5, Math.random() - 0.5);
    this.sync();
  }

  baseStats(): Stats {
    return this.base;
  }

  get maxHp(): number {
    return this.base.maxHp;
  }

  get headHeight(): number {
    const h = this.visual.body === 'humanoid' ? 78 : this.visual.body === 'golem' || this.visual.body === 'treant' ? 92 : 62;
    return h * this.visual.scale * 0.5 + (this.flying ? 24 : 0);
  }

  /** Called by CombatSystem when damaged. */
  onDamaged(attacker: Actor | null): void {
    if (attacker && attacker.team !== this.team) {
      this.target = attacker;
      if (!this.aggroed) this.setAggro(true);
    }
    this.barTimer = 4;
    this.ai?.onDamaged();
  }

  setAggro(on: boolean): void {
    this.aggroed = on;
    if (on) this.world.onMonsterAggro(this);
  }

  onDeath(killer: Actor | null): void {
    this.world.onMonsterKilled(this, killer);
  }

  override update(dt: number): void {
    if (!this.alive) return;
    this.updateActor(dt);
    if (this.busy <= 0) {
      if (this.boss) this.boss.update(dt);
      else this.ai?.update(dt);
    }
    if (this.barTimer > 0) this.barTimer -= dt;
    this.drawBar();
    this.sync();
  }

  private drawBar(): void {
    const g = this.hpBar;
    g.clear();
    const y = -this.headHeight - 10;
    if (this.label) this.label.setPosition(0, y - 4);
    if (this.def.boss || this.hp >= this.base.maxHp || this.barTimer <= 0) return;
    const w = 38;
    const ratio = Math.max(0, this.hp / this.base.maxHp);
    g.fillStyle(0x120c0a, 0.75);
    g.fillRect(-w / 2 - 1, y - 1, w + 2, 6);
    g.fillStyle(this.tags.includes('elite') ? 0xe0a03a : 0xc0392b, 1);
    g.fillRect(-w / 2, y, w * ratio, 4);
    if (this.shield > 0) {
      g.fillStyle(0xffe08a, 0.9);
      g.fillRect(-w / 2, y - 3, w * Math.min(1, this.shield / this.base.maxHp), 2);
    }
  }

  override destroy(): void {
    this.boss?.dispose();
    super.destroy();
  }
}
