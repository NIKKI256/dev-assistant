import { NextResponse, type NextRequest } from "next/server";
import { getAllQuestionsCached } from "@/lib/questions";

// Не Server Action: это read-only GET без мутаций, его естественно
// дедуплицировать/кэшировать на клиенте (TanStack Query) и дергать
// из useQuery через стабильный URL — Actions заточены под мутации + revalidate.

const MAX_QUERY_LENGTH = 64;
const MAX_RESULTS = 20;

export type SearchResultItem = {
  id: string;
  topicSlug: string;
  prompt: string;
};

export type SearchResponse = {
  items: SearchResultItem[];
};

export async function GET(request: NextRequest) {
  const raw = request.nextUrl.searchParams.get("q") ?? "";
  const q = raw.trim().slice(0, MAX_QUERY_LENGTH).toLowerCase();

  if (q.length === 0) {
    return NextResponse.json<SearchResponse>({ items: [] });
  }

  const all = await getAllQuestionsCached();
  const items = all
    .filter((question) => question.prompt.toLowerCase().includes(q))
    .slice(0, MAX_RESULTS)
    .map(({ id, topicSlug, prompt }) => ({ id, topicSlug, prompt }));

  return NextResponse.json<SearchResponse>({ items });
}
