import { useQuery } from "@tanstack/react-query";
import { userService } from "@/services/user-service";

/** The signed-in person. */
export function useMe() {
  return useQuery({ queryKey: ["me"], queryFn: userService.me });
}
