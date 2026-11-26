// Checks DATABASE_URL early. The messages never include its value: it holds a password.
const FORMAT = 'postgres://USER:PASSWORD@localhost:5432/portfolio'

function fail(reason: string): never {
  console.error(`${reason}\nSet it in the .env file in the project's root folder, like this:\n  DATABASE_URL=${FORMAT}`)
  console.error('In the password, write @ as %40, # as %23, / as %2F, ? as %3F, : as %3A and % as %25.')
  process.exit(1)
}

function read(): string {
  const value = process.env.DATABASE_URL
  if (!value) fail('DATABASE_URL is not set.')
  if (!/^postgres(ql)?:\/\//.test(value)) fail('DATABASE_URL must start with postgres://')

  let url: URL
  try {
    url = new URL(value)
  } catch {
    fail('DATABASE_URL is not a valid address. Check for special characters in the password.')
  }
  if (!url.hostname || url.pathname.length < 2) {
    fail('DATABASE_URL needs both a host and a database name.')
  }
  return value
}

export const DATABASE_URL = read()
