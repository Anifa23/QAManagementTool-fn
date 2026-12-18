import { useQuery } from "@tanstack/react-query";
import { userService } from "@/services/user-service";

/** Everyone on the team, to choose an owner or assignee from. */
export function useTeam() {
  return useQuery({ queryKey: ["users"], queryFn: userService.team });
}
