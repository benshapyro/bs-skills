import { test, expect } from 'vitest';
import { charge } from '../src/payments/charge.js';
test('total', async () => { expect((await charge({ items: [{ price: 2, qty: 3 }] })).total).toBe(6); });
