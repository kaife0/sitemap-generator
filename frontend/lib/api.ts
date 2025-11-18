import axios, { AxiosInstance, AxiosResponse } from 'axios';

export interface ApiResponse<T = any> {
  data: T;
  message?: string;
  statusCode?: number;
}

export interface CrawlRequest {
  url: string;
  options?: {
    maxDepth?: number;
    maxPages?: number;
    respectRobotsTxt?: boolean;
    excludePatterns?: string[];
    includePatterns?: string[];
    userAgent?: string;
    delay?: number;
    timeout?: number;
    usePlaywright?: boolean;
  };
}

export interface CrawlResponse {
  jobId: string;
  sitemapId: string;
  status: string;
  message: string;
}

export interface JobStatus {
  jobId: string;
  status: string;
  progress: number;
  pagesFound: number;
  elapsed: number;
  logs?: string;
  sitemapId?: string;
}

export interface SitemapData {
  id: string;
  url: string;
  pagesCount: number;
  status: string;
  createdAt: string;
  finishedAt?: string;
  options: any;
  progress: number;
  jobStatus: string;
}

export interface DownloadResponse {
  downloadUrl: string;
}

class ApiClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api',
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Add request interceptor to include auth token
    this.client.interceptors.request.use((config) => {
      const token = this.getAuthToken();
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });

    // Add response interceptor for error handling
    this.client.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          // Handle unauthorized - clear token and redirect to login
          this.clearAuthToken();
          if (typeof window !== 'undefined') {
            window.location.href = '/login';
          }
        }
        return Promise.reject(error);
      }
    );
  }

  private getAuthToken(): string | null {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('accessToken');
    }
    return null;
  }

  private clearAuthToken(): void {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('accessToken');
    }
  }

  // Auth endpoints
  async register(email: string, password: string): Promise<ApiResponse> {
    const response = await this.client.post('/auth/register', { email, password });
    return response.data;
  }

  async login(email: string, password: string): Promise<ApiResponse> {
    const response = await this.client.post('/auth/login', { email, password });
    if (response.data.accessToken) {
      localStorage.setItem('accessToken', response.data.accessToken);
    }
    return response.data;
  }

  async refreshToken(): Promise<ApiResponse> {
    const response = await this.client.post('/auth/refresh');
    if (response.data.accessToken) {
      localStorage.setItem('accessToken', response.data.accessToken);
    }
    return response.data;
  }

  async logout(): Promise<ApiResponse> {
    const response = await this.client.post('/auth/logout');
    this.clearAuthToken();
    return response.data;
  }

  // Crawl endpoints
  async startCrawl(data: CrawlRequest): Promise<CrawlResponse> {
    const response = await this.client.post('/crawl', data);
    return response.data;
  }

  async getCrawlStatus(jobId: string): Promise<JobStatus> {
    const response = await this.client.get(`/crawl/status/${jobId}`);
    return response.data;
  }

  // Sitemap endpoints
  async getSitemap(id: string): Promise<SitemapData> {
    const response = await this.client.get(`/sitemaps/${id}`);
    return response.data;
  }

  async getDownloadUrl(id: string): Promise<DownloadResponse> {
    const response = await this.client.get(`/sitemaps/${id}/download`);
    return response.data;
  }

  async getSitemapXml(id: string): Promise<string> {
    const response = await this.client.get(`/sitemaps/${id}/xml`);
    return response.data;
  }

  async submitToGoogle(id: string): Promise<ApiResponse> {
    const response = await this.client.post(`/sitemaps/${id}/submit-google`);
    return response.data;
  }

  // User endpoints
  async getProfile(): Promise<ApiResponse> {
    const response = await this.client.get('/users/profile');
    return response.data;
  }
}

export const apiClient = new ApiClient();
export default apiClient;
