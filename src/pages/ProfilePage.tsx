import { useParams } from 'react-router'
import { PagePlaceholder } from '@/components/layout/PagePlaceholder'

export default function ProfilePage() {
  const { profileId } = useParams()
  return (
    <PagePlaceholder
      title={`Profile ${profileId}`}
      ticket="Build the profile header with cover, house badge and stats"
    />
  )
}
