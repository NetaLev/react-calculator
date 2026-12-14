import { expect, test } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import App from '@/App'

test('has a page heading for screen readers', async () => {
  await render(<App />)

  await expect
    .element(page.getByRole('heading', { name: 'Calculator' }))
    .toBeInTheDocument()
})

test('renders the calculator in the main landmark', async () => {
  await render(<App />)

  await expect
    .element(page.getByRole('main').getByRole('region', { name: 'Calculator' }))
    .toBeVisible()
})
