import { expect, test } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import App from '@/App'

test('renders Hello World', async () => {
  await render(<App />)

  await expect
    .element(page.getByRole('heading', { name: 'Hello World' }))
    .toBeVisible()
})

test('styles the heading with a CSS Module class', async () => {
  await render(<App />)

  const heading = page.getByRole('heading', { name: 'Hello World' })
  await expect.element(heading).toHaveClass(/title/)
  await expect.element(heading).toHaveStyle({ textAlign: 'center' })
})
