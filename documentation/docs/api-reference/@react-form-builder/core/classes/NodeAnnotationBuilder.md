# Class: NodeAnnotationBuilder\<T\>

The builder class to define the node metadata property.

## Extends

- [`AnnotationBuilder`](AnnotationBuilder.md)\<`T`\>

## Type Parameters

### T

`T`

the property type.

## Constructors

### Constructor

> **new NodeAnnotationBuilder**\<`T`\>(`editor`): `NodeAnnotationBuilder`\<`T`\>

Creates a component property metadata builder.

#### Parameters

##### editor

`string`

the property editor type.

#### Returns

`NodeAnnotationBuilder`\<`T`\>

#### Overrides

[`AnnotationBuilder`](AnnotationBuilder.md).[`constructor`](AnnotationBuilder.md#constructor)

## Properties

### annotation

> **annotation**: [`PreAnnotation`](../type-aliases/PreAnnotation.md)

Partial metadata for a component property.

#### Inherited from

[`AnnotationBuilder`](AnnotationBuilder.md).[`annotation`](AnnotationBuilder.md#annotation)

***

### childWrapper?

> `optional` **childWrapper?**: [`ChildWrapperOptions`](../interfaces/ChildWrapperOptions.md)

The component that automatically wraps direct children of another component type on insert or move.

***

### defaultEditor?

> `optional` **defaultEditor?**: [`NodeEditorType`](../type-aliases/NodeEditorType.md)

The default editor.

***

### insertPredicate?

> `optional` **insertPredicate?**: (`self`, `child`) => `boolean`

The function that checks whether a child component can be inserted into a parent component.

#### Parameters

##### self

[`ComponentData`](ComponentData.md)

##### child

[`ComponentData`](ComponentData.md)

#### Returns

`boolean`

***

### options

> **options**: [`BuilderOptions`](BuilderOptions.md)

Options for building an annotation.

#### Inherited from

[`AnnotationBuilder`](AnnotationBuilder.md).[`options`](AnnotationBuilder.md#options)

## Accessors

### array

#### Get Signature

> **get** **array**(): [`ArrayBuilder`](ArrayBuilder.md)\<`T`[] \| `undefined`\>

Sets the property as a "array" property.

##### Returns

[`ArrayBuilder`](ArrayBuilder.md)\<`T`[] \| `undefined`\>

the instance of the metadata property builder.

#### Inherited from

[`AnnotationBuilder`](AnnotationBuilder.md).[`array`](AnnotationBuilder.md#array)

***

### dataBound

#### Get Signature

> **get** **dataBound**(): `this`

##### Returns

`this`

the main property of the component that uses the form data as data (one-way data binding).

#### Inherited from

[`AnnotationBuilder`](AnnotationBuilder.md).[`dataBound`](AnnotationBuilder.md#databound)

***

### localize

#### Get Signature

> **get** **localize**(): `this`

##### Returns

`this`

the component property that can be localized.

#### Inherited from

[`AnnotationBuilder`](AnnotationBuilder.md).[`localize`](AnnotationBuilder.md#localize)

***

### notLocalize

#### Get Signature

> **get** **notLocalize**(): `this`

##### Returns

`this`

the non-localizable component property.

#### Inherited from

[`AnnotationBuilder`](AnnotationBuilder.md).[`notLocalize`](AnnotationBuilder.md#notlocalize)

***

### valued

#### Get Signature

> **get** **valued**(): `this`

##### Returns

`this`

the main component property that is used as form data and for validation rules.

#### Inherited from

[`AnnotationBuilder`](AnnotationBuilder.md).[`valued`](AnnotationBuilder.md#valued)

## Methods

### build()

> **build**(`key`): [`Annotation`](Annotation.md)

Creates component property metadata for the form builder.

#### Parameters

##### key

`string`

the unique key of the component property.

#### Returns

[`Annotation`](Annotation.md)

the instance of the component property metadata for the form builder.

#### Overrides

[`AnnotationBuilder`](AnnotationBuilder.md).[`build`](AnnotationBuilder.md#build)

***

### calculable()

> **calculable**(`calculable`): `NodeAnnotationBuilder`\<`T`\>

Marks the component property as calculable.

#### Parameters

##### calculable

`boolean`

true if the property is calculable.

#### Returns

`NodeAnnotationBuilder`\<`T`\>

the modified instance of the builder.

#### Inherited from

[`AnnotationBuilder`](AnnotationBuilder.md).[`calculable`](AnnotationBuilder.md#calculable)

***

### clone()

> **clone**(): `this`

Clones the instance of the builder.

#### Returns

`this`

the cloned instance of the builder.

#### Inherited from

[`AnnotationBuilder`](AnnotationBuilder.md).[`clone`](AnnotationBuilder.md#clone)

***

### getName()

> `protected` **getName**(`key`): `string`

Returns the annotation name.

#### Parameters

##### key

`string`

the property name

#### Returns

`string`

the annotation name.

#### Inherited from

[`AnnotationBuilder`](AnnotationBuilder.md).[`getName`](AnnotationBuilder.md#getname)

***

### hideEditor()

> **hideEditor**(): `this`

Hides the component property editor.

#### Returns

`this`

the modified instance of the builder.

#### Inherited from

[`AnnotationBuilder`](AnnotationBuilder.md).[`hideEditor`](AnnotationBuilder.md#hideeditor)

***

### hinted()

> **hinted**(`hint`): `NodeAnnotationBuilder`\<`T`\>

Adds the hint to the property name of the component.

#### Parameters

##### hint

`ReactNode`

the hint.

#### Returns

`NodeAnnotationBuilder`\<`T`\>

the modified instance of the builder.

#### Inherited from

[`AnnotationBuilder`](AnnotationBuilder.md).[`hinted`](AnnotationBuilder.md#hinted)

***

### named()

> **named**(`name`): `NodeAnnotationBuilder`\<`T`\>

Specifies the name of the component property.

#### Parameters

##### name

`string`

the property name.

#### Returns

`NodeAnnotationBuilder`\<`T`\>

the modified instance of the builder.

#### Inherited from

[`AnnotationBuilder`](AnnotationBuilder.md).[`named`](AnnotationBuilder.md#named)

***

### oneOf()

> **oneOf**\<`U`\>(...`values`): [`OneOfBuilder`](OneOfBuilder.md)\<`U`\>

Sets the property as a "single select" property.

#### Type Parameters

##### U

`U` *extends* `number` \| `string`

#### Parameters

##### values

...`U`[]

the possible values for the property.

#### Returns

[`OneOfBuilder`](OneOfBuilder.md)\<`U`\>

the instance of the metadata property builder.

#### Inherited from

[`AnnotationBuilder`](AnnotationBuilder.md).[`oneOf`](AnnotationBuilder.md#oneof)

***

### setup()

> **setup**(`options`): `this`

Modifies the component property metadata builder with custom options.

#### Parameters

##### options

[`BuilderSetup`](../type-aliases/BuilderSetup.md)

the custom options.

#### Returns

`this`

the modified instance of the builder.

#### Inherited from

[`AnnotationBuilder`](AnnotationBuilder.md).[`setup`](AnnotationBuilder.md#setup)

***

### someOf()

> **someOf**\<`U`\>(...`values`): [`SomeOfBuilder`](SomeOfBuilder.md)\<`U`\>

Sets the property as a "multiple select" property.

#### Type Parameters

##### U

`U` *extends* `number` \| `string`

#### Parameters

##### values

...`U`[]

the possible values for the property.

#### Returns

[`SomeOfBuilder`](SomeOfBuilder.md)\<`U`\>

the instance of the metadata property builder.

#### Inherited from

[`AnnotationBuilder`](AnnotationBuilder.md).[`someOf`](AnnotationBuilder.md#someof)

***

### typed()

> **typed**\<`T`\>(`type`): [`TypedBuilder`](TypedBuilder.md)\<[`SchemaTypeMap`](../type-aliases/SchemaTypeMap.md)\[`T`\] \| `undefined`\>

Sets the field type for the component property.

#### Type Parameters

##### T

`T` *extends* keyof [`SchemaTypeMap`](../type-aliases/SchemaTypeMap.md)

#### Parameters

##### type

`T`

the field type.

#### Returns

[`TypedBuilder`](TypedBuilder.md)\<[`SchemaTypeMap`](../type-aliases/SchemaTypeMap.md)\[`T`\] \| `undefined`\>

the instance of the metadata property builder.

#### Inherited from

[`AnnotationBuilder`](AnnotationBuilder.md).[`typed`](AnnotationBuilder.md#typed)

***

### uncontrolledValue()

> **uncontrolledValue**(`uncontrolledValue`): `NodeAnnotationBuilder`\<`T`\>

Sets the value for the property that prevents uncontrolled state.

#### Parameters

##### uncontrolledValue

`unknown`

the value for the uncontrolled state.

#### Returns

`NodeAnnotationBuilder`\<`T`\>

the modified instance of the builder.

#### Inherited from

[`AnnotationBuilder`](AnnotationBuilder.md).[`uncontrolledValue`](AnnotationBuilder.md#uncontrolledvalue)

***

### withChildWrapper()

> **withChildWrapper**(`options`): `this`

Auto-wraps inserted or moved children that are not already of the configured component type.

#### Parameters

##### options

[`ChildWrapperOptions`](../interfaces/ChildWrapperOptions.md)

the wrapper component and the slot that receives the original child.

#### Returns

`this`

the modified instance of the builder.

***

### withDefaultEditor()

> **withDefaultEditor**(`defaultEditor`): `NodeAnnotationBuilder`\<`T`\>

Specifies the default editor for the property.

#### Parameters

##### defaultEditor

[`NodeEditorType`](../type-aliases/NodeEditorType.md)

the default editor.

#### Returns

`NodeAnnotationBuilder`\<`T`\>

the modified instance of the builder.

***

### withEditorProps()

> **withEditorProps**(`props`): `this`

Sets custom properties for the component's property editor.

#### Parameters

##### props

`any`

the custom properties

#### Returns

`this`

the modified instance of the builder.

#### Inherited from

[`AnnotationBuilder`](AnnotationBuilder.md).[`withEditorProps`](AnnotationBuilder.md#witheditorprops)

***

### withInsertRestriction()

> **withInsertRestriction**(`predicate?`): `NodeAnnotationBuilder`\<`T`\>

Specifies a function that checks whether a child component can be inserted into a parent component.

#### Parameters

##### predicate?

(`self`, `child`) => `boolean`

the function that returns a boolean value.

#### Returns

`NodeAnnotationBuilder`\<`T`\>

the modified instance of the builder.

***

### withSlotConditionBuilder()

> **withSlotConditionBuilder**(`slotConditionBuilder`): `this`

Specifies a function that will create conditions that check if a child component can be bound to a parent slot.

#### Parameters

##### slotConditionBuilder

(`props`) => `string`

the function that returns a string containing the source code of the function to bind child components.

#### Returns

`this`

the instance of the metadata property builder.

***

### withSlotConditionResolver()

> **withSlotConditionResolver**(`slotConditionResolver`): `this`

Registers a resolver for saved conditions on this slot.

#### Parameters

##### slotConditionResolver

(`source`, `parentProps`) => `boolean`

the resolver that evaluates the saved condition with the current parent properties.

#### Returns

`this`

the instance of the metadata property builder.

***

### create()

> `static` **create**\<`T`\>(`editor`): [`AnnotationBuilder`](AnnotationBuilder.md)\<`T`\>

Creates a component property metadata builder.

#### Type Parameters

##### T

`T`

the property type.

#### Parameters

##### editor

`string`

the property editor type.

#### Returns

[`AnnotationBuilder`](AnnotationBuilder.md)\<`T`\>

the component property metadata builder.

#### Inherited from

[`AnnotationBuilder`](AnnotationBuilder.md).[`create`](AnnotationBuilder.md#create)
