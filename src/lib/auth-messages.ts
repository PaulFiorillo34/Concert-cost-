export function friendlyAuthError(message: string): string {
  const lower = message.toLowerCase();

  if (lower.includes("invalid login credentials")) {
    return "That email or password did not match. Please try again.";
  }
  if (lower.includes("email not confirmed")) {
    return "Please confirm your email before logging in. Check your inbox for a link.";
  }
  if (lower.includes("user already registered")) {
    return "An account with this email already exists. Try logging in instead.";
  }
  if (lower.includes("password") && lower.includes("least")) {
    return "Your password needs to be at least 6 characters.";
  }
  if (lower.includes("rate limit") || lower.includes("too many")) {
    return "Too many attempts. Please wait a minute and try again.";
  }
  if (lower.includes("network") || lower.includes("fetch")) {
    return "Could not reach the server. Check your internet connection.";
  }

  return message;
}

export function friendlyDbError(message: string): string {
  const lower = message.toLowerCase();

  if (lower.includes("row-level security") || lower.includes("permission")) {
    return "You do not have permission to save this. Try logging in again.";
  }
  if (lower.includes("violates") && lower.includes("check")) {
    return "Please check your numbers — fun rating must be 1–10 and hours must be greater than zero.";
  }

  return "Something went wrong while saving. Please try again.";
}

export function friendlyMemoryError(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes("foreign key") || lower.includes("concert")) {
    return "Please pick a valid concert from your list.";
  }
  if (lower.includes("row-level security") || lower.includes("permission")) {
    return "You do not have permission to change this memory.";
  }
  return friendlyDbError(message);
}
