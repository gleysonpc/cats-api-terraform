import { Injectable } from '@nestjs/common';

@Injectable()
export class CatsService {
  getCats(): Array<{ name: string }> {
    return [
      { name: 'Whiskers' },
      { name: 'Fluffy' },
      { name: 'Socks' },
      { name: 'Nyan' },
      { name: 'Garfield' },
    ];
  }
}
