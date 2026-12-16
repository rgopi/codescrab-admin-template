import { useSearchParams } from 'react-router-dom';
import { usePosts } from './data';
import { PostForm } from './PostForm';

/** Edit a post: /cms/posts/edit?id=post1. */
export default function EditPostPage() {
  const [params] = useSearchParams();
  const posts = usePosts();
  const post = posts.find((p) => p.id === params.get('id')) ?? posts[0]!;
  return <PostForm key={post.id} post={post} />;
}
