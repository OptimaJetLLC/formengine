import {CommonModule} from '@angular/common'
import {ChangeDetectorRef, Component, ElementRef, NgZone, ViewChild} from '@angular/core'
import {AngularReactModule} from '@bubblydoo/angular-react'
import {ltrCssLoader, RsLocalizationWrapper, RsViewWrapper, rSuiteComponents, rtlCssLoader} from '@react-form-builder/components-rsuite'
import {BiDi, createView, FormViewer, FormViewerProps, IFormData, IFormViewer} from '@react-form-builder/core'
import type {FormBuilderProps} from '@react-form-builder/designer'
import {BuilderView, FormBuilder} from '@react-form-builder/designer'
import {createElement, ForwardedRef} from 'react'
import form from './form.json'
import {customValidators} from './validators'

import '@react-form-builder/core/assets/styles.css'

const componentsMetadata = rSuiteComponents.map(definer => definer.build())
const viewerComponents = componentsMetadata.map(componentMetadata => componentMetadata.model)

const builderView = new BuilderView(componentsMetadata)
  .withViewerWrapper(RsViewWrapper)
  .withCssLoader(BiDi.LTR, ltrCssLoader)
  .withCssLoader(BiDi.RTL, rtlCssLoader)

const viewerView = createView(viewerComponents)
  .withViewerWrapper(RsLocalizationWrapper)
  .withCssLoader(BiDi.LTR, ltrCssLoader)
  .withCssLoader(BiDi.RTL, rtlCssLoader)

// We're hiding the form panel because it's not fully functional in this example
const customization = {
  Forms_Tab: {
    hidden: true,
  },
}

const formName = 'form'
const defaultFormSchema = JSON.stringify(form)

const Builder = (props: FormBuilderProps) => createElement(FormBuilder, props)
const Viewer = (props: FormViewerProps) => createElement(FormViewer, props)

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, AngularReactModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
})
export class AppComponent {
  private builderFormLoaded = false
  protected readonly Builder = Builder
  protected readonly Viewer = Viewer
  @ViewChild('resultDialog') resultDialog?: ElementRef<HTMLDialogElement>
  title = 'FormEngine with Angular designer'
  formSchema = localStorage.getItem(formName) || defaultFormSchema
  previewData: Record<string, unknown> = {
    persons: [{name: '', email: ''}],
    checkin: null,
  }
  previewErrors: Record<string, unknown> = {}
  viewerRef: IFormViewer | null = null
  dialogMessage = ''
  builderProps: FormBuilderProps
  viewerProps: FormViewerProps

  constructor(
    private readonly ngZone: NgZone,
    private readonly changeDetector: ChangeDetectorRef
  ) {
    const viewerRef: ForwardedRef<IFormViewer> = ref => (this.viewerRef = ref)

    this.builderProps = {
      view: builderView,
      formStorage: {
        getForm: async () => {
          this.builderFormLoaded = true
          return this.formSchema
        },
        saveForm: async (_, schema) => localStorage.setItem(formName, schema),
        getFormNames: () => Promise.resolve([formName]),
        removeForm: () => Promise.resolve(),
      },
      validators: customValidators,
      onFormSchemaChange: this.onFormSchemaChange.bind(this),
      customization,
    }

    this.viewerProps = {
      view: viewerView,
      getForm: () => this.formSchema,
      validators: customValidators,
      initialData: this.previewData,
      onFormDataChange: this.onPreviewDataChange.bind(this),
      viewerRef,
    }
  }

  onSubmitPreview(): void {
    const runResultDialog = () => {
      this.ngZone.run(() => {
        const errors = this.collectFormEngineErrors(this.previewErrors)
        if (errors.length > 0) {
          this.dialogMessage = 'Form data incomplete'
        } else {
          this.dialogMessage = 'Thank you! Your request will be processed!'
        }
        this.changeDetector.detectChanges()
        this.openDialog()
      })
    }

    const validatePromise = this.viewerRef?.formData.validate()
    if (!validatePromise) {
      runResultDialog()
      return
    }

    validatePromise
      .catch(() => {
        // Validation failures are reflected in previewErrors and handled below.
      })
      .finally(() => {
        runResultDialog()
      })
  }

  closeDialog(): void {
    this.resultDialog?.nativeElement.close()
  }

  private onPreviewDataChange(formData: IFormData): void {
    const {data, errors} = formData
    this.ngZone.run(() => {
      this.previewData = data
      this.previewErrors = errors
      this.changeDetector.markForCheck()
    })
  }

  private onFormSchemaChange(nextSchema: string): void {
    // Designer emits its empty canvas before requesting the stored form.
    if (!this.builderFormLoaded || nextSchema === this.formSchema) return

    this.ngZone.run(() => {
      this.formSchema = nextSchema
      localStorage.setItem(formName, nextSchema)
      this.viewerProps = {...this.viewerProps, getForm: () => nextSchema, initialData: this.previewData}
      this.changeDetector.markForCheck()
    })
  }

  private collectFormEngineErrors(value: unknown, path = ''): Array<string> {
    if (Array.isArray(value)) {
      return value.flatMap((item, index) => this.collectFormEngineErrors(item, `${path}[${index}]`))
    }

    if (value && typeof value === 'object') {
      return Object.entries(value as Record<string, unknown>).flatMap(([key, nestedValue]) => {
        const nextPath = path ? `${path}.${key}` : key
        return this.collectFormEngineErrors(nestedValue, nextPath)
      })
    }

    if (typeof value === 'string' && path) {
      return [`${path}: ${value}`]
    }

    return []
  }

  private openDialog(): void {
    const dialog = this.resultDialog?.nativeElement
    if (!dialog) {
      return
    }

    if (!dialog.open) {
      dialog.showModal()
    }
  }
}
