import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { adminApi, Product } from '@/api/adminApi';

interface ProductState {
  products: Product[];
  selectedProduct: Product | null;
  isLoading: boolean;
  isUploading: boolean;
  error: string | null;
  totalPages: number;
  currentPage: number;
}

const initialState: ProductState = {
  products: [],
  selectedProduct: null,
  isLoading: false,
  isUploading: false,
  error: null,
  totalPages: 1,
  currentPage: 1,
};

export const fetchProducts = createAsyncThunk(
  'products/fetchAll',
  async (page: number = 1, { rejectWithValue }) => {
    try {
      return await adminApi.getProducts(page);
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const createProduct = createAsyncThunk(
  'products/create',
  async (product: Omit<Product, 'id'>, { rejectWithValue }) => {
    try {
      return await adminApi.createProduct(product);
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

// Create product with image file upload
export const createProductWithImage = createAsyncThunk(
  'products/createWithImage',
  async ({ product, imageFile }: { product: Omit<Product, 'id'>; imageFile: File | null }, { rejectWithValue }) => {
    try {
      return await adminApi.createProductWithImage(product, imageFile);
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

export const updateProduct = createAsyncThunk(
  'products/update',
  async ({ id, product }: { id: string; product: Partial<Product> }, { rejectWithValue }) => {
    try {
      return await adminApi.updateProduct(id, product);
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

// Update product with image file upload
export const updateProductWithImage = createAsyncThunk(
  'products/updateWithImage',
  async ({ id, product, imageFile }: { id: string; product: Partial<Product>; imageFile: File | null }, { rejectWithValue }) => {
    try {
      return await adminApi.updateProductWithImage(id, product, imageFile);
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

export const deleteProduct = createAsyncThunk(
  'products/delete',
  async ({ id, imagePath }: { id: string; imagePath?: string }, { rejectWithValue }) => {
    try {
      // Delete the image file first if it exists
      if (imagePath) {
        await adminApi.deleteFile(imagePath);
      }
      await adminApi.deleteProduct(id);
      return id;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

const productAdminSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    setSelectedProduct: (state, action: PayloadAction<Product | null>) => {
      state.selectedProduct = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.isLoading = false;
        state.products = action.payload.products;
        state.totalPages = action.payload.totalPages;
        state.currentPage = action.payload.currentPage;
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      .addCase(createProduct.fulfilled, (state, action) => {
        state.products.unshift(action.payload);
      })
      // Create with image
      .addCase(createProductWithImage.pending, (state) => {
        state.isUploading = true;
      })
      .addCase(createProductWithImage.fulfilled, (state, action) => {
        state.isUploading = false;
        state.products.unshift(action.payload);
      })
      .addCase(createProductWithImage.rejected, (state, action) => {
        state.isUploading = false;
        state.error = action.payload as string;
      })
      .addCase(updateProduct.fulfilled, (state, action) => {
        const index = state.products.findIndex(p => p.id === action.payload.id);
        if (index !== -1) {
          state.products[index] = action.payload;
        }
      })
      // Update with image
      .addCase(updateProductWithImage.pending, (state) => {
        state.isUploading = true;
      })
      .addCase(updateProductWithImage.fulfilled, (state, action) => {
        state.isUploading = false;
        const index = state.products.findIndex(p => p.id === action.payload.id);
        if (index !== -1) {
          state.products[index] = action.payload;
        }
      })
      .addCase(updateProductWithImage.rejected, (state, action) => {
        state.isUploading = false;
        state.error = action.payload as string;
      })
      .addCase(deleteProduct.fulfilled, (state, action) => {
        state.products = state.products.filter(p => p.id !== action.payload);
      });
  },
});

export const { setSelectedProduct, clearError } = productAdminSlice.actions;
export default productAdminSlice.reducer;
