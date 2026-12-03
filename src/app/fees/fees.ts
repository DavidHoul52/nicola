import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

interface Fee {
  service: string;
  /** Session length, e.g. "50 minutes". */
  length: string;
  /** Display price, e.g. "£90". */
  price: string;
}

/**
 * Fees and practicalities page, served at `/fees`. The table rows come from
 * `fees`; the 90-minute session fees and the practicalities are in the template.
 */
@Component({
  selector: 'app-fees',
  imports: [RouterLink],
  templateUrl: './fees.html',
  styleUrl: './fees.css',
})
export class Fees {
  protected readonly fees: Fee[] = [
    { service: 'Individual CBT session', length: '60 minutes', price: '£85' },
    { service: 'Couples therapy session', length: '60 minutes', price: '£110' },
  ];
}
