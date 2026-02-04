import { Injectable } from '@nestjs/common';
import { CreateNoteDto } from './dto/create-note.dto';
import { UpdateNoteDto } from './dto/update-note.dto';
import { ID, Note } from './entities/note.entity';
import { randomUUID } from 'crypto';
import { S3Service } from 'src/s3/s3.service';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

@Injectable()
export class NotesService {
  constructor(
    private readonly s3: S3Service,
    @InjectRepository(Note)
    private readonly noteRepository: Repository<Note>,
  ) {}

  async create(
    createNoteDto: CreateNoteDto,
    file?: Express.Multer.File,
  ): Promise<Note> {
    let attachmentId: string | undefined = undefined;
    if (file) {
      attachmentId = randomUUID().toString();
      await this.s3.uploadFile(attachmentId, file);
    }

    const note: Note = this.noteRepository.create({
      id: randomUUID().toString(),
      title: createNoteDto.title,
      content: createNoteDto.content,
      attachmentId,
    });

    return this.noteRepository.save<Note>(note);
  }

  findAll() {
    return this.noteRepository.find();
  }

  findOne(id: ID): Promise<Note | null> {
    return this.noteRepository.findOneBy({ id: id });
  }

  async update(
    id: ID,
    updateNoteDto: UpdateNoteDto,
    file?: Express.Multer.File,
  ) {
    const OLD_note: Note | null = await this.noteRepository.findOneBy({
      id: id,
    });
    if (!OLD_note) {
      throw new Error('Note not found');
    }

    const updatedNote = Object.assign(OLD_note, updateNoteDto);
    if (OLD_note.attachmentId) {
      const OLD_file = await this.s3.getFile(OLD_note.attachmentId);

      if (OLD_file && file) await this.s3.removeFile(OLD_note.attachmentId);
    }
    if (file) {
      const newAttachmentId = randomUUID().toString();
      await this.s3.uploadFile(newAttachmentId, file);
      updatedNote.attachmentId = newAttachmentId;
    }
    await this.noteRepository.save<Note>(updatedNote);

    return updatedNote;
  }

  async getAttachment(id: ID) {
    const result = await this.s3.getFile(id);
    if (!result) {
      return null;
    }
    return result;
  }

  async remove(id: ID) {
    const note = await this.noteRepository.findOneBy({ id: id });
    if (!note) {
      throw new Error('Note not found');
    }
    if (note.attachmentId) {
      await this.s3.removeFile(note.attachmentId);
    }
    return this.noteRepository.delete(id);
  }

  async removeAttachment(note: Note) {
    if (!note.attachmentId) {
      throw new Error('No attachment to remove');
    }
    await this.s3.removeFile(note.attachmentId);
    note.attachmentId = null;
    return this.noteRepository.save<Note>(note);
  }
}
