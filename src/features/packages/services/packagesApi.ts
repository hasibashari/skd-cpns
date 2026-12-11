import { requestJson } from '../../../shared/services/httpClient';
import type { CatalogResponse } from '../types/packages.types';

export const packagesApi = {
  getCatalog: () => requestJson<CatalogResponse>('/api/packages'),
};
