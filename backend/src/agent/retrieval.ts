export interface RetrievedContext {
  id: string;
  title: string;
  content: string;
  source?: string;
}

export interface RetrievalService {
  retrieveContext(query: string): Promise<RetrievedContext[]>;
  formatGroundedAnswer(context: RetrievedContext[], query: string): string | null;
}

export class PlaceholderRetrievalService implements RetrievalService {
  async retrieveContext(_query: string): Promise<RetrievedContext[]> {
    // TODO: Plug in embeddings or document retrieval here for knowledge-grounded answers.
    return [];
  }

  formatGroundedAnswer(context: RetrievedContext[], query: string): string | null {
    if (context.length === 0) {
      return null;
    }

    const contextBlock = context
      .map((item, index) => `${index + 1}. ${item.title}: ${item.content}${item.source ? ` (${item.source})` : ""}`)
      .join("\n");

    return `Question: ${query}\nRetrieved context:\n${contextBlock}`;
  }
}
