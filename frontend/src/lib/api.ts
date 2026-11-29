import { clearAuth, getToken } from "./auth";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:8080/api";

export type User = {
  id: number;
  name: string;
  email: string;
};

export type Post = {
  id: number;
  title: string;
  content: string;
  category: string;
  authorId: number;
  authorName: string;
  createdAt: string;
  updatedAt: string;
};

export type AuthResponse = {
  id: number;
  name: string;
  email: string;
  token: string;
};

export type PostRequest = {
  title: string;
  content: string;
  category: string;
};

type ApiError = {
  status: number;
  message: string;
};

async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();

  const headers = new Headers(options.headers);

  headers.set("Content-Type", "application/json");

  if (token) {
    headers.set("Authorization", "Bearer " + token);
  }

  const url = API_URL + endpoint;

  const response = await fetch(url, {
    ...options,
    headers,
  });

  if (!response.ok) {
    let message = "Something went wrong.";

    try {
      const errorData = await response.json();

      if (
        errorData &&
        typeof errorData.message === "string"
      ) {
        message = errorData.message;
      }
    } catch {
      // Ignore JSON parsing errors
    }

    const error: ApiError = {
      status: response.status,
      message,
    };

    throw error;
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json();
}

export const api = {
  async register(
    name: string,
    email: string,
    password: string
  ): Promise<AuthResponse> {
    return request<AuthResponse>("/auth/register", {
      method: "POST",
      body: JSON.stringify({
        name,
        email,
        password,
      }),
    });
  },

  async login(
    email: string,
    password: string
  ): Promise<AuthResponse> {
    return request<AuthResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify({
        email,
        password,
      }),
    });
  },

  async logout(): Promise<void> {
    try {
      await request<void>("/auth/logout", {
        method: "POST",
      });
    } finally {
      clearAuth();
    }
  },

  async getPosts(): Promise<Post[]> {
    return request<Post[]>("/posts", {
      method: "GET",
    });
  },

  async getPost(id: number): Promise<Post> {
    return request<Post>("/posts/" + id, {
      method: "GET",
    });
  },

  async createPost(data: PostRequest): Promise<Post> {
    return request<Post>("/posts", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  async updatePost(
    id: number,
    data: PostRequest
  ): Promise<Post> {
    return request<Post>("/posts/" + id, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  },

  async deletePost(id: number): Promise<void> {
    return request<void>("/posts/" + id, {
      method: "DELETE",
    });
  },
};