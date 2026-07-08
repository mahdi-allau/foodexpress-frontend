import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../services/api.service';
import { ClassificaRiga } from '../models';

@Component({
  selector: 'app-leaderboard',
  standalone: true,
  imports: [CommonModule],
  template: `
    <section class="leaderboard-page">

      <header class="hero">
        <span class="small-title">Punti fedeltà</span>
        <h1>Classifica clienti</h1>
        <p>
          Scopri i clienti più affezionati del ristorante, premiati in base
          ai punti fedeltà accumulati con i loro ordini.
        </p>
      </header>

      @if (errore()) {
        <p class="alert errore" role="alert">
          {{ errore() }}
        </p>
      }

      @if (loading()) {
        <div class="state-card">
          <div class="loader"></div>
          <p>Caricamento classifica...</p>
        </div>
      } @else if (righe().length === 0) {
        <div class="state-card">
          <h2>Nessun cliente in classifica</h2>
          <p>La classifica sarà disponibile dopo i primi ordini.</p>
        </div>
      } @else {
        <div class="leaderboard-card">

          <div class="card-header">
            <div>
              <span class="card-label">Top 10</span>
              <h2>Clienti migliori</h2>
            </div>

            <span class="gold-badge">
              🏆 Classifica
            </span>
          </div>

          <div class="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th scope="col">Posizione</th>
                  <th scope="col">Cliente</th>
                  <th scope="col">Livello</th>
                  <th scope="col">Punti</th>
                </tr>
              </thead>

              <tbody>
                @for (r of righe(); track r.utenteId) {
                  <tr [class.top-row]="r.posizione <= 3">
                    <td>
                      <span class="position">
                        {{ medaglia(r.posizione) }}
                      </span>
                    </td>

                    <td>
                      <div class="client">
                        <span class="avatar">
                          {{ iniziale(r.nome) }}
                        </span>

                        <span class="client-name">
                          {{ r.nome }}
                        </span>
                      </div>
                    </td>

                    <td>
                      <span class="level">
                        Lv. {{ r.livello }}
                      </span>
                    </td>

                    <td>
                      <span class="points">
                        {{ r.puntiFedelta }}
                      </span>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>

        </div>
      }

    </section>
  `,
  styles: [`
    .leaderboard-page {
      min-height: 100vh;
      padding: 3rem 1.5rem;
      background: #f7f3ec;
      color: #1f1b16;
      font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    }

    .hero {
      max-width: 780px;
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
      font-size: clamp(2.8rem, 7vw, 5rem);
      font-weight: 500;
      color: #1d1812;
      letter-spacing: -0.04em;
    }

    .hero p {
      max-width: 640px;
      margin: 1rem auto 0 auto;
      color: #6f6254;
      font-size: 1.05rem;
      line-height: 1.8;
    }

    .leaderboard-card {
      max-width: 1050px;
      margin: 0 auto;
      background: #fffaf2;
      border: 1px solid #e6d8c4;
      border-radius: 28px;
      padding: 1.6rem;
      box-shadow: 0 22px 50px rgba(31, 27, 22, 0.08);
      overflow: hidden;
    }

    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 1rem;
      margin-bottom: 1.5rem;
      padding-bottom: 1.2rem;
      border-bottom: 1px solid #e6d8c4;
    }

    .card-label {
      display: inline-block;
      margin-bottom: 0.35rem;
      color: #9b7a3a;
      font-size: 0.8rem;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.16em;
    }

    .card-header h2 {
      margin: 0;
      font-family: Georgia, "Times New Roman", serif;
      font-size: 2rem;
      font-weight: 500;
      color: #1d1812;
    }

    .gold-badge {
      display: inline-flex;
      align-items: center;
      gap: 0.35rem;
      background: #f3eadb;
      color: #8b6b31;
      border: 1px solid #dfc99f;
      padding: 0.7rem 1rem;
      border-radius: 999px;
      font-weight: 800;
      white-space: nowrap;
    }

    .table-wrapper {
      width: 100%;
      overflow-x: auto;
    }

    table {
      width: 100%;
      border-collapse: collapse;
      min-width: 680px;
    }

    thead {
      background: #f3eadb;
    }

    th {
      padding: 1rem;
      color: #6f5b3a;
      font-size: 0.82rem;
      text-transform: uppercase;
      letter-spacing: 0.12em;
      text-align: left;
      font-weight: 800;
      border-bottom: 1px solid #e1cfb0;
    }

    td {
      padding: 1rem;
      border-bottom: 1px solid #eadfce;
      color: #2a241d;
      font-weight: 600;
    }

    tbody tr {
      transition: 0.2s ease;
    }

    tbody tr:hover {
      background: #fff3df;
    }

    tbody tr:last-child td {
      border-bottom: none;
    }

    .top-row {
      background: linear-gradient(90deg, rgba(243, 234, 219, 0.75), transparent);
    }

    .position {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 42px;
      height: 42px;
      border-radius: 50%;
      background: #1f1b16;
      color: #fffaf2;
      font-weight: 900;
      box-shadow: 0 10px 22px rgba(31, 27, 22, 0.16);
    }

    .client {
      display: flex;
      align-items: center;
      gap: 0.8rem;
    }

    .avatar {
      width: 42px;
      height: 42px;
      border-radius: 50%;
      background: #f3eadb;
      color: #8b6b31;
      border: 1px solid #e1cfb0;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-weight: 900;
      text-transform: uppercase;
    }

    .client-name {
      color: #1d1812;
      font-weight: 800;
    }

    .level {
      display: inline-flex;
      align-items: center;
      padding: 0.45rem 0.8rem;
      border-radius: 999px;
      background: #f7efe2;
      color: #725421;
      border: 1px solid #e2cfaa;
      font-weight: 800;
    }

    .points {
      color: #8b6b31;
      font-size: 1.15rem;
      font-weight: 900;
    }

    .alert {
      max-width: 1050px;
      margin: 0 auto 1.2rem auto;
      padding: 1rem 1.2rem;
      border-radius: 16px;
      font-weight: 600;
    }

    .errore {
      background: #fbefef;
      color: #8b2c2c;
      border: 1px solid #e5c0c0;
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

    .state-card p {
      margin: 0;
      line-height: 1.6;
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
      .leaderboard-page {
        padding: 2rem 1rem;
      }

      .card-header {
        flex-direction: column;
        align-items: flex-start;
      }

      .gold-badge {
        width: fit-content;
      }
    }
  `]
})
export class LeaderboardComponent implements OnInit {
  righe = signal<ClassificaRiga[]>([]);
  loading = signal(false);
  errore = signal('');

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.caricaClassifica();
  }

  caricaClassifica(): void {
    this.loading.set(true);
    this.errore.set('');

    this.api.classifica().subscribe({
      next: r => {
        this.righe.set(r);
        this.loading.set(false);
      },
      error: () => {
        this.errore.set('Errore nel caricamento della classifica');
        this.loading.set(false);
      }
    });
  }

  medaglia(pos: number): string {
    return pos === 1 ? '🥇' : pos === 2 ? '🥈' : pos === 3 ? '🥉' : String(pos);
  }

  iniziale(nome: string): string {
    return nome ? nome.charAt(0) : '?';
  }
}