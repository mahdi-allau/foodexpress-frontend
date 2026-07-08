import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { ApiService } from '../services/api.service';
import { UtenteAdmin, Ordine } from '../models';

@Component({
  selector: 'app-admin-users',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  template: `
    <h1>Pannello Admin</h1>
    <nav class="admin-tabs" aria-label="Sezioni admin">
      <a routerLink="/admin" routerLinkActive="active" [routerLinkActiveOptions]="{exact:true}">🍽️ Gestione menu</a>
      <a routerLink="/admin/ordini" routerLinkActive="active">📦 Gestione ordini</a>
      <a routerLink="/admin/utenti" routerLinkActive="active">👥 Utenti</a>
      <a routerLink="/admin/impostazioni" routerLinkActive="active">⚙️ Impostazioni</a>
    </nav>

    <p class="muted">Gestisci gli utenti registrati: mostra i loro ordini, blocca/sblocca l'accesso o elimina l'account.</p>
    @if (messaggio()) { <p class="alert successo" role="status">{{ messaggio() }}</p> }
    @if (errore()) { <p class="alert errore" role="alert">{{ errore() }}</p> }

    <table class="card">
      <thead>
        <tr>
          <th scope="col">Nome</th><th scope="col">Email</th><th scope="col">Ruolo</th>
          <th scope="col">Punti</th><th scope="col">Ordini</th><th scope="col">Stato</th><th scope="col">Azioni</th>
        </tr>
      </thead>
      <tbody>
        @for (u of utenti(); track u.id) {
          <tr style="border-top:1px solid var(--bordo);">
            <td>{{ u.nome }}</td>
            <td>{{ u.email }}</td>
            <td>{{ u.ruolo }}</td>
            <td>{{ u.puntiFedelta }}</td>
            <td>{{ u.numeroOrdini }}</td>
            <td>{{ u.bloccato ? '⛔ Bloccato' : '✅ Attivo' }}</td>
            <td style="white-space:nowrap;">
              <button class="secondario" (click)="mostraOrdini(u)">Mostra ordini</button>
              @if (u.ruolo !== 'ADMIN') {
                <button class="secondario" (click)="blocca(u)">{{ u.bloccato ? 'Sblocca' : 'Blocca' }}</button>
                <button class="secondario" (click)="elimina(u)">Elimina</button>
              }
            </td>
          </tr>
          @if (espansoId() === u.id) {
            <tr>
              <td colspan="7" style="background:#faf7f5;">
                @if (ordini().length === 0) {
                  <span class="muted">Nessun ordine per questo utente.</span>
                } @else {
                  <ul style="margin:.3rem 0;">
                    @for (o of ordini(); track o.id) {
                      <li>#{{ o.id }} — {{ o.dataOrdine | date:'dd/MM/yyyy HH:mm' }} —
                        {{ o.totale | currency:'EUR' }} — {{ o.stato }}
                      </li>
                    }
                  </ul>
                }
              </td>
            </tr>
          }
        }
      </tbody>
    </table>
  `,
  styles: [`
    .admin-tabs { display:flex; gap:.5rem; margin-bottom:1rem; flex-wrap:wrap; }
    .admin-tabs a {
      padding:.5rem .9rem; border-radius:8px; text-decoration:none;
      background:#fff; border:1px solid var(--bordo); color:var(--testo); font-weight:600;
    }
    .admin-tabs a.active { background:var(--primario, #e64a19); color:#fff; border-color:var(--primario, #e64a19); }
  `]
})
export class AdminUsersComponent implements OnInit {
  utenti = signal<UtenteAdmin[]>([]);
  ordini = signal<Ordine[]>([]);
  espansoId = signal<number | null>(null);
  messaggio = signal('');
  errore = signal('');

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.carica();
  }

  carica(): void {
    this.api.utentiAdmin().subscribe({
      next: u => this.utenti.set(u),
      error: () => this.errore.set('Errore nel caricamento degli utenti')
    });
  }

  mostraOrdini(u: UtenteAdmin): void {
    if (this.espansoId() === u.id) { this.espansoId.set(null); return; }
    this.espansoId.set(u.id);
    this.ordini.set([]);
    this.api.ordiniUtente(u.id).subscribe({
      next: o => this.ordini.set(o),
      error: () => this.errore.set('Errore nel caricamento degli ordini')
    });
  }

  blocca(u: UtenteAdmin): void {
    this.messaggio.set(''); this.errore.set('');
    this.api.bloccaUtente(u.id, !u.bloccato).subscribe({
      next: () => { this.messaggio.set(`Utente ${u.nome} ${u.bloccato ? 'sbloccato' : 'bloccato'}.`); this.carica(); },
      error: (e) => this.errore.set(e?.error?.errore ?? 'Operazione non riuscita')
    });
  }

  elimina(u: UtenteAdmin): void {
    if (!confirm(`Eliminare l'utente "${u.nome}"? Gli ordini resteranno come anonimi.`)) return;
    this.messaggio.set(''); this.errore.set('');
    this.api.eliminaUtente(u.id).subscribe({
      next: () => { this.messaggio.set(`Utente ${u.nome} eliminato.`); this.espansoId.set(null); this.carica(); },
      error: (e) => this.errore.set(e?.error?.errore ?? 'Eliminazione non riuscita')
    });
  }
}
