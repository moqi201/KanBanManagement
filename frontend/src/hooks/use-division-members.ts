"use client";

import { useEffect, useState } from "react";
import { memberApi } from "@/services/member-api";
import { useAuthStore } from "@/store/auth-store";

export interface SimpleMemberOption {
  id: string;
  name: string;
}

export function useDivisionMembers(enabled: boolean) {
  const { user } = useAuthStore();
  const [members, setMembers] = useState<SimpleMemberOption[]>([]);

  useEffect(() => {
    if (!enabled) return;
    let active = true;

    memberApi
      .getMembers()
      .then((list) => {
        if (!active) return;
        const activeList = list
          .filter(
            (m: { status?: string; isActive?: boolean }) =>
              m.status === "active" || m.isActive === true
          )
          .map((m) => ({ id: m.id, name: m.name }));

        if (user && !activeList.some((m) => m.id === user.id)) {
          activeList.unshift({ id: user.id, name: user.name });
        }

        setMembers(activeList);
      })
      .catch(() => {
        if (active && user) {
          setMembers([{ id: user.id, name: user.name }]);
        }
      });

    return () => {
      active = false;
    };
  }, [enabled, user]);

  return members;
}
