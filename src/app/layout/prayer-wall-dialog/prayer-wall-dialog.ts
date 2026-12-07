
import {
  Component,
  computed,
  input,
  output,
  signal,
} from '@angular/core';

type PrayerCategory = 'Healing' | 'Grief' | 'Family' | 'Hope';

interface Prayer {
  id: number;
  text: string;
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
  readonly isOpen = input(false);

  readonly close = output<void>();
  readonly leavePrayerRequest = output<void>();

  readonly categories = [
    'All',
    'Healing',
    'Grief',
    'Family',
    'Hope',
  ] as const;

  readonly selectedCategory = signal<string>('All');
  readonly searchQuery = signal('');

  readonly prayers = signal<Prayer[]>([
    {
      id: 1,
      text: "Please pray for my health and healing. I'm facing a long recovery and would be grateful for strength, patience, and complete healing.",
      category: 'Healing',
      date: 'Today',
      prayedCount: 12,
      prayedByMe: false,
    },
    {
      id: 2,
      text: "Please pray for strength as I grieve the loss of my mother. My heart is heavy, and I'm asking for God's comfort and peace in this season.",
      category: 'Grief',
      date: 'Jan 26',
      prayedCount: 27,
      prayedByMe: false,
    },
    {
      id: 3,
      text: 'Please pray for peace in my anxiety. My mind has felt overwhelmed lately, and I’m asking for calm, clarity, and trust in God again.',
      category: 'Hope',
      date: 'Today',
      prayedCount: 18,
      prayedByMe: false,
    },
    {
      id: 4,
      text: "Please pray for my family. We're going through a difficult season, and I'm asking for unity, healing, and God's guidance for what's ahead.",
      category: 'Family',
      date: 'Jan 25',
      prayedCount: 21,
      prayedByMe: false,
    },
    {
      id: 5,
      text: 'Please pray for a loved one who is in the hospital right now. I’m asking for healing, a smooth recovery, and comfort for our whole family.',
      category: 'Healing',
      date: 'Jan 24',
      prayedCount: 36,
      prayedByMe: false,
    },
    {
      id: 6,
      text: "Please pray for renewed hope in my life. I've felt discouraged lately, and I'm asking for God to lift my heart, restore my joy, and help me see His light again.",
      category: 'Hope',
      date: 'Jan 23',
      prayedCount: 14,
      prayedByMe: false,
    },
  ]);

  readonly filteredPrayers = computed(() => {
    const category = this.selectedCategory();
    const query = this.searchQuery().trim().toLowerCase();

    return this.prayers().filter((prayer) => {
      const matchesCategory =
        category === 'All' || prayer.category === category;

      const matchesSearch =
        !query || prayer.text.toLowerCase().includes(query);

      return matchesCategory && matchesSearch;
    });
  });

  selectCategory(category: string): void {
    this.selectedCategory.set(category);
  }

  updateSearch(value: string): void {
    this.searchQuery.set(value);
  }

  prayFor(prayerId: number): void {
    this.prayers.update((prayers) =>
      prayers.map((prayer) =>
        prayer.id === prayerId && !prayer.prayedByMe
          ? {
            ...prayer,
            prayedCount: prayer.prayedCount + 1,
            prayedByMe: true,
          }
          : prayer
      )
    );
  }

  leavePrayer(): void {
    this.leavePrayerRequest.emit();
  }

  closeDialog(): void {
    this.close.emit();
  }

  onBackdropClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.closeDialog();
    }
  }
}
