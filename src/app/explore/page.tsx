import { getPosts, searchPosts } from "@/actions/post.action";
import { getDbUserId, searchUsers } from "@/actions/user.action";
import ExploreClient from "@/components/ExploreClient";
import WhoToFollow from "@/components/WhoToFollow";

export const dynamic = "force-dynamic";

interface ExplorePageProps {
  searchParams: {
    q?: string;
  };
}

export default async function ExplorePage({ searchParams }: ExplorePageProps) {
  const query = searchParams.q?.trim() ?? "";
  const dbUserId = await getDbUserId();

  const [posts, users] = query
    ? await Promise.all([searchPosts(query), searchUsers(query)])
    : await Promise.all([
        getPosts().then((all) => all.slice(0, 10)),
        Promise.resolve([]),
      ]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-10 gap-6">
      <div className="lg:col-span-6">
        <ExploreClient
          initialQuery={query}
          posts={posts}
          users={users}
          dbUserId={dbUserId}
        />
      </div>

      <div className="hidden lg:block lg:col-span-4 sticky top-20">
        <WhoToFollow />
      </div>
    </div>
  );
}
