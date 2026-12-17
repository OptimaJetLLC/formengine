import {createTheme, ThemeProvider} from '@mui/material'
import type {Theme} from '@mui/material/styles'
import {muiBox, muiStack, muiTypography} from '@react-form-builder/components-material-ui'
import {render, screen} from '@testing-library/react'
import type {ReactNode} from 'react'
import {describe, expect, it} from 'vitest'

const Box = muiBox.build().model.component
const Stack = muiStack.build().model.component
const Typography = muiTypography.build().model.component

const theme = createTheme()

const withTheme = (node: ReactNode) => <ThemeProvider theme={theme}>{node}</ThemeProvider>

describe('MuiBox / MuiStack / MuiTypography native MUI v9 props', () => {
  it('MuiBox applies maxWidth via sx and theme breakpoints', () => {
    render(withTheme(<Box data-testid="mui-box" sx={(t: Theme) => ({maxWidth: t.breakpoints.values.md})} />))

    const el = screen.getByTestId('mui-box')
    expect(el).toHaveStyle({maxWidth: `${theme.breakpoints.values.md}px`})
  })

  it('MuiStack applies layout via sx', () => {
    render(
      withTheme(
        <>
          <Stack data-testid="mui-stack" sx={{justifyContent: 'center', alignItems: 'flex-end', flexWrap: 'wrap'}}>
            item
          </Stack>
          <div data-testid="alignment-reference" style={{display: 'flex', alignItems: 'flex-end'}} />
        </>
      )
    )

    const el = screen.getByTestId('mui-stack')
    const reference = screen.getByTestId('alignment-reference')
    expect(el).toHaveStyle({
      justifyContent: 'center',
      flexWrap: 'wrap',
    })
    expect(getComputedStyle(el).alignItems).toBe(getComputedStyle(reference).alignItems)
  })

  it('MuiTypography uses the native align prop', () => {
    render(withTheme(<Typography data-testid="mui-typography" align="center" />))

    expect(screen.getByTestId('mui-typography')).toHaveClass('MuiTypography-alignCenter')
  })
})
