import type {CssPart} from '@react-form-builder/core'
import {namedObserver, useComponentData} from '@react-form-builder/core'
import {useCallback, useState} from 'react'
import type {Device} from '../../utils/types'
import {Rows} from '../components/Containers'
import type {RadioButtonsProps} from '../components/RadioButtons'
import {useTranslationPart} from '../localization/hooks'
import {PropertyBlockHeader} from '../ui/RightPanel/PropertiesEditor/components/PropertyBlockHeader'
import {StyleCodeField} from './StyleCodeField'
import {StyleCodeTabs} from './StyleCodeTabs'

/**
 * CSSEditor React component properties.
 */
interface CSSEditorProps {
  /**
   * Display resolution type.
   */
  device: Device
  /**
   * Flag, true if you need use wrapper styles tab, false otherwise.
   */
  useWrapperStyles?: boolean
  /**
   * The tab which is selected by default.
   */
  defaultActiveTab?: CssPart
}

const CSSEditorBody = ({device, useWrapperStyles, defaultActiveTab}: CSSEditorProps) => {
  const t = useTranslationPart('style')
  const [activeTab, setActiveTab] = useState<CssPart>(defaultActiveTab ?? 'css')

  const handleSelect: RadioButtonsProps['onChange'] = useCallback(value => setActiveTab(value as CssPart), [setActiveTab])

  return (
    <Rows data-testid="css-editor">
      <PropertyBlockHeader header={t('header.name')} hint={t('header.hint')} />
      {useWrapperStyles && <StyleCodeTabs device={device} value={activeTab} onChange={handleSelect} />}
      <StyleCodeField part={activeTab} device={device} beginContextLine="element.style {" cleanButtonTestId="css-editor-clean-button" />
    </Rows>
  )
}

const RawCSSEditor = (props: CSSEditorProps) => {
  const {store} = useComponentData()
  return <CSSEditorBody key={store.key} {...props} />
}

export const CSSEditor = namedObserver('CSSEditor', RawCSSEditor)
