import { expect, test } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import Toast from './Toast'

test('shows the message in a status region', async () => {
  await render(<Toast message="Invalid format used" />)

  await expect
    .element(page.getByRole('status'))
    .toHaveTextContent('Invalid format used')
})

test('keeps an empty status region when there is no message', async () => {
  await render(<Toast message={null} />)

  await expect.element(page.getByRole('status')).toBeInTheDocument()
  await expect.element(page.getByRole('status')).toBeEmptyDOMElement()
})
