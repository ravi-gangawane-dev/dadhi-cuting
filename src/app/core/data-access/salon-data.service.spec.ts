import { TestBed } from '@angular/core/testing';
import { SalonDataService } from './salon-data.service';
import { SupabaseService } from './supabase.service';

describe('SalonDataService employee customer compatibility', () => {
  const run = (rpc: (name: string, args: unknown) => Promise<{ data: unknown; error: unknown }>) => {
    TestBed.configureTestingModule({
      providers: [{ provide: SupabaseService, useValue: { client: { rpc } } }],
    });
    return TestBed.inject(SalonDataService);
  };

  it('returns a limited customer projection when the employee RPC exists', async () => {
    const rpc = vi.fn(async () => ({
      data: [{ id: 'c1', salon_id: 's1', full_name: 'Raj', phone: '90000', active: true }],
      error: null,
    }));
    const rows = await run(rpc).employeeCustomers('s1');
    expect(rows).toEqual([
      {
        id: 'c1',
        salon_id: 's1',
        full_name: 'Raj',
        phone: '90000',
        active: true,
        notes: '',
        gender: null,
        created_at: '',
        updated_at: '',
      },
    ]);
  });

  it('surfaces an unavailable customer projection instead of silently losing customers', async () => {
    const rpc = vi.fn(async () => ({
      data: null,
      error: { code: 'PGRST202', message: 'Could not find the function public.employee_customers' },
    }));
    await expect(run(rpc).employeeCustomers('s1')).rejects.toThrow('Could not find the function');
  });

  it('still surfaces authorization errors from the employee RPC', async () => {
    const rpc = vi.fn(async () => ({
      data: null,
      error: { code: 'P0001', message: 'Active employee required' },
    }));
    await expect(run(rpc).employeeCustomers('s1')).rejects.toThrow('Active employee required');
  });
});
