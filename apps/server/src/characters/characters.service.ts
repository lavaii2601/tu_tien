import { BadRequestException, ConflictException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { MVP_MAX_REALM, levelOf, parseSave, summarizeSave, type SaveData } from '@tmvd/shared';
import { config } from '../config.js';
import { STORAGE, type CharacterMeta, type Storage } from '../storage/storage.types.js';

/** Highest level reachable in this build (Trúc Cơ Viên Mãn). */
const MAX_LEVEL = levelOf(MVP_MAX_REALM, 3);

export interface CharacterView {
  id: string;
  name: string;
  level: number;
  summary: CharacterMeta['summary'];
  version: number;
  updatedAt: string;
}

/**
 * Cloud saves. The client stays authoritative in the MVP; the server validates the save
 * against the shared schema and rejects impossible states (light anti-cheat).
 * Multiplayer will move combat/progression authority here.
 */
@Injectable()
export class CharactersService {
  constructor(@Inject(STORAGE) private readonly storage: Storage) {}

  private validate(raw: unknown): SaveData {
    const r = parseSave(raw);
    if (!r.ok) throw new BadRequestException(r.error);
    const s = r.save;
    const level = levelOf(s.character.realm, s.character.stage);
    if (level > MAX_LEVEL) throw new BadRequestException('Cảnh giới vượt quá giới hạn của phiên bản này.');
    if (s.character.linhThach > 10_000_000) throw new BadRequestException('Linh thạch không hợp lệ.');
    return s;
  }

  private view(m: CharacterMeta): CharacterView {
    return { id: m.id, name: m.name, level: m.level, summary: m.summary, version: m.version, updatedAt: m.updatedAt };
  }

  async list(accountId: string): Promise<CharacterView[]> {
    return (await this.storage.listCharacters(accountId)).map((m) => this.view(m));
  }

  async get(accountId: string, id: string): Promise<{ id: string; version: number; data: SaveData }> {
    const c = await this.storage.getCharacter(accountId, id);
    if (!c) throw new NotFoundException('Không tìm thấy nhân vật.');
    return { id: c.id, version: c.version, data: c.data };
  }

  async create(accountId: string, raw: unknown): Promise<{ id: string; version: number }> {
    const save = this.validate(raw);
    if ((await this.storage.countCharacters(accountId)) >= config.maxCharactersPerAccount) {
      throw new BadRequestException(`Mỗi tài khoản tối đa ${config.maxCharactersPerAccount} nhân vật.`);
    }
    const c = await this.storage.createCharacter(accountId, save, summarizeSave(save));
    return { id: c.id, version: c.version };
  }

  async save(accountId: string, id: string, raw: unknown, version: number): Promise<{ id: string; version: number }> {
    const save = this.validate(raw);
    const r = await this.storage.updateCharacter(accountId, id, save, summarizeSave(save), version);
    if (r === null) throw new NotFoundException('Không tìm thấy nhân vật.');
    if (r === 'conflict') throw new ConflictException('Bản lưu trên máy chủ mới hơn bản trên máy này.');
    return { id: r.id, version: r.version };
  }

  async remove(accountId: string, id: string): Promise<{ ok: boolean }> {
    if (!(await this.storage.deleteCharacter(accountId, id))) throw new NotFoundException('Không tìm thấy nhân vật.');
    return { ok: true };
  }
}
