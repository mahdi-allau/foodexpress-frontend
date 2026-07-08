import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../services/api.service';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-account',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="card" style="max-width:480px;margin:1rem auto;">
      <h1>Il mio account</h1>
      <p class="muted">Aggiorna i tuoi dati. Lascia vuota la password per non cambiarla.</p>
      <form (ngSubmit)="salva()" #f="ngForm" novalidate>
        <div class="campo">
          <label for="nome">Nome</label>
          <input id="nome" name="nome" [(ngModel)]="nome" required autocomplete="name">
        </div>
        <div class="campo">
          <label for="email">Email</label>
          <input id="email" name="email" type="email" [(ngModel)]="email" required autocomplete="email">
        </div>
        <div class="campo">
          <label for="password">Nuova password (opzionale)</label>
          <input id="password" name="password" type="password" [(ngModel)]="password"
                 minlength="4" autocomplete="new-password" placeholder="Lascia vuoto per non cambiarla">
        </div>
        @if (messaggio()) { <p class="alert successo" role="status">{{ messaggio() }}</p> }
        @if (errore()) { <p class="alert errore" role="alert">{{ errore() }}</p> }
        <button type="submit" [disabled]="caricamento || f.invalid">
          {{ caricamento ? 'Salvataggio…' : 'Salva modifiche' }}
        </button>
      </form>
    </div>
  `
})
export class AccountComponent implements OnInit {
  nome = '';
  email = '';
  password = '';
  messaggio = signal('');
  errore = signal('');
  caricamento = false;

  constructor(private api: ApiService, private auth: AuthService) {}

  ngOnInit(): void {
    const u = this.auth.utenteCorrente();
    this.nome = u?.nome ?? '';
    this.email = u?.email ?? '';
  }

  salva(): void {
    this.messaggio.set('');
    this.errore.set('');
    this.caricamento = true;
    this.api.aggiornaProfilo(this.nome, this.email, this.password || undefined).subscribe({
      next: (r) => {
        this.auth.aggiornaSessione(r);
        this.password = '';
        this.messaggio.set('Dati aggiornati con successo.');
        this.caricamento = false;
      },
      error: (e) => {
        this.errore.set(e?.error?.errore ?? 'Aggiornamento non riuscito');
        this.caricamento = false;
      }
    });
  }
}
