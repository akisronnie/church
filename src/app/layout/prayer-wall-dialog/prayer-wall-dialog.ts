
import {
  Component,
  computed,
  inject,
  input,
  output,
  signal,
  PLATFORM_ID,
  DestroyRef,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import {
  PrayerService,
  NewPrayer,
  Prayer as FirestorePrayer,
} from '../../core/firebase/prayer.service';

type PrayerCategory =
  | 'Healing & Health'
  | 'Family & Loved Ones'
  | 'Strength & Hope'
  | 'Peace & Comfort'
  | 'Guidance & Wisdom'
  | 'Protection'
  | 'Grief & Loss'
  | 'Other Requests';

interface Prayer {
  id: string;
  text: string;
  name: string;
  for: string;
  category: PrayerCategory;
  date: string;
  prayedCount: number;
  prayedByMe: boolean;
}

@Component({
  selector: 'app-prayer-wall-dialog',
  standalone: true,
  imports: [],
  templateUrl: './prayer-wall-dialog.html',
  styleUrl: './prayer-wall-dialog.scss',
})
export class PrayerWallDialog {
  private readonly prayerService = inject(PrayerService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly platformId = inject(PLATFORM_ID);

  // Храним нажатые молитвы только в памяти до перезагрузки страницы.
  private readonly prayedPrayerIds = new Set<string>();

  readonly isOpen = input(false);
  readonly close = output<void>();

  readonly prayerCategories: PrayerCategory[] = [
    'Other Requests',
    'Healing & Health',
    'Family & Loved Ones',
    'Strength & Hope',
    'Peace & Comfort',
    'Guidance & Wisdom',
    'Protection',
    'Grief & Loss',
  ];

  readonly categories = [
    'All',
    ...this.prayerCategories,
  ];

  readonly selectedCategory = signal<string>('All');
  readonly searchQuery = signal('');

  readonly isPrayerFormOpen = signal(false);
  readonly isSubmitting = signal(false);
  readonly isSubmissionSuccess = signal(false);
  readonly submissionError = signal('');

  readonly formName = signal('');
  readonly formFor = signal('');
  readonly formCategory = signal<PrayerCategory>('Healing & Health');
  readonly formText = signal('');

  readonly prayers = signal<Prayer[]>([]);

  readonly filteredPrayers = computed(() => {
    const category = this.selectedCategory();
    const query = this.searchQuery().trim().toLowerCase();

    return this.prayers().filter((prayer) => {
      const matchesCategory =
        category === 'All' || prayer.category === category;

      const matchesSearch =
        !query ||
        prayer.text.toLowerCase().includes(query) ||
        prayer.name.toLowerCase().includes(query) ||
        prayer.for.toLowerCase().includes(query);

      return matchesCategory && matchesSearch;
    });
  });

  constructor() {
    if (isPlatformBrowser(this.platformId)) {
      this.loadPrayers();
    }
  }

  private loadPrayers(): void {
    this.prayerService
      .getPrayers()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (firestorePrayers) => {
          this.prayers.set(
            firestorePrayers.map((prayer) =>
              this.mapFirestorePrayer(prayer)
            )
          );
        },
        error: (error) => {
          console.error('Failed to load prayers from Firebase:', error);
        },
      });
  }

  private mapFirestorePrayer(prayer: FirestorePrayer): Prayer {
    return {
      id: prayer.id,
      text: prayer.text,
      name: prayer.name || 'Anonymous',
      for: prayer.for || '',
      category: prayer.category as PrayerCategory,
      date: this.formatDate(prayer.createdAt),
      prayedCount: prayer.prayedCount,
      prayedByMe: this.prayedPrayerIds.has(prayer.id),
    };
  }

  private formatDate(date: Date | null): string {
    if (!date) {
      return 'Today';
    }

    const today = new Date();

    const isToday =
      date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear();

    if (isToday) {
      return 'Today';
    }

    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });
  }

  selectCategory(category: string): void {
    this.selectedCategory.set(category);
  }

  updateSearch(value: string): void {
    this.searchQuery.set(value);
  }

  prayFor(prayerId: string): void {
    if (this.prayedPrayerIds.has(prayerId)) {
      return;
    }

    const prayer = this.prayers().find(
      (item) => item.id === prayerId
    );

    if (!prayer) {
      return;
    }

    this.prayedPrayerIds.add(prayerId);

    this.prayers.update((prayers) =>
      prayers.map((item) =>
        item.id === prayerId
          ? { ...item, prayedByMe: true }
          : item
      )
    );

    this.prayerService.incrementPrayerCount(prayerId).subscribe({
      error: (error) => {
        console.error('Failed to update prayer count:', error);
      },
    });
  }

  openPrayerForm(): void {
    this.formName.set('');
    this.formFor.set('');
    this.formCategory.set('Healing & Health');
    this.formText.set('');

    this.submissionError.set('');
    this.isSubmissionSuccess.set(false);
    this.isSubmitting.set(false);

    this.isPrayerFormOpen.set(true);
  }

  closePrayerForm(): void {
    this.isPrayerFormOpen.set(false);
    this.submissionError.set('');
    this.isSubmissionSuccess.set(false);
  }

  setFormCategory(value: string): void {
    if (this.prayerCategories.includes(value as PrayerCategory)) {
      this.formCategory.set(value as PrayerCategory);
    }
  }

  submitPrayer(event: Event): void {
    event.preventDefault();

    if (this.isSubmitting()) {
      return;
    }

    const request = this.formText().trim();

    if (!request) {
      return;
    }

    const newPrayer: NewPrayer = {
      text: request,
      name: this.formName().trim() || 'Anonymous',
      for: this.formFor().trim(),
      category: this.formCategory(),
    };

    this.isSubmitting.set(true);
    this.submissionError.set('');

    this.prayerService
      .createPrayer(newPrayer)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.isSubmitting.set(false);
          this.isSubmissionSuccess.set(true);
          this.selectedCategory.set('All');
          this.searchQuery.set('');
        },
        error: (error) => {
          console.error('Failed to submit prayer:', error);

          this.isSubmitting.set(false);
          this.submissionError.set(
            'Something went wrong. Please try again.'
          );
        },
      });
  }

  closeDialog(): void {
    this.closePrayerForm();
    this.close.emit();
  }

  onBackdropClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.closeDialog();
    }
  }

  onFormBackdropClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.closePrayerForm();
    }
  }
}
