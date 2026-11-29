import PostDetailsClient from "./PostDetailsClient";

export const instant = false;

export default async function PostDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return <PostDetailsClient postId={id} />;
}