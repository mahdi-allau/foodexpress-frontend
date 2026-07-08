import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../services/api.service';
import { Badge } from '../models';

@Component({
  selector: 'app-badges',
  standalone: true,
  imports: [CommonModule],
  template: `
    <h1>I miei badge</h1>
    <p class="muted">Accumula punti fedeltà ordinando per sbloccare i badge. Quelli da conquistare sono in grigio.</p>
    <ul class="grid" style="list-style:none;padding:0;">
      @for (b of badge(); track b.id) {
        <li class="card" [style.opacity]="b.sbloccato ? 1 : 0.5">
          <div style="font-size:2.5rem;">{{ b.icona }}</div>
          <h3 style="margin:.3rem 0;">{{ b.nome }}</h3>
          <p>{{ b.descrizione }}</p>
          @if (b.sbloccato) {
            <p class="alert successo" style="margin:0;">✓ Sbloccato</p>
          } @else {
            <p class="muted">🔒 Servono {{ b.sogliaPunti }} punti</p>
          }
        </li>
      }
    </ul>
  `
})
export class BadgesComponent implements OnInit {
  badge = signal<Badge[]>([]);
  constructor(private api: ApiService) {}
  ngOnInit(): void {
    this.api.badge().subscribe(b => this.badge.set(b));
  }
}
