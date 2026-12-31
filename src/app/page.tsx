import { getFollowingPosts, getPosts } from "@/actions/post.action";
import { getDbUserId } from "@/actions/user.action";
import CreatePost from "@/components/CreatePost";
import PostCard from "@/components/PostCard";
import WhoToFollow from "@/components/WhoToFollow";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { currentUser } from "@clerk/nextjs/server";
import Link from "next/link";

export default async function Home() {
  const user = await currentUser();
  const [posts, followingPosts, dbUserId] = await Promise.all([
    getPosts(),
    user ? getFollowingPosts() : Promise.resolve([]),
    getDbUserId(),
  ]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-10 gap-6">
      <div className="lg:col-span-6">
        {user ? <CreatePost /> : null}

        {user ? (
          <Tabs defaultValue="all" className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-6">
              <TabsTrigger value="all">All Posts</TabsTrigger>
              <TabsTrigger value="following">Following</TabsTrigger>
            </TabsList>

            <TabsContent value="all" className="space-y-6 mt-0">
              {posts.length > 0 ? (
                posts.map((post) => (
                  <PostCard key={post.id} post={post} dbUserId={dbUserId} />
                ))
              ) : (
                <div className="text-center py-12 text-muted-foreground">
                  No posts yet. Be the first to share something!
                </div>
              )}
            </TabsContent>

            <TabsContent value="following" className="space-y-6 mt-0">
              {followingPosts.length > 0 ? (
                followingPosts.map((post) => (
                  <PostCard key={post.id} post={post} dbUserId={dbUserId} />
                ))
              ) : (
                <div className="text-center py-12 text-muted-foreground space-y-2">
                  <p>No posts from people you follow yet.</p>
                  <Link
                    href="/explore"
                    className="inline-block text-sm font-medium text-primary hover:underline"
                  >
                    Discover people on Explore
                  </Link>
                </div>
              )}
            </TabsContent>
          </Tabs>
        ) : (
          <div className="space-y-6">
            {posts.map((post) => (
              <PostCard key={post.id} post={post} dbUserId={dbUserId} />
            ))}
          </div>
        )}
      </div>

      <div className="hidden lg:block lg:col-span-4 sticky top-20">
        <WhoToFollow />
      </div>
    </div>
  );
}