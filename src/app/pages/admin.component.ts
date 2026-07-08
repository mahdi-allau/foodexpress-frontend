import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { ApiService } from '../services/api.service';
import { Piatto, Categoria } from '../models';

interface FormPiatto {
  id?: number;
  nome: string;
  descrizione: string;
  prezzo: number | null;
  categoriaId: number | null;
  immagineUrl: string;
  disponibile: boolean;
}

@Component({
  selector: 'app-admin',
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

    <p class="muted">Crea, modifica ed elimina i piatti, carica una foto e attiva/disattiva la disponibilità. I piatti non disponibili non compaiono nel menu pubblico.</p>

    @if (messaggio()) { <p class="alert successo" role="status">{{ messaggio() }}</p> }
    @if (errore()) { <p class="alert errore" role="alert">{{ errore() }}</p> }

    <!-- Form crea/modifica -->
    <form class="card" (ngSubmit)="salva()" #f="ngForm" novalidate style="margin-bottom:1.5rem;">
      <h2>{{ form.id ? 'Modifica piatto #' + form.id : 'Nuovo piatto' }}</h2>
      <div class="campo">
        <label for="nome">Nome</label>
        <input id="nome" name="nome" [(ngModel)]="form.nome" required>
      </div>
      <div class="campo">
        <label for="descr">Descrizione</label>
        <input id="descr" name="descr" [(ngModel)]="form.descrizione">
      </div>
      <div style="display:flex;gap:1rem;flex-wrap:wrap;">
        <div class="campo" style="flex:1;min-width:140px;">
          <label for="prezzo">Prezzo (€)</label>
          <input id="prezzo" name="prezzo" type="number" min="0.01" step="0.01" [(ngModel)]="form.prezzo" required>
        </div>
        <div class="campo" style="flex:1;min-width:160px;">
          <label for="cat">Categoria</label>
          <select id="cat" name="cat" [(ngModel)]="form.categoriaId" required>
            <option [ngValue]="null" disabled>Seleziona…</option>
            @for (c of categorie(); track c.id) {
              <option [ngValue]="c.id">{{ c.icona }} {{ c.nome }}</option>
            }
          </select>
        </div>
      </div>
      <div class="campo">
        <label><input type="checkbox" name="disp" [(ngModel)]="form.disponibile" style="width:auto;"> Disponibile</label>
      </div>
      <button type="submit" [disabled]="f.invalid || salvataggio()">
        {{ form.id ? 'Salva modifiche' : 'Crea piatto' }}
      </button>
      @if (form.id) {
        <button type="button" class="secondario" (click)="nuovo()" style="margin-left:.5rem;">Annulla</button>
      }
      <p class="muted" style="margin-top:.5rem;">La foto si carica dalla tabella qui sotto (dopo aver creato il piatto).</p>
    </form>

    <!-- Ricerca -->
    <div class="campo" style="max-width:360px;">
      <label for="cerca">🔎 Cerca piatto</label>
      <input id="cerca" name="cerca" [(ngModel)]="filtro" placeholder="Nome o categoria…">
    </div>

    <!-- Tabella piatti -->
    <table class="card">
      <thead>
        <tr>
          <th scope="col">Foto</th><th scope="col">Nome</th><th scope="col">Categoria</th>
          <th scope="col">Prezzo</th><th scope="col">Disp.</th><th scope="col">Azioni</th>
        </tr>
      </thead>
      <tbody>
        @for (p of piattiVisibili(); track p.id) {
          <tr style="border-top:1px solid var(--bordo);">
            <td>
              @if (p.immagineUrl) {
                <img [src]="p.immagineUrl" [alt]="p.nome" style="width:56px;height:56px;object-fit:cover;border-radius:8px;">
              } @else {
                <span class="muted">—</span>
              }
            </td>
            <td>{{ p.nome }}</td>
            <td>{{ p.categoriaIcona }} {{ p.categoriaNome }}</td>
            <td class="prezzo">{{ p.prezzo | currency:'EUR' }}</td>
            <td>
              <button class="secondario" (click)="toggleDisp(p)"
                      [attr.aria-label]="(p.disponibile ? 'Disattiva ' : 'Attiva ') + p.nome">
                {{ p.disponibile ? '✅ Sì' : '❌ No' }}
              </button>
            </td>
            <td style="white-space:nowrap;">
              <button class="secondario" (click)="modifica(p)">Modifica</button>
              <label class="btn secondario" style="cursor:pointer;">
                Foto
                <input type="file" accept="image/*" (change)="caricaFoto(p, $event)" hidden>
              </label>
              <button class="secondario" (click)="elimina(p)">Elimina</button>
            </td>
          </tr>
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
    table img { display:block; }
  `]
})
export class AdminComponent implements OnInit {
  piatti = signal<Piatto[]>([]);
  categorie = signal<Categoria[]>([]);
  messaggio = signal('');
  errore = signal('');
  salvataggio = signal(false);

  form: FormPiatto = this.vuoto();
  filtro = '';

  constructor(private api: ApiService) {}

  /** Piatti filtrati dalla ricerca (per nome o categoria). */
  piattiVisibili(): Piatto[] {
    const q = this.filtro.trim().toLowerCase();
    if (!q) return this.piatti();
    return this.piatti().filter(p =>
      p.nome.toLowerCase().includes(q) ||
      (p.categoriaNome ?? '').toLowerCase().includes(q));
  }

  ngOnInit(): void {
    this.api.categorie().subscribe(c => this.categorie.set(c));
    this.carica();
  }

  carica(): void {
    this.api.tuttiPiatti().subscribe({
      next: p => this.piatti.set(p),
      error: () => this.errore.set('Errore nel caricamento dei piatti')
    });
  }

  salva(): void {
    this.messaggio.set('');
    this.errore.set('');
    this.salvataggio.set(true);
    const body: Partial<Piatto> = {
      nome: this.form.nome,
      descrizione: this.form.descrizione,
      prezzo: this.form.prezzo ?? 0,
      categoriaId: this.form.categoriaId ?? undefined,
      immagineUrl: this.form.immagineUrl || null,
      disponibile: this.form.disponibile
    };
    const obs = this.form.id
      ? this.api.aggiornaPiatto(this.form.id, body)
      : this.api.creaPiatto(body);
    obs.subscribe({
      next: () => {
        this.messaggio.set(this.form.id ? 'Piatto aggiornato.' : 'Piatto creato.');
        this.nuovo();
        this.carica();
        this.salvataggio.set(false);
      },
      error: (e) => {
        this.errore.set(e?.error?.errore ?? 'Operazione non riuscita');
        this.salvataggio.set(false);
      }
    });
  }

  toggleDisp(p: Piatto): void {
    this.messaggio.set(''); this.errore.set('');
    this.api.toggleDisponibilita(p.id, !p.disponibile).subscribe({
      next: () => { this.messaggio.set(`"${p.nome}" ora è ${p.disponibile ? 'non disponibile' : 'disponibile'}.`); this.carica(); },
      error: (e) => this.errore.set(e?.error?.errore ?? 'Operazione non riuscita')
    });
  }

  caricaFoto(p: Piatto, ev: Event): void {
    const input = ev.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    this.messaggio.set('');
    this.errore.set('');
    this.api.caricaImmagine(p.id, file).subscribe({
      next: () => { this.messaggio.set(`Foto aggiornata per "${p.nome}".`); this.carica(); },
      error: (e) => this.errore.set(e?.error?.errore ?? 'Caricamento foto non riuscito')
    });
    input.value = '';
  }

  modifica(p: Piatto): void {
    this.form = {
      id: p.id, nome: p.nome, descrizione: p.descrizione, prezzo: p.prezzo,
      categoriaId: p.categoriaId, immagineUrl: p.immagineUrl ?? '', disponibile: p.disponibile
    };
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  elimina(p: Piatto): void {
    if (!confirm(`Eliminare "${p.nome}"?`)) return;
    this.api.eliminaPiatto(p.id).subscribe({
      next: () => { this.messaggio.set('Piatto eliminato.'); this.carica(); },
      error: (e) => this.errore.set(e?.error?.errore ?? 'Impossibile eliminare il piatto')
    });
  }

  nuovo(): void {
    this.form = this.vuoto();
  }

  private vuoto(): FormPiatto {
    return { nome: '', descrizione: '', prezzo: null, categoriaId: null, immagineUrl: '', disponibile: true };
  }
}
