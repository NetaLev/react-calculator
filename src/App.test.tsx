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
