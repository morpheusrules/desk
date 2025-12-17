import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from "axios";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3005";
const API_PREFIX = "/api";

const client: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});

let authToken: string | null = null;
let refreshToken: string | null = null;
let isRefreshing = false;
let failedQueue: any[] = [];

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });

  failedQueue = [];
};

client.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise(function (resolve, reject) {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers["Authorization"] = "Bearer " + token;
            return client(originalRequest);
          })
          .catch((err) => {
            return Promise.reject(err);
          });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        if (!refreshToken) {
          throw new Error("No refresh token available");
        }

        // Use a new instance to avoid interceptor loop
        const response = await axios.post(`${API_BASE_URL}/api/auth/refresh`, {
          refresh_token: refreshToken,
        });

        const { access_token, refresh_token: newRefreshToken } = response.data;

        setAuthToken(access_token);
        setRefreshToken(newRefreshToken);

        // Update auth header for the caught request
        client.defaults.headers.common["Authorization"] =
          "Bearer " + access_token;
        originalRequest.headers["Authorization"] = "Bearer " + access_token;

        processQueue(null, access_token);
        return client(originalRequest);
      } catch (err) {
        processQueue(err, null);
        // Clear tokens?
        // We let the caller handle the error (which usually means logout)
        return Promise.reject(err);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

export const setAuthToken = (token: string | null) => {
  authToken = token;
  if (token) {
    client.defaults.headers.common.Authorization = `Bearer ${token}`;
  } else {
    delete client.defaults.headers.common.Authorization;
  }
};

export const setRefreshToken = (token: string | null) => {
  refreshToken = token;
};

export const getAuthToken = () => authToken;
export const getRefreshToken = () => refreshToken;

const unwrap = <T>(promise: Promise<AxiosResponse<T>>) =>
  promise.then((res) => res.data);

const withPrefix = (path: string) => `${API_PREFIX}${path}`;

const get = <T>(path: string, config?: AxiosRequestConfig) =>
  unwrap(client.get<T>(withPrefix(path), config));

const post = <T>(path: string, data?: unknown, config?: AxiosRequestConfig) =>
  unwrap(client.post<T>(withPrefix(path), data, config));

const patch = <T>(path: string, data?: unknown, config?: AxiosRequestConfig) =>
  unwrap(client.patch<T>(withPrefix(path), data, config));

const del = <T>(path: string, config?: AxiosRequestConfig) =>
  unwrap(client.delete<T>(withPrefix(path), config));

type Id = string;
type MessageType = "external" | "internal";
type Channel = "email" | "sms" | "whatsapp" | "platform";

export type CreateUserPayload = {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  organizationId?: Id;
  role?: "customer" | "agent" | "admin";
  phone?: string;
  company?: string;
  jobTitle?: string;
  location?: string;
};

export type UpdateUserPayload = Partial<CreateUserPayload> & {
  isActive?: boolean;
  password?: string;
  notifications?: {
    email: boolean;
    desktop: boolean;
    digest: string;
  };
  regional?: {
    language: string;
    timezone: string;
    dateFormat: string;
    timeFormat: string;
  };
  signature?: {
    text: string;
    imageUrl: string;
    enabled: boolean;
  };
  twoFactorEnabled?: boolean;
};

export type LoginPayload = {
  email: string;
  password: string;
  organizationId?: Id;
};

export type LoginResponse = {
  access_token: string;
  refresh_token: string;
};

export type RefreshTokenPayload = {
  refresh_token: string;
};

export type CreateOrganizationPayload = {
  name: string;
  description?: string;
  aiAutoReply?: boolean;
  aiPersonalityPrompt?: string;
  aiFormality?: number;
  aiResponseLength?: number;
  aiEmpathy?: number;
  aiUseEmojis?: boolean;
  aiIncludeGreetings?: boolean;
  aiIncludeSignOff?: boolean;
  aiWordsToUse?: string;
  aiWordsToAvoid?: string;
  aiAutoReplyEmail?: boolean;
  aiAutoReplySocialMedia?: boolean;
  aiAutoReplyLiveChat?: boolean;
  aiConfidenceThreshold?: number;
  aiRestrictedTopics?: string[];
  aiLearnFromTickets?: boolean;
};

export type UpdateOrganizationPayload = Partial<CreateOrganizationPayload> & {
  isActive?: boolean;
  plan?: string;
  billingEmail?: string;
};

export type CreateCustomerPayload = {
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  company?: string;
};

export type UpdateCustomerPayload = Partial<CreateCustomerPayload> & {
  isActive?: boolean;
};

export type CreateInvitationPayload = {
  email: string;
  firstName: string;
  lastName: string;
  role: "customer" | "agent" | "admin";
};

export type AcceptInvitationPayload = {
  token: string;
  password: string;
  firstName?: string;
  lastName?: string;
};

export type CreateGroupPayload = {
  name: string;
  description?: string;
  memberIds?: Id[];
};

export type UpdateGroupPayload = Partial<
  Omit<CreateGroupPayload, "memberIds">
> & {
  isActive?: boolean;
};

type MemberChangePayload = {
  memberIds: Id[];
};

export type CreateThreadPayload = {
  ticketId: Id;
  customerId: Id;
};

export type CreateMessagePayload = {
  content: string;
  messageType: MessageType;
  channel?: Channel;
};

export type ParticipantChangePayload = {
  participantUserIds?: Id[];
  participantGroupIds?: Id[];
};

export type CreateTicketPayload = {
  subject: string;
  description: string;
  customerId: Id;
  status?: "open" | "pending" | "in_progress" | "resolved" | "closed";
  priority?: "low" | "medium" | "high" | "urgent";
  assignedToId?: Id;
  assignedToGroupId?: Id;
  categoryId?: Id;
  tagIds?: Id[];
};

export type UpdateTicketPayload = Partial<CreateTicketPayload>;

export type CreateTicketMessagePayload = CreateMessagePayload;

export type CreateCommentPayload = {
  content: string;
  ticketId: Id;
  isInternal?: boolean;
};

export type UpdateCommentPayload = Partial<CreateCommentPayload>;

export type CreateCategoryPayload = {
  name: string;
  description?: string;
};

export type UpdateCategoryPayload = Partial<CreateCategoryPayload>;

export type CreateTagPayload = {
  name: string;
  color?: string;
};

export type UpdateTagPayload = Partial<CreateTagPayload>;

export type CreateAttachmentPayload = {
  filename: string;
  originalName: string;
  mimeType: string;
  size: number | string;
  path: string;
  ticketId?: Id;
  commentId?: Id;
};

export type DraftResponsePayload = {
  ticketId: Id;
  context?: string;
};

export type AnalyzeSentimentPayload = {
  ticketId: Id;
};

export type SummarizeTicketPayload = {
  ticketId: Id;
};

type WebhookPayload = {
  provider: string;
  signature?: string;
  webhookId?: string;
  payload: Record<string, unknown>;
};

export type CreateTrainingSourcePayload = {
  name: string;
  type: "file" | "image" | "audio" | "text" | "url";
  content?: string;
  size?: string;
};

export type UpdateTrainingSourcePayload = Partial<CreateTrainingSourcePayload>;

export type PaginationParams = {
  page?: number;
  limit?: number;
  status?: string;
  priority?: string;
  assignedToId?: Id;
  sort?: string;
  order?: "asc" | "desc";
};

export type PaginatedResponse<T> = {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
};

export const api = {
  app: {
    hello: () => get<string>(""),
  },
  auth: {
    register: (payload: CreateUserPayload) => post("/auth/register", payload),
    login: (payload: LoginPayload) =>
      post<LoginResponse>("/auth/login", payload),
    refresh: (payload: RefreshTokenPayload) =>
      post<LoginResponse>("/auth/refresh", payload),
  },
  users: {
    create: (payload: CreateUserPayload) => post("/users", payload),
    list: () => get("/users"),
    me: () => get("/users/me"),
    get: (id: Id) => get(`/users/${id}`),
    update: (id: Id, payload: UpdateUserPayload) =>
      patch(`/users/${id}`, payload),
    remove: (id: Id) => del(`/users/${id}`),
  },
  organizations: {
    create: (payload: CreateOrganizationPayload) =>
      post("/organizations", payload),
    list: () => get("/organizations"),
    get: (id: Id) => get(`/organizations/${id}`),
    update: (id: Id, payload: UpdateOrganizationPayload) =>
      patch(`/organizations/${id}`, payload),
    remove: (id: Id) => del(`/organizations/${id}`),
  },
  customers: {
    create: (payload: CreateCustomerPayload) => post("/customers", payload),
    list: () => get("/customers"),
    get: (id: Id) => get(`/customers/${id}`),
    update: (id: Id, payload: UpdateCustomerPayload) =>
      patch(`/customers/${id}`, payload),
    remove: (id: Id) => del(`/customers/${id}`),
  },
  invitations: {
    create: (payload: CreateInvitationPayload) => post("/invitations", payload),
    list: () => get("/invitations"),
    get: (id: Id) => get(`/invitations/${id}`),
    cancel: (id: Id) => del(`/invitations/${id}`),
    resend: (id: Id) => patch(`/invitations/${id}/resend`),
    accept: (payload: AcceptInvitationPayload) =>
      post("/invitations/accept", payload),
  },
  groups: {
    create: (payload: CreateGroupPayload) => post("/groups", payload),
    list: () => get("/groups"),
    get: (id: Id) => get(`/groups/${id}`),
    update: (id: Id, payload: UpdateGroupPayload) =>
      patch(`/groups/${id}`, payload),
    remove: (id: Id) => del(`/groups/${id}`),
    addMembers: (id: Id, payload: MemberChangePayload) =>
      post(`/groups/${id}/members`, payload),
    removeMembers: (id: Id, payload: MemberChangePayload) =>
      del(`/groups/${id}/members`, { data: payload }),
  },
  threads: {
    create: (payload: CreateThreadPayload) => post("/threads", payload),
    getByTicket: (ticketId: Id) => get(`/threads/ticket/${ticketId}`),
    get: (id: Id) => get(`/threads/${id}`),
    remove: (id: Id) => del(`/threads/${id}`),
    sendMessage: (id: Id, payload: CreateMessagePayload) =>
      post(`/threads/${id}/messages`, payload),
    getMessages: (id: Id, messageType?: MessageType) =>
      get(`/threads/${id}/messages`, {
        params: messageType ? { messageType } : undefined,
      }),
    markMessageRead: (messageId: Id) =>
      patch(`/threads/messages/${messageId}/read`),
    addParticipants: (id: Id, payload: ParticipantChangePayload) =>
      post(`/threads/${id}/participants`, payload),
    removeParticipants: (id: Id, payload: ParticipantChangePayload) =>
      del(`/threads/${id}/participants`, { data: payload }),
  },
  tickets: {
    create: (payload: CreateTicketPayload) => post("/tickets", payload),
    list: (params?: PaginationParams) => get("/tickets", { params }),
    get: (id: Id) => get(`/tickets/${id}`),
    update: (id: Id, payload: UpdateTicketPayload) =>
      patch(`/tickets/${id}`, payload),
    remove: (id: Id) => del(`/tickets/${id}`),
    sendMessage: (id: Id, payload: CreateTicketMessagePayload) =>
      post(`/tickets/${id}/messages`, payload),
  },
  comments: {
    create: (payload: CreateCommentPayload) => post("/comments", payload),
    list: (ticketId: Id) => get("/comments", { params: { ticketId } }),
    get: (id: Id) => get(`/comments/${id}`),
    update: (id: Id, payload: UpdateCommentPayload) =>
      patch(`/comments/${id}`, payload),
    remove: (id: Id) => del(`/comments/${id}`),
  },
  categories: {
    create: (payload: CreateCategoryPayload) => post("/categories", payload),
    list: () => get("/categories"),
    get: (id: Id) => get(`/categories/${id}`),
    update: (id: Id, payload: UpdateCategoryPayload) =>
      patch(`/categories/${id}`, payload),
    remove: (id: Id) => del(`/categories/${id}`),
  },
  tags: {
    create: (payload: CreateTagPayload) => post("/tags", payload),
    list: () => get("/tags"),
    get: (id: Id) => get(`/tags/${id}`),
    update: (id: Id, payload: UpdateTagPayload) =>
      patch(`/tags/${id}`, payload),
    remove: (id: Id) => del(`/tags/${id}`),
  },
  attachments: {
    create: (payload: CreateAttachmentPayload) => post("/attachments", payload),
    list: (params?: { ticketId?: Id; commentId?: Id }) =>
      get("/attachments", { params }),
    get: (id: Id) => get(`/attachments/${id}`),
    remove: (id: Id) => del(`/attachments/${id}`),
  },
  ai: {
    draftResponse: (payload: DraftResponsePayload) =>
      post("/ai/draft-response", payload),
    analyzeSentiment: (payload: AnalyzeSentimentPayload) =>
      post("/ai/analyze-sentiment", payload),
    summarizeTicket: (payload: SummarizeTicketPayload) =>
      post("/ai/summarize-ticket", payload),
    getPersonalityConfig: () => get("/ai/personality-config"),
    updatePersonalityConfig: (payload: Partial<CreateOrganizationPayload>) =>
      patch("/ai/personality-config", payload),
    getResponseConfig: () => get("/ai/response-config"),
    updateResponseConfig: (payload: Partial<CreateOrganizationPayload>) =>
      patch("/ai/response-config", payload),
    playgroundChat: (payload: { message: string }) =>
      post<{ content: string }>("/ai/playground-chat", payload),
  },
  training: {
    create: (payload: CreateTrainingSourcePayload) =>
      post("/training", payload),
    list: () => get("/training"),
    get: (id: Id) => get(`/training/${id}`),
    update: (id: Id, payload: UpdateTrainingSourcePayload) =>
      patch(`/training/${id}`, payload),
    remove: (id: Id) => del(`/training/${id}`),
  },
  webhooks: {
    email: (payload: WebhookPayload) => post("/webhooks/email", payload),
    sms: (payload: WebhookPayload) => post("/webhooks/sms", payload),
    whatsapp: (payload: WebhookPayload) => post("/webhooks/whatsapp", payload),
  },
  integrations: {
    email: {
      google: {
        authorizeUrl: (redirectUri: string) =>
          get<{ url: string }>(
            `/integrations/email/google/authorize-url?redirectUri=${encodeURIComponent(
              redirectUri
            )}`
          ),
        callback: (code: string, redirectUri: string) =>
          post("/integrations/email/google/callback", { code, redirectUri }),
      },
      outlook: {
        authorizeUrl: (redirectUri: string) =>
          get<{ url: string }>(
            `/integrations/email/outlook/authorize-url?redirectUri=${encodeURIComponent(
              redirectUri
            )}`
          ),
        callback: (code: string, redirectUri: string) =>
          post("/integrations/email/outlook/callback", { code, redirectUri }),
      },
      manualSync: (payload: { email: string; days: number }) =>
        post("/integrations/email/manual-sync", payload),
      list: () => get<any[]>("/integrations/email"),
    },
  },
  sessions: {
    list: () => get("/sessions"),
    revoke: (id: Id) => del(`/sessions/${id}`),
  },
  invoices: {
    list: () => get("/invoices"),
    get: (id: Id) => get(`/invoices/${id}`),
  },
};
