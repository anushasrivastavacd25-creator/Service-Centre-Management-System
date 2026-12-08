import { Pipe, PipeTransform } from '@angular/core';

/** Shows a stored code as words: IN_PROGRESS -> "In progress". The value sent to the API is unchanged. */
@Pipe({ name: 'label' })
export class LabelPipe implements PipeTransform {
  transform(code: string | null | undefined): string {
    const words = (code ?? '').replace(/_/g, ' ').toLowerCase();
    return words.charAt(0).toUpperCase() + words.slice(1);
  }
}
