import axios from 'axios';

const API_URL = 'http://localhost:8080/api';
const BACKEND_URL = 'http://localhost:8080';

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  categoryId?: number;
  stock: number;
  image: string;
  createdAt: string;
  inStock?: boolean;
  featured?: boolean;
}

export interface Order {
  id: string;
  userId: string;
  userName: string;
  products: { productId: string; name: string; quantity: number; price: number }[];
  total: number;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'PENDING' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';
  createdAt: string;
  shippingAddress: string;
}

export interface UserOrder {
  id: string;
  total: number;
  status: string;
  createdAt: string;
  itemCount: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  isBlocked: boolean;
  blocked?: boolean;
  createdAt: string;
  totalOrders: number;
  totalSpent: number;
  role?: string;
  orders?: UserOrder[];
}

export interface Category {
  id: number;
  name: string;
  description?: string;
}

// Helper function to get full image URL
export const getImageUrl = (imagePath: string | null | undefined): string => {
  if (!imagePath) {
    return 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=500&q=80';
  }
  // If it's already a full URL, return as is
  if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
    return imagePath;
  }
  // If it's a relative path starting with /uploads/, prepend backend URL
  if (imagePath.startsWith('/uploads/')) {
    return `${BACKEND_URL}${imagePath}`;
  }
  return imagePath;
};

const axiosInstance = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

