import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../services/api.service';
import { CartService } from '../services/cart.service';
import { SettingsService } from '../services/settings.service';
import { Piatto, Categoria } from '../models';

@Component({
  selector: 'app-menu',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <section class="menu-page">

      <header class="hero">
        <span class="small-title">Ristorante</span>
        <h1>Menu</h1>
        <p>
          Scopri la nostra selezione di piatti, scegli ciò che preferisci
          e aggiungilo al carrello per completare il tuo ordine.
        </p>
      </header>

      @if (settings.impostazioni()?.messaggioHome) {
        <div class="news-banner" role="status">📢 {{ settings.impostazioni()!.messaggioHome }}</div>
      }

      <div class="filter-card">
        <div>
          <label for="cat">Categoria</label>
          <p>Filtra il menu in base alle tue preferenze.</p>
        </div>

        <select id="cat" [(ngModel)]="categoriaId" (change)="carica()">
          <option [ngValue]="undefined">Tutte le categorie</option>

          @for (c of categorie(); track c.id) {
            <option [ngValue]="c.id">
              {{ c.icona }} {{ c.nome }}
            </option>
          }
        </select>
      </div>

      @if (messaggio()) {
        <p class="alert successo" role="status">
          {{ messaggio() }}
        </p>
      }

      @if (errore()) {
        <p class="alert errore" role="alert">
          {{ errore() }}
        </p>
      }

      @if (loading()) {
        <div class="state-card">
          <div class="loader"></div>
          <p>Caricamento del menu...</p>
        </div>
      } @else if (piatti().length === 0) {
        <div class="state-card">
          <h2>Nessun piatto disponibile</h2>
          <p>Prova a selezionare un’altra categoria.</p>
        </div>
      } @else {
        <ul class="menu-grid">
          @for (p of piatti(); track p.id) {
            <li class="dish-card">

              @if (p.immagineUrl) {
                <img class="dish-photo" [src]="p.immagineUrl" [alt]="p.nome">
              }

              <div class="dish-category">
                {{ p.categoriaIcona }} {{ p.categoriaNome }}
              </div>

              <h3>{{ p.nome }}</h3>

              <p class="description">
                {{ p.descrizione }}
              </p>

              <div class="dish-footer">
                <span class="price">
                  {{ p.prezzo | currency:'EUR' }}
                </span>

                <button type="button" (click)="aggiungi(p)">
                  Aggiungi al carrello
                </button>
              </div>

            </li>
          }
        </ul>
      }

    </section>
  `,
  styles: [`
    .menu-page {
      min-height: 100vh;
      padding: 3rem 1.5rem;
      background: #f7f3ec;
      color: #1f1b16;
      font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    }

    .hero {
      max-width: 760px;
      margin: 0 auto 3rem auto;
      text-align: center;
    }

    .small-title {
      display: inline-block;
      margin-bottom: 1rem;
      text-transform: uppercase;
      letter-spacing: 0.22em;
      font-size: 0.78rem;
      color: #9b7a3a;
      font-weight: 700;
    }

    .hero h1 {
      margin: 0;
      font-family: Georgia, "Times New Roman", serif;
      font-size: clamp(3rem, 7vw, 5.5rem);
      font-weight: 500;
      color: #1d1812;
      letter-spacing: -0.04em;
    }

    .hero p {
      max-width: 620px;
      margin: 1rem auto 0 auto;
      color: #6f6254;
      font-size: 1.05rem;
      line-height: 1.8;
    }

    .news-banner {
      max-width: 1100px;
      margin: 0 auto 1.5rem auto;
      padding: 1rem 1.3rem;
      border-radius: 16px;
      background: #fff3df;
      border: 1px solid #e2cfaa;
      color: #6f5b3a;
      font-weight: 600;
    }

    .filter-card {
      max-width: 1100px;
      margin: 0 auto 2rem auto;
      background: #fffaf2;
      border: 1px solid #e8dcc9;
      border-radius: 22px;
      padding: 1.3rem 1.5rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 1rem;
      box-shadow: 0 18px 40px rgba(31, 27, 22, 0.07);
    }

    .filter-card label {
      display: block;
      font-weight: 700;
      color: #1f1b16;
      margin-bottom: 0.25rem;
    }

    .filter-card p {
      margin: 0;
      color: #7b6d5f;
      font-size: 0.95rem;
    }

    select {
      min-width: 250px;
      padding: 0.85rem 1rem;
      border-radius: 14px;
      border: 1px solid #d8c7ad;
      background: #fff;
      color: #1f1b16;
      font-weight: 600;
      outline: none;
      cursor: pointer;
      transition: 0.2s ease;
    }

    select:focus {
      border-color: #9b7a3a;
      box-shadow: 0 0 0 4px rgba(155, 122, 58, 0.13);
    }

    .alert {
      max-width: 1100px;
      margin: 0 auto 1.2rem auto;
      padding: 1rem 1.2rem;
      border-radius: 16px;
      font-weight: 600;
    }

    .successo {
      background: #f1f8ef;
      color: #315c35;
      border: 1px solid #cfe4cb;
    }

    .errore {
      background: #fbefef;
      color: #8b2c2c;
      border: 1px solid #e5c0c0;
    }

    .menu-grid {
      max-width: 1100px;
      margin: 0 auto;
      padding: 0;
      list-style: none;
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(270px, 1fr));
      gap: 1.5rem;
    }

    .dish-card {
      background: #fffaf2;
      border: 1px solid #e6d8c4;
      border-radius: 26px;
      padding: 1.6rem;
      min-height: 260px;
      display: flex;
      flex-direction: column;
      box-shadow: 0 18px 38px rgba(31, 27, 22, 0.07);
      transition: 0.25s ease;
    }

    .dish-card:hover {
      transform: translateY(-6px);
      border-color: #c6a35c;
      box-shadow: 0 26px 55px rgba(31, 27, 22, 0.12);
    }

    .dish-photo {
      width: 100%;
      height: 160px;
      object-fit: cover;
      border-radius: 16px;
      margin-bottom: 1rem;
    }

    .dish-category {
      width: fit-content;
      margin-bottom: 1.2rem;
      padding: 0.45rem 0.8rem;
      border-radius: 999px;
      background: #f3eadb;
      color: #8b6b31;
      font-size: 0.82rem;
      font-weight: 700;
      border: 1px solid #e1cfb0;
    }

    .dish-card h3 {
      margin: 0 0 0.8rem 0;
      font-family: Georgia, "Times New Roman", serif;
      font-size: 1.55rem;
      font-weight: 500;
      color: #1d1812;
    }

    .description {
      margin: 0;
      color: #756858;
      line-height: 1.7;
      font-size: 0.98rem;
      flex: 1;
    }

    .dish-footer {
      margin-top: 1.6rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 1rem;
    }

    .price {
      color: #8b6b31;
      font-size: 1.25rem;
      font-weight: 800;
    }

    button {
      border: none;
      border-radius: 999px;
      padding: 0.8rem 1.1rem;
      background: #1f1b16;
      color: #fffaf2;
      font-weight: 700;
      cursor: pointer;
      transition: 0.2s ease;
      box-shadow: 0 12px 24px rgba(31, 27, 22, 0.18);
    }

    button:hover {
      background: #9b7a3a;
      transform: translateY(-2px);
    }

    button:active {
      transform: scale(0.97);
    }

    .state-card {
      max-width: 560px;
      margin: 3rem auto;
      text-align: center;
      background: #fffaf2;
      border: 1px solid #e6d8c4;
      border-radius: 24px;
      padding: 2rem;
      color: #756858;
      box-shadow: 0 18px 38px rgba(31, 27, 22, 0.07);
    }

    .state-card h2 {
      margin: 0 0 0.5rem 0;
      font-family: Georgia, "Times New Roman", serif;
      font-weight: 500;
      color: #1d1812;
    }

    .loader {
      width: 36px;
      height: 36px;
      border: 3px solid #eadcc7;
      border-top-color: #9b7a3a;
      border-radius: 50%;
      margin: 0 auto 1rem auto;
      animation: spin 0.8s linear infinite;
    }

    @keyframes spin {
      to {
        transform: rotate(360deg);
      }
    }

    @media (max-width: 700px) {
      .menu-page {
        padding: 2rem 1rem;
      }

      .filter-card {
        flex-direction: column;
        align-items: stretch;
      }

      select {
        width: 100%;
        min-width: unset;
      }

      .dish-footer {
        flex-direction: column;
        align-items: stretch;
      }

      button {
        width: 100%;
      }
    }
  `]
})
export class MenuComponent implements OnInit {
  piatti = signal<Piatto[]>([]);
  categorie = signal<Categoria[]>([]);
  messaggio = signal('');
  errore = signal('');
  loading = signal(false);

  categoriaId: number | undefined;

  constructor(private api: ApiService, private cart: CartService, public settings: SettingsService) {}

  ngOnInit(): void {
    this.api.categorie().subscribe({
      next: c => this.categorie.set(c),
      error: () => this.errore.set('Errore nel caricamento delle categorie')
    });

    this.carica();
  }

  carica(): void {
    this.loading.set(true);
    this.errore.set('');

    this.api.menu(this.categoriaId).subscribe({
      next: p => {
        this.piatti.set(p);
        this.loading.set(false);
      },
      error: () => {
        this.errore.set('Errore nel caricamento del menu');
        this.loading.set(false);
      }
    });
  }

  aggiungi(p: Piatto): void {
    this.cart.aggiungi(p);

    this.messaggio.set(`"${p.nome}" è stato aggiunto al carrello.`);

    setTimeout(() => {
      this.messaggio.set('');
    }, 2500);
  }
}