
import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-side-menu',
  standalone: true,
  templateUrl: './side-menu.html',
  styleUrl: './side-menu.scss',
})
export class SideMenu {
  readonly isOpen = input(false);
  readonly isSoundEnabled = input(false);
  readonly prayerWallRequest = output<void>();
  readonly close = output<void>();
  readonly soundToggle = output<void>();
  readonly candleRequest = output<void>();
  readonly menuItems = [
    {
      icon: '✧',
      label: 'Light a candle',
      description: 'Leave a light of hope',
    },
    {
      icon: '☼',
      label: 'Prayers',
      description: 'Words for the soul',
    },
    {
      icon: '♡',
      label: 'Prayer requests',
      description: 'Share your intentions',
    },
    {
      icon: '✝',
      label: 'Memorial',
      description: 'Remember your loved ones',
    },
    {
      icon: '⌂',
      label: 'About the church',
      description: 'Our history and mission',
    },
    {
      icon: '♧',
      label: 'Donations',
      description: 'Support our sanctuary',
    },
  ];

  closeMenu(): void {
    this.close.emit();
  }

  toggleSound(): void {
    this.soundToggle.emit();
  }


  selectItem(item: { label: string }): void {
    if (item.label === 'Light a candle') {
      this.candleRequest.emit();
      this.closeMenu();
      return;
    }

    if (item.label === 'Prayers') {
      this.prayerWallRequest.emit();
      this.closeMenu();
    }
  }


  onBackdropClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.closeMenu();
    }
  }
}
