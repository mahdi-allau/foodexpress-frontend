import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  Piatto, Categoria, Ordine, CheckoutResponse,
  StimaConsegna, ClassificaRiga, Badge, Profilo, VoucherResult, UtenteAdmin, AuthResponse, Impostazioni
} from '../models';

/** Client REST verso il backend FoodExpress. */
@Injectable({ providedIn: 'root' })
export class ApiService {
  constructor(private http: HttpClient) {}

  // --- Menu (MF1) ---
  menu(categoriaId?: number): Observable<Piatto[]> {
    let params = new HttpParams();
    if (categoriaId != null) params = params.set('categoriaId', categoriaId);
    return this.http.get<Piatto[]>('/api/menu', { params });
  }

  categorie(): Observable<Categoria[]> {
    return this.http.get<Categoria[]>('/api/categorie');
  }

  // --- Admin: gestione piatti (solo ruolo ADMIN) ---
  tuttiPiatti(): Observable<Piatto[]> {
    return this.http.get<Piatto[]>('/api/admin/piatti');
  }

  creaPiatto(body: Partial<Piatto>): Observable<Piatto> {
    return this.http.post<Piatto>('/api/admin/piatti', body);
  }

  aggiornaPiatto(id: number, body: Partial<Piatto>): Observable<Piatto> {
    return this.http.put<Piatto>(`/api/admin/piatti/${id}`, body);
  }

  eliminaPiatto(id: number): Observable<void> {
    return this.http.delete<void>(`/api/admin/piatti/${id}`);
  }

  /** Carica la foto di un piatto (multipart). */
  caricaImmagine(id: number, file: File): Observable<Piatto> {
    const fd = new FormData();
    fd.append('file', file);
    return this.http.post<Piatto>(`/api/admin/piatti/${id}/immagine`, fd);
  }

  // --- Admin: gestione ordini ---
  ordiniAdmin(): Observable<Ordine[]> {
    return this.http.get<Ordine[]>('/api/admin/ordini');
  }

  cambiaStatoOrdine(id: number, stato: string): Observable<Ordine> {
    return this.http.put<Ordine>(`/api/admin/ordini/${id}/stato`, { stato });
  }

  cambiaIndirizzoOrdine(id: number, indirizzo: string, citta: string): Observable<Ordine> {
    return this.http.put<Ordine>(`/api/admin/ordini/${id}/indirizzo`, { indirizzo, citta });
  }

  // --- Ordini + geocoding (MF2). Il carrello è gestito lato client (CartService). ---
  stimaConsegna(indirizzo: string, citta: string): Observable<StimaConsegna> {
    const params = new HttpParams().set('indirizzo', indirizzo).set('citta', citta);
    return this.http.get<StimaConsegna>('/api/ordini/stima', { params });
  }

  /** Verifica un voucher e ottiene lo sconto applicabile sul subtotale. */
  validaVoucher(codice: string, subtotale: number): Observable<VoucherResult> {
    const params = new HttpParams().set('codice', codice).set('subtotale', subtotale);
    return this.http.get<VoucherResult>('/api/voucher/valida', { params });
  }

  /** Checkout: invia le voci del carrello (client) + pagamento e voucher. */
  checkout(items: { piattoId: number; quantita: number }[],
           indirizzo: string, citta: string, nomeCliente: string | undefined,
           metodoPagamento: string, codiceVoucher?: string): Observable<CheckoutResponse> {
    return this.http.post<CheckoutResponse>('/api/ordini/checkout',
      { items, indirizzo, citta, nomeCliente, metodoPagamento, codiceVoucher });
  }

  mieiOrdini(): Observable<Ordine[]> {
    return this.http.get<Ordine[]>('/api/ordini/miei');
  }

  // --- Gamification (MF3) ---
  classifica(): Observable<ClassificaRiga[]> {
    return this.http.get<ClassificaRiga[]>('/api/classifica');
  }

  badge(): Observable<Badge[]> {
    return this.http.get<Badge[]>('/api/badge');
  }

  profilo(): Observable<Profilo> {
    return this.http.get<Profilo>('/api/profilo');
  }

  /** Modifica i dati del proprio account (ritorna un nuovo token). */
  aggiornaProfilo(nome: string, email: string, password?: string): Observable<AuthResponse> {
    return this.http.put<AuthResponse>('/api/account/profilo', { nome, email, password });
  }

  // --- Admin: gestione utenti ---
  utentiAdmin(): Observable<UtenteAdmin[]> {
    return this.http.get<UtenteAdmin[]>('/api/admin/utenti');
  }

  ordiniUtente(id: number): Observable<Ordine[]> {
    return this.http.get<Ordine[]>(`/api/admin/utenti/${id}/ordini`);
  }

  bloccaUtente(id: number, bloccato: boolean): Observable<UtenteAdmin> {
    const params = new HttpParams().set('bloccato', bloccato);
    return this.http.put<UtenteAdmin>(`/api/admin/utenti/${id}/blocca`, null, { params });
  }

  eliminaUtente(id: number): Observable<void> {
    return this.http.delete<void>(`/api/admin/utenti/${id}`);
  }

  // --- Impostazioni sito + disponibilità ---
  impostazioni(): Observable<Impostazioni> {
    return this.http.get<Impostazioni>('/api/impostazioni');
  }

  aggiornaImpostazioni(body: Partial<Impostazioni>): Observable<Impostazioni> {
    return this.http.put<Impostazioni>('/api/admin/impostazioni', body);
  }

  caricaLogo(file: File): Observable<Impostazioni> {
    const fd = new FormData();
    fd.append('file', file);
    return this.http.post<Impostazioni>('/api/admin/impostazioni/logo', fd);
  }

  toggleDisponibilita(id: number, disponibile: boolean): Observable<Piatto> {
    const params = new HttpParams().set('disponibile', disponibile);
    return this.http.put<Piatto>(`/api/admin/piatti/${id}/disponibilita`, null, { params });
  }
}
