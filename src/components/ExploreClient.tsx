"use client";

import { getPosts } from "@/actions/post.action";
import { searchUsers } from "@/actions/user.action";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { SearchIcon, UsersIcon, FileTextIcon, XIcon } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import PostCard from "./PostCard";
import { Card, CardContent } from "./ui/card";
import Link from "next/link";
import { Avatar, AvatarImage } from "./ui/avatar";
import FollowButton from "./FollowButton";

type Posts = Awaited<ReturnType<typeof getPosts>>;
type SearchedUsers = Awaited<ReturnType<typeof searchUsers>>;

interface ExploreClientProps {
  initialQuery: string;
  posts: Posts;
  users: SearchedUsers;
  dbUserId: string | null;
}

export default function ExploreClient({
  initialQuery,
  posts,
  users,
  dbUserId,
}: ExploreClientProps) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);

  useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery]);

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (trimmed) {
      router.push(`/explore?q=${encodeURIComponent(trimmed)}`);
    } else {
      router.push("/explore");
    }
  };

  const handleClear = () => {
    setQuery("");
    router.push("/explore");
  };

  const hasQuery = initialQuery.trim().length > 0;

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold tracking-tight">Explore</h1>
        <p className="text-sm text-muted-foreground">
          Search for posts and people across Socially.
        </p>
      </div>

      <form onSubmit={handleSearch} className="flex gap-2">
        <div className="relative flex-1">
          <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Search posts, usernames, or bios..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-9 pr-9"
          />
          {query && (
            <button
              type="button"
              onClick={handleClear}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              aria-label="Clear search"
            >
              <XIcon className="size-4" />
            </button>
          )}
        </div>
        <Button type="submit">Search</Button>
      </form>

      <Tabs defaultValue="posts" className="w-full">
        <TabsList className="grid w-full grid-cols-2 mb-6">
          <TabsTrigger value="posts" className="flex items-center gap-2">
            <FileTextIcon className="size-4" />
            <span>{hasQuery ? `Posts (${posts.length})` : "Recent Posts"}</span>
          </TabsTrigger>
          <TabsTrigger value="people" className="flex items-center gap-2">
            <UsersIcon className="size-4" />
            <span>{hasQuery ? `People (${users.length})` : "People"}</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="posts" className="space-y-6 mt-0">
          {posts.length > 0 ? (
            posts.map((post) => (
              <PostCard key={post.id} post={post} dbUserId={dbUserId} />
            ))
          ) : (
            <Card>
              <CardContent className="py-12 text-center text-muted-foreground">
                {hasQuery
                  ? `No posts found matching "${initialQuery}".`
                  : "No posts available yet."}
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="people" className="space-y-4 mt-0">
          {!hasQuery ? (
            <Card>
              <CardContent className="py-12 text-center text-muted-foreground">
                Enter a name, @username, or keyword above to find people.
              </CardContent>
            </Card>
          ) : users.length > 0 ? (
            users.map((user) => (
              <Card key={user.id}>
                <CardContent className="p-4 flex items-center justify-between gap-4">
                  <div className="flex items-start gap-3 min-w-0">
                    <Link href={`/profile/${user.username}`}>
                      <Avatar className="size-11">
                        <AvatarImage src={user.image ?? "/avatar.png"} />
                      </Avatar>
                    </Link>
                    <div className="min-w-0">
                      <Link
                        href={`/profile/${user.username}`}
                        className="font-semibold hover:underline truncate block"
                      >
                        {user.name || user.username}
                      </Link>
                      <Link
                        href={`/profile/${user.username}`}
                        className="text-sm text-muted-foreground truncate block"
                      >
                        @{user.username}
                      </Link>
                      {user.bio && (
                        <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                          {user.bio}
                        </p>
                      )}
                      <div className="flex items-center gap-3 mt-1.5 text-xs text-muted-foreground">
                        <span>{user._count.followers} followers</span>
                        <span>•</span>
                        <span>{user._count.posts} posts</span>
                      </div>
                    </div>
                  </div>

                  {dbUserId && !user.isSelf && (
                    user.isFollowing ? (
                      <Button variant="outline" size="sm" asChild>
                        <Link href={`/profile/${user.username}`}>Following</Link>
                      </Button>
                    ) : (
                      <FollowButton userId={user.id} />
                    )
                  )}
                </CardContent>
              </Card>
            ))
          ) : (
            <Card>
              <CardContent className="py-12 text-center text-muted-foreground">
                No people found matching &ldquo;{initialQuery}&rdquo;.
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
