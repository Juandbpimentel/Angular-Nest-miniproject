import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

export type ID = string;

@Entity('notes')
export class Note {
  @PrimaryGeneratedColumn('uuid')
  id?: ID;

  @Column()
  title: string;

  @Column()
  content: string;

  @Column({ type: 'text', nullable: true })
  attachmentId?: string | null;
}
