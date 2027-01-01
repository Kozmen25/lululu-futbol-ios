import { City } from '../data/cities';
import {
  clearWidgetCity,
  setWidgetCity,
  widgetLocationState,
} from '../../modules/mihrab-live';

export { widgetLocationState };
export type { WidgetLocationState } from '../../modules/mihrab-live';

/** Uygulamadaki şehri widget'lara geçirir; şehir bilinmiyorsa (null) eski kaydı siler. */
export async function syncWidgetCity(city: City | null): Promise<void> {
  if (!city) return clearWidgetCity();
  await setWidgetCity(
    city.name,
    city.latitude,
    city.longitude,
    city.id === 'gps',
    city.fixedAt ?? 0
  );
}
