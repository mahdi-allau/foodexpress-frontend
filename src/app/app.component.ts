import { Component } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive, Router } from '@angular/router';
import { AuthService } from './services/auth.service';
import { CartService } from './services/cart.service';
import { SettingsService } from './services/settings.service';
//question: come faccio a fare il logout? devo fare un metodo logout() che chiama auth.logout() e poi router.navigate(['/'])
/** Layout principale: navbar + contenuto delle rotte + footer. */
@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <a class="skip-link" href="#contenuto">Salta al contenuto</a>
    <nav class="navbar" aria-label="Navigazione principale">
      <a routerLink="/" class="brand" aria-label="Home">
        @if (settings.impostazioni()?.logoUrl) {
          <img [src]="settings.impostazioni()!.logoUrl" alt="" style="height:28px;vertical-align:middle;border-radius:6px;margin-right:.3rem;">
        } @else { 🍕 }
        {{ settings.impostazioni()?.nomeSito || 'FoodExpress' }}
      </a>
      <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{exact:true}">Menu</a>
      <a routerLink="/classifica" routerLinkActive="active">Classifica</a>
      <!-- Il carrello è sempre disponibile, anche senza login -->
      <a routerLink="/carrello" routerLinkActive="active">🛒 Carrello
        @if (cart.numArticoli() > 0) { <span class="punti-nav">{{ cart.numArticoli() }}</span> }
      </a>
      @if (auth.isLoggato()) {
        <a routerLink="/ordini" routerLinkActive="active">I miei ordini</a>
        <a routerLink="/badge" routerLinkActive="active">Badge</a>
        <a routerLink="/account" routerLinkActive="active">Account</a>
        @if (auth.isAdmin()) {
          <a routerLink="/admin" routerLinkActive="active">⚙️ Admin</a>
        }
        <span class="punti-nav" title="Punti fedeltà">{{ auth.utenteCorrente()?.puntiFedelta }} pt</span>
        <button class="secondario" (click)="logout()">Esci ({{ auth.utenteCorrente()?.nome }})</button>
      } @else {
        <a routerLink="/login" routerLinkActive="active">Accedi</a>
        <a routerLink="/register" routerLinkActive="active">Registrati</a>
      }
    </nav>

    <main id="contenuto" class="container">
      <router-outlet />
    </main>

    <footer class="site-footer">
      <div class="footer-inner">
        <div class="footer-brand">
          <strong>
            @if (settings.impostazioni()?.logoUrl) {
              <img [src]="settings.impostazioni()!.logoUrl" alt="" style="height:24px;vertical-align:middle;border-radius:5px;margin-right:.3rem;">
            } @else { 🍕 }
            {{ settings.impostazioni()?.nomeSito || 'FoodExpress' }}
          </strong>
          <p>Ordina i tuoi piatti preferiti, accumula punti fedeltà e sblocca badge.</p>
        </div>
        <nav class="footer-links" aria-label="Link del footer">
          <a routerLink="/">Menu</a>
          <a routerLink="/classifica">Classifica</a>
          <a routerLink="/carrello">Carrello</a>
          @if (!auth.isLoggato()) { <a routerLink="/login">Accedi</a> }
        </nav>
        <div class="footer-info">
          @if (settings.impostazioni()?.indirizzo) { <p>📍 {{ settings.impostazioni()!.indirizzo }}</p> }
          @if (settings.impostazioni()?.telefono) { <p>☎️ {{ settings.impostazioni()!.telefono }}</p> }
          <p>Aperto tutti i giorni 11:00–23:00</p>
        </div>
      </div>
      <div class="footer-bottom">
        © {{ anno }} FoodExpress — Progetto universitario di Ingegneria del Software, Università di Ferrara.
      </div>
    </footer>
  `,
  styles: [`
    :host { display: flex; flex-direction: column; min-height: 100vh; }
    main { flex: 1; }
    /* Pulsante "Esci" nella navbar: alto contrasto, leggibile su qualsiasi sfondo */
    .navbar button {
      background: #9b7a3a !important;
      color: #fff !important;
      border: none !important;
      border-radius: 999px !important;
      padding: .5rem 1rem !important;
      font-weight: 700 !important;
      box-shadow: none !important;
    }
    .navbar button:hover { background: #7c5f29 !important; color: #fff !important; }
    .site-footer {
      margin-top: 3rem;
      background: var(--primario-scuro, #ac2f00);
      color: #fff;
    }
    .footer-inner {
      max-width: 1000px;
      margin: 0 auto;
      padding: 2rem 1rem 1.5rem;
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 1.5rem;
    }
    .footer-brand strong { font-size: 1.15rem; }
    .footer-brand p { margin: .5rem 0 0; opacity: .85; font-size: .95rem; }
    .footer-links { display: flex; flex-direction: column; gap: .4rem; }
    .footer-links a { color: #fff; text-decoration: none; opacity: .9; }
    .footer-links a:hover { text-decoration: underline; opacity: 1; }
    .footer-info p { margin: .25rem 0; opacity: .85; font-size: .95rem; }
    .footer-bottom {
      border-top: 1px solid rgba(255,255,255,.2);
      padding: 1rem;
      text-align: center;
      font-size: .85rem;
      opacity: .85;
    }
  `]
})
export class AppComponent {
  readonly anno = new Date().getFullYear();

  constructor(public auth: AuthService, public cart: CartService,
              public settings: SettingsService, private router: Router) {}

  logout(): void {
    this.auth.logout();
    this.router.navigate(['/']);
  }
}
