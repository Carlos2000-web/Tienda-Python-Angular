import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Concierto } from '../models/concierto.model';

@Injectable({
  providedIn: 'root'
})
export class ConciertosService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:5000/api/conciertos';

  getConciertos(): Observable<Concierto[]> {
    return this.http.get<Concierto[]>(this.apiUrl);
  }

  getConciertoById(id: number): Observable<Concierto> {
    return this.http.get<Concierto>(`${this.apiUrl}/${id}`);
  }

  crearReserva(reserva: any) {
  return this.http.post('http://localhost:5000/api/reservas', reserva);
}
}
