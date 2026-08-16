export type Role = "SEEKER" | "EMPLOYER" | "ADMIN";

export function dashboardPathForRole(role: Role): string {
  switch (role) {
    case "SEEKER":
      return "/seeker";
    case "EMPLOYER":
      return "/employer";
    case "ADMIN":
      return "/admin";
  }
}
