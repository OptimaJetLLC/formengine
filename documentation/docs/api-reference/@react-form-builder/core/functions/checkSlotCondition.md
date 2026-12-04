# Function: checkSlotCondition()

> **checkSlotCondition**(`childStore`, `parentProps`, `parentModel?`): `boolean`

Performs the function of checking if the child component can be bound. **Internal use only.**

## Parameters

### childStore

[`ComponentStore`](../classes/ComponentStore.md)

the child component settings.

### parentProps

`any`

the parent component properties.

### parentModel?

[`Model`](../classes/Model.md)\<`any`\>

the parent component model containing the slot resolvers.

## Returns

`boolean`

true, if the child component can be bound, false otherwise.
