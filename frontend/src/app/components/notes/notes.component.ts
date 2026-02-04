import { Component } from '@angular/core';
import { Note } from '../../models/note';
import { NotesService } from '../../services/notes.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

const BUCKET_URL = 'http://localhost:4566/notes/';

@Component({
  selector: 'app-notes',
  imports: [CommonModule, FormsModule],
  standalone: true,
  templateUrl: './notes.component.html',
  styleUrl: './notes.component.css',
})
export class NotesComponent {
  ngOnInit() {
    console.log('Componente inicializado!');
  }

  notes: Note[] = [];
  nova: Note = {
    title: '',
    content: '',
  };
  arquivo?: File;
  bucket_url = BUCKET_URL;

  constructor(private notesService: NotesService) {}

  carregar() {
    this.notesService.getNotes().subscribe({
      next: (n) => {
        this.notes = n;
        console.log('Notas:', n);
      },
      error: (err) => {
        console.log('ERRO NA CHAMADA:', err);
        alert('Backend ainda não existe 😄');
      },
    });
  }

  criar() {
    console.log('Criando nota', this.nova);
    this.notesService.createNote(this.nova, this.arquivo).subscribe({
      next: (salva)=>{
        this.notes.push(salva);
        this.nova = {title:'', content:''}
      },
      error: ()=>{
        alert('Backend ainda não existe, mas o front está certo 😄')
      }
    });

    this.nova = { title: '', content: '' };
    this.arquivo = undefined;
  }

  selecionar(event: any) {
    this.arquivo = event.target.files[0];
  }
}
