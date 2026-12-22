import {namedObserver, useComponentData} from '@react-form-builder/core'
import {useTranslation} from 'react-i18next'
import type {Device} from '../../utils/types'
import type {RadioButtonsProps} from '../components/RadioButtons'
import {RadioButtons} from '../components/RadioButtons'
import styles from './StyleCodeEditor.module.css'
import type {StyleStorePart} from './utils/writeStylePartString'

interface StyleCodeTabsProps {
  device: Device
  value: StyleStorePart
  onChange: RadioButtonsProps['onChange']
}

const cssTabs = [
  {value: 'css', label: 'style.component', hint: 'style.componentTab.hint'},
  {value: 'wrapperCss', label: 'style.wrapper', hint: 'style.wrapperTab.hint'},
] as const

const inlineStyleTabs = [
  {value: 'style', label: 'styleEditor.componentTab.name', hint: 'styleEditor.componentTab.hint'},
  {value: 'wrapperStyle', label: 'styleEditor.wrapperTab.name', hint: 'styleEditor.wrapperTab.hint'},
] as const

const RawStyleCodeTabs = ({device, value, onChange}: StyleCodeTabsProps) => {
  const {store} = useComponentData()
  const {t} = useTranslation()
  const tabs = value === 'css' || value === 'wrapperCss' ? cssTabs : inlineStyleTabs

  const items = tabs.map(({value: part, label, hint}) => ({
    value: part,
    hint: t(hint),
    label: (
      <span className={styles.tabLabel}>
        {t(label)}
        {store[part]?.[device]?.string?.trim() && <span className={styles.indicator} role="img" aria-label={t('style.customStyles')} />}
      </span>
    ),
  }))

  return <RadioButtons className={styles.tabs} value={value} onChange={onChange} items={items} />
}

export const StyleCodeTabs = namedObserver('StyleCodeTabs', RawStyleCodeTabs)
