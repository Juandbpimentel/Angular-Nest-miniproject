import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { ID, Note } from '../models/note';
import { Observable, of } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class NotesService {
  private API = 'http://localhost:3000';

  constructor(private http: HttpClient) {}

  getNotes(): Observable<Note[]> {
    // return this.http.get<Note[]>(this.API);
    return this.http.get<Note[]>(this.API + '/notes');
  }

  

  createNote(note: Note, file?: File): Observable<Note> {
    const form = new FormData();
    form.append('title', note.title);
    form.append('content', note.content);

    if (file) {
      form.append('file', file);
    }

    return this.http.post<Note>(this.API + '/notes', form);
  }

  updateAttachment(noteId: ID, file: File): Observable<Note> {
    const form = new FormData();
    form.append('file', file);

    return this.http.post<Note>(this.API + `/notes/${noteId}/attachment`, form);
  }
}
