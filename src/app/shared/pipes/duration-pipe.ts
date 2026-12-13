import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'duration'
})
export class DurationPipe implements PipeTransform {

  transform(value: number | null, signed = false): string {
    if (value === null) {
      return '';
    }

    const absolute = Math.abs(value);
    const hours = Math.floor(absolute / 60);
    const minutes = absolute % 60;

    const sign = value < 0 ? '-' : signed && value > 0 ? '+' : '';

    return `${sign}${hours}h${minutes.toString().padStart(2, '0')}`;
  }

}
