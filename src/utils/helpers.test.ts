/**
 * Tests: utility helpers
 */

import { formatPrice, formatDate, capitalize, getInitials, statusColors } from './helpers';

describe('formatPrice', () => {
  it('formats USD price correctly', () => {
    expect(formatPrice(49.99)).toBe('$49.99');
  });

  it('formats large numbers with commas', () => {
    expect(formatPrice(1500.00)).toBe('$1,500.00');
  });

  it('formats zero correctly', () => {
    expect(formatPrice(0)).toBe('$0.00');
  });
});

describe('formatDate', () => {
  it('formats ISO string to readable date', () => {
    const result = formatDate('2024-01-15T10:00:00Z');
    expect(result).toMatch(/Jan/);
    expect(result).toMatch(/2024/);
  });
});

describe('capitalize', () => {
  it('capitalizes first letter', () => {
    expect(capitalize('shipped')).toBe('Shipped');
  });

  it('does not change already capitalized', () => {
    expect(capitalize('Delivered')).toBe('Delivered');
  });

  it('handles single character', () => {
    expect(capitalize('a')).toBe('A');
  });
});

describe('getInitials', () => {
  it('returns two initials for full name', () => {
    expect(getInitials('Jamie Chen')).toBe('JC');
  });

  it('returns one initial for single name', () => {
    expect(getInitials('Alex')).toBe('A');
  });

  it('returns max two initials', () => {
    expect(getInitials('John Michael Smith')).toBe('JM');
  });
});

describe('statusColors', () => {
  it('has color for all order statuses', () => {
    ['pending', 'processing', 'shipped', 'delivered', 'cancelled'].forEach(status => {
      expect(statusColors[status]).toBeDefined();
    });
  });
});
