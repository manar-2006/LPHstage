import { UserProfile, USERS } from "./types";

/**
 * Session authentication module.
 * Represents the logged-in user profile determined during authentication/registration.
 * No role selection UI exists inside the TO-DO module.
 */

let currentSessionUser: UserProfile = USERS.admin;

export function getAuthenticatedUser(): UserProfile {
  return currentSessionUser;
}

export function setAuthenticatedUser(user: UserProfile) {
  currentSessionUser = user;
}
