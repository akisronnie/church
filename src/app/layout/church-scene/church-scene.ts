
import {
  AfterViewInit,
  Component,
  ElementRef,
  PLATFORM_ID,
  ViewChild,
  inject,
  signal,
} from '@angular/core';

import { isPlatformBrowser } from '@angular/common';

import { SideMenu } from '../side-menu/side-menu';
import { CandleDialog } from '../candle-dialog/candle-dialog';
import {PrayerWallDialog} from '../prayer-wall-dialog/prayer-wall-dialog';

interface Candle {
  id: number;
  left: number;
  bottom: number;
  createdAt: number;
  expiresAt: number;
}

@Component({
  selector: 'app-church-scene',
  standalone: true,
  imports: [SideMenu, CandleDialog, PrayerWallDialog],
  templateUrl: './church-scene.html',
  styleUrl: './church-scene.scss',
})
export class ChurchScene implements AfterViewInit {
  @ViewChild('ambience')
  private ambience?: ElementRef<HTMLAudioElement>;
  private candleTimer?: ReturnType<typeof setInterval>;
  private readonly platformId = inject(PLATFORM_ID);
  readonly isPrayerWallOpen = signal(false);
  readonly isMenuOpen = signal(false);
  readonly isCandleDialogOpen = signal(false);
  readonly isSoundEnabled = signal(false);
  readonly candles = signal<Candle[]>([]);

  private candleId = 0;

  private get isBrowser(): boolean {
    return isPlatformBrowser(this.platformId);
  }

  ngAfterViewInit(): void {
    this.loadCandles();
    this.removeExpiredCandles();
    this.candleTimer = setInterval(() => {
      this.removeExpiredCandles();
    }, 100);
    //void this.startAmbience();
  }

  getBurnAnimationDelay(candle: Candle): string {
    const elapsed = Date.now() - candle.createdAt;
    return `-${Math.max(0, elapsed)}ms`;
  }

  private removeExpiredCandles(): void {
    const now = Date.now();

    this.candles.update((candles) => {
      const activeCandles = candles.filter(
        (candle) => candle.expiresAt > now
      );

      if (activeCandles.length !== candles.length) {
        this.saveCandles();
      }

      return activeCandles;
    });
  }

  ngOnDestroy(): void {
    if (this.candleTimer) {
      clearInterval(this.candleTimer);
    }
  }

  openMenu(): void {
    this.isMenuOpen.set(true);
  }

  closeMenu(): void {
    this.isMenuOpen.set(false);
  }

  toggleMenu(): void {
    this.isMenuOpen.update((value) => !value);
  }

  openCandleDialog(): void {
    this.isCandleDialogOpen.set(true);
  }

  closeCandleDialog(): void {
    this.isCandleDialogOpen.set(false);
  }

  confirmCandle(_intention: string): void {
    this.addCandle();
    this.closeCandleDialog();
  }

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

  private async startAmbience(): Promise<void> {
    const audio = this.ambience?.nativeElement;

    if (!audio) {
      return;
    }

    try {
      await audio.play();
      this.isSoundEnabled.set(true);
    } catch {
      this.isSoundEnabled.set(false);
    }
  }

  addCandle(): void {
    const now = Date.now();

    const candle: Candle = {
      id: ++this.candleId,
      left: 10 + Math.random() * 80,
      bottom: 8 + Math.random() * 12,
      createdAt: now,
      expiresAt: now + 30_000,
    };

    this.candles.update((candles) => [...candles, candle]);
    this.saveCandles();
  }

  private loadCandles(): void {
    if (!this.isBrowser) {
      return;
    }

    try {
      const savedCandles = localStorage.getItem('church-candles');

      if (!savedCandles) {
        return;
      }

      const parsedCandles: unknown = JSON.parse(savedCandles);

      if (!Array.isArray(parsedCandles)) {
        return;
      }

      const validCandles = parsedCandles.filter(
        (candle): candle is Candle =>
          typeof candle === 'object' &&
          candle !== null &&
          Number.isInteger(candle.id) &&
          typeof candle.left === 'number' &&
          Number.isFinite(candle.left) &&
          typeof candle.bottom === 'number' &&
          Number.isFinite(candle.bottom)
      );

      this.candles.set(validCandles);

      this.candleId = validCandles.reduce(
        (maxId, candle) => Math.max(maxId, candle.id),
        0
      );
    } catch (error) {
      console.error('Unable to load candles:', error);
    }
  }

  private saveCandles(): void {
    if (!this.isBrowser) {
      return;
    }

    try {
      localStorage.setItem(
        'church-candles',
        JSON.stringify(this.candles())
      );
    } catch (error) {
      console.error('Unable to save candles:', error);
    }
  }

  openPrayerWall(): void {
    this.isPrayerWallOpen.set(true);
  }

  closePrayerWall(): void {
    this.isPrayerWallOpen.set(false);
  }
}
