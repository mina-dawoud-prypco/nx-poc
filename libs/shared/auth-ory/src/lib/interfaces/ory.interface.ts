import { UiNode, UiText } from '@ory/client-fetch';

export interface OryLoginFlow {
  id: string;
  type: string;
  expires_at: string;
  issued_at: string;
  request_url: string;
  csrfToken?: string;
  ui: {
    action: string;
    method: string;
    nodes: UiNode[];
    messages?: UiText[];
  };
}

export interface OrySession {
  id: string;
  active: boolean;
  expires_at: string;
  authenticated_at: string;
  authenticator_assurance_level: string;
  authentication_methods: {
    method: string;
    aal: string;
    completed_at: string;
  }[];
  issued_at: string;
  identity: {
    id: string;
    schema_id: string;
    schema_url: string;
    state: string;
    state_changed_at: string;
    traits: {
      email: string;
      [key: string]: unknown;
    };
    verifiable_addresses: {
      id: string;
      value: string;
      verified: boolean;
      via: string;
      status: string;
      verified_at?: string;
    }[];
    recovery_addresses: {
      id: string;
      value: string;
      via: string;
    }[];
    metadata_public?: { role?: string; userId?: string; [key: string]: unknown };
    metadata_admin?: Record<string, unknown>;
    created_at: string;
    updated_at: string;
  };
}

export interface OryErrorResponse {
  response?: {
    status?: number;
    data?: {
      ui?: {
        messages?: {
          type?: string;
          text?: string;
        }[];
      };
    };
  };
}

export interface AuthUser {
  id: string;
  email: string;
  role?: string;
}
