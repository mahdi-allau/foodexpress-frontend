import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { ApiService } from '../services/api.service';
import { SettingsService } from '../services/settings.service';
import { Impostazioni } from '../models';

@Component({
  selector: 'app-admin-settings',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, RouterLinkActive],
  template: `
    <h1>Pannello Admin</h1>
    <nav class="admin-tabs" aria-label="Sezioni admin">
      <a routerLink="/admin" routerLinkActive="active" [routerLinkActiveOptions]="{exact:true}">🍽️ Gestione menu</a>
      <a routerLink="/admin/ordini" routerLinkActive="active">📦 Gestione ordini</a>
      <a routerLink="/admin/utenti" routerLinkActive="active">👥 Utenti</a>
      <a routerLink="/admin/impostazioni" routerLinkActive="active">⚙️ Impostazioni</a>
    </nav>

    <p class="muted">Personalizza nome e logo del sito, i contatti mostrati nel footer e il messaggio/news in home.</p>
    @if (messaggio()) { <p class="alert successo" role="status">{{ messaggio() }}</p> }
    @if (errore()) { <p class="alert errore" role="alert">{{ errore() }}</p> }

    <form class="card" (ngSubmit)="salva()" #f="ngForm" novalidate style="max-width:620px;">
      <h2>Identità del sito</h2>
      <div class="campo">
        <label for="nome">Nome del sito</label>
        <input id="nome" name="nome" [(ngModel)]="form.nomeSito" required>
      </div>

      <div class="campo">
        <label>Logo</label>
        <div style="display:flex;align-items:center;gap:1rem;">
          @if (logoUrl()) {
            <img [src]="logoUrl()" alt="Logo attuale" style="height:48px;border-radius:8px;border:1px solid var(--bordo);">
          } @else {
            <span style="font-size:2rem;">🍕</span>
          }
          <label class="btn secondario" style="cursor:pointer;">
            Carica logo
            <input type="file" accept="image/*" (change)="caricaLogo($event)" hidden>
          </label>
        </div>
      </div>

      <h2 style="margin-top:1rem;">Contatti (footer)</h2>
      <div class="campo">
        <label for="ind">Indirizzo</label>
        <input id="ind" name="ind" [(ngModel)]="form.indirizzo">
      </div>
      <div class="campo">
        <label for="tel">Telefono</label>
        <input id="tel" name="tel" [(ngModel)]="form.telefono">
      </div>

      <h2 style="margin-top:1rem;">Messaggio / News in home</h2>
      <div class="campo">
        <label for="msg">Testo (lascia vuoto per nascondere il banner)</label>
        <input id="msg" name="msg" [(ngModel)]="form.messaggioHome" placeholder="Es. Consegna gratis nel weekend!">
      </div>

      <button type="submit" [disabled]="f.invalid || salvataggio()">Salva impostazioni</button>
    </form>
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
export class AdminSettingsComponent implements OnInit {
  form: Partial<Impostazioni> = { nomeSito: '', indirizzo: '', telefono: '', messaggioHome: '' };
  logoUrl = signal<string | null>(null);
  messaggio = signal('');
  errore = signal('');
  salvataggio = signal(false);

  constructor(private api: ApiService, private settings: SettingsService) {}

  ngOnInit(): void {
    this.api.impostazioni().subscribe(i => {
      this.form = { nomeSito: i.nomeSito, indirizzo: i.indirizzo, telefono: i.telefono, messaggioHome: i.messaggioHome };
      this.logoUrl.set(i.logoUrl);
    });
  }

  salva(): void {
    this.messaggio.set(''); this.errore.set('');
    this.salvataggio.set(true);
    this.api.aggiornaImpostazioni(this.form).subscribe({
      next: (i) => {
        this.settings.imposta(i);
        this.messaggio.set('Impostazioni salvate.');
        this.salvataggio.set(false);
      },
      error: (e) => { this.errore.set(e?.error?.errore ?? 'Salvataggio non riuscito'); this.salvataggio.set(false); }
    });
  }

  caricaLogo(ev: Event): void {
    const input = ev.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    this.messaggio.set(''); this.errore.set('');
    this.api.caricaLogo(file).subscribe({
      next: (i) => { this.settings.imposta(i); this.logoUrl.set(i.logoUrl); this.messaggio.set('Logo aggiornato.'); },
      error: (e) => this.errore.set(e?.error?.errore ?? 'Caricamento logo non riuscito')
    });
    input.value = '';
  }
}
