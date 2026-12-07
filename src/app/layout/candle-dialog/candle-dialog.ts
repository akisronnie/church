
import {Component, HostListener, input, output, signal} from '@angular/core';

@Component({
  selector: 'app-candle-dialog',
  standalone: true,
  templateUrl: './candle-dialog.html',
  styleUrl: './candle-dialog.scss',
})
export class CandleDialog {
  readonly isOpen = input(false);

  readonly close = output<void>();
  readonly confirm = output<string>();

  readonly privateIntention = signal('');
  readonly selectedOption = signal<'silent' | 'public'>('silent');
  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.isOpen()) {
      this.closeDialog();
    }
  }
  selectOption(option: 'silent' | 'public'): void {
    this.selectedOption.set(option);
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
    this.confirm.emit(this.privateIntention().trim());
    this.privateIntention.set('');
  }
}