axiosInstance.interceptors.request.use((config) => {
  const token = localStorage.getItem('adminToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('adminToken');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const adminApi = {
  login: async (credentials: { email: string; password: string }) => {
    const response = await axiosInstance.post('/auth/login', credentials);
    const data = response.data;
    // Check if user has admin role
    if (data.user?.role !== 'ADMIN') {
      throw new Error('Access denied. Admin privileges required.');
    }
    return {
      admin: {
        id: String(data.user.id),
        email: data.user.email,
        name: data.user.name,
        role: data.user.role
      },
      token: data.token,
    };
  },

  getCategories: async (): Promise<Category[]> => {
    const response = await axiosInstance.get('/categories');
    return response.data;
  },

  getProducts: async (page: number = 1) => {
    const response = await axiosInstance.get('/admin/products', {
      params: { page, size: 10 }
    });
    const data = response.data;
    return {
      products: data.content.map((p: any) => ({
        id: String(p.id),
        name: p.name,
        description: p.description,
        price: p.price,
        category: p.category || 'Uncategorized',
        categoryId: p.categoryId,
        stock: p.stock || 0,
        image: p.image || 'https://picsum.photos/200/200',
        createdAt: p.createdAt,
        inStock: p.inStock,
        featured: p.featured,
      })),
      totalPages: data.totalPages,
      currentPage: page,
    };
  },

  createProduct: async (product: Omit<Product, 'id'>) => {
    const response = await axiosInstance.post('/admin/products', {
      name: product.name,
      description: product.description,
      price: product.price,
      categoryId: product.categoryId || 1,
      stock: product.stock,
      image: product.image,
      inStock: product.inStock ?? true,
      featured: product.featured ?? false,
    });
    const p = response.data;
    return {
      id: String(p.id),
      name: p.name,
      description: p.description,
      price: p.price,
      category: p.category || 'Uncategorized',
      stock: p.stock || 0,
      image: p.image,
      createdAt: p.createdAt,
    } as Product;
  },

  // Create product with image file upload
  createProductWithImage: async (product: Omit<Product, 'id'>, imageFile: File | null) => {
    const formData = new FormData();

    // Create product JSON
    const productData = {
      name: product.name,
      description: product.description,
      price: product.price,
      categoryId: product.categoryId || 1,
      stock: product.stock,
      image: product.image, // Will be overwritten if file is uploaded
      inStock: product.inStock ?? true,
      featured: product.featured ?? false,
    };

    formData.append('product', JSON.stringify(productData));

    if (imageFile) {
      formData.append('image', imageFile);
    }

    const response = await axiosInstance.post('/admin/products/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    const p = response.data;
    return {
      id: String(p.id),
      name: p.name,
      description: p.description,
      price: p.price,
      category: p.category || 'Uncategorized',
      stock: p.stock || 0,
      image: p.image,
      createdAt: p.createdAt,
      inStock: p.inStock,
      featured: p.featured,
    } as Product;
  },

  updateProduct: async (id: string, product: Partial<Product>) => {
    const response = await axiosInstance.put(`/admin/products/${id}`, {
      name: product.name,
      description: product.description,
      price: product.price,
      categoryId: product.categoryId,
      stock: product.stock,
      image: product.image,
      inStock: product.inStock,
      featured: product.featured,
    });
    const p = response.data;
    return {
      id: String(p.id),
      name: p.name,
      description: p.description,
      price: p.price,
      category: p.category || 'Uncategorized',
      stock: p.stock || 0,
      image: p.image,
      createdAt: p.createdAt,
    } as Product;
  },

  // Update product with image file upload
  updateProductWithImage: async (id: string, product: Partial<Product>, imageFile: File | null) => {
    const formData = new FormData();

    const productData = {
      name: product.name,
      description: product.description,
      price: product.price,
      categoryId: product.categoryId,
      stock: product.stock,
      image: product.image,
      inStock: product.inStock,
      featured: product.featured,
    };

    formData.append('product', JSON.stringify(productData));

    if (imageFile) {
      formData.append('image', imageFile);
    }

    const response = await axiosInstance.put(`/admin/products/${id}/upload`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    const p = response.data;
    return {
      id: String(p.id),
      name: p.name,
      description: p.description,
      price: p.price,
      category: p.category || 'Uncategorized',
      stock: p.stock || 0,
      image: p.image,
      createdAt: p.createdAt,
      inStock: p.inStock,
      featured: p.featured,
    } as Product;
  },

  deleteProduct: async (id: string) => {
    await axiosInstance.delete(`/admin/products/${id}`);
    return true;
  },

  getOrders: async (page: number = 1) => {
    const response = await axiosInstance.get('/admin/orders', {
      params: { page, size: 10 }
    });
    const data = response.data;
    return {
      orders: data.content.map((o: any) => ({
        id: String(o.id),
        userId: String(o.userId),
        userName: o.userName || 'Unknown',
        products: o.products?.map((p: any) => ({
          productId: String(p.productId),
          name: p.productName,
          quantity: p.quantity,
          price: p.price,
        })) || [],
        total: o.total,
        status: o.status?.toLowerCase() || 'pending',
        createdAt: o.createdAt,
        shippingAddress: o.shippingAddress || 'N/A',
      })),
      totalPages: data.totalPages,
      currentPage: page,
    };
  },

  updateOrderStatus: async (id: string, status: Order['status']) => {
    const response = await axiosInstance.put(`/admin/orders/${id}/status`, {
      status: status.toUpperCase()
    });
    const o = response.data;
    return {
      id: String(o.id),
      userId: String(o.userId),
      userName: o.userName || 'Unknown',
      products: o.products?.map((p: any) => ({
        productId: String(p.productId),
        name: p.productName,
        quantity: p.quantity,
        price: p.price,
      })) || [],
      total: o.total,
      status: o.status?.toLowerCase() || 'pending',
      createdAt: o.createdAt,
      shippingAddress: o.shippingAddress || 'N/A',
    } as Order;
  },

  getUsers: async (page: number = 1) => {
    const response = await axiosInstance.get('/admin/users', {
      params: { page, size: 10 }
    });
    const data = response.data;
    return {
      users: data.content.map((u: any) => ({
        id: String(u.id),
        name: u.name,
        email: u.email,
        phone: u.phone || 'N/A',
        isBlocked: u.blocked || false,
        createdAt: u.createdAt,
        totalOrders: u.totalOrders || 0,
        totalSpent: u.totalSpent || 0,
        role: u.role,
      })),
      totalPages: data.totalPages,
      currentPage: page,
    };
  },

  toggleUserStatus: async (id: string) => {
    const response = await axiosInstance.put(`/admin/users/${id}/block`);
    const u = response.data;
    return {
      id: String(u.id),
      name: u.name,
      email: u.email,
      phone: u.phone || 'N/A',
      isBlocked: u.blocked || false,
      createdAt: u.createdAt,
      totalOrders: u.totalOrders || 0,
      totalSpent: u.totalSpent || 0,
    } as User;
  },

  getUserOrders: async (userId: string) => {
    try {
      const response = await axiosInstance.get(`/admin/users/${userId}/orders`);
      const orders = response.data;
      return orders.map((o: any) => ({
        id: String(o.id),
        total: o.total,
        status: o.status?.toLowerCase() || 'pending',
        createdAt: o.createdAt,
        itemCount: o.items?.length || o.products?.length || 0,
      })) as UserOrder[];
    } catch {
      return [] as UserOrder[];
    }
  },

  // Delete uploaded file when product is deleted
  deleteFile: async (filePath: string) => {
    if (filePath && filePath.startsWith('/uploads/')) {
      const fileName = filePath.replace('/uploads/', '');
      try {
        await axiosInstance.delete(`/uploads/${fileName}`);
      } catch {
        // Ignore errors - file might not exist
      }
    }
  },

  getDashboardStats: async () => {
    const response = await axiosInstance.get('/admin/dashboard');
    const data = response.data;
    return {
      totalSales: data.totalSales || 0,
      totalOrders: data.totalOrders || 0,
      totalUsers: data.totalUsers || 0,
      totalProducts: data.totalProducts || 0,
      recentOrders: (data.recentOrders || []).map((o: any) => ({
        id: String(o.id),
        userId: String(o.userId),
        userName: o.userName || 'Unknown',
        products: o.products?.map((p: any) => ({
          productId: String(p.productId),
          name: p.productName,
          quantity: p.quantity,
          price: p.price,
        })) || [],
        total: o.total,
        status: o.status?.toLowerCase() || 'pending',
        createdAt: o.createdAt,
        shippingAddress: o.shippingAddress || 'N/A',
      })),
      salesChart: data.salesChart || Array.from({ length: 7 }, (_, i) => ({
        day: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][i],
        sales: 0,
      })),
      usersChart: data.usersChart || Array.from({ length: 7 }, (_, i) => ({
        day: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][i],
        users: 0,
      })),
    };
  },
};
