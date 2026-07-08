import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { AuthResponse } from '../models';

const CHIAVE = 'foodexpress_auth';

/** Gestione autenticazione: login/registrazione, token JWT e stato utente. */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private utente = signal<AuthResponse | null>(this.leggiDaStorage());

  readonly utenteCorrente = this.utente.asReadonly();
  readonly isLoggato = computed(() => this.utente() !== null);
  readonly isAdmin = computed(() => this.utente()?.ruolo === 'ADMIN');

  constructor(private http: HttpClient) {}

  register(nome: string, email: string, password: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>('/api/auth/register', { nome, email, password })
      .pipe(tap(r => this.salva(r)));
  }

  login(email: string, password: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>('/api/auth/login', { email, password })
      .pipe(tap(r => this.salva(r)));
  }

  logout(): void {
    localStorage.removeItem(CHIAVE);
    this.utente.set(null);
  }

  /** Aggiorna i punti/livello mostrati (es. dopo un ordine). */
  aggiornaPunti(puntiFedelta: number, livello: number): void {
    const u = this.utente();
    if (u) this.salva({ ...u, puntiFedelta, livello });
  }

  /** Sostituisce la sessione (es. dopo modifica profilo: nuovo token/nome/email). */
  aggiornaSessione(r: AuthResponse): void {
    this.salva(r);
  }

  get token(): string | null {
    return this.utente()?.token ?? null;
  }

  private salva(r: AuthResponse): void {
    localStorage.setItem(CHIAVE, JSON.stringify(r));
    this.utente.set(r);
  }

  private leggiDaStorage(): AuthResponse | null {
    const raw = localStorage.getItem(CHIAVE);
    return raw ? JSON.parse(raw) as AuthResponse : null;
  }
}
