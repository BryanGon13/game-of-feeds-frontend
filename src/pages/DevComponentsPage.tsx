/**
 * Development-only page showing every base UI component,
 * to compare with the Figma "Components" board.
 */
import { useState } from 'react'
import { Avatar } from '@/components/ui/Avatar'
import { Button } from '@/components/ui/Button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/DropdownMenu'
import { Input, Textarea } from '@/components/ui/Field'
import { GlassPanel } from '@/components/ui/GlassPanel'
import {
  AddIcon,
  BellIcon,
  BookmarkIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CommentIcon,
  CrownIcon,
  DeleteIcon,
  EditIcon,
  ExploreIcon,
  HeartIcon,
  HomeIcon,
  ImageIcon,
  LogOutIcon,
  MoreIcon,
  SearchIcon,
  ShareIcon,
  ShieldIcon,
  UserIcon,
} from '@/components/ui/icons'
import { Skeleton } from '@/components/ui/Skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/Tabs'

const icons = {
  home: HomeIcon,
  explore: ExploreIcon,
  heart: HeartIcon,
  add: AddIcon,
  user: UserIcon,
  bell: BellIcon,
  search: SearchIcon,
  logout: LogOutIcon,
  comment: CommentIcon,
  crown: CrownIcon,
  shield: ShieldIcon,
  chevronLeft: ChevronLeftIcon,
  chevronRight: ChevronRightIcon,
  more: MoreIcon,
  image: ImageIcon,
  share: ShareIcon,
  bookmark: BookmarkIcon,
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-h2">{title}</h2>
      {children}
    </section>
  )
}

export default function DevComponentsPage() {
  const [saving, setSaving] = useState(false)
  const [lastAction, setLastAction] = useState('none')

  return (
    <div className="flex max-w-4xl flex-col gap-10">
      <h1 className="text-display-xl">Components</h1>

      <Section title="Icons">
        <div className="flex flex-wrap gap-5 text-fg-secondary">
          {Object.entries(icons).map(([name, Icon]) => (
            <Icon key={name} aria-label={name} className="size-6" strokeWidth={1.8} />
          ))}
        </div>
      </Section>

      <Section title="Buttons">
        <div className="flex flex-wrap items-center gap-3">
          <Button>
            <AddIcon aria-hidden className="size-4.5" /> Add post
          </Button>
          <Button variant="ghost">Edit profile</Button>
          <Button variant="subtle">Cancel</Button>
          <Button size="icon" variant="subtle" aria-label="Notifications">
            <BellIcon aria-hidden className="size-5" />
          </Button>
          <Button
            loading={saving}
            onClick={() => {
              setSaving(true)
              setTimeout(() => setSaving(false), 1500)
            }}
          >
            {saving ? 'Saving…' : 'Click to save'}
          </Button>
          <Button disabled>Disabled</Button>
        </div>
      </Section>

      <Section title="Fields">
        <div className="grid gap-5 sm:grid-cols-2">
          <Input label="Username" placeholder="e.g. jon.snow" hint="Letters, numbers and dots" />
          <Input
            label="Password"
            type="password"
            defaultValue="secret"
            error="This password is too common."
          />
          <Textarea label="Caption" placeholder="Write a caption…" />
        </div>
      </Section>

      <Section title="Avatars">
        <div className="flex items-end gap-4">
          <Avatar name="Jon Snow" size="xs" />
          <Avatar name="Arya" size="sm" />
          <Avatar name="Sansa" size="md" />
          <Avatar name="Jon Snow" size="lg" ring />
          <Avatar name="Daenerys" size="xl" src="https://example.invalid/broken.jpg" />
        </div>
      </Section>

      <Section title="Tabs">
        <Tabs defaultValue="latest">
          <TabsList aria-label="Sort posts">
            <TabsTrigger value="latest">Latest</TabsTrigger>
            <TabsTrigger value="popular">Popular</TabsTrigger>
            <TabsTrigger value="following">Following</TabsTrigger>
          </TabsList>
          <TabsContent value="latest" className="text-body text-fg-secondary">
            Newest posts first
          </TabsContent>
          <TabsContent value="popular" className="text-body text-fg-secondary">
            Most liked first
          </TabsContent>
          <TabsContent value="following" className="text-body text-fg-secondary">
            People you follow
          </TabsContent>
        </Tabs>
      </Section>

      <Section title="Dropdown menu">
        <div className="flex items-center gap-4">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button size="icon" variant="subtle" aria-label="Post options">
                <MoreIcon aria-hidden className="size-5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onSelect={() => setLastAction('edit')}>
                <EditIcon aria-hidden className="size-4" /> Edit
              </DropdownMenuItem>
              <DropdownMenuItem danger onSelect={() => setLastAction('delete')}>
                <DeleteIcon aria-hidden className="size-4" /> Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <span className="text-caption text-fg-muted">Last action: {lastAction}</span>
        </div>
      </Section>

      <Section title="Glass panel">
        <div className="relative h-48 w-80 overflow-hidden rounded-panel bg-linear-to-b from-[#c4622d] to-[#28140c]">
          <GlassPanel className="absolute inset-x-3 bottom-3">
            <p className="text-h2">Dawn on the Wall</p>
            <p className="text-caption text-fg-secondary">Frosted, blurred background</p>
          </GlassPanel>
        </div>
      </Section>

      <Section title="Skeletons">
        <div className="flex w-80 flex-col gap-3">
          <Skeleton className="h-48 w-full rounded-card" />
          <div className="flex items-center gap-3">
            <Skeleton className="size-8 rounded-full" />
            <Skeleton className="h-3 w-32" />
          </div>
        </div>
      </Section>
    </div>
  )
}
