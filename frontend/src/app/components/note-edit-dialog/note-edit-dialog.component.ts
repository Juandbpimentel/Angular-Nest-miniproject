import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Note } from '../../models/note';

export type NoteEditResult = {
  title: string;
  content: string;
  file?: File;
};

@Component({
  selector: 'app-note-edit-dialog',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
  ],
  templateUrl: 'note-edit-dialog.component.html',
})
export class NoteEditDialogComponent {
  title: string;
  content: string;
  file?: File;
  fileName: string | null = null;

  constructor(
    private ref: MatDialogRef<NoteEditDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { note: Note },
  ) {
    this.title = data.note.title;
    this.content = data.note.content;
  }

  selecionar(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files?.length) {
      this.file = input.files[0];
      this.fileName = this.file.name;
    } else {
      this.file = undefined;
      this.fileName = null;
    }
  }

  cancelar() {
    this.ref.close(null);
  }

  salvar() {
    const result: NoteEditResult = {
      title: this.title,
      content: this.content,
      file: this.file,
    };
    this.ref.close(result);
  }
}
