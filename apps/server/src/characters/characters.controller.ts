import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Post, Put, UseGuards } from '@nestjs/common';
import { z } from 'zod';
import { CurrentUser, JwtGuard } from '../auth/jwt.guard.js';
import type { AuthUser } from '../auth/auth.service.js';
import { ZodPipe } from '../common/zod.pipe.js';
import { CharactersService, type CharacterView } from './characters.service.js';

const CreateBody = z.object({ data: z.unknown() });
const SaveBody = z.object({ data: z.unknown(), version: z.number().int().min(1) });

@Controller('characters')
@UseGuards(JwtGuard)
export class CharactersController {
  constructor(private readonly characters: CharactersService) {}

  @Get()
  list(@CurrentUser() user: AuthUser): Promise<CharacterView[]> {
    return this.characters.list(user.id);
  }

  @Post()
  create(@CurrentUser() user: AuthUser, @Body(new ZodPipe(CreateBody)) body: z.infer<typeof CreateBody>) {
    return this.characters.create(user.id, body.data);
  }

  @Get(':id')
  get(@CurrentUser() user: AuthUser, @Param('id', new ParseUUIDPipe()) id: string) {
    return this.characters.get(user.id, id);
  }

  @Put(':id')
  save(@CurrentUser() user: AuthUser, @Param('id', new ParseUUIDPipe()) id: string, @Body(new ZodPipe(SaveBody)) body: z.infer<typeof SaveBody>) {
    return this.characters.save(user.id, id, body.data, body.version);
  }

  @Delete(':id')
  remove(@CurrentUser() user: AuthUser, @Param('id', new ParseUUIDPipe()) id: string) {
    return this.characters.remove(user.id, id);
  }
}
