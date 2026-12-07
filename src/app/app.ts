import { Component } from '@angular/core';
import { ChurchScene } from './layout/church-scene/church-scene';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [ChurchScene],
  template: '<app-church-scene />',
  styles: [],
})
export class App {}
