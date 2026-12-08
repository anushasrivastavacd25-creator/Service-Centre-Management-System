import { Directive, ElementRef, HostListener, inject } from '@angular/core';

/** For phone fields: only digits can be typed or pasted, and the field's maxlength is respected. */
@Directive({ selector: 'input[digitsOnly]', standalone: true })
export class DigitsOnly {
  private el = inject<ElementRef<HTMLInputElement>>(ElementRef).nativeElement;

  @HostListener('keydown', ['$event'])
  onKeydown(e: KeyboardEvent): void {
    // let shortcuts (copy, paste, select all) and navigation keys through
    if (e.ctrlKey || e.metaKey || e.altKey || e.key.length > 1) return;
    if (!/^\d$/.test(e.key)) e.preventDefault();
  }

  @HostListener('paste', ['$event'])
  onPaste(e: ClipboardEvent): void {
    e.preventDefault();
    const digits = (e.clipboardData?.getData('text') ?? '').replace(/\D/g, '');
    const max = this.el.maxLength > 0 ? this.el.maxLength : digits.length;
    const start = this.el.selectionStart ?? this.el.value.length;
    const end = this.el.selectionEnd ?? start;
    this.el.value = (this.el.value.slice(0, start) + digits + this.el.value.slice(end)).slice(0, max);
    this.el.dispatchEvent(new Event('input', { bubbles: true }));   // lets ngModel pick the new value up
  }
}
