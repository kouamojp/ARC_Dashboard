import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { forkJoin } from 'rxjs';

import { Debiteur, Dette, Recu } from '../../../core/models';
import { PartenaireService } from '../../../core/services/partenaire.service';
import { messageErreur } from '../../../core/utils/erreur-api';

/**
 * Versements des débiteurs du partenaire connecté. Le périmètre est fixé par
 * l'API ; la page ne fait que réunir reçus, débiteurs et dettes pour les noms.
 */
@Component({
  selector: 'app-partenaire-versements',
  templateUrl: './versements.component.html',
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager
})
export class PartenaireVersementsComponent {
  private readonly service = inject(PartenaireService);

  readonly recus = signal<Recu[]>([]);
  readonly debiteurs = signal<Debiteur[]>([]);
  readonly dettes = signal<Dette[]>([]);
  readonly chargement = signal(true);
  readonly erreur = signal<string | null>(null);

  constructor() {
    forkJoin({
      recus: this.service.recus(),
      debiteurs: this.service.debiteurs(),
      dettes: this.service.dettes()
    }).subscribe({
      next: ({ recus, debiteurs, dettes }) => {
        this.recus.set(recus);
        this.debiteurs.set(debiteurs);
        this.dettes.set(dettes);
        this.chargement.set(false);
      },
      error: erreur => {
        this.erreur.set(messageErreur(erreur, 'Impossible de charger les versements de vos débiteurs.'));
        this.chargement.set(false);
      }
    });
  }
}
