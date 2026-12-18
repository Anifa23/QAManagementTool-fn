/**
 * User Service — wraps the API's /me, /users and password endpoints.
 */

import { api } from "@/lib/api";
import type { User } from "@/types";

export const userService = {
  async me(): Promise<User> {
    const res = await api.get<User>("/me");
    return res.data;
  },

  /** Everyone on the team now. */
  async team(): Promise<User[]> {
    const res = await api.get<User[]>("/users");
    return res.data;
  },

  async changePassword(body: { currentPassword: string; newPassword: string }): Promise<void> {
    await api.post("/auth/password", body);
  },
};
