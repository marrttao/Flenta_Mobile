interface SupportSummary
{
	id: string;
	subject: string;
	kind: string;
	status: string;
	updatedAt: string;
	ownerId: string;
}

interface SupportMessage
{
	id: string;
	isStaff: boolean;
	body: string;
	createdAt: string;
}

interface SupportConversation
{
	request: SupportSummary;
	messages: SupportMessage[];
}



export type { SupportSummary, SupportMessage, SupportConversation };
