import { Injectable, Logger } from '@nestjs/common';
import { readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { PriceIndex, type PricesFile } from '../domain/pricing';

/**
 * Lee los precios que deja `npm run scrape` y reconstruye el índice cuando
 * el archivo cambia, sin reiniciar la API.
 */
@Injectable()
export class PricesService {
  private readonly log = new Logger(PricesService.name);
  private readonly file = resolve(process.env.PRICES_FILE ?? resolve(process.cwd(), '../../packages/scraper/data/prices.json'));
  private mtime = -1;
  private index = new PriceIndex(null);

  get(): PriceIndex {
    let m = -1;
    try {
      m = statSync(this.file).mtimeMs;
    } catch {
      if (this.mtime !== -2) this.log.warn(`No hay precios en ${this.file}. Corre "npm run scrape". Se usan precios de referencia.`);
      this.mtime = -2;
      return this.index;
    }
    if (m !== this.mtime) {
      try {
        const data = JSON.parse(readFileSync(this.file, 'utf8')) as PricesFile;
        this.index = new PriceIndex(data);
        this.mtime = m;
        this.log.log(`Precios cargados: ${data.products.length} productos de ${data.stores.filter((s) => s.products > 0).length} tiendas`);
      } catch (e) {
        this.log.error(`No se pudo leer ${this.file}: ${(e as Error).message}`);
      }
    }
    return this.index;
  }
}
