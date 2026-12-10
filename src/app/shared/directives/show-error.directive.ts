import { Directive, DoCheck, ElementRef, OnDestroy, Renderer2, inject } from '@angular/core';
import { NgControl } from '@angular/forms';

@Directive({ selector: '[appShowError]', standalone: true })
export class ShowErrorDirective implements DoCheck, OnDestroy {
  private readonly field = inject(NgControl, { self: true });
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly renderer = inject(Renderer2);
  private message?: HTMLElement;
  private lastText = '';

  ngDoCheck(): void {
    const control = this.field.control;
    const errors = control?.touched ? control.errors : null;
    const text = !errors ? '' : errors['required'] ? 'Ce champ est obligatoire.'
      : errors['email'] ? 'Saisissez une adresse email valide.'
      : errors['emailExists'] ? 'Cette adresse email est déjà utilisée.'
      : errors['validationUnavailable'] ? 'Validation indisponible. Vérifiez la connexion à l’API.'
      : errors['minlength'] ? 'Le commentaire doit contenir au moins 10 caractères.' : 'Valeur invalide.';
    this.renderer.setAttribute(this.host.nativeElement, 'aria-invalid', String(!!errors));
    if (text === this.lastText) return;
    this.lastText = text;
    if (!text) { this.removeMessage(); return; }
    if (!this.message) {
      this.message = this.renderer.createElement('span');
      this.renderer.setAttribute(this.message, 'class', 'mt-1 block text-sm text-red-700');
      this.renderer.setAttribute(this.message, 'role', 'alert');
      const id = this.host.nativeElement.id;
      if (id) {
        this.renderer.setAttribute(this.message, 'id', id + '-error');
        this.renderer.setAttribute(this.host.nativeElement, 'aria-describedby', id + '-error');
      }
      this.renderer.appendChild(this.host.nativeElement.parentElement, this.message);
    }
    this.renderer.setProperty(this.message, 'textContent', text);
  }
  private removeMessage(): void {
    if (this.message) {
      this.renderer.removeChild(this.message.parentElement, this.message);
      this.message = undefined;
      this.renderer.removeAttribute(this.host.nativeElement, 'aria-describedby');
    }
  }
  ngOnDestroy(): void { this.removeMessage(); }
}
