import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Impostazioni } from '../models';

/** Impostazioni globali del sito (nome, logo, contatti, messaggio home). */
@Injectable({ providedIn: 'root' })
export class SettingsService {
  private dati = signal<Impostazioni | null>(null);
  readonly impostazioni = this.dati.asReadonly();

  constructor(private http: HttpClient) {
    this.carica();
  }

  carica(): void {
    this.http.get<Impostazioni>('/api/impostazioni').subscribe({
      next: d => this.dati.set(d),
      error: () => {}
    });
  }

  /** Aggiorna lo stato locale (es. dopo modifica admin). */
  imposta(d: Impostazioni): void {
    this.dati.set(d);
  }
}
