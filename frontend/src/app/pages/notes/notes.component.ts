import { Component } from '@angular/core';
import { ID, Note } from '../../models/note';
import { NotesService } from '../../services/notes.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import {
  NoteEditDialogComponent,
  NoteEditResult,
} from '../note-edit-dialog/note-edit-dialog.component';

import { Observable, startWith, Subject, switchMap, tap } from 'rxjs';

const BUCKET_URL = 'http://localhost:4566/notes/';

@Component({
  selector: 'app-notes',
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatButtonModule,
    MatInputModule,
    MatIconModule,
    MatListModule,
    MatFormFieldModule,
    MatDialogModule,
  ],
  standalone: true,
  templateUrl: './notes.component.html',
  styleUrl: './notes.component.css',
})
export class NotesComponent {
  private refresh$ = new Subject<void>();
  notes$!: Observable<Note[]>;

  nova: Note = { title: '', content: '' };
  nomeArquivo: string | null = null;
  arquivo?: File;
  bucket_url = BUCKET_URL;

  constructor(
    private notesService: NotesService,
    private dialog: MatDialog,
  ) {
    this.notes$ = this.refresh$.pipe(
      startWith(void 0),
      tap(() => console.log('[notes$] refresh triggered')),
      switchMap(() => this.notesService.getNotes()),
      tap((notes) => console.log('[notes$] notes loaded', notes)),
    );
  }

  criar() {
    this.notesService.createNote(this.nova, this.arquivo).subscribe({
      next: () => {
        this.nova = { title: '', content: '' };
        this.arquivo = undefined;
        this.nomeArquivo = null;

        this.refresh$.next();
      },
      error: () => alert('Erro ao criar nota'),
    });
  }

  editar(n: Note) {
    const ref = this.dialog.open(NoteEditDialogComponent, {
      width: '400px',
      data: { note: n },
    });
    ref.afterClosed().subscribe((result: NoteEditResult | null) => {
      if (result) {
        this.notesService
          .updateNote(
            n.id!,
            {
              title: result.title,
              content: result.content,
            },
            result.file,
          )
          .subscribe({
            next: () => this.refresh$.next(),
            error: () => alert('Erro ao atualizar nota'),
          });
      }
    });
  }
  deletar(id: ID) {
    const ok = confirm('Deseja realmente deletar esta nota?');
    if (ok) {
      this.notesService.deleteNote(id).subscribe({
        next: () => this.refresh$.next(),
        error: () => alert('Erro ao deletar nota'),
      });
    }
  }

  removerAnexo(noteId: ID) {
    const ok = confirm('Deseja realmente remover o anexo desta nota?');
    if (ok) {
      this.notesService.removeNoteAttachment(noteId).subscribe({
        next: () => this.refresh$.next(),
        error: () => alert('Erro ao remover anexo'),
      });
    }
  }

  selecionar(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files?.length) {
      this.arquivo = input.files[0];
      this.nomeArquivo = this.arquivo.name;
    } else {
      this.arquivo = undefined;
      this.nomeArquivo = null;
    }
  }
}
