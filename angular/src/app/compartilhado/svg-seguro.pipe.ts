import { Pipe, inject, type PipeTransform } from '@angular/core';
import { DomSanitizer, type SafeHtml } from '@angular/platform-browser';

/**
 * O Angular bloqueia SVG em [innerHTML] por segurança.
 * Aqui liberamos SOMENTE os desenhos fixos que vêm do nosso próprio código
 * (motor-assistente/src/ilustracoes.ts) — nunca use este pipe com texto do usuário.
 */
@Pipe({ name: 'svgSeguro' })
export class SvgSeguroPipe implements PipeTransform {
  private readonly sanitizer = inject(DomSanitizer);

  transform(svg: string): SafeHtml {
    return this.sanitizer.bypassSecurityTrustHtml(svg);
  }
}
