import axios from 'axios';

export interface MagazordProduct {
  id: number;
  nome: string;
  codigo: string;
  modelo: string;
  acompanha: string;
  palavraChave: string;
  tipo: number;
  marca: number;
  ativo: boolean;
  categorias: number[];
}

export interface MagazordCategory {
  id: number;
  nome: string;
  pai: number | null;
}

export class MagazordAPI {
  private baseURL: string;
  private username: string;
  private password: string;

  constructor(baseURL: string, username: string, password: string) {
    this.baseURL = baseURL;
    this.username = username;
    this.password = password;
  }

  private getAuthHeaders() {
    const basicAuth = Buffer.from(`${this.username}:${this.password}`).toString('base64');
    return {
      'Authorization': `Basic ${basicAuth}`,
      'Content-Type': 'application/json',
    };
  }

  async getProducts(page: number = 1, limit: number = 100): Promise<{
    items: MagazordProduct[];
    total: number;
    hasMore: boolean;
  }> {
    try {
      const response = await axios.get(
        `${this.baseURL}/api/v2/site/produto`,
        {
          params: { page, limit },
          headers: this.getAuthHeaders(),
          timeout: 30000,
        }
      );

      if (response.data.status === 'success') {
        return {
          items: response.data.data.items,
          total: response.data.data.total,
          hasMore: response.data.data.has_more,
        };
      }

      throw new Error('Failed to fetch products');
    } catch (error: any) {
      console.error('Magazord API error:', error.message);
      throw new Error(`Erro ao buscar produtos: ${error.message}`);
    }
  }

  async getAllProducts(onProgress?: (current: number, total: number) => void): Promise<MagazordProduct[]> {
    const allProducts: MagazordProduct[] = [];
    let page = 1;
    let hasMore = true;
    const limit = 100;

    while (hasMore) {
      const result = await this.getProducts(page, limit);
      allProducts.push(...result.items);

      if (onProgress) {
        onProgress(allProducts.length, result.total);
      }

      hasMore = result.hasMore;
      page++;

      // Small delay to avoid rate limiting
      await new Promise(resolve => setTimeout(resolve, 500));
    }

    return allProducts;
  }

  async getCategories(page: number = 1, limit: number = 100): Promise<{
    items: MagazordCategory[];
    total: number;
    hasMore: boolean;
  }> {
    try {
      const response = await axios.get(
        `${this.baseURL}/api/v2/site/categoria`,
        {
          params: { page, limit },
          headers: this.getAuthHeaders(),
          timeout: 30000,
        }
      );

      if (response.data.status === 'success') {
        return {
          items: response.data.data.items,
          total: response.data.data.total,
          hasMore: response.data.data.has_more,
        };
      }

      throw new Error('Failed to fetch categories');
    } catch (error: any) {
      console.error('Magazord API error:', error.message);
      throw new Error(`Erro ao buscar categorias: ${error.message}`);
    }
  }

  async getAllCategories(onProgress?: (current: number, total: number) => void): Promise<MagazordCategory[]> {
    const allCategories: MagazordCategory[] = [];
    let page = 1;
    let hasMore = true;
    const limit = 100;

    while (hasMore) {
      const result = await this.getCategories(page, limit);
      allCategories.push(...result.items);

      if (onProgress) {
        onProgress(allCategories.length, result.total);
      }

      hasMore = result.hasMore;
      page++;

      // Small delay to avoid rate limiting
      await new Promise(resolve => setTimeout(resolve, 500));
    }

    return allCategories;
  }

  async testConnection(): Promise<boolean> {
    try {
      await this.getProducts(1, 1);
      return true;
    } catch (error) {
      return false;
    }
  }
}
