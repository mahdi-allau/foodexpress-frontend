import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    <div class="card" style="max-width:420px;margin:2rem auto;">
      <h1>Accedi</h1>
      <form (ngSubmit)="invia()" #f="ngForm" novalidate>
        <div class="campo">
          <label for="email">Email</label>
          <input id="email" name="email" type="email" [(ngModel)]="email" required autocomplete="email">
        </div>
        <div class="campo">
          <label for="password">Password</label>
          <input id="password" name="password" type="password" [(ngModel)]="password" required autocomplete="current-password">
        </div>
        @if (errore) { <p class="alert errore" role="alert">{{ errore }}</p> }
        <button type="submit" [disabled]="caricamento || f.invalid">
          {{ caricamento ? 'Accesso…' : 'Accedi' }}
        </button>
      </form>
      <p class="muted" style="margin-top:1rem;">
        Non hai un account? <a routerLink="/register">Registrati</a><br>
        Demo: <code>user&#64;foodexpress.it</code> / <code>user123</code>
      </p>
    </div>
  `
})
export class LoginComponent {
  email = '';
  password = '';
  errore = '';
  caricamento = false;

  constructor(private auth: AuthService, private router: Router) {}

  invia(): void {
    this.errore = '';
    this.caricamento = true;
    this.auth.login(this.email, this.password).subscribe({
      next: () => this.router.navigate(['/']),
      error: (e) => {
        this.errore = e?.error?.errore ?? 'Accesso non riuscito';
        this.caricamento = false;
      }
    });
  }
}
