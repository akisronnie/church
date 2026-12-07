
import {
  Component,
  ElementRef,
  OnDestroy,
  OnInit,
  PLATFORM_ID,
  ViewChild,
  inject,
  signal,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

import { SideMenu } from '../side-menu/side-menu';
import {
  CandleDialog,
  CandleConfirmation,
} from '../candle-dialog/candle-dialog';
import { PrayerWallDialog } from '../prayer-wall-dialog/prayer-wall-dialog';

interface ChurchCandle {
  id: string;
  createdAt: number;
  expiresAt: number;
  slot: number;
}

@Component({
  selector: 'app-church-scene',
  standalone: true,
  imports: [
    SideMenu,
    CandleDialog,
    PrayerWallDialog,
  ],
  templateUrl: './church-scene.html',
  styleUrl: './church-scene.scss',
})
export class ChurchScene implements OnInit, OnDestroy {
  @ViewChild('ambience')
  private ambience?: ElementRef<HTMLAudioElement>;

  private readonly platformId = inject(PLATFORM_ID);

  private readonly storageKey = 'church-candles-v2';

  readonly candleLifetime = 1_880_000;
  readonly maxCandles = 5;

  readonly candles = signal<ChurchCandle[]>([]);

  readonly isMenuOpen = signal(true);
  readonly isSoundEnabled = signal(false);
  readonly isCandleDialogOpen = signal(false);
  readonly isPrayerWallOpen = signal(false);

  private expiryInterval: ReturnType<typeof setInterval> | null = null;

  ngOnInit(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    this.loadCandles();

    this.expiryInterval = setInterval(() => {
      this.removeExpiredCandles();
    }, 1000);
  }

  ngOnDestroy(): void {
    if (this.expiryInterval !== null) {
      clearInterval(this.expiryInterval);
      this.expiryInterval = null;
    }
  }

  // MENU

  openMenu(): void {
    this.isMenuOpen.set(true);
  }

  closeMenu(): void {
    this.isMenuOpen.set(false);
  }

  // SOUND

  async toggleSound(): Promise<void> {
    const audio = this.ambience?.nativeElement;

    if (!audio) {
      return;
    }

    if (!audio.paused) {
      audio.pause();
      this.isSoundEnabled.set(false);
      return;
    }

    try {
      await audio.play();
      this.isSoundEnabled.set(true);
    } catch (error) {
      console.error('Unable to play church ambience:', error);
      this.isSoundEnabled.set(false);
    }
  }

  // CANDLE DIALOG

  openCandleDialog(): void {
    this.isCandleDialogOpen.set(true);
  }

  closeCandleDialog(): void {
    this.isCandleDialogOpen.set(false);
  }

  confirmCandle(_confirmation: CandleConfirmation): void {
    this.addCandle();
    this.closeCandleDialog();
  }

  // CANDLES

  private addCandle(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    const currentCandles = this.candles();

    if (currentCandles.length >= this.maxCandles) {
      return;
    }

    const occupiedSlots = new Set(
      currentCandles.map((candle) => candle.slot),
    );

    let freeSlot = -1;

    for (let slot = 0; slot < this.maxCandles; slot++) {
      if (!occupiedSlots.has(slot)) {
        freeSlot = slot;
        break;
      }
    }

    if (freeSlot === -1) {
      return;
    }

    const now = Date.now();

    const newCandle: ChurchCandle = {
      id: `${now}-${Math.random().toString(36).slice(2)}`,
      createdAt: now,
      expiresAt: now + this.candleLifetime,
      slot: freeSlot,
    };

    this.candles.update((candles) => [
      ...candles,
      newCandle,
    ]);

    this.saveCandles();
  }

  private removeExpiredCandles(): void {
    const now = Date.now();
    const currentCandles = this.candles();

    const activeCandles = currentCandles.filter(
      (candle) => candle.expiresAt > now,
    );

    if (activeCandles.length !== currentCandles.length) {
      this.candles.set(activeCandles);
      this.saveCandles();
    }
  }

  private loadCandles(): void {
    try {
      const saved = localStorage.getItem(this.storageKey);

      if (!saved) {
        this.candles.set([]);
        return;
      }

      const parsed: unknown = JSON.parse(saved);

      if (!Array.isArray(parsed)) {
        this.candles.set([]);
        return;
      }

      const now = Date.now();

      const validCandles = parsed
        .filter((item): item is ChurchCandle => {
          return (
            typeof item === 'object' &&
            item !== null &&
            typeof item.id === 'string' &&
            typeof item.createdAt === 'number' &&
            typeof item.expiresAt === 'number' &&
            typeof item.slot === 'number' &&
            Number.isInteger(item.slot) &&
            item.slot >= 0 &&
            item.slot < this.maxCandles &&
            item.expiresAt > now
          );
        })
        .sort((a, b) => a.slot - b.slot)
        .slice(0, this.maxCandles);

      // Не допускаем повторения одного и того же слота.
      const usedSlots = new Set<number>();

      const uniqueCandles = validCandles.filter((candle) => {
        if (usedSlots.has(candle.slot)) {
          return false;
        }

        usedSlots.add(candle.slot);
        return true;
      });

      this.candles.set(uniqueCandles);
      this.saveCandles();
    } catch (error) {
      console.error('Unable to load candles:', error);
      this.candles.set([]);
    }
  }

  private saveCandles(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    try {
      localStorage.setItem(
        this.storageKey,
        JSON.stringify(this.candles()),
      );
    } catch (error) {
      console.error('Unable to save candles:', error);
    }
  }

  // PRAYER WALL

  openPrayerWall(): void {
    this.isPrayerWallOpen.set(true);
  }

  closePrayerWall(): void {
    this.isPrayerWallOpen.set(false);
  }
}
