
import { Component, HostListener, input, output, signal } from '@angular/core';

export type CandlePurpose =
  | 'love'
  | 'healing'
  | 'strength'
  | 'gratitude'
  | 'peace'
  | 'personal';

export interface CandleConfirmation {
  category: CandlePurpose | null;
  intention: string;
}

@Component({
  selector: 'app-candle-dialog',
  standalone: true,
  templateUrl: './candle-dialog.html',
  styleUrl: './candle-dialog.scss',
})
export class CandleDialog {
  readonly isOpen = input(false);

  readonly close = output<void>();
  readonly confirm = output<CandleConfirmation>();

  readonly privateIntention = signal('');
  readonly selectedPurpose = signal<CandlePurpose | null>(null);

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.isOpen()) {
      this.closeDialog();
    }
  }

  selectPurpose(purpose: CandlePurpose): void {
    this.selectedPurpose.update((current) =>
      current === purpose ? null : purpose
    );
  }

  closeDialog(): void {
    this.close.emit();
  }

  onBackdropClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.closeDialog();
    }
  }

  lightCandle(): void {
    this.confirm.emit({
      category: this.selectedPurpose(),
      intention: this.privateIntention().trim(),
    });

    this.privateIntention.set('');
    this.selectedPurpose.set(null);
  }
}
