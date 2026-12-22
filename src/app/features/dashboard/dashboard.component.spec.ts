import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { DashboardComponent } from './dashboard.component';

describe('DashboardComponent', () => {
  let component: DashboardComponent;
  let fixture: ComponentFixture<DashboardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DashboardComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(DashboardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('counts transactions separately from service units', () => {
    component.rangeReport.set({ ...component.store.summary(), visits: 2, services: 5 });
    expect(component.kpis().find((k) => k.label === 'Transactions')?.value).toBe('2');
  });
  it('uses the selected report for revenue, collections and service mix', () => {
    component.period.set('yesterday');
    component.rangeReport.set({ ...component.store.summary(), revenue: 600, expenses: 40,
      methods: { cash: 200, upi: 300 }, chart: [{ label: component.range().from, value: 600 }],
      topServices: [{ name: 'Haircut', count: 3, revenue: 600 }] });
    expect(component.kpis()[0].value).toBe('₹600');
    expect(component.kpis()[3].value).toBe('₹560');
    expect(component.collected()).toBe(500);
    expect(component.weekly().total).toBe(600);
    expect(component.serviceMix().total).toBe(3);
    expect(component.range().from).toBe(component.range().to);
    expect(component.range().from).not.toBe(component.store.today());
  });
  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
