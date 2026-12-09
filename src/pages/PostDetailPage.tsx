import { useParams } from 'react-router'
import { PagePlaceholder } from '@/components/layout/PagePlaceholder'

export default function PostDetailPage() {
  const { postId } = useParams()
  return <PagePlaceholder title={`Post ${postId}`} ticket="Build the post detail page" />
}
