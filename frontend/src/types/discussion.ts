export interface DiscussionMessage {
  id: string;
  divisionId: string;
  content: string;
  createdAt: string;
  senderId: string;
  senderName: string;
  senderRole: "division_admin" | "member" | string;
}

export interface CreateDiscussionMessageInput {
  content: string;
}
