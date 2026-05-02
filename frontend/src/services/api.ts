import axios, { AxiosError, AxiosRequestConfig } from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:3001';
const MAX_RETRIES = 3;
const INITIAL_DELAY = 1000; // 1秒

// 创建axios实例
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60000, // 60秒超时
  headers: {
    'Content-Type': 'application/json'
  }
});

// 指数退避延迟函数
const getExponentialBackoffDelay = (retryCount: number): number => {
  return INITIAL_DELAY * Math.pow(2, retryCount);
};

// 延迟函数
const delay = (ms: number): Promise<void> => {
  return new Promise(resolve => setTimeout(resolve, ms));
};

// 判断是否应该重试
const shouldRetry = (error: AxiosError): boolean => {
  // 只对特定错误进行重试
  if (!error.response) return true; // 网络错误
  const status = error.response.status;
  return status === 429 || status === 500 || status === 502 || status === 503 || status === 504;
};

// 请求拦截器
apiClient.interceptors.request.use(
  (config) => {
    console.log(`发起请求: ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    console.error('请求错误:', error);
    return Promise.reject(error);
  }
);

// 响应拦截器
apiClient.interceptors.response.use(
  (response) => {
    console.log(`响应成功: ${response.status} ${response.config.url}`);
    return response;
  },
  async (error) => {
    console.error('响应错误:', error.response?.status, error.message);
    
    const config = error.config as any;
    
    // 如果没有配置重试次数，初始化为0
    if (!config.__retryCount) {
      config.__retryCount = 0;
    }
    
    // 检查是否应该重试
    if (shouldRetry(error) && config.__retryCount < MAX_RETRIES) {
      config.__retryCount += 1;
      
      const delayMs = getExponentialBackoffDelay(config.__retryCount - 1);
      console.log(`第 ${config.__retryCount} 次重试，等待 ${delayMs}ms`);
      
      await delay(delayMs);
      
      // 重新发起请求
      return apiClient(config);
    }
    
    // 重试次数用尽或不应该重试
    if (error.response?.status === 401) {
      console.error('API密钥无效');
    } else if (error.response?.status === 429) {
      console.error('API请求过于频繁，已重试最大次数');
    } else if (error.response?.status === 500) {
      console.error('服务器内部错误');
    }
    
    return Promise.reject(error);
  }
);

// TTS API接口
export const ttsApi = {
  // 生成语音
  generateSpeech: async (text: string, options: {
    accent?: string;
    voice?: string;
    speed?: number;
    pitch?: number;
  }) => {
    const response = await apiClient.post('/api/tts', {
      text,
      ...options
    }, {
      responseType: 'arraybuffer'
    });
    return response.data;
  },

  // 上传文件
  uploadFile: async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await apiClient.post('/api/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return response.data;
  },

  // 健康检查
  healthCheck: async () => {
    const response = await apiClient.get('/api/health');
    return response.data;
  }
};

export default apiClient;