"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { discussionApi } from "@/services/discussion-api";
import { toast } from "@/store/toast-store";

function getStorageKey(userId: string, divisionId: string) {
  return `kanban_discussion_last_seen_${userId}_${divisionId}`;
}

export function markDiscussionAsRead(userId?: string, divisionId?: string | null) {
  if (typeof window === "undefined" || !userId || !divisionId) return;
  localStorage.setItem(getStorageKey(userId, divisionId), new Date().toISOString());
}

interface UseDiscussionNotificationsOptions {
  userId?: string;
  userName?: string;
  divisionId?: string | null;
  enabled?: boolean;
}

export function useDiscussionNotifications({
  userId,
  userName,
  divisionId,
  enabled = true,
}: UseDiscussionNotificationsOptions) {
  const [unreadCount, setUnreadCount] = useState(0);
  const lastNotifiedIdRef = useRef<string | null>(null);

  const checkMessages = useCallback(
    async (notifyOnNew: boolean) => {
      if (!enabled || !userId || !divisionId) return;
      if (typeof document !== "undefined" && document.visibilityState !== "visible") {
        return;
      }

      try {
        const messages = await discussionApi.getMessages(20);
        const key = getStorageKey(userId, divisionId);
        const lastSeenStr =
          typeof window !== "undefined" ? localStorage.getItem(key) : null;
        const lastSeenTime = lastSeenStr ? new Date(lastSeenStr).getTime() : 0;

        const unreadFromOthers = messages.filter((m) => {
          if (m.senderId === userId) return false;
          const msgTime = new Date(m.createdAt).getTime();
          return msgTime > lastSeenTime;
        });

        const nextCount = unreadFromOthers.length;
        setUnreadCount((prev) => (prev === nextCount ? prev : nextCount));

        if (notifyOnNew && unreadFromOthers.length > 0) {
          const latest = unreadFromOthers[unreadFromOthers.length - 1];
          if (lastNotifiedIdRef.current !== latest.id) {
            lastNotifiedIdRef.current = latest.id;
            const isMentioned =
              userName &&
              latest.content.toLowerCase().includes(`@${userName.toLowerCase()}`);

            if (isMentioned) {
              toast.info(`${latest.senderName} menyebut Anda di Ruang Diskusi`);
            } else {
              toast.info(`Pesan baru di Ruang Diskusi dari ${latest.senderName}`);
            }
          }
        }
      } catch {
        // Abaikan error polling background agar tidak mengganggu UX
      }
    },
    [enabled, userId, userName, divisionId]
  );

  useEffect(() => {
    if (!enabled || !userId || !divisionId) {
      setUnreadCount(0);
      return;
    }

    checkMessages(false);

    const interval = setInterval(() => {
      checkMessages(true);
    }, 15000);

    return () => clearInterval(interval);
  }, [enabled, userId, divisionId, checkMessages]);

  return { unreadCount };
}
