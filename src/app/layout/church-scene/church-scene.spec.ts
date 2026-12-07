import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ChurchScene } from './church-scene';

describe('ChurchScene', () => {
  let component: ChurchScene;
  let fixture: ComponentFixture<ChurchScene>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ChurchScene],
    }).compileComponents();

    fixture = TestBed.createComponent(ChurchScene);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
