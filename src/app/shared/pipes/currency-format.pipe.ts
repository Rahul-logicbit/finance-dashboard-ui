import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'currencyFormat',
  standalone: true
})
export class CurrencyFormatPipe implements PipeTransform {

  /**
   * Formats a raw number into a stylized Indian Rupee currency format pattern.
   * Ensures zero fractional digits (e.g., ₹1,23,456).
   */
  transform(value: number | null | undefined): string {
    if (value === null || value === undefined || isNaN(value)) {
      return '₹0';
    }

    try {
      const formatted = value.toLocaleString('en-IN', {
        maximumFractionDigits: 0,
      });
      return `\u20B9${formatted}`;
    } catch {
      // Fallback just in case the browser doesn't support generic locale string parsing nicely
      return `₹${value.toString()}`;
    }
  }

}
