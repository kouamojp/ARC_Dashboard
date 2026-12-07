import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';

import { DEVISE, Debiteur, Dette, Recu } from '../../../core/models';

/** Toutes années, tous débiteurs confondus. */
const TOUS = 'tous';

/**
 * Versements des débiteurs, tels que les voient un partenaire ou un agent.
 *
 * La liste arrive déjà triée du plus récent au plus ancien. Le composant ne
 * fait que filtrer (année, débiteur, recherche libre) et totaliser ce qui est
 * affiché, pour qu'on puisse répondre à « combien a versé tel débiteur cette
 * année ? » sans quitter la page.
 */
@Component({
  selector: 'app-liste-versements',
  templateUrl: './liste-versements.component.html',
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager
})
export class ListeVersementsComponent {
  readonly devise = DEVISE;
  readonly tous = TOUS;

  readonly recus = input<Recu[]>([]);
  readonly debiteurs = input<Debiteur[]>([]);
  readonly dettes = input<Dette[]>([]);
  readonly chargement = input(false);

  readonly annee = signal<string>(TOUS);
  readonly debiteur = signal<string>(TOUS);
  readonly recherche = signal('');

  readonly nomsDebiteurs = computed(() => {
    const table = new Map<string, string>();
    for (const debiteur of this.debiteurs()) {
      table.set(debiteur.id, debiteur.societe_debitrice);
    }
    return table;
  });

  readonly nomsDettes = computed(() => {
    const table = new Map<string, string>();
    for (const dette of this.dettes()) {
      table.set(dette.id, dette.intitule);
    }
    return table;
  });

  /** Débiteurs ayant au moins un versement, par ordre alphabétique. */
  readonly debiteursAvecVersements = computed(() => {
    const ids = new Set(this.recus().map(recu => recu.debiteur_id).filter(Boolean));
    return this.debiteurs()
      .filter(debiteur => ids.has(debiteur.id))
      .sort((a, b) => a.societe_debitrice.localeCompare(b.societe_debitrice, 'fr'));
  });

  /** Années présentes, de la plus récente à la plus ancienne. */
  readonly annees = computed(() => {
    const annees = new Set<string>();
    for (const recu of this.recus()) {
      if (recu.date) {
        annees.add(recu.date.slice(0, 4));
      }
    }
    return [...annees].sort().reverse();
  });

  readonly recusAffiches = computed(() => {
    const annee = this.annee();
    const debiteur = this.debiteur();
    const terme = this.recherche().trim().toLowerCase();

    return this.recus().filter(recu => {
      if (annee !== TOUS && (recu.date || '').slice(0, 4) !== annee) {
        return false;
      }
      if (debiteur !== TOUS && recu.debiteur_id !== debiteur) {
        return false;
      }
      if (!terme) {
        return true;
      }
      return [recu.bordereau, this.nomDebiteur(recu), this.intituleDette(recu), recu.mode]
        .some(valeur => (valeur || '').toLowerCase().includes(terme));
    });
  });

  /** Total des versements affichés : suit les filtres, pas l'ensemble. */
  readonly totalAffiche = computed(() =>
    this.recusAffiches().reduce((somme, recu) => somme + (recu.montant || 0), 0)
  );

  readonly dernierVersement = computed(() => {
    const dates = this.recusAffiches()
      .map(recu => recu.date)
      .filter((date): date is string => !!date)
      .sort();
    return dates.length ? dates[dates.length - 1] : null;
  });

  readonly filtresActifs = computed(() =>
    this.annee() !== TOUS || this.debiteur() !== TOUS || !!this.recherche().trim()
  );

  nomDebiteur(recu: Recu): string {
    return (recu.debiteur_id && this.nomsDebiteurs().get(recu.debiteur_id)) || '—';
  }

  intituleDette(recu: Recu): string {
    return (recu.dette_id && this.nomsDettes().get(recu.dette_id)) || '—';
  }

  estEnLigne(recu: Recu): boolean {
    return !!recu.paiement_id;
  }

  reinitialiser(): void {
    this.annee.set(TOUS);
    this.debiteur.set(TOUS);
    this.recherche.set('');
  }

  imprimer(): void {
    window.print();
  }
}
