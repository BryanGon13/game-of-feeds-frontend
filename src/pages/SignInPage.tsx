import { PageTitle } from '@/components/layout/PageTitle'
import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useLocation } from 'react-router'
import { z } from 'zod'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Field'
import { FormAlert } from '@/components/ui/FormAlert'
import { useSignIn } from '@/hooks/useSignIn'
import { applyApiErrors } from '@/lib/formErrors'
import { paths } from '@/lib/paths'

const SignInSchema = z.object({
  username: z.string().trim().min(1, 'Enter your username'),
  password: z.string().min(1, 'Enter your password'),
})
type SignInValues = z.infer<typeof SignInSchema>

export default function SignInPage() {
  const location = useLocation()
  const signIn = useSignIn()
  const [formError, setFormError] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<SignInValues>({ resolver: zodResolver(SignInSchema) })

  const onSubmit = handleSubmit((values) => {
    setFormError(null)
    signIn.mutate(values, {
      onError: (error) =>
        setFormError(applyApiErrors(error, ['username', 'password'] as const, setError)),
    })
  })

  return (
    <section className="flex flex-col gap-8">
      <PageTitle title="Sign in" />
      <header className="flex flex-col gap-2">
        <h1 className="text-h1 text-fg">Welcome back</h1>
        <p className="text-body text-fg-secondary">Sign in to post, like and follow.</p>
      </header>

      <form noValidate onSubmit={onSubmit} className="flex flex-col gap-5">
        {formError && <FormAlert>{formError}</FormAlert>}
        <Input
          label="Username"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          error={errors.username?.message}
          {...register('username')}
        />
        <Input
          label="Password"
          type="password"
          autoComplete="current-password"
          error={errors.password?.message}
          {...register('password')}
        />
        <Button type="submit" size="lg" loading={signIn.isPending} className="mt-2 w-full">
          {signIn.isPending ? 'Signing in…' : 'Sign in'}
        </Button>
      </form>

      <p className="text-center text-body text-fg-secondary">
        New to the realm?{' '}
        <Link
          to={paths.signUp}
          state={location.state}
          className="text-gold underline underline-offset-4 hover:text-fg"
        >
          Create an account
        </Link>
      </p>
    </section>
  )
}
