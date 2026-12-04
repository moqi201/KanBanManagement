import { apiFetch, extractList } from "@/lib/api-client";
import type {
  CreateDiscussionMessageInput,
  DiscussionMessage,
} from "@/types/discussion";

function mapMessageFromBackend(raw: unknown): DiscussionMessage {
  const m = (raw || {}) as Record<string, unknown>;
  return {
    id: String(m.id || ""),
    divisionId: String(m.divisionId || m.division_id || ""),
    content: String(m.content || ""),
    createdAt: String(m.createdAt || m.created_at || new Date().toISOString()),
    senderId: String(m.senderId || m.sender_id || ""),
    senderName: String(m.senderName || m.sender_name || "Anggota Divisi"),
    senderRole: String(m.senderRole || m.sender_role || "member"),
  };
}

export const discussionApi = {
  async getMessages(limit = 50): Promise<DiscussionMessage[]> {
    const rawData = await apiFetch<unknown>(`/api/discussions?limit=${limit}`);
    const list = extractList<unknown>(rawData, ["messages", "items", "list"]);
    return list.map(mapMessageFromBackend);
  },

  async sendMessage(
    input: CreateDiscussionMessageInput
  ): Promise<DiscussionMessage> {
    const rawData = await apiFetch<unknown>("/api/discussions", {
      method: "POST",
      body: JSON.stringify({ content: input.content.trim() }),
    });
    const obj = (rawData || {}) as Record<string, unknown>;
    return mapMessageFromBackend(obj.message || obj);
  },
};
