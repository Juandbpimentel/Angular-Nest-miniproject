import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseInterceptors,
  UploadedFile,
  Res,
} from '@nestjs/common';
import { NotesService } from './notes.service';
import { CreateNoteDto } from './dto/create-note.dto';
import { UpdateNoteDto } from './dto/update-note.dto';
import { FileInterceptor } from '@nestjs/platform-express';
import type { ID } from './entities/note.entity';
import type { Response } from 'express';

@Controller('notes')
export class NotesController {
  constructor(private readonly notesService: NotesService) {}

  @Post()
  @UseInterceptors(FileInterceptor('file'))
  create(
    @Body() createNoteDto: CreateNoteDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    console.log('File received:', file);
    console.log('CreateNoteDto received:', createNoteDto);
    return this.notesService.create(createNoteDto, file);
  }

  @Get()
  findAll() {
    return this.notesService.findAll();
  }

  @Patch(':id')
  @UseInterceptors(FileInterceptor('file'))
  update(
    @Param('id') id: ID,
    @Body() updateNoteDto: UpdateNoteDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    return this.notesService.update(id, updateNoteDto, file);
  }

  @Get('attachment/:id')
  async getAttachment(@Param('id') id: ID, @Res() res: Response) {
    const file = await this.notesService.getAttachment(id);

    if (!file || file == null) {
      return res.status(404).send('Attachment not found');
    }

    res.set({
      'Content-Type': file.mimetype,
      'Content-Disposition': `attachment; filename="${file.originalname}"`,
    });

    res.send(file.buffer);
  }

  @Delete(':id')
  remove(@Param('id') id: ID) {
    return this.notesService.remove(id);
  }
}
