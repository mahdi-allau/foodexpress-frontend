import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    <div class="card" style="max-width:420px;margin:2rem auto;">
      <h1>Registrati</h1>
      <form (ngSubmit)="invia()" #f="ngForm" novalidate>
        <div class="campo">
          <label for="nome">Nome</label>
          <input id="nome" name="nome" [(ngModel)]="nome" required autocomplete="name">
        </div>
        <div class="campo">
          <label for="email">Email</label>
          <input id="email" name="email" type="email" [(ngModel)]="email" required autocomplete="email">
        </div>
        <div class="campo">
          <label for="password">Password (min 4 caratteri)</label>
          <input id="password" name="password" type="password" [(ngModel)]="password"
                 required minlength="4" autocomplete="new-password">
        </div>
        @if (errore) { <p class="alert errore" role="alert">{{ errore }}</p> }
        <button type="submit" [disabled]="caricamento || f.invalid">
          {{ caricamento ? 'Creazione…' : 'Crea account' }}
        </button>
      </form>
      <p class="muted" style="margin-top:1rem;">
        Hai già un account? <a routerLink="/login">Accedi</a>
      </p>
    </div>
  `
})
export class RegisterComponent {
  nome = '';
  email = '';
  password = '';
  errore = '';
  caricamento = false;

  constructor(private auth: AuthService, private router: Router) {}

  invia(): void {
    this.errore = '';
    this.caricamento = true;
    this.auth.register(this.nome, this.email, this.password).subscribe({
      next: () => this.router.navigate(['/']),
      error: (e) => {
        this.errore = e?.error?.errore ?? 'Registrazione non riuscita';
        this.caricamento = false;
      }
    });
  }
}
