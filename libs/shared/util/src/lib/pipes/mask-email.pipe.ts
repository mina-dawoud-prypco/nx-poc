import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'maskEmail', standalone: true, pure: true })
export class MaskEmailPipe implements PipeTransform {
  transform(value: string | null | undefined, keepStart = 1, keepEnd = 0, maskChar = '*'): string {
    if (!value) {
      return '';
    }

    const [local, domain] = value.split('@');

    if (!domain) {
      return value;
    }

    const start = local.slice(0, Math.max(0, keepStart));
    const end = keepEnd > 0 ? local.slice(-keepEnd) : '';
    const maskLen = Math.max(1, local.length - start.length - end.length);

    return `${start}${maskChar.repeat(maskLen)}${end}@${domain}`;
  }
}
