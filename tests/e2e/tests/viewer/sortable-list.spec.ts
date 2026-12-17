// eslint-disable-next-line import/no-extraneous-dependencies
import {expect, type Locator, test} from '@playwright/test'

const tags = ['@viewer', `@${process.env['TEST_TEMPLATE']}`, '@sortable-list']

const inputValues = async (inputs: Locator) => {
  return inputs.evaluateAll(elements => elements.map(input => (input as HTMLInputElement).value))
}

test.describe('SortableList reordering', () => {
  test.beforeEach(async ({page}) => {
    await page.goto('/?form=sortable-list')
    await expect(page.getByTestId('sortable-list-handle')).toHaveCount(3)
    await expect.poll(() => inputValues(page.locator('input.rs-input'))).toEqual(['Alpha', 'Beta', 'Gamma'])
  })

  test('reorders rows with the mouse', {tag: tags}, async ({page}) => {
    const handles = page.getByTestId('sortable-list-handle')
    const source = handles.nth(0)
    const target = handles.nth(2)
    const inputs = page.locator('input.rs-input')
    const expectedOrder = ['Beta', 'Gamma', 'Alpha']

    const sourceBox = await source.boundingBox()
    const targetBox = await target.boundingBox()
    expect(sourceBox).toBeTruthy()
    expect(targetBox).toBeTruthy()

    const sourceX = sourceBox!.x + sourceBox!.width / 2
    const sourceY = sourceBox!.y + sourceBox!.height / 2
    await page.mouse.move(sourceX, sourceY)
    await page.mouse.down()
    await page.mouse.move(sourceX, sourceY + 12)
    await expect(page.locator('[id^="dnd-kit-announcement"]')).toContainText('Picked up draggable item')
    await page.mouse.move(targetBox!.x + targetBox!.width / 2, targetBox!.y + targetBox!.height / 2, {steps: 12})

    // Wait for the visible row order while the drag placeholder is still present.
    await expect.poll(() => inputValues(inputs.and(page.getByRole('textbox')))).toEqual(expectedOrder)
    await page.mouse.up()

    await expect.poll(() => inputValues(inputs)).toEqual(expectedOrder)
  })

  test('reorders rows with the keyboard', {tag: tags}, async ({page}) => {
    const firstHandle = page.getByTestId('sortable-list-handle').nth(0)
    const liveRegion = page.locator('[id^="dnd-kit-announcement"]')

    await firstHandle.focus()
    await page.keyboard.press('Space')
    await expect.poll(async () => liveRegion.textContent()).toMatch(/draggable item/i)
    await page.keyboard.press('ArrowDown')
    await expect.poll(async () => liveRegion.textContent()).toMatch(/droppable target/i)
    await page.keyboard.press('Space')

    await expect.poll(() => inputValues(page.locator('input.rs-input'))).toEqual(['Beta', 'Alpha', 'Gamma'])
  })
})
