<!---
  Ferropoly Style Input Text
  Christian Kuster, CH-8342 Wernetshausen, christian@kusti.ch
  Created: 27.12.2024
-->
<template lang="pug">
  .flex.flex-column.gap-1.mb-3
  label(for="inputbox") {{label || ''}}
  .input-wrapper
    input-number(
      locale="de-CH"
      v-model="internalValue"
      @input="onInput"
      :invalid="!valid"
      :class="[{ 'p-invalid': !valid }, 'with-icon']"
      :min="min"
      :max="max"
      :showButtons="showButtons"
      :step="step"
      :suffix="suffix"
    )
    i.icon-inside-input(
      :class="[{ 'with-buttons': showButtons }, 'pi', valid ? 'pi-check-circle' : 'pi-times-circle', valid ? 'p-success' : 'p-error' ]"
      v-if="validationIconsEnabled"
    )

  prime-message(
    v-if="valid"
    size="small"
    variant="simple"
    severity="secondary") {{info}}
  prime-message(
    v-for="err in errors"
    severity="error"
    size="small"
    variant="simple") {{err.message}}
</template>
<script>
import PrimeMessage from 'primevue/message';
import InputNumber from 'primevue/inputnumber';
import get from 'lodash/get';
import isNull from 'lodash/isNull';
import isObject from 'lodash/isObject';
import isString from 'lodash/isString';

export default {
  name:       'FerropolyInputNumber',
  components: {InputNumber, PrimeMessage},
  filters:    {},
  mixins:     [],
  model:      {},
  props:      {
    /**
     * Defines the model value for the component.
     * It is a required property and must be a string.
     */
    modelValue: {
      type:     Number,
      required: true
    },
    /**
     * Represents the label property of an object or schema.
     *
     * This property is a required string value and is often used to define or identify an element or item.
     *
     * Properties:
     * - type: Defines the data type of the label, which must be a string.
     * - required: Indicates that this property is mandatory and must always be provided.
     */
    label: {
      type:     String,
      required: true
    },
    /**
     * Represents the info configuration object.
     *
     * @property {String} type - Specifies the type of the `info` property. It is a string.
     * @property {Function} default - A function that defines the default value for the `info` property, which is an empty string.
     */
    info: {
      type:    String,
      default: () => {
        return '';
      }
    },
    /**
     * The zod result of a validation, which is optional
     *
     * The object contains a `success` property which is initially set to `true`.
     * This is used as a default value for the `zodResult` property if not provided.
     */
    zodResult: {
      type:    Object,
      default: () => {
        return {success: true};
      }
    },
    /**
     * Represents the state of validation icons being disabled or enabled.
     * This property is a Boolean used to determine whether validation icons should be displayed.
     * The default value is set to `false`, meaning validation icons are enabled by default.
     */
    validationIconsDisabled: {
      type:    Boolean,
      default: () => {
        return false;
      }
    },
    /**
     * Represents the minimum value configuration for a property.
     *
     * The `min` field is of type Number and specifies the minimum allowed value.
     * If not explicitly provided, it defaults to 0.
     */
    min: {
      type:    Number,
      default: 0
    },
    /**
     * Represents the maximum value with a default limit.
     *
     * The `max` property is of type `Number` and serves as the upper boundary value.
     * By default, it is set to 100,000,000 through a function returning this value.
     */
    max: {
      type:    Number,
      default: 100000000
    },
    /**
     * A configuration object for the "showButtons" property.
     *
     * This property dictates whether buttons are displayed or not.
     *
     * @type {Boolean}
     * @default false
     */
    showButtons: {
      type:    Boolean,
      default: () => {
        return false;
      }
    },
    /**
     * Step for the buttons
     */
    step: {
      type:    Number,
      default: 100
    },
    suffix: {
      type: String,
      default: ()=> {
        return undefined;
      }
    }
  },
  data:       function () {
    return {
      internalValue: this.modelValue,
    }
  },
  computed:   {
    valid() {
      return get(this, 'zodResult.success', true)
    },
    errors() {
      return get(this, 'zodResult.error.issues', [])
    },
    validationIconsEnabled() {
      return isObject(this.zodResult) && !this.validationIconsDisabled;
    }
  },
  watch:      {
    modelValue(newValue) {
      this.internalValue = newValue;
    },
  },
  created:    function () {
  },
  methods:    {
    onInput(e) {
      let value = 0;
      if (isNull(e.value)) {
        value = 0;
      } else if (isString(e.value)) {
        value = parseInt(e.value);
      } else {
        value = e.value;
      }
      // update local value
      this.internalValue = value;
      this.$emit('update:modelValue', value);
    },
  }
}

</script>

<style scoped lang="scss">
.input-wrapper {
  position: relative; /* Ermöglicht das absolute Positionieren des Icons */
  width: 100%;
  display: flex;
  align-items: center;
}

.input-wrapper .p-inputnumber {
  width: 100%; /* Eingabefeld passt sich der Breite an */
}

/* Standard-Icon-Position */
.icon-inside-input {
  position: absolute; /* Absolut positioniertes Icon */
  right: 0.8rem; /* Standard-Abstand vom Rand ohne Buttons */
  top: 50%; /* Vertikale Zentrierung */
  transform: translateY(-50%); /* Feine Zentrierung */
  font-size: 1.2rem; /* Icon-Größe */
  pointer-events: none; /* Icon soll nicht klickbar sein */
}

/* Icon-Position wenn Buttons aktiv sind */
.icon-inside-input.with-buttons {
  right: 2.8rem; /* Platz schaffen für die Buttons */
}

.p-success {
  color: green;
}
.p-error {
  color: red;
}

/* Platz für das Icon innerhalb der InputNumber */
.with-icon .p-inputnumber-input {
  padding-right: 2.5rem; /* Standard-Padding für das Icon */
}

.with-icon .p-inputnumber-input.with-buttons {
  padding-right: 4rem; /* Zusätzliches Padding für Buttons */
}
</style>
