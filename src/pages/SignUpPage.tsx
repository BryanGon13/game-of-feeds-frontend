import { PageTitle } from '@/components/layout/PageTitle'
import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useLocation } from 'react-router'
import { z } from 'zod'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Field'
import { FormAlert } from '@/components/ui/FormAlert'
import { useSignUp } from '@/hooks/useSignUp'
import { applyApiErrors } from '@/lib/formErrors'
import { paths } from '@/lib/paths'

/** The same basic rules Django checks, so most mistakes are caught before sending */
const SignUpSchema = z
  .object({
    username: z
      .string()
      .trim()
      .min(1, 'Choose a username')
      .max(150, 'Use 150 characters or fewer')
      .regex(/^[\w.@+-]+$/, 'Use only letters, numbers and . @ + - _'),
    password1: z
      .string()
      .min(8, 'Use at least 8 characters')
      .refine((value) => !/^\d+$/.test(value), 'Use some letters, not only numbers'),
    password2: z.string().min(1, 'Type your password again'),
  })
  .refine((values) => values.password1 === values.password2, {
    path: ['password2'],
    message: "The passwords don't match",
  })
type SignUpValues = z.infer<typeof SignUpSchema>

export default function SignUpPage() {
  const location = useLocation()
  const signUp = useSignUp()
  const [formError, setFormError] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<SignUpValues>({ resolver: zodResolver(SignUpSchema) })

  const onSubmit = handleSubmit((values) => {
    setFormError(null)
    signUp.mutate(values, {
      onError: (error) =>
        setFormError(
          applyApiErrors(error, ['username', 'password1', 'password2'] as const, setError),
        ),
    })
  })

  return (
    <section className="flex flex-col gap-8">
      <PageTitle title="Sign up" />
      <header className="flex flex-col gap-2">
        <h1 className="text-h1 text-fg">Join the realm</h1>
        <p className="text-body text-fg-secondary">
          Create an account, pick your house and start posting.
        </p>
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
          autoComplete="new-password"
          hint="At least 8 characters, not only numbers"
          error={errors.password1?.message}
          {...register('password1')}
        />
        <Input
          label="Confirm password"
          type="password"
          autoComplete="new-password"
          error={errors.password2?.message}
          {...register('password2')}
        />
        <Button type="submit" size="lg" loading={signUp.isPending} className="mt-2 w-full">
          {signUp.isPending ? 'Creating your account…' : 'Create account'}
        </Button>
      </form>

      <p className="text-center text-body text-fg-secondary">
        Already have an account?{' '}
        <Link
          to={paths.signIn}
          state={location.state}
          className="text-gold underline underline-offset-4 hover:text-fg"
        >
          Sign in
        </Link>
      </p>
    </section>
  )
}
